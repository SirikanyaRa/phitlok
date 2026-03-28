const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const SIZE = 1024;
const canvas = createCanvas(SIZE, SIZE);
const ctx = canvas.getContext('2d');

// ── Background: rounded blue gradient ──
const grad = ctx.createLinearGradient(0, 0, SIZE, SIZE);
grad.addColorStop(0, '#1877F2');   // Facebook blue
grad.addColorStop(1, '#0D47A1');   // Darker blue
ctx.fillStyle = grad;

// Rounded rectangle
const r = 160;
ctx.beginPath();
ctx.moveTo(r, 0);
ctx.lineTo(SIZE - r, 0);
ctx.quadraticCurveTo(SIZE, 0, SIZE, r);
ctx.lineTo(SIZE, SIZE - r);
ctx.quadraticCurveTo(SIZE, SIZE, SIZE - r, SIZE);
ctx.lineTo(r, SIZE);
ctx.quadraticCurveTo(0, SIZE, 0, SIZE - r);
ctx.lineTo(0, r);
ctx.quadraticCurveTo(0, 0, r, 0);
ctx.closePath();
ctx.fill();

// ── Fork & knife icon (restaurant) ──
ctx.strokeStyle = '#FFFFFF';
ctx.fillStyle = '#FFFFFF';
ctx.lineWidth = 28;
ctx.lineCap = 'round';
ctx.lineJoin = 'round';

// Fork (left side)
const forkX = 340;
const forkTop = 220;
const forkBottom = 780;
const forkMid = 420;

// Fork handle
ctx.beginPath();
ctx.moveTo(forkX, forkMid);
ctx.lineTo(forkX, forkBottom);
ctx.stroke();

// Fork tines
for (let i = -2; i <= 2; i++) {
  const tx = forkX + i * 30;
  ctx.beginPath();
  ctx.moveTo(tx, forkTop);
  ctx.lineTo(tx, forkMid);
  ctx.stroke();
}

// Fork crossbar
ctx.beginPath();
ctx.moveTo(forkX - 60, forkMid);
ctx.lineTo(forkX + 60, forkMid);
ctx.stroke();

// Knife (right side)
const knifeX = 680;
ctx.beginPath();
ctx.moveTo(knifeX, forkTop);
ctx.lineTo(knifeX + 50, forkTop + 60);
ctx.lineTo(knifeX + 50, forkMid + 40);
ctx.quadraticCurveTo(knifeX + 50, forkMid + 70, knifeX, forkMid + 70);
ctx.quadraticCurveTo(knifeX - 10, forkMid + 70, knifeX - 10, forkMid + 40);
ctx.closePath();
ctx.fill();

// Knife handle
ctx.beginPath();
ctx.moveTo(knifeX, forkMid + 70);
ctx.lineTo(knifeX, forkBottom);
ctx.stroke();

// ── "fb" label at bottom ──
ctx.font = 'bold 90px Arial, sans-serif';
ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
ctx.textAlign = 'center';
ctx.textBaseline = 'bottom';
ctx.fillText('fb data', SIZE / 2, SIZE - 30);

// ── Save to file ──
const outPath = path.join(__dirname, 'app-icon.png');
const buffer = canvas.toBuffer('image/png');
fs.writeFileSync(outPath, buffer);
console.log(`Icon saved to: ${outPath}`);
console.log(`Size: ${buffer.length} bytes (${(buffer.length / 1024).toFixed(1)} KB)`);
console.log('Dimensions: 1024 x 1024 px');
