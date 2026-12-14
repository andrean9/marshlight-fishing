// Dawn marsh scene: sky, sun, layered mountains, jetty, reeds, lily pads.
export function drawScene(ctx, W, H, t, weather) {
  const horizon = H * 0.56;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#f7c873'); sky.addColorStop(0.55, '#f9dfa8'); sky.addColorStop(1, '#fdf3d0');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon);
  // sun with halo
  const sunX = W * 0.52, sunY = horizon - 120;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,236,170,0.95)'); halo.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#fff7dd';
  ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, 7); ctx.fill();
  // clouds
  ctx.fillStyle = 'rgba(255,252,240,0.85)';
  for (const [cx, cy, s] of [[220, 120, 1], [980, 95, 1.3], [700, 70, 0.8], [1150, 160, 0.9]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70 * s, 20 * s, 0, 0, 7);
    ctx.ellipse(cx + 45 * s, cy + 6, 50 * s, 16 * s, 0, 0, 7);
    ctx.ellipse(cx - 48 * s, cy + 8, 44 * s, 14 * s, 0, 0, 7);
    ctx.fill();
  }
  // birds
  ctx.strokeStyle = 'rgba(60,70,60,0.8)'; ctx.lineWidth = 2.5;
  for (const [bx, by] of [[860, 130], [905, 112], [420, 95]]) {
    ctx.beginPath();
    ctx.arc(bx - 9, by, 9, 3.4, 5.6); ctx.arc(bx + 9, by, 9, 3.8, 6.0); ctx.stroke();
  }
  // mountain layers
  mountain(ctx, W, horizon, '#8fae94', 150, 0.9);
  mountain(ctx, W, horizon, '#5d8567', 105, 2.1);
  mountain(ctx, W, horizon, '#33523e', 58, 4.0);
  // tree line silhouettes
  ctx.fillStyle = '#24402f';
  for (let x = 0; x < W; x += 46) {
    const th = 26 + ((x * 37) % 30);
    ctx.beginPath();
    ctx.moveTo(x, horizon); ctx.lineTo(x + 16, horizon - th); ctx.lineTo(x + 32, horizon);
    ctx.closePath(); ctx.fill();
  }
  // water
  const water = ctx.createLinearGradient(0, horizon, 0, H);
  water.addColorStop(0, '#7fb08a'); water.addColorStop(0.25, '#4d8266'); water.addColorStop(1, '#1e4a3a');
  ctx.fillStyle = water; ctx.fillRect(0, horizon, W, H - horizon);
  // sun glitter path
  ctx.fillStyle = 'rgba(255,240,180,0.5)';
  for (let i = 0; i < 26; i++) {
    const gy = horizon + 8 + i * 11;
    const gw = 30 + i * 7 + Math.sin(t * 2 + i * 1.7) * 14;
    ctx.fillRect(sunX - gw / 2 + Math.sin(i * 3.1) * 18, gy, gw, 3);
  }
  // ripples
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const rx = (i * 173 + 60) % W, ry = horizon + 26 + ((i * 61) % 240);
    ctx.beginPath(); ctx.ellipse(rx, ry, 26 + (i % 4) * 9, 4, 0, 0, 7); ctx.stroke();
  }
  // lily pads + lotus
  for (const [lx, ly, s] of [[980, 560, 1], [1085, 600, 1.3], [520, 625, 1.1], [760, 660, 0.9], [350, 585, 0.8]]) {
    ctx.fillStyle = '#2e6b45';
    ctx.beginPath(); ctx.ellipse(lx, ly, 44 * s, 13 * s, 0, 0.25, 6.0); ctx.lineTo(lx, ly); ctx.fill();
    ctx.fillStyle = '#f6b8c8';
    for (let p = -1; p <= 1; p++) {
      ctx.beginPath(); ctx.ellipse(lx + p * 9 * s, ly - 10 * s, 7 * s, 11 * s, p * 0.5, 0, 7); ctx.fill();
    }
  }
  drawJetty(ctx, H);
  drawReeds(ctx, W, H, t);
  if (weather === 'rain') {
    ctx.strokeStyle = 'rgba(220,240,255,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      const rx = (i * 97 + t * 260) % W, ry = (i * 57 + t * 420) % H;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 16); ctx.stroke();
    }
  }
  return horizon;
}
function mountain(ctx, W, horizon, color, amp, seed) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, horizon);
  for (let x = 0; x <= W; x += 40) {
    const y = horizon - amp * (0.45 + 0.55 * Math.abs(Math.sin(x * 0.004 + seed)));
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, horizon); ctx.closePath(); ctx.fill();
}
function drawJetty(ctx, H) {
  const deckY = H * 0.68;
  ctx.fillStyle = '#5a3d26';
  for (const px of [40, 150, 265]) ctx.fillRect(px, deckY, 18, H - deckY);
  ctx.fillStyle = '#8a5f38'; ctx.fillRect(0, deckY - 14, 330, 16);
  ctx.fillStyle = '#a4743f';
  for (let x = 4; x < 326; x += 42) ctx.fillRect(x, deckY - 14, 36, 16);
  ctx.strokeStyle = 'rgba(60,38,20,0.6)'; ctx.lineWidth = 2;
  ctx.strokeRect(0, deckY - 14, 330, 16);
  // bucket + tackle box
  ctx.fillStyle = '#c94f38'; ctx.fillRect(238, deckY - 52, 44, 38);
  ctx.fillStyle = '#e8e2d2'; ctx.fillRect(238, deckY - 52, 44, 9);
  ctx.fillStyle = '#2f6f6a'; ctx.fillRect(28, deckY - 44, 58, 30);
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(50, deckY - 36, 14, 8);
}
export function drawAngler(ctx, H, rodTip, lean) {
  const deckY = H * 0.68 - 14;
  const x = 150, y = deckY;
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean || 0);
  // legs
  ctx.strokeStyle = '#33506b'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(-14, 0); ctx.moveTo(0, -62); ctx.lineTo(20, 0); ctx.stroke();
  // torso shirt
  ctx.strokeStyle = '#e2703a'; ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(6, -118); ctx.stroke();
  // head + straw hat
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(8, -136, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(8, -148, 38, 9, -0.06, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(8, -154, 20, 11, 0, 3.14, 0); ctx.fill();
  // arms to rod
  ctx.strokeStyle = '#e8b08a'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(6, -110); ctx.lineTo(52, -92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -104); ctx.lineTo(38, -80); ctx.stroke();
  ctx.restore();
  // rod
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 84);
  ctx.quadraticCurveTo(x + 150, y - 190, rodTip.x, rodTip.y);
  ctx.stroke();
  ctx.fillStyle = '#c94f38';
  ctx.beginPath(); ctx.arc(x + 46, y - 88, 9, 0, 7); ctx.fill();
}
function drawReeds(ctx, W, H, t) {
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const side = i < 13 ? 0 : 1;
    const bx = side ? W - 12 - (i - 13) * 17 : 8 + i * 15;
    const bh = 90 + ((i * 53) % 90);
    const sway = Math.sin(t * 1.3 + i) * 5;
    ctx.strokeStyle = i % 3 ? '#2e6b45' : '#47895c'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx, H);
    ctx.quadraticCurveTo(bx + sway, H - bh * 0.6, bx + sway * 1.8, H - bh);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.fillStyle = '#7a4a26';
      ctx.beginPath(); ctx.ellipse(bx + sway * 1.8, H - bh - 12, 6, 18, sway * 0.02, 0, 7); ctx.fill();
    }
  }
}
