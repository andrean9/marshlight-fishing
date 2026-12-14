// Marshlight fish market: each species has a daily sell value in coins,
// set by a seeded hash so the same day always quotes the same price.
// A catch earns that sell value plus clear bonuses: a trophy-size fish
// and the angler's outfit each add a stated percentage. No crossed-out
// prices, no real money — the quote shows exactly why it pays what it pays.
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

// Daily sell value per species: 0.55x .. 1.95x of its base coin price.
export function marketPrice(species, day) {
  return Math.max(5, Math.round(species.base * (0.55 + hash(species.id + '@' + day) * 1.4)));
}

// Full quote for one catch: base sell value scaled by weight, plus a
// trophy bonus for a near-record fish and an outfit bonus from fashion.
export function sellQuote(species, kg, day, fashionTier) {
  const weightFactor = 0.55 + kg / species.maxKg * 1.5;
  const base = Math.round(marketPrice(species, day) * weightFactor);
  const trophyPct = kg >= species.maxKg * 0.75 ? 25 : kg >= species.maxKg * 0.55 ? 10 : 0;
  const outfitPct = Math.min(15, (fashionTier || 0) * 5);
  const bonusPct = trophyPct + outfitPct;
  const bonus = Math.round(base * bonusPct / 100);
  return { base, trophyPct, outfitPct, bonusPct, bonus, total: base + bonus };
}

// Today's most valuable species, for the HUD ticker.
export function topSeller(day) {
  return SPECIES
    .map(sp => ({ species: sp, price: marketPrice(sp, day) }))
    .reduce((a, b) => b.price > a.price ? b : a);
}
