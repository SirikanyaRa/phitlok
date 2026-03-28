require('dotenv').config();
const express = require('express');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const APP_SECRET = process.env.FB_APP_SECRET || '';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ── Privacy Policy ──
app.get('/privacy', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'privacy.html'));
});

// ── Data Deletion page (user-facing) ──
app.get('/data-deletion', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'data-deletion.html'));
});

// ── Data Deletion Callback (Facebook calls this) ──
// Facebook sends a signed_request when a user removes the app
app.post('/data-deletion/callback', (req, res) => {
  const signedRequest = req.body.signed_request;

  if (!signedRequest) {
    return res.status(400).json({ error: 'Missing signed_request' });
  }

  let userId;
  try {
    const data = parseSignedRequest(signedRequest, APP_SECRET);
    userId = data.user_id;
  } catch (err) {
    console.error('Invalid signed_request:', err.message);
    return res.status(400).json({ error: 'Invalid signed_request' });
  }

  // Generate a confirmation code
  const confirmationCode = crypto.randomBytes(8).toString('hex');
  const statusUrl = `${req.protocol}://${req.get('host')}/data-deletion/status?code=${confirmationCode}`;

  console.log(`Data deletion requested for user: ${userId}, code: ${confirmationCode}`);

  // In production: delete user data from your database here
  // Since we don't store data, just acknowledge the request

  // Facebook expects this exact JSON response format
  res.json({
    url: statusUrl,
    confirmation_code: confirmationCode,
  });
});

// ── Deletion Status Check ──
app.get('/data-deletion/status', (req, res) => {
  const code = req.query.code;
  res.json({
    confirmation_code: code,
    status: 'complete',
    message: 'No user data was stored. Deletion confirmed.',
  });
});

// ── Health check ──
app.get('/', (req, res) => {
  res.send(`
    <h2>FB Data Restaurant App</h2>
    <ul>
      <li><a href="/privacy">Privacy Policy</a></li>
      <li><a href="/data-deletion">Data Deletion</a></li>
    </ul>
  `);
});

// ── Parse Facebook signed_request ──
function parseSignedRequest(signedRequest, secret) {
  const [encodedSig, payload] = signedRequest.split('.');
  const sig = Buffer.from(encodedSig.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
  const data = JSON.parse(Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));

  if (secret) {
    const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest();
    if (!crypto.timingSafeEqual(sig, expectedSig)) {
      throw new Error('Signature mismatch');
    }
  }

  return data;
}

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Privacy Policy:  http://localhost:${PORT}/privacy`);
  console.log(`Data Deletion:   http://localhost:${PORT}/data-deletion`);
  console.log(`Deletion Callback (POST): http://localhost:${PORT}/data-deletion/callback`);
});
