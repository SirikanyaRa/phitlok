require('dotenv').config();
const axios = require('axios');

const ACCESS_TOKEN = process.env.FB_ACCESS_TOKEN;
// Comma-separated page usernames or IDs
const PAGE_IDS = (process.env.FB_PAGE_IDS || 'wanlaran').split(',').map(s => s.trim());

const BASE_URL = 'https://graph.facebook.com/v19.0';

async function apiGet(endpoint, params = {}) {
  const response = await axios.get(`${BASE_URL}${endpoint}`, {
    params: { access_token: ACCESS_TOKEN, ...params },
  });
  return response.data;
}

// ── Fetch Page Info ──
async function fetchPageInfo(pageId) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`PAGE: ${pageId}`);
  console.log(`${'='.repeat(60)}`);
  try {
    const data = await apiGet(`/${pageId}`, {
      fields: [
        'id', 'name', 'category', 'about', 'description',
        'location', 'phone', 'website', 'emails',
        'overall_star_rating', 'rating_count',
        'fan_count', 'hours', 'single_line_address',
        'link', 'cover{source}',
      ].join(','),
    });

    console.log(`Name        : ${data.name}`);
    console.log(`ID          : ${data.id}`);
    console.log(`Category    : ${data.category || '-'}`);
    console.log(`FB Link     : ${data.link || `https://facebook.com/${pageId}`}`);

    if (data.single_line_address)
      console.log(`Address     : ${data.single_line_address}`);
    else if (data.location) {
      const loc = data.location;
      const addr = [loc.street, loc.city, loc.state, loc.country].filter(Boolean).join(', ');
      if (addr) console.log(`Address     : ${addr}`);
      if (loc.zip) console.log(`ZIP         : ${loc.zip}`);
      if (loc.latitude) console.log(`Coords      : ${loc.latitude}, ${loc.longitude}`);
    }

    if (data.overall_star_rating) {
      const stars = '★'.repeat(Math.round(data.overall_star_rating)) +
                    '☆'.repeat(5 - Math.round(data.overall_star_rating));
      console.log(`Rating      : ${stars} (${data.overall_star_rating}/5, ${data.rating_count || 0} reviews)`);
    }

    if (data.fan_count) console.log(`Followers   : ${data.fan_count.toLocaleString()}`);
    if (data.phone)     console.log(`Phone       : ${data.phone}`);
    if (data.website)   console.log(`Website     : ${data.website}`);
    if (data.emails && data.emails.length)
      console.log(`Email       : ${data.emails.join(', ')}`);
    if (data.about)
      console.log(`About       : ${data.about.substring(0, 200)}${data.about.length > 200 ? '...' : ''}`);
    if (data.hours)
      console.log(`Hours       :`, JSON.stringify(data.hours, null, 2));
    if (data.cover && data.cover.source)
      console.log(`Cover Photo : ${data.cover.source}`);

    return data;
  } catch (err) {
    handleError(`Page [${pageId}]`, err);
  }
}

// ── Fetch Page Posts ──
async function fetchPagePosts(pageId) {
  console.log(`\n--- Latest posts from ${pageId} ---`);
  try {
    const data = await apiGet(`/${pageId}/posts`, {
      fields: 'id,message,created_time,full_picture,permalink_url,shares',
      limit: 10,
    });

    if (!data.data || data.data.length === 0) {
      console.log('No posts found (or no permission).');
      return;
    }

    data.data.forEach((post, i) => {
      console.log(`\n  [${i + 1}] ${post.created_time}`);
      if (post.message)
        console.log(`      ${post.message.substring(0, 200)}${post.message.length > 200 ? '...' : ''}`);
      if (post.full_picture)
        console.log(`      Image: ${post.full_picture}`);
      if (post.shares)
        console.log(`      Shares: ${post.shares.count}`);
      if (post.permalink_url)
        console.log(`      Link: ${post.permalink_url}`);
    });

    return data.data;
  } catch (err) {
    handleError(`Posts [${pageId}]`, err);
  }
}

function handleError(label, error) {
  if (error.response) {
    const fbErr = error.response.data && error.response.data.error;
    if (fbErr) {
      console.error(`[${label}] Facebook API Error [${fbErr.code}]: ${fbErr.message}`);
    } else {
      console.error(`[${label}] HTTP ${error.response.status}:`, error.response.data);
    }
  } else {
    console.error(`[${label}] Request failed:`, error.message);
  }
}

async function main() {
  if (!ACCESS_TOKEN || ACCESS_TOKEN === 'YOUR_ACCESS_TOKEN_HERE') {
    console.error('ERROR: Set FB_ACCESS_TOKEN in .env first.');
    process.exit(1);
  }

  console.log('Facebook Page Data Extractor');
  console.log(`Pages to fetch: ${PAGE_IDS.join(', ')}\n`);

  for (const pageId of PAGE_IDS) {
    await fetchPageInfo(pageId);
    await fetchPagePosts(pageId);
  }
}

main();
