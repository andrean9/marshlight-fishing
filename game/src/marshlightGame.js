// Marshlight: Wild Catch — cast, read the bobber, fight on tension, fill the logbook.
import { SPECIES, SPOTS, RARITY, pickSpecies, rollWeight } from './speciesCatalog.js';
import { marketPrice, sellQuote, topSeller } from './fishMarket.js';
import { leaderboard } from './leaderboard.js';
import { drawFish } from './fishRenderer.js';
import { drawScene, drawAngler } from './sceneRenderer.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let seed = shot ? 1234567 : (Date.now() % 2147483647);
function rand() { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }

const GEAR = [
  { key: 'rod', name: 'Rod', tiers: ['Bamboo Rod', 'Fiberglass Rod', 'Carbon Rod', 'Tournament Rod'], prices: [0, 650, 1600, 3800] },
  { key: 'reel', name: 'Reel', tiers: ['Hand Reel', 'Spinning Reel', 'Baitcaster', 'Pro Reel'], prices: [0, 550, 1400, 3200] },
  { key: 'line', name: 'Line', tiers: ['Nylon 8 lb', 'Braided 20 lb', 'Fluoro 30 lb', 'Titanium 50 lb'], prices: [0, 350, 900, 2100] },
  { key: 'bait', name: 'Bait', tiers: ['Worms', 'Shrimp Paste', 'Golden Dough', 'Live Minnow'], prices: [0, 450, 1100, 2600] },
  { key: 'fashion', name: 'Fashion', tiers: ['Classic Cap', 'Sunset Jacket', 'Neon Shades', 'Golden Angler Set'], prices: [0, 380, 950, 2400] },
  { key: 'boat', name: 'Boat', tiers: ['Jetty', 'Wooden Boat', 'Marsh Skiff', 'Golden Speedboat'], prices: [0, 1200, 3000, 7500] },
];

// The fight is won in the middle: below SWEET_LO the hook works loose and
// the fish escapes, above SWEET_HI the line strains and snaps. Dead centre
// (within PERFECT_BAND of 0.5) grades PERFECT; off-centre in the zone, GREAT.
const SWEET_LO = 0.35, SWEET_HI = 0.65, PERFECT_BAND = 0.04;
const S = {
  mode: 'idle', // idle | charging | waiting | bite | fight | caught | panel
  panel: null, day: 3, minutes: 380, coins: 1240, baitCount: 18,
  caughtToday: 7, kgToday: 6.4, coinsToday: 486, questTarget: 10,
  spot: 1, power: 0, powerDir: 1, bobber: null, biteAt: 0, biteWindow: 0,
  fish: null, tension: 0, stamina: 1, surge: 0, holding: false,
  slackTime: 0, strain: 0,
  log: {}, message: 'Hold SPACE to charge your cast', weather: 'clear',
  gear: { rod: 1, reel: 1, line: 0, bait: 1, fashion: 1, boat: 1 }, lastCatch: null, sound: true,
};
for (const sp of SPECIES) S.log[sp.id] = { count: 0, best: 0 };
Object.assign(S.log.gourami, { count: 6, best: 1.42 });
Object.assign(S.log.tilapia, { count: 9, best: 0.98 });
Object.assign(S.log.catfish, { count: 5, best: 2.1 });
Object.assign(S.log.snakehead, { count: 4, best: 2.67 });
Object.assign(S.log.climbing, { count: 3, best: 0.31 });
Object.assign(S.log.barb, { count: 7, best: 0.62 });
Object.assign(S.log.kissing, { count: 2, best: 0.44 });
Object.assign(S.log.pangasius, { count: 2, best: 3.4 });
Object.assign(S.log.giantsnake, { count: 1, best: 4.82 });

let audioCtx = null;
function beep(freq, dur, type) {
  if (!S.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.12, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* audio is optional */ }
}

function spotFromPower(p) { return p < 0.38 ? 0 : p < 0.72 ? 1 : 2; }
function cast() {
  if (S.baitCount <= 0) { S.message = 'Out of bait — buy a pack in the shop [B]'; return; }
  S.baitCount--;
  S.spot = spotFromPower(S.power);
  const dist = 0.34 + S.power * 0.56;
  S.bobber = { x: 330 + dist * 820, y: 452 + S.power * 46, splash: 1 };
  S.mode = 'waiting';
  S.biteAt = performance.now() + 1400 + rand() * 3200;
  S.message = 'Wait for the bobber to dip...';
  beep(520, 0.12, 'triangle');
}
function hookFish() {
  const sp = pickSpecies(rand, SPOTS[S.spot].id, S.gear.bait);
  const kg = rollWeight(rand, sp);
  S.fish = { sp, kg, x: S.bobber.x, y: S.bobber.y + 26, vx: 0 };
  S.tension = 0.5; S.stamina = 1; S.surge = 0; S.slackTime = 0; S.strain = 0;
  S.mode = 'fight';
  S.message = 'Hooked! Keep the tension in the MIDDLE';
  beep(880, 0.15, 'square');
}
function landFish() {
  const { sp, kg } = S.fish;
  const quote = sellQuote(sp, kg, S.day, S.gear.fashion);
  const value = quote.total; // today's sell value plus stated bonuses
  const isNew = S.log[sp.id].count === 0;
  S.log[sp.id].count++;
  S.log[sp.id].best = Math.max(S.log[sp.id].best, kg);
  S.coins += value; S.coinsToday += value;
  S.caughtToday++; S.kgToday = +(S.kgToday + kg).toFixed(1);
  S.lastCatch = { sp, kg, value, quote, isNew };
  S.mode = 'caught';
  S.message = 'SPACE to keep fishing';
  beep(1046, 0.25, 'triangle');
  save();
}
function loseFish(why) {
  S.mode = 'idle'; S.fish = null; S.bobber = null;
  S.message = why;
  beep(220, 0.3, 'sawtooth');
}
function save() {
  try { localStorage.setItem('marshlight-save', JSON.stringify({ coins: S.coins, log: S.log, gear: S.gear, day: S.day })); } catch (e) {}
}
function load() {
  if (shot) return;
  try {
    const d = JSON.parse(localStorage.getItem('marshlight-save') || 'null');
    if (d) { S.coins = d.coins; S.log = d.log; S.gear = d.gear; S.day = d.day; }
  } catch (e) {}
}
load();

const keys = {};
addEventListener('keydown', e => {
  if (e.repeat) return;
  keys[e.code] = true;
  if (e.code === 'Space') {
    e.preventDefault();
    if (S.mode === 'idle') { S.mode = 'charging'; S.power = 0; S.powerDir = 1; }
    else if (S.mode === 'bite') hookFish();
    else if (S.mode === 'caught') { S.mode = 'idle'; S.fish = null; S.bobber = null; }
    else if (S.mode === 'fight') S.holding = true;
  }
  if (e.code === 'KeyL') { S.panel = S.panel === 'log' ? null : 'log'; }
  if (e.code === 'KeyB') { S.panel = S.panel === 'shop' ? null : 'shop'; }
  if (e.code === 'KeyT') { S.panel = S.panel === 'rank' ? null : 'rank'; }
  if (e.code === 'KeyM') S.sound = !S.sound;
  if (S.panel === 'shop' && ['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7'].includes(e.code)) buy(e.code);
});
addEventListener('keyup', e => {
  keys[e.code] = false;
  if (e.code === 'Space') {
    if (S.mode === 'charging') cast();
    S.holding = false;
  }
});
canvas.addEventListener('pointerdown', () => {
  if (S.mode === 'idle') { S.mode = 'charging'; S.power = 0; S.powerDir = 1; }
  else if (S.mode === 'bite') hookFish();
  else if (S.mode === 'caught') { S.mode = 'idle'; S.fish = null; S.bobber = null; }
  else if (S.mode === 'fight') S.holding = true;
});
addEventListener('pointerup', () => {
  if (S.mode === 'charging') cast();
  S.holding = false;
});
function buy(code) {
  if (code === 'Digit7') {
    if (S.coins >= 45) { S.coins -= 45; S.baitCount += 12; S.message = 'Bait pack +12'; beep(740, 0.1); }
    return;
  }
  const g = GEAR[['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6'].indexOf(code)];
  const tier = S.gear[g.key];
  if (tier >= 3) { S.message = g.name + ' is maxed'; return; }
  const price = g.prices[tier + 1];
  if (S.coins < price) { S.message = 'Need ' + price + ' coins for ' + g.tiers[tier + 1]; return; }
  S.coins -= price; S.gear[g.key]++;
  S.message = 'Upgraded: ' + g.tiers[tier + 1];
  beep(980, 0.15, 'triangle'); save();
}

function update(dt, now) {
  if (S.mode === 'charging') {
    S.power += S.powerDir * dt * 0.85;
    if (S.power > 1) { S.power = 1; S.powerDir = -1; }
    if (S.power < 0) { S.power = 0; S.powerDir = 1; }
  }
  if (S.mode === 'waiting' && now > S.biteAt) {
    S.mode = 'bite'; S.biteWindow = now + 950;
    S.message = 'IT DIPS — press SPACE!';
    beep(1240, 0.1, 'square');
  }
  if (S.mode === 'bite' && now > S.biteWindow) loseFish('Too slow — it stole the bait');
  if (S.mode === 'fight' && S.fish) {
    const strength = 0.35 + S.fish.kg / 9;
    S.surge = Math.max(0, S.surge - dt);
    if (rand() < dt * 0.55) S.surge = 0.9 + rand() * 0.8;
    const reelPower = 0.5 + S.gear.reel * 0.14;
    // Holding pulls tension up, releasing lets it fall. Pulse to stay centred.
    if (S.holding) {
      S.tension += dt * (0.38 + strength * 0.42 + (S.surge > 0 ? 0.38 : 0)) / (1 + S.gear.line * 0.3);
    } else {
      S.tension -= dt * 0.55;
    }
    S.tension = Math.max(0, Math.min(1, S.tension));
    if (S.tension >= SWEET_LO && S.tension <= SWEET_HI) {
      // Sweet spot: the only zone that wears the fish down and gains line.
      // Dead centre (PERFECT) drains stamina half again as fast as GREAT.
      const perfect = Math.abs(S.tension - 0.5) <= PERFECT_BAND;
      S.stamina -= dt * 0.2 * reelPower * (perfect ? 1.5 : 1);
      S.fish.x -= dt * 58 * reelPower;
      S.slackTime = Math.max(0, S.slackTime - dt * 2);
      S.strain = Math.max(0, S.strain - dt * 1.5);
    } else if (S.tension < SWEET_LO) {
      // Too slack / pulled too early: no progress, the hook works loose.
      S.slackTime += dt;
      S.stamina = Math.min(1, S.stamina + dt * 0.05);
      S.fish.x += dt * (S.surge > 0 ? 70 : 30);
    } else {
      // Too hard: barely any progress while the line strains toward snapping.
      S.strain += dt * (S.tension - SWEET_HI) * 2.4;
      S.stamina -= dt * 0.04;
      S.fish.x -= dt * 14;
      S.slackTime = Math.max(0, S.slackTime - dt * 2);
    }
    S.fish.y = 478 + Math.sin(now / 240) * 9;
    if (S.tension >= 1 || S.strain >= 1) loseFish('SNAP! Too hard — the line broke');
    else if (S.slackTime > 2.2) loseFish('Too slack — it shook the hook free');
    else if (S.fish.x > 1240) loseFish('It ran into the reeds and shook free');
    else if (S.stamina <= 0 || S.fish.x < 360) landFish();
  }
  if (S.bobber && S.bobber.splash > 0) S.bobber.splash = Math.max(0, S.bobber.splash - dt * 1.4);
}

function panel(x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r || 14); ctx.fill();
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(x + 0.7, y + 0.7, w - 1.4, h - 1.4, r || 14); ctx.stroke();
  ctx.restore();
}
function text(str, x, y, size, color, align, weight) {
  ctx.font = (weight || 700) + ' ' + size + 'px system-ui, sans-serif';
  ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function clock() {
  const h = Math.floor(S.minutes / 60), m = S.minutes % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
function drawHud() {
  ctx.fillStyle = 'rgba(16,34,28,0.92)'; panel(10, 10, W - 20, 58, 14);
  text('MARSHLIGHT', 28, 32, 27, '#ffd166');
  text('Wild Catch', 28, 56, 14, '#bfe3cf', 'left', 600);
  text('Day ' + S.day, 330, 32, 24, '#ffffff');
  text('Dawn', 330, 56, 14, '#bfe3cf', 'left', 600);
  text(clock(), 470, 32, 24, '#ffffff');
  text(S.weather === 'rain' ? 'Rain' : 'Clear', 470, 56, 14, '#bfe3cf', 'left', 600);
  text(S.coins + ' coins', 610, 32, 24, '#ffd166');
  text('bait x' + S.baitCount, 610, 56, 14, '#bfe3cf', 'left', 600);
  text('Caught today: ' + S.caughtToday, 850, 32, 24, '#ffffff');
  text(S.kgToday.toFixed(1) + ' kg · ' + S.coinsToday + ' coins', 850, 56, 14, '#bfe3cf', 'left', 600);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(1218, 39, 15, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(1218 + Math.cos(a) * 20, 39 + Math.sin(a) * 20);
    ctx.lineTo(1218 + Math.cos(a) * 27, 39 + Math.sin(a) * 27);
    ctx.stroke();
  }
  // quest bar
  ctx.fillStyle = 'rgba(16,34,28,0.88)'; panel(10, 76, 470, 34, 10);
  text('QUEST: Catch ' + S.questTarget + ' fish today', 24, 93, 17, '#ffffff');
  ctx.fillStyle = '#274b3a'; panel(318, 84, 148, 18, 9);
  ctx.fillStyle = '#f2c14e'; panel(318, 84, 148 * Math.min(1, S.caughtToday / S.questTarget), 18, 9);
  text(S.caughtToday + '/' + S.questTarget + ' fish', 392, 94, 13, '#17352a', 'center', 800);
  // market ticker: today's top seller and the outfit bonus on every sale
  const hot = topSeller(S.day);
  ctx.fillStyle = 'rgba(16,34,28,0.88)'; panel(492, 76, 560, 34, 10);
  text('TOP SELLER', 508, 93, 15, '#ffd166');
  text(hot.species.name + ' · ' + hot.price + ' coins', 640, 93, 17, '#ffffff');
  text('+' + Math.min(15, S.gear.fashion * 5) + '% outfit', 1036, 93, 15, '#57cc7a', 'right', 800);
  // bottom buttons
  const btns = [['JOURNAL [L]', 14], ['SHOP [B]', 196], ['RANK [T]', 348], ['SOUND [M]', 500]];
  for (const [label, bx] of btns) {
    ctx.fillStyle = 'rgba(16,34,28,0.92)'; panel(bx, H - 58, 168, 44, 12);
    text(label, bx + 84, H - 35, 18, '#ffffff', 'center');
  }
  ctx.fillStyle = '#f59e42'; panel(W - 246, H - 58, 232, 44, 12);
  text('CAST [Space]', W - 130, H - 35, 21, '#2a1a08', 'center', 800);
  // message (the fight gauge carries its own status line instead)
  if (S.mode === 'fight') return;
  ctx.fillStyle = 'rgba(16,34,28,0.88)';
  const mw = ctx.measureText(S.message).width + 190;
  panel(W / 2 - mw / 2, H - 112, mw, 38, 19);
  text(S.message, W / 2, H - 92, 19, '#ffffff', 'center');
}
function drawPower() {
  if (S.mode !== 'charging') return;
  ctx.fillStyle = 'rgba(16,34,28,0.92)'; panel(430, 560, 420, 64, 14);
  text('CAST POWER', 640, 578, 16, '#bfe3cf', 'center');
  const zones = [['#7fb069', 0, 0.38, 'Reed Bay'], ['#f2c14e', 0.38, 0.72, 'Deep Channel'], ['#e2703a', 0.72, 1, 'Open Water']];
  for (const [color, a, b, label] of zones) {
    ctx.fillStyle = color; panel(452 + a * 376, 592, (b - a) * 376 - 4, 18, 6);
    text(label, 452 + (a + b) / 2 * 376, 601, 12, '#17352a', 'center', 800);
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  const px = 452 + S.power * 376;
  ctx.moveTo(px, 586); ctx.lineTo(px - 8, 574); ctx.lineTo(px + 8, 574); ctx.closePath(); ctx.fill();
}
function drawFight() {
  if (S.mode !== 'fight' || !S.fish) return;
  const inSweet = S.tension >= SWEET_LO && S.tension <= SWEET_HI;
  const perfect = Math.abs(S.tension - 0.5) <= PERFECT_BAND;
  const status = perfect ? 'PERFECT — DEAD CENTRE!'
    : inSweet ? 'GREAT — OPTIMAL TENSION'
    : S.tension < SWEET_LO ? 'TOO SLACK — IT ESCAPES!'
    : 'TOO HARD — THE LINE SNAPS!';
  // Bottom-centre gauge, symmetric zones: red 15 / yellow 20 / green 30 /
  // yellow 20 / red 15. The green middle is the sweet spot; a white needle
  // shows tension, dead centre grades PERFECT, off-centre GREAT.
  const gx = 250, gw = 780, gy = 536;
  ctx.fillStyle = 'rgba(16,34,28,0.94)'; panel(gx, gy, gw, 116, 16);
  text('LINE TENSION', gx + 24, gy + 24, 21, '#ffffff');
  text(status, gx + gw - 24, gy + 24, 20, perfect ? '#ffd166' : inSweet ? '#57cc7a' : '#ff8a7a', 'right', 800);
  const bx = gx + 24, bw = gw - 48, by = gy + 44, bh = 30;
  const zones = [
    [0, 0.15, '#e5484d', 'SNAP'],
    [0.15, SWEET_LO, '#f2c14e', 'SLACK'],
    [SWEET_LO, SWEET_HI, '#57cc7a', 'OPTIMAL'],
    [SWEET_HI, 0.85, '#f2c14e', 'STRAIN'],
    [0.85, 1, '#e5484d', 'SNAP'],
  ];
  for (const [a, b, color, label] of zones) {
    ctx.fillStyle = color;
    ctx.fillRect(bx + a * bw + 1, by, (b - a) * bw - 2, bh);
    if (label === 'OPTIMAL') {
      text('OPTIMAL', bx + 0.5 * bw - 14, by + bh / 2 + 1, 16, '#10221c', 'right', 800);
      text('TENSION', bx + 0.5 * bw + 14, by + bh / 2 + 1, 16, '#10221c', 'left', 800);
    } else {
      text(label, bx + (a + b) / 2 * bw, by + bh / 2 + 1, 15, '#10221c', 'center', 800);
    }
  }
  // gold band marking the PERFECT dead-centre window inside the green
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(bx + (0.5 - PERFECT_BAND) * bw, by, PERFECT_BAND * 2 * bw, 6);
  // white needle with a dark outline, triangle marker above the bar
  const px = bx + Math.min(1, Math.max(0, S.tension)) * bw;
  ctx.fillStyle = '#10221c'; ctx.fillRect(px - 4, by - 6, 8, bh + 12);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(px - 2, by - 6, 4, bh + 12);
  ctx.beginPath();
  ctx.moveTo(px, by - 8); ctx.lineTo(px - 9, by - 20); ctx.lineTo(px + 9, by - 20); ctx.closePath();
  ctx.fillStyle = perfect ? '#ffd166' : inSweet ? '#57cc7a' : '#ff8a7a'; ctx.fill();
  text('Fish stamina', bx, gy + 96, 17, '#bfe3cf');
  ctx.fillStyle = '#274b3a'; panel(bx + 132, gy + 88, 320, 16, 8);
  ctx.fillStyle = '#57cc7a'; panel(bx + 132, gy + 88, 320 * Math.max(0, S.stamina), 16, 8);
  text(Math.round(Math.max(0, S.stamina) * 100) + '%', bx + 464, gy + 96, 16, '#ffffff');
  text('slack escapes · hard snaps', gx + gw - 24, gy + 96, 14, '#bfe3cf', 'right', 600);
}
function drawCoinRain(t) {
  // A short shower of coins around the catch card only — a reward cue,
  // not a coin machine. Fixed pattern offset by time: screenshot mode
  // (fixed t) renders identically.
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    const x = 640 + side * (372 + (i % 3) * 34);
    const y = 140 + ((i * 83 + t * 150) % 440);
    const r = 13 + (i % 3) * 4, squash = Math.abs(Math.sin(t * 4 + i));
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.ellipse(x, y, r * (0.35 + squash * 0.65), r, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#b97e14'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.45 * (0.35 + squash * 0.65), r * 0.45, 0, 0, 7); ctx.stroke();
  }
}
function drawCatchCard(t) {
  if (S.mode !== 'caught' || !S.lastCatch) return;
  const { sp, kg, isNew } = S.lastCatch;
  const quote = S.lastCatch.quote || sellQuote(sp, kg, S.day, S.gear.fashion);
  ctx.fillStyle = 'rgba(10,26,20,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#17352a'; panel(290, 118, 700, 464, 22);
  ctx.strokeStyle = RARITY[sp.rarity].color; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(290, 118, 700, 464, 22); ctx.stroke();
  text(isNew ? 'NEW SPECIES!' : 'CAUGHT!', 640, 162, 44, '#ffd166', 'center', 800);
  // the fish close up, still in its water: surface band, splash rings
  // and droplets tie it to the marsh instead of floating like a sticker
  ctx.save();
  ctx.beginPath(); ctx.roundRect(318, 194, 644, 208, 16); ctx.clip();
  const water = ctx.createLinearGradient(0, 194, 0, 402);
  water.addColorStop(0, '#2e6f63'); water.addColorStop(1, '#173f38');
  ctx.fillStyle = water; ctx.fillRect(318, 194, 644, 208);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.ellipse(640, 356 + i * 4, 190 + i * 52, 13 + i * 5, 0, 0, 7); ctx.stroke();
  }
  drawFish(ctx, sp, 640, 304, 560, false);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 12; i++) {
    const sx = 640 - 210 + ((i * 41) % 420);
    const sy = 252 - ((i * 23) % 36);
    ctx.beginPath(); ctx.arc(sx, sy, 3 + (i % 3), 0, 7); ctx.fill();
  }
  ctx.restore();
  text(sp.name, 640, 442, 40, '#ffffff', 'center', 800);
  text(sp.latin + ' · ' + SPOTS.find(s => s.id === sp.spot).name, 640, 466, 17, '#bfe3cf', 'center', 600);
  text(kg.toFixed(2) + ' kg', 428, 504, 26, '#ffffff', 'center');
  ctx.fillStyle = RARITY[sp.rarity].color;
  panel(552, 486, 176, 36, 18);
  text(sp.rarity.toUpperCase(), 640, 505, 17, '#10221c', 'center', 800);
  text('+' + quote.total + ' coins', 852, 504, 26, '#ffd166', 'center', 800);
  const bonusBits = [];
  if (quote.trophyPct) bonusBits.push('trophy +' + quote.trophyPct + '%');
  if (quote.outfitPct) bonusBits.push('outfit +' + quote.outfitPct + '%');
  text('Sell value ' + quote.base + ' coins' + (bonusBits.length ? ' · ' + bonusBits.join(' · ') : ''),
    640, 542, 17, '#bfe3cf', 'center', 600);
}
const JOURNAL_HINTS = {
  gourami: 'loves Shrimp Paste at dawn', tilapia: 'easy on Worms, all day',
  catfish: 'bottom feeder, night bite', snakehead: 'ambushes near the reeds',
  giantsnake: 'surges hard — pulse the reel', pangasius: 'runs deep, steady pull',
  climbing: 'tiny but stubborn', barb: 'surface schools, quick dip',
  featherback: 'long cast, Golden Dough', arowana: 'dawn only, Live Minnow',
  kissing: 'shy — wait for the second dip', glasscat: 'secret: still water, no splash',
};
function drawLeaderboard() {
  // Local daily board under journal + shop: top five anglers by coins
  // earned today, player card highlighted wherever it ranks.
  const board = leaderboard(S.day, { fish: S.caughtToday, kg: S.kgToday, coins: S.coinsToday });
  const me = board.find(e => e.isPlayer);
  const shown = board.slice(0, 5);
  if (!shown.includes(me)) shown[4] = me;
  ctx.fillStyle = 'rgba(16,34,28,0.96)'; panel(120, 488, 1040, 112, 18);
  text('LEADERBOARD', 146, 512, 24, '#ffd166');
  text('LOCAL · TODAY · BY COINS', 340, 512, 14, '#bfe3cf', 'left', 700);
  text('You are #' + me.rank + ' of ' + board.length, 1134, 512, 17, '#57cc7a', 'right', 800);
  const medals = ['#ffd166', '#d7e3ea', '#e8a06a'];
  shown.forEach((e, i) => {
    const x = 146 + i * 202, y = 528;
    ctx.fillStyle = e.isPlayer ? 'rgba(87,204,122,0.22)' : 'rgba(255,255,255,0.07)';
    panel(x, y, 190, 60, 12);
    ctx.strokeStyle = e.isPlayer ? '#57cc7a' : (medals[e.rank - 1] || 'rgba(255,255,255,0.18)');
    ctx.lineWidth = e.isPlayer ? 3 : 2;
    ctx.beginPath(); ctx.roundRect(x, y, 190, 60, 12); ctx.stroke();
    ctx.fillStyle = medals[e.rank - 1] || '#3a5a4a';
    ctx.beginPath(); ctx.arc(x + 26, y + 30, 17, 0, 7); ctx.fill();
    text('#' + e.rank, x + 26, y + 31, 16, '#10221c', 'center', 800);
    text(e.isPlayer ? 'YOU' : e.name, x + 52, y + 18, 19, e.isPlayer ? '#57cc7a' : '#ffffff', 'left', 800);
    text(e.fish + ' fish · ' + e.kg.toFixed(1) + ' kg', x + 52, y + 39, 13.5, '#bfe3cf', 'left', 600);
    text(e.coins + ' coins', x + 180, y + 18, 16, '#ffd166', 'right', 800);
  });
}
function drawPanels() {
  if (!S.panel) return;
  const found = SPECIES.filter(sp => S.log[sp.id].count > 0).length;
  // Discovery Journal: rarity, habitat, hint and record for every species,
  // silhouette until found; sell value in coins with the outfit bonus.
  ctx.fillStyle = 'rgba(16,34,28,0.96)'; panel(120, 122, 520, 354, 18);
  text('DISCOVERY JOURNAL', 146, 148, 24, '#ffd166');
  text(found + '/' + SPECIES.length + ' discovered', 614, 148, 15, '#bfe3cf', 'right', 600);
  SPECIES.forEach((sp, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 146 + col * 258, y = 166 + row * 47;
    const entry = S.log[sp.id];
    const spotName = SPOTS.find(s => s.id === sp.spot).name;
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; panel(x, y, 246, 42, 10);
    ctx.strokeStyle = RARITY[sp.rarity].color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, 246, 42, 10); ctx.stroke();
    if (entry.count > 0) {
      drawFish(ctx, sp, x + 38, y + 21, 66, false);
      text(sp.name, x + 80, y + 11, 14.5, '#ffffff');
      text(sp.rarity.toUpperCase() + ' · ' + spotName, x + 80, y + 26, 10.5, RARITY[sp.rarity].color, 'left', 800);
      text('best ' + entry.best.toFixed(2) + ' kg · x' + entry.count, x + 80, y + 38, 11, '#bfe3cf', 'left', 600);
      text('sell ' + marketPrice(sp, S.day) + 'c', x + 238, y + 38, 12.5, '#ffd166', 'right', 800);
    } else {
      drawFish(ctx, sp, x + 38, y + 21, 66, false, 0.16); // silhouette
      text('???', x + 38, y + 21, 17, '#7d9b8a', 'center', 800);
      text(sp.rarity.toUpperCase() + ' · ' + spotName, x + 80, y + 11, 11.5, RARITY[sp.rarity].color, 'left', 800);
      text(JOURNAL_HINTS[sp.id], x + 80, y + 25, 11, '#bfe3cf', 'left', 600);
      text('sell ' + marketPrice(sp, S.day) + 'c', x + 80, y + 38, 11.5, '#ffd166', 'left', 800);
    }
  });
  text('Sell value in coins · outfit bonus +' + Math.min(15, S.gear.fashion * 5) + '% on every catch',
    380, 462, 13, '#bfe3cf', 'center', 600);
  ctx.fillStyle = 'rgba(16,34,28,0.96)'; panel(668, 122, 492, 354, 18);
  text('JETTY SHOP', 694, 148, 24, '#ffd166');
  text(S.coins + ' coins', 1134, 148, 19, '#ffffff', 'right');
  GEAR.forEach((g, i) => {
    const y = 166 + i * 41, tier = S.gear[g.key];
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; panel(694, y, 440, 36, 10);
    for (let d = 0; d < 4; d++) {
      ctx.fillStyle = d <= tier ? '#f2c14e' : '#3a5a4a';
      ctx.beginPath(); ctx.arc(714 + d * 22, y + 11, 5.5, 0, 7); ctx.fill();
    }
    text(g.name + ': ' + g.tiers[tier], 714, y + 27, 16, '#ffffff');
    if (tier < 3) {
      text('Next: ' + g.tiers[tier + 1], 1134, y + 11, 12.5, '#bfe3cf', 'right', 600);
      ctx.fillStyle = S.coins >= g.prices[tier + 1] ? '#f59e42' : '#5a6b62';
      panel(1046, y + 17, 88, 19, 8);
      text('[' + (i + 1) + '] ' + g.prices[tier + 1] + 'c', 1090, y + 27, 13.5, '#2a1a08', 'center', 800);
    } else text('MAX', 1134, y + 19, 15, '#ffd166', 'right', 800);
  });
  const by = 166 + 6 * 41;
  ctx.fillStyle = 'rgba(255,255,255,0.07)'; panel(694, by, 440, 36, 10);
  text('Bait pack x12 (you have ' + S.baitCount + ')', 714, by + 13, 16, '#ffffff');
  text('One bait per cast. No bait, no fishing.', 714, by + 29, 12, '#bfe3cf', 'left', 600);
  ctx.fillStyle = '#f59e42'; panel(1046, by + 5, 88, 26, 8);
  text('[7] 45c', 1090, by + 19, 15, '#2a1a08', 'center', 800);
  text('Today: ' + S.caughtToday + ' fish · ' + S.kgToday.toFixed(1) + ' kg · ' + S.coinsToday + ' coins', 914, 462, 13.5, '#bfe3cf', 'center', 600);
  drawLeaderboard();
}

function draw(now) {
  const t = shot ? 2.4 : now / 1000;
  drawScene(ctx, W, H, t, S.weather, S.gear.boat);
  const rodTip = { x: 430, y: 300 };
  if (S.mode === 'charging') rodTip.y = 300 - S.power * 60;
  if (S.mode === 'fight') { rodTip.x = 470; rodTip.y = 330 + S.tension * 40; }
  drawAngler(ctx, H, rodTip, S.mode === 'fight' ? 0.06 : 0, S.gear.fashion);
  // ambient fish shadows in the water
  if (S.mode !== 'fight') {
    drawFish(ctx, SPECIES[3], 880 + Math.sin(t * 0.7) * 26, 530, 380, false, 0.45);
    drawFish(ctx, SPECIES[5], 600 - Math.sin(t * 0.5) * 20, 600, 260, true, 0.32);
  }
  // line + bobber / fish
  const target = S.fish && (S.mode === 'fight')
    ? { x: S.fish.x + 150, y: S.fish.y - 6 }
    : S.bobber ? { x: S.bobber.x, y: S.bobber.y + (S.mode === 'bite' ? 12 : Math.sin(t * 3) * 3) } : null;
  if (target) {
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = S.mode === 'fight' ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(rodTip.x, rodTip.y);
    const sag = S.mode === 'fight' ? 14 : 66;
    ctx.quadraticCurveTo((rodTip.x + target.x) / 2, Math.max(rodTip.y, target.y) + sag, target.x, target.y);
    ctx.stroke();
  }
  if (S.bobber && S.mode !== 'fight' && S.mode !== 'caught') {
    const by = S.bobber.y + (S.mode === 'bite' ? 12 : Math.sin(t * 3) * 3);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(S.bobber.x, S.bobber.y + 8, 34 + Math.sin(t * 3) * 6, 6, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#e5484d';
    ctx.beginPath(); ctx.arc(S.bobber.x, by, 16, 3.14, 0); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(S.bobber.x, by, 16, 0, 3.14); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.fillRect(S.bobber.x - 3, by - 34, 6, 20);
    ctx.fillStyle = 'rgba(16,34,28,0.88)'; panel(S.bobber.x - 110, by - 86, 220, 38, 19);
    text(SPOTS[S.spot].name.toUpperCase(), S.bobber.x, by - 66, 19, '#ffd166', 'center', 800);
  }
  if (S.fish && S.mode === 'fight') {
    const len = 310 + S.fish.kg * 34;
    // splash rings around the fighting fish, body breaking the surface
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.ellipse(S.fish.x, S.fish.y + 34, len * 0.34 + i * 26, 10 + i * 5, 0, 0, 7); ctx.stroke();
    }
    drawFish(ctx, S.fish.sp, S.fish.x, S.fish.y, len, false);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 14; i++) {
      const sx = S.fish.x - len * 0.4 + ((i * 47) % Math.round(len * 0.8));
      const sy = S.fish.y - 18 - ((i * 29) % 42);
      ctx.beginPath(); ctx.arc(sx, sy, 3 + (i % 3), 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(16,34,28,0.88)'; panel(S.fish.x - 190, S.fish.y - 132, 380, 44, 22);
    text(S.fish.sp.name + ' · ' + S.fish.kg.toFixed(2) + ' kg', S.fish.x, S.fish.y - 109, 27, '#ffffff', 'center', 800);
  }
  drawHud();
  drawPower();
  drawFight();
  drawPanels();
  drawCatchCard(t);
  if (S.mode === 'caught') drawCoinRain(t);
}

// deterministic screenshot states
if (shot === '1') {
  // COVER: the fight itself — big fish on the line, needle dead centre.
  S.mode = 'fight'; S.minutes = 429; S.weather = 'clear';
  S.fish = { sp: SPECIES[4], kg: 4.82, x: 945, y: 462, vx: 0 };
  S.tension = 0.5; S.stamina = 0.46; S.surge = 0;
  S.message = 'Keep tension in the middle — slack escapes, hard snaps';
}
if (shot === '2') {
  S.mode = 'waiting'; S.spot = 1;
  S.bobber = { x: 790, y: 470, splash: 0 };
  S.message = 'Wait for the bobber to dip...';
}
if (shot === '3') {
  S.mode = 'caught'; S.caughtToday = 8; S.coins = 1628; S.kgToday = 8.1; S.coinsToday = 674;
  S.lastCatch = { sp: SPECIES[3], kg: 1.74, value: 287, isNew: true };
  S.message = 'SPACE to keep fishing';
}
if (shot === '4') {
  S.panel = 'shop'; S.day = 4; S.minutes = 491; S.caughtToday = 9;
  S.kgToday = 11.3; S.coinsToday = 1246; S.questTarget = 12; S.weather = 'rain';
  S.message = 'Journal, shop + local leaderboard — top today wins';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) update(dt, now);
  draw(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
