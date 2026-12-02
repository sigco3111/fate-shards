import { Battle, buildArena, allyFromRoster } from '../js/battle.js';
import { CLASSES } from '../js/data.js';
let bad = 0;
for (const rank of [0, 3, 8]) for (const seed of [1, 2]) {
  const info = buildArena(rank, 30, seed); const al = CLASSES.slice(0, 8).map((c, i) => allyFromRoster(c, 30, 1 + (i % 4), 12 + (i >> 2), null, null, []));
  const b = new Battle(al, info, { seed }); for (let i = 0; i < 30 * 90 && !b.result; i++) b.update(1 / 30);
  const nan = b.units.some(u => !Number.isFinite(u.hp)); if (nan) bad++; console.log(rank, seed, info.waves[0].length, b.result, Math.round(b.t));
}
console.log('arena bad', bad); process.exit(bad ? 1 : 0);
