// Dawn marsh scene: sky, sun, layered mountains, jetty, reeds, lily pads.
export function drawScene(ctx, W, H, t, weather, boatTier) {
  const horizon = H * 0.56;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#7fc7bd'); sky.addColorStop(0.38, '#f2c078'); sky.addColorStop(0.72, '#f9dfa8'); sky.addColorStop(1, '#fff3cf');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon);
  // sun with halo
  const sunX = W * 0.52, sunY = horizon - 120;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,236,170,0.95)'); halo.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#fff7dd';
  ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, 7); ctx.fill();
  // god rays fanning from the sun
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const a = -0.5 + i * 0.17;
    ctx.fillStyle = 'rgba(255,224,150,' + (0.05 + (i % 3) * 0.02) + ')';
    ctx.beginPath(); ctx.moveTo(sunX, sunY);
    ctx.lineTo(sunX + Math.sin(a) * 760, sunY + Math.cos(a) * 760);
    ctx.lineTo(sunX + Math.sin(a + 0.07) * 760, sunY + Math.cos(a + 0.07) * 760);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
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
  // dawn mist drifting over the far shore
  for (const [my, mh, ma] of [[horizon - 34, 26, 0.32], [horizon - 12, 18, 0.42]]) {
    const mist = ctx.createLinearGradient(0, my, 0, my + mh);
    mist.addColorStop(0, 'rgba(255,250,230,0)');
    mist.addColorStop(0.5, 'rgba(255,250,230,' + ma + ')');
    mist.addColorStop(1, 'rgba(255,250,230,0)');
    ctx.fillStyle = mist; ctx.fillRect(0, my, W, mh);
  }
  // water
  const water = ctx.createLinearGradient(0, horizon, 0, H);
  water.addColorStop(0, '#8fc7a8'); water.addColorStop(0.22, '#3f8a72'); water.addColorStop(0.62, '#1d5c4c'); water.addColorStop(1, '#0c352e');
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
  if (boatTier > 0) drawBoat(ctx, H, t, boatTier); else drawJetty(ctx, H);
  drawReeds(ctx, W, H, t);
  // floating pollen motes catching the light
  ctx.fillStyle = 'rgba(255,238,180,0.75)';
  for (let i = 0; i < 34; i++) {
    const px = (i * 149 + Math.sin(t * 0.6 + i) * 22 + W) % W;
    const py = 130 + ((i * 83) % 430) + Math.cos(t * 0.8 + i * 1.7) * 8;
    ctx.beginPath(); ctx.arc(px, py, 1.6 + (i % 3), 0, 7); ctx.fill();
  }
  // cinematic vignette
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vig.addColorStop(0, 'rgba(6,24,20,0)'); vig.addColorStop(1, 'rgba(6,24,20,0.34)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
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
  ctx.strokeStyle = 'rgba(90,55,25,0.55)'; ctx.lineWidth = 1.6;
  for (let x = 8; x < 326; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, deckY - 8); ctx.quadraticCurveTo(x + 16, deckY - 11, x + 32, deckY - 7); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,160,0.35)'; ctx.fillRect(0, deckY - 14, 330, 3); // sunlit deck edge
  // bucket + tackle box
  ctx.fillStyle = '#c94f38'; ctx.fillRect(238, deckY - 52, 44, 38);
  ctx.fillStyle = '#e8e2d2'; ctx.fillRect(238, deckY - 52, 44, 9);
  ctx.fillStyle = '#2f6f6a'; ctx.fillRect(28, deckY - 44, 58, 30);
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(50, deckY - 36, 14, 8);
}
export function drawAngler(ctx, H, rodTip, lean, fashionTier) {
  // Modern angler: cap, sunglasses, hooded fishing jacket, cargo pants,
  // sneakers — braced stance, both hands gripping a bent rod.
  const deckY = H * 0.68 - 14;
  const x = 152, y = deckY, S = 1.42; // hero scale: reads at thumbnail size
  const fight = Math.abs(lean || 0) > 0.01;
  const back = fight ? -13 : -4; // torso leans away from the fish when pulling
  ctx.save(); ctx.translate(x, y); ctx.scale(S, S);
  // layered contact shadow: grounds the 3D-style figure on the deck
  ctx.fillStyle = 'rgba(20,35,25,0.22)';
  ctx.beginPath(); ctx.ellipse(10, 5, 78, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(20,35,25,0.38)';
  ctx.beginPath(); ctx.ellipse(4, 3, 58, 8, 0, 0, 7); ctx.fill();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // ---- legs: tapered cargo pants, knees bent in a braced stance ----
  const leg = (hipX, kneeX, kneeY, footX, shade) => {
    // cylindrical shading: dark edge, lit centre, dark edge (3D volume)
    const lg = ctx.createLinearGradient(hipX - 14, 0, hipX + 14, 0);
    lg.addColorStop(0, shade); lg.addColorStop(0.45, '#5b7a94'); lg.addColorStop(1, shade);
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(hipX - 13, -86); ctx.lineTo(hipX + 13, -86);
    ctx.lineTo(kneeX + 11, kneeY); ctx.lineTo(footX + 10, -14);
    ctx.lineTo(footX - 11, -14); ctx.lineTo(kneeX - 12, kneeY);
    ctx.closePath(); ctx.fill();
    // cargo pocket + cuff
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(kneeX - 9, kneeY + 8, 18, 15);
    ctx.fillRect(footX - 11, -22, 21, 8);
  };
  leg(-8, -30, -46, -40, '#2e4356');   // back leg, braced behind
  leg(12, 34, -50, 44, '#3a5468');     // front leg, bent toward the water
  // ---- sneakers: white sole, teal upper, toe cap ----
  const shoe = (fx, flip) => {
    ctx.fillStyle = '#f4f1e8';
    ctx.beginPath(); ctx.roundRect(fx - 17, -13, 42, 11, 5); ctx.fill();
    ctx.fillStyle = '#15917b';
    ctx.beginPath();
    ctx.moveTo(fx - 15, -12); ctx.quadraticCurveTo(fx - 12, -27, fx + 2, -27);
    ctx.quadraticCurveTo(fx + 20, -25, fx + 24, -12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0d6e5c'; ctx.fillRect(fx - 15, -17, 38, 5);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(fx - 4 + i * 7, -25); ctx.lineTo(fx + 1 + i * 7, -18); ctx.stroke();
    }
  };
  shoe(-40); shoe(44);
  // ---- torso: hooded fishing jacket, leaning back against the pull ----
  const hipX = 2, hipY = -84, shoX = 8 + back, shoY = -150;
  const jacket = ctx.createLinearGradient(shoX - 34, shoY, shoX + 34, hipY);
  const FASHION = [
    ['#c94a12', '#ff9a4d', '#ff7a2e', '#d9531a'], // Classic
    ['#7c2d12', '#fb7185', '#f97316', '#9a3412'], // Sunset Jacket
    ['#164e63', '#22d3ee', '#a3e635', '#155e75'], // Neon Shades set
    ['#92400e', '#fde68a', '#f59e0b', '#b45309'], // Golden Angler Set
  ][fashionTier || 0];
  jacket.addColorStop(0, FASHION[0]); jacket.addColorStop(0.38, FASHION[1]);
  jacket.addColorStop(0.62, FASHION[2]); jacket.addColorStop(1, FASHION[3]);
  ctx.fillStyle = jacket;
  ctx.beginPath();
  ctx.moveTo(hipX - 26, hipY + 4);
  ctx.quadraticCurveTo(shoX - 34, -118, shoX - 24, shoY + 6);   // back
  ctx.quadraticCurveTo(shoX, shoY - 8, shoX + 26, shoY + 4);    // shoulders
  ctx.quadraticCurveTo(shoX + 34, -112, hipX + 27, hipY + 4);   // chest
  ctx.quadraticCurveTo(hipX, hipY + 12, hipX - 26, hipY + 4);
  ctx.closePath(); ctx.fill();
  // sun rim-light down the back + cloth folds
  ctx.strokeStyle = 'rgba(255,214,140,0.9)'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(shoX - 24, shoY + 8);
  ctx.quadraticCurveTo(shoX - 33, -118, hipX - 25, hipY); ctx.stroke();
  // specular sheen across the shoulder (glossy 3D render cue)
  ctx.fillStyle = 'rgba(255,240,210,0.35)';
  ctx.beginPath(); ctx.ellipse(shoX - 8, shoY + 18, 20, 9, -0.5, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(140,45,10,0.45)'; ctx.lineWidth = 2.4;
  for (const fx of [-14, -2]) {
    ctx.beginPath(); ctx.moveTo(shoX + fx, shoY + 22);
    ctx.quadraticCurveTo(shoX + fx - 4, -116, hipX + fx, hipY - 6); ctx.stroke();
  }
  // teal chest panel + zipper + hem band
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.moveTo(shoX + 4, shoY + 2); ctx.lineTo(shoX + 26, shoY + 4);
  ctx.quadraticCurveTo(shoX + 34, -112, hipX + 27, hipY + 4);
  ctx.lineTo(hipX + 6, hipY + 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,35,0.75)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(shoX + 4, shoY + 4); ctx.lineTo(hipX + 6, hipY + 6); ctx.stroke();
  ctx.fillStyle = '#17352a'; ctx.fillRect(hipX - 26, hipY - 2, 54, 10);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(hipX + 2, hipY - 1, 10, 8); // belt buckle
  // chest pocket with flap
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath(); ctx.roundRect(shoX + 12, -128, 20, 18, 3); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(shoX + 22, -119, 3, 0, 7); ctx.fill();
  // hood resting behind the neck
  ctx.fillStyle = '#0d6e5c';
  ctx.beginPath(); ctx.ellipse(shoX - 24, shoY + 8, 15, 20, 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#15917b';
  ctx.beginPath(); ctx.ellipse(shoX - 27, shoY + 4, 10, 15, 0.5, 0, 7); ctx.fill();
  // ---- head: face in 3/4, looking toward the fish ----
  const hx = shoX + 12, hy = shoY - 30;
  ctx.fillStyle = '#d98e5f'; // neck
  ctx.fillRect(hx - 8, hy + 16, 15, 18);
  const skin = ctx.createRadialGradient(hx + 8, hy - 6, 6, hx, hy, 34);
  skin.addColorStop(0, '#f6c391'); skin.addColorStop(1, '#e09a68');
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.ellipse(hx, hy, 25, 28, 0, 0, 7); ctx.fill();
  // ear + side hair
  ctx.fillStyle = '#e8a878';
  ctx.beginPath(); ctx.ellipse(hx - 23, hy + 3, 6, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath(); ctx.ellipse(hx - 19, hy - 12, 9, 15, 0.35, 0, 7); ctx.fill();
  // jaw shade + cheek
  ctx.fillStyle = 'rgba(180,105,60,0.35)';
  ctx.beginPath(); ctx.ellipse(hx + 12, hy + 17, 13, 9, -0.4, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(244,140,110,0.45)';
  ctx.beginPath(); ctx.ellipse(hx + 15, hy + 9, 7, 5, 0, 0, 7); ctx.fill();
  // nose
  ctx.strokeStyle = '#c47a48'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(hx + 19, hy + 1); ctx.quadraticCurveTo(hx + 26, hy + 8, hx + 19, hy + 12); ctx.stroke();
  // mouth: grin when calm, gritted teeth when fighting
  if (fight) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(hx + 6, hy + 16, 17, 8, 3); ctx.fill();
    ctx.strokeStyle = '#8a4b2a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx + 14, hy + 16); ctx.lineTo(hx + 14, hy + 24); ctx.stroke();
  } else {
    ctx.strokeStyle = '#8a4b2a'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(hx + 11, hy + 13, 9, 0.25, 2.5); ctx.stroke();
  }
  // ---- sunglasses: dark lenses, teal frame, glint ----
  ctx.fillStyle = '#12303a';
  ctx.beginPath(); ctx.roundRect(hx - 6, hy - 12, 19, 15, 6); ctx.fill();
  ctx.beginPath(); ctx.roundRect(hx + 15, hy - 12, 18, 15, 6); ctx.fill();
  ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.roundRect(hx - 6, hy - 12, 19, 15, 6); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(hx + 15, hy - 12, 18, 15, 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx + 13, hy - 7); ctx.lineTo(hx + 15, hy - 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - 6, hy - 8); ctx.lineTo(hx - 22, hy - 11); ctx.stroke(); // temple arm
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(hx + 19, hy - 9); ctx.lineTo(hx + 26, hy - 1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - 1, hy - 9); ctx.lineTo(hx + 5, hy - 2); ctx.stroke();
  // eyebrow above the shades, angled with effort
  ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(hx + 14, hy - 17); ctx.lineTo(hx + 31, hy - (fight ? 14 : 18)); ctx.stroke();
  // ---- modern cap: curved brim forward, panels, button, logo dot ----
  const cap = ctx.createLinearGradient(hx - 26, hy - 44, hx + 30, hy - 16);
  cap.addColorStop(0, '#14b8a6'); cap.addColorStop(1, '#0f766e');
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.ellipse(hx + 1, hy - 20, 27, 21, 0, Math.PI, 0);
  ctx.quadraticCurveTo(hx + 28, hy - 12, hx + 1, hy - 13);
  ctx.quadraticCurveTo(hx - 26, hy - 12, hx - 26, hy - 20);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(6,60,54,0.55)'; ctx.lineWidth = 2;
  for (const off of [-14, 0, 14]) {
    ctx.beginPath(); ctx.moveTo(hx + 1, hy - 40);
    ctx.quadraticCurveTo(hx + 1 + off, hy - 30, hx + 1 + off * 1.5, hy - 14); ctx.stroke();
  }
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(hx + 1, hy - 41, 4.5, 0, 7); ctx.fill(); // button
  // brim sweeping forward over the shades
  ctx.fillStyle = '#0b5a52';
  ctx.beginPath();
  ctx.moveTo(hx + 8, hy - 19);
  ctx.quadraticCurveTo(hx + 44, hy - 24, hx + 52, hy - 13);
  ctx.quadraticCurveTo(hx + 34, hy - 7, hx + 10, hy - 11);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(hx + 16, hy - 27, 5, 0, 7); ctx.fill(); // logo
  ctx.fillStyle = '#0b5a52';
  ctx.beginPath(); ctx.arc(hx + 16, hy - 27, 2.2, 0, 7); ctx.fill();
  // ---- arms: jacket sleeves, forearms, hands gripping the rod ----
  const gripBack = { x: 58, y: -104 }, gripFront = { x: 86, y: -118 };
  const arm = (sho, elbow, hand, sleeve) => {
    ctx.strokeStyle = sleeve; ctx.lineWidth = 19;
    ctx.beginPath(); ctx.moveTo(sho.x, sho.y);
    ctx.quadraticCurveTo(elbow.x, elbow.y, hand.x - 14, hand.y + 4); ctx.stroke();
    ctx.strokeStyle = '#e8a878'; ctx.lineWidth = 12; // forearm
    ctx.beginPath(); ctx.moveTo(hand.x - 16, hand.y + 5); ctx.lineTo(hand.x, hand.y); ctx.stroke();
    // hand wrapped on the grip: knuckles + thumb
    ctx.fillStyle = '#f0b183';
    ctx.beginPath(); ctx.ellipse(hand.x, hand.y, 10, 9, -0.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c47a48'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(hand.x - 4 + i * 5, hand.y + 2, 4, 0.4, 2.6); ctx.stroke();
    }
  };
  arm({ x: shoX - 6, y: shoY + 16 }, { x: 26, y: -104 }, gripBack, '#d9531a');
  arm({ x: shoX + 18, y: shoY + 14 }, { x: 52, y: -128 }, gripFront, '#f06a24');
  // ---- rod: cork handle, reel, blank bent hard toward the tip ----
  const tip = { x: (rodTip.x - x) / S, y: (rodTip.y - y) / S };
  const handleA = { x: 44, y: -98 }, handleB = { x: 92, y: -122 };
  const bend = fight ? 1 : 0.55;
  const ctrl = {
    x: handleB.x + (tip.x - handleB.x) * 0.42,
    y: Math.min(handleB.y, tip.y) - 118 * bend,
  };
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 11; // cork grip
  ctx.beginPath(); ctx.moveTo(handleA.x, handleA.y); ctx.lineTo(handleB.x, handleB.y); ctx.stroke();
  ctx.strokeStyle = '#5f3d20'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    const gx = handleA.x + (handleB.x - handleA.x) * i / 5;
    const gy = handleA.y + (handleB.y - handleA.y) * i / 5;
    ctx.beginPath(); ctx.moveTo(gx - 3, gy - 5); ctx.lineTo(gx + 3, gy + 5); ctx.stroke();
  }
  // blank, tapering: draw in segments along the quadratic curve
  const q = t => ({
    x: (1 - t) * (1 - t) * handleB.x + 2 * (1 - t) * t * ctrl.x + t * t * tip.x,
    y: (1 - t) * (1 - t) * handleB.y + 2 * (1 - t) * t * ctrl.y + t * t * tip.y,
  });
  for (let i = 0; i < 14; i++) {
    const a = q(i / 14), b = q((i + 1) / 14);
    ctx.strokeStyle = i % 2 ? '#243b46' : '#2e4a58';
    ctx.lineWidth = 6.5 - i * 0.36;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  // line guides
  ctx.strokeStyle = '#c8d6da'; ctx.lineWidth = 2;
  for (const t of [0.22, 0.45, 0.68, 0.88]) {
    const p = q(t);
    ctx.beginPath(); ctx.arc(p.x, p.y + 6, 5 - t * 2, 0, 7); ctx.stroke();
  }
  // spinning reel under the grip: body, spool, handle knob
  const rx = 70, ry = -96;
  ctx.strokeStyle = '#243b46'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(rx - 4, ry - 14); ctx.lineTo(rx, ry); ctx.stroke();
  ctx.fillStyle = '#334155';
  ctx.beginPath(); ctx.ellipse(rx, ry + 6, 13, 15, 0.3, 0, 7); ctx.fill();
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath(); ctx.ellipse(rx + 4, ry + 2, 9, 11, 0.3, 0, 7); ctx.fill();
  ctx.fillStyle = '#e5484d';
  ctx.beginPath(); ctx.arc(rx + 4, ry + 2, 4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#243b46'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(rx - 8, ry + 14); ctx.lineTo(rx - 20, ry + 24); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(rx - 22, ry + 26, 6, 0, 7); ctx.fill();
  ctx.restore();
}

// Player boat, upgraded in the shop: wooden boat -> marsh skiff -> golden
// speedboat. The angler stands on its deck; hull bobs gently on the water.
function drawBoat(ctx, H, t, tier) {
  const deckY = H * 0.68 - 14, bob = Math.sin(t * 1.6) * 3;
  const hull = ['#8a5f38', '#0f766e', '#d9a441'][tier - 1];
  const trim = ['#5a3d26', '#f2c14e', '#fff3cf'][tier - 1];
  ctx.save(); ctx.translate(0, bob);
  ctx.fillStyle = 'rgba(6,30,24,0.35)';
  ctx.beginPath(); ctx.ellipse(170, deckY + 74, 215, 15, 0, 0, 7); ctx.fill();
  const g = ctx.createLinearGradient(0, deckY, 0, deckY + 78);
  g.addColorStop(0, hull); g.addColorStop(1, '#3d2a18');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-30, deckY); ctx.lineTo(392, deckY);
  ctx.quadraticCurveTo(360, deckY + 62, 280, deckY + 74);
  ctx.lineTo(70, deckY + 74); ctx.quadraticCurveTo(0, deckY + 58, -30, deckY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = trim; ctx.fillRect(-30, deckY - 4, 422, 9);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-6, deckY + i * 18);
    ctx.quadraticCurveTo(180, deckY + i * 18 + 8, 366, deckY + i * 15); ctx.stroke();
  }
  if (tier >= 2) { // canopy + lantern on skiff and up
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(36, deckY); ctx.lineTo(36, deckY - 118); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(250, deckY); ctx.lineTo(250, deckY - 118); ctx.stroke();
    ctx.fillStyle = tier >= 3 ? '#f59e0b' : '#0f766e';
    ctx.beginPath(); ctx.ellipse(143, deckY - 122, 128, 20, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(36, deckY - 96, 9, 0, 7); ctx.fill();
  }
  if (tier >= 3) { // outboard motor
    ctx.fillStyle = '#1f2937'; ctx.fillRect(-44, deckY - 34, 30, 52);
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(-44, deckY - 34, 30, 10);
  }
  ctx.fillStyle = '#c94f38'; ctx.fillRect(300, deckY - 38, 44, 38); // bucket
  ctx.fillStyle = '#e8e2d2'; ctx.fillRect(300, deckY - 38, 44, 9);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(180, deckY + 82 + i * 12, 220 + i * 34, 9, 0, 0.15, 2.9); ctx.stroke();
  }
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
