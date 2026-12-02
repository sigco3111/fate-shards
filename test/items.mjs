// 장비 효과/드랍 검사
import { Battle, buildWaves, allyFromRoster } from '../js/battle.js';
import { CLASSES } from '../js/data.js';
import { rollItem, CHARMS, itemName, itemDesc } from '../js/items.js';
let bad = 0, seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let t = 1; t <= 7; t++) for (const s of ['w', 'a', 'c']) for (let i = 0; i < 20; i++) { const it = rollItem(t, s, rnd); if (!itemName(it) || /NaN|undefined/.test(itemDesc(it))) { bad++; console.log('BAD item', it); } }
for (const ck of CHARMS) {
  const items = [rollItem(5, 'w', rnd), rollItem(5, 'a', rnd), { ...rollItem(5, 'c', rnd), k: ck.k, v: ck.v(5) }];
  const party = CLASSES.slice(0, 8).map((c, i) => allyFromRoster(c, 20, 1 + i % 4, 12 + Math.floor(i / 4), null, null, items));
  const b = new Battle(party, buildWaves(4, 3), { seed: 3 });
  for (let i = 0; i < 30 * 40 && !b.result; i++) b.update(1 / 30);
  for (const u of b.units) for (const k of ['hp', 'atk', 'mag', 'def', 'speed', 'crit']) if (!Number.isFinite(u[k])) { bad++; console.log('NaN', ck.k, u.ko, k); }
}
console.log('items bad', bad); process.exit(bad ? 1 : 0);
