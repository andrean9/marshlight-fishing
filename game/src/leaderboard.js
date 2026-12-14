// Marshlight local leaderboard — today's catch and coin ranking against
// the marsh's regular anglers. Fully local and deterministic: the same
// day always produces the same rivals, no network, no fake online board.
// Rivals reset every dawn; the player entry is the real session totals.

// Regulars of the marsh. Skill scales their daily catch; the day hash
// below jitters each one so the board moves without any randomness leak.
const RIVALS = [
  { name: 'Wren', skill: 1.18 },
  { name: 'Milo', skill: 1.05 },
  { name: 'Sana', skill: 0.96 },
  { name: 'Theo', skill: 0.88 },
  { name: 'Ivy', skill: 0.79 },
  { name: 'Juno', skill: 0.70 },
  { name: 'Pell', skill: 0.61 },
];

// Integer hash of (day, rival index) -> stable value in [0, 1).
function dayHash(day, i) {
  let h = (day * 374761393 + i * 668265263) >>> 0;
  h = ((h ^ (h >> 13)) * 1274126177) >>> 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

function rivalDay(day, i) {
  const r = RIVALS[i];
  const fish = Math.max(2, Math.round((5 + dayHash(day, i) * 8) * r.skill));
  const kg = +(fish * (0.9 + dayHash(day, i + 31) * 0.9) * r.skill).toFixed(1);
  const coins = Math.round(fish * (105 + dayHash(day, i + 57) * 85) * r.skill);
  return { name: r.name, fish, kg, coins, isPlayer: false };
}

// Ranked board for a day: rivals plus the player's real totals, sorted by
// coins earned today, then fish caught, then name for a stable order.
export function leaderboard(day, player) {
  const entries = RIVALS.map((_, i) => rivalDay(day, i));
  entries.push({
    name: 'You', fish: player.fish, kg: player.kg,
    coins: player.coins, isPlayer: true,
  });
  entries.sort((a, b) =>
    b.coins - a.coins || b.fish - a.fish || a.name.localeCompare(b.name));
  entries.forEach((e, i) => { e.rank = i + 1; });
  return entries;
}

export function playerRank(day, player) {
  return leaderboard(day, player).find(e => e.isPlayer).rank;
}
