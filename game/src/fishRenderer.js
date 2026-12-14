// Draws each species as a big readable silhouette, always in the water.
export function drawFish(ctx, sp, x, y, len, flip, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.globalAlpha = alpha == null ? 1 : alpha;
  const h = len * (sp.shape === 'deep' ? 0.52 : sp.shape === 'feather' ? 0.4 : sp.shape === 'catfish' ? 0.3 : 0.34);
  // soft shadow in the water beneath the fish
  ctx.fillStyle = 'rgba(6,30,24,0.30)';
  ctx.beginPath(); ctx.ellipse(0, h * 0.52, len * 0.46, h * 0.20, 0, 0, 7); ctx.fill();
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.62, -h * 0.55);
  ctx.lineTo(-len * 0.56, 0);
  ctx.lineTo(-len * 0.62, h * 0.55);
  ctx.closePath(); ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, sp.belly); g.addColorStop(0.18, sp.body); g.addColorStop(0.68, sp.body); g.addColorStop(1, sp.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.bezierCurveTo(-len * 0.2, -h * 0.62, len * 0.28, -h * 0.58, len * 0.5, -h * 0.08);
  ctx.bezierCurveTo(len * 0.54, 0, len * 0.5, h * 0.12, len * 0.34, h * 0.34);
  ctx.bezierCurveTo(len * 0.05, h * 0.62, -len * 0.28, h * 0.5, -len * 0.46, 0);
  ctx.fill();
  // dorsal fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.05, -h * 0.78, len * 0.3, -h * 0.4);
  ctx.quadraticCurveTo(len * 0.05, -h * 0.3, -len * 0.18, -h * 0.42);
  ctx.fill();
  // stripes for snakeheads, spots for featherback
  ctx.save();
  ctx.clip();
  if (sp.shape === 'snakehead') {
    ctx.strokeStyle = 'rgba(24,34,14,0.8)'; ctx.lineWidth = len * 0.06;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const sx = -len * 0.36 + i * len * 0.14;
      ctx.moveTo(sx, -h * 0.6); ctx.quadraticCurveTo(sx + len * 0.05, 0, sx, h * 0.6); ctx.stroke();
    }
  }
  if (sp.shape === 'feather') {
    ctx.fillStyle = 'rgba(40,50,55,0.7)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.34 + i * len * 0.11, h * 0.22, len * 0.028, 0, 7); ctx.fill();
    }
  }
  if (sp.shape === 'arowana') {
    ctx.strokeStyle = 'rgba(240,220,140,0.8)'; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.3 + i * len * 0.11, 0, h * 0.3, -1.1, 1.1); ctx.stroke();
    }
  }
  // overlapping scale arcs
  ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = Math.max(1.4, len * 0.005);
  const sr = len * 0.045;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 9; col++) {
      const sx = -len * 0.38 + col * len * 0.095 + (row % 2) * sr;
      const sy = -h * 0.34 + row * h * 0.22;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0.15, Math.PI - 0.15); ctx.stroke();
    }
  }
  // scale sheen
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.ellipse(len * 0.05, -h * 0.22, len * 0.34, h * 0.18, -0.08, 0, 7); ctx.fill();
  // 3D volume: bright dorsal rim, dark belly ambient occlusion
  const vol = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  vol.addColorStop(0, 'rgba(255,255,255,0.34)');
  vol.addColorStop(0.35, 'rgba(255,255,255,0)');
  vol.addColorStop(0.78, 'rgba(0,0,0,0)');
  vol.addColorStop(1, 'rgba(0,20,16,0.42)');
  ctx.fillStyle = vol;
  ctx.fillRect(-len * 0.62, -h * 0.8, len * 1.24, h * 1.6);
  ctx.restore();
  // crisp rim along the back so the silhouette pops off the water
  ctx.strokeStyle = 'rgba(255,246,214,0.75)'; ctx.lineWidth = Math.max(2, len * 0.008);
  ctx.beginPath();
  ctx.moveTo(-len * 0.44, -h * 0.06);
  ctx.bezierCurveTo(-len * 0.18, -h * 0.6, len * 0.28, -h * 0.56, len * 0.48, -h * 0.1);
  ctx.stroke();
  // pectoral fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.18, h * 0.08);
  ctx.quadraticCurveTo(len * 0.02, h * 0.5, -len * 0.08, h * 0.42);
  ctx.quadraticCurveTo(len * 0.08, h * 0.16, len * 0.18, h * 0.08);
  ctx.fill();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(20,30,25,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(len * 0.3, 0, h * 0.34, -1.2, 1.2); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.4, -h * 0.14, len * 0.032, 0, 7); ctx.fill();
  ctx.fillStyle = '#14201a';
  ctx.beginPath(); ctx.arc(len * 0.41, -h * 0.14, len * 0.017, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.405, -h * 0.17, len * 0.007, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,25,0.75)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(len * 0.5, h * 0.06, len * 0.035, 2.6, 4.4); ctx.stroke();
  if (sp.shape === 'catfish') {
    ctx.strokeStyle = 'rgba(240,240,230,0.9)'; ctx.lineWidth = 2.5;
    for (const dy of [-0.06, 0.05]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.5, h * dy);
      ctx.quadraticCurveTo(len * 0.68, h * (dy - 0.12), len * 0.78, h * (dy - 0.02));
      ctx.stroke();
    }
  }
  ctx.restore();
}
