// Marshlight species: swamp fish with English names, each with its own silhouette.
export const SPECIES = [
  { id:'gourami', name:'Giant Gourami', latin:'Osphronemus goramy', rarity:'Common', base:42, minKg:0.2, maxKg:2.4, body:'#7fae8e', belly:'#d9e8c8', fin:'#4c7a5c', shape:'deep', spot:'reed' },
  { id:'tilapia', name:'Nile Tilapia', latin:'Oreochromis niloticus', rarity:'Common', base:36, minKg:0.15, maxKg:1.6, body:'#8aa3a8', belly:'#e3e0c8', fin:'#5b7d84', shape:'deep', spot:'reed' },
  { id:'catfish', name:'Walking Catfish', latin:'Clarias batrachus', rarity:'Common', base:48, minKg:0.3, maxKg:2.8, body:'#5d6b73', belly:'#c9cfc4', fin:'#3e4a50', shape:'catfish', spot:'reed' },
  { id:'snakehead', name:'Striped Snakehead', latin:'Channa striata', rarity:'Rare', base:120, minKg:0.6, maxKg:4.2, body:'#6d7f4a', belly:'#e6dfae', fin:'#47542c', shape:'snakehead', spot:'channel' },
  { id:'giantsnake', name:'Giant Snakehead', latin:'Channa micropeltes', rarity:'Epic', base:340, minKg:1.8, maxKg:8.5, body:'#54683e', belly:'#f0d9a0', fin:'#33401f', shape:'snakehead', spot:'channel' },
  { id:'pangasius', name:'Iridescent Shark', latin:'Pangasianodon hypophthalmus', rarity:'Rare', base:110, minKg:0.8, maxKg:5.0, body:'#93a7b8', belly:'#f2f0e2', fin:'#64798c', shape:'shark', spot:'channel' },
  { id:'climbing', name:'Climbing Perch', latin:'Anabas testudineus', rarity:'Common', base:30, minKg:0.08, maxKg:0.5, body:'#a08b5a', belly:'#ead9ac', fin:'#77653c', shape:'deep', spot:'reed' },
  { id:'barb', name:'Silver Barb', latin:'Barbonymus gonionotus', rarity:'Common', base:34, minKg:0.1, maxKg:0.9, body:'#b9c4c2', belly:'#f6f2dc', fin:'#84938f', shape:'slim', spot:'open' },
  { id:'featherback', name:'Clown Featherback', latin:'Chitala ornata', rarity:'Epic', base:310, minKg:0.9, maxKg:4.6, body:'#c7cdd0', belly:'#fbf6e4', fin:'#8b979c', shape:'feather', spot:'open' },
  { id:'arowana', name:'Green Arowana', latin:'Scleropages formosus', rarity:'Legendary', base:900, minKg:1.2, maxKg:3.8, body:'#7d9b57', belly:'#f4e3a1', fin:'#55703a', shape:'arowana', spot:'open' },
  { id:'kissing', name:'Kissing Gourami', latin:'Helostoma temminckii', rarity:'Rare', base:85, minKg:0.15, maxKg:0.8, body:'#c9a9a0', belly:'#f7e8d8', fin:'#9c7a70', shape:'deep', spot:'reed' },
  { id:'glasscat', name:'Glass Catfish', latin:'Kryptopterus vitreolus', rarity:'Secret', base:1500, minKg:0.05, maxKg:0.35, body:'#cfd8d2', belly:'#ffffff', fin:'#a7b5ad', shape:'catfish', spot:'open' },
];
// Five rarity tiers, each with its own colour used across the catch card,
// the catalog and the tension reward. Prices are in coins, never real money.
export const RARITY = {
  Common:    { color:'#9fb8a8', weight:40 },
  Rare:      { color:'#57b6ff', weight:18 },
  Epic:      { color:'#b388ff', weight:7 },
  Legendary: { color:'#ffd166', weight:2 },
  Secret:    { color:'#ff6ec7', weight:1 },
};
export const SPOTS = [
  { id:'reed', name:'Reed Bay', hint:'short cast, gentle fish' },
  { id:'channel', name:'Deep Channel', hint:'mid cast, strong fighters' },
  { id:'open', name:'Open Water', hint:'long cast, rare giants' },
];
export function pickSpecies(rand, spotId, baitTier) {
  const pool = SPECIES.filter(s => s.spot === spotId);
  const weights = pool.map(s => {
    let w = RARITY[s.rarity].weight;
    if (baitTier >= 2 && ['Epic','Legendary','Secret'].includes(s.rarity)) w *= 2.2;
    return w;
  });
  let roll = rand() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) return pool[i]; }
  return pool[0];
}
export function rollWeight(rand, species) {
  const t = Math.pow(rand(), 1.6);
  return +(species.minKg + t * (species.maxKg - species.minKg)).toFixed(2);
}
export function catchValue(species, kg) {
  return Math.round(species.base * (0.55 + kg / species.maxKg * 1.5));
}
