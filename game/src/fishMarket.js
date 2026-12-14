// Marshlight fish market: every species has a daily coin price that moves
// up or down. Prices are deterministic per day (seeded hash), so the same
// day always shows the same BEFORE -> AFTER board, and a catch sold today
// earns today's price. Coins only — never real money.
import { SPECIES } from './speciesCatalog.js';

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 16; h = Math.imul(h, 2246822519); // avalanche: adjacent days decorrelate
  h ^= h >>> 13; h = Math.imul(h, 3266489917); h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

// Daily multiplier 0.55x .. 1.95x of the species base price.
export function marketMultiplier(species, day) {
  return 0.55 + hash(species.id + '@' + day) * 1.4;
}
export function marketPrice(species, day) {
  return Math.max(5, Math.round(species.base * marketMultiplier(species, day)));
}
// Board row: yesterday's price -> today's price, with signed percent move.
export function marketRow(species, day) {
  const before = marketPrice(species, day - 1);
  const after = marketPrice(species, day);
  const pct = Math.round((after - before) / before * 100);
  return { species, before, after, pct, up: after >= before };
}
export function marketBoard(day) {
  return SPECIES.map(sp => marketRow(sp, day));
}
// The day's biggest mover, for the HUD ticker.
export function hottestMover(day) {
  return marketBoard(day).reduce((a, b) => Math.abs(b.pct) > Math.abs(a.pct) ? b : a);
}
// What a caught fish sells for at today's market price.
export function saleValue(species, kg, day) {
  const weightFactor = 0.55 + kg / species.maxKg * 1.5;
  return Math.round(marketPrice(species, day) * weightFactor);
}
