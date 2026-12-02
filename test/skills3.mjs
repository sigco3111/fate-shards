// 3번째 스킬(디버프/지뢰/불 타일/공명 모으기/탐색 포함) 시전 검사
import { Battle, allyFromRoster } from '../js/battle.js';
import { CLASSES, skillsFor } from '../js/data.js';
let bad = 0;
for (const c of CLASSES) {
  const sk = skillsFor(c, {}).slice(0, 3);
  const mac = { tgt: null, stance: 'attack', skill: 'auto', slots: [{ c: 'e_default', a: 'skill3' }, { c: 'a_any', a: 'skill3' }, { c: 'e_default', a: 'attack' }, null, null], r1: ['none', 'none'], r2: ['none', 'none'] };
  const u = allyFromRoster(c, 20, 3, 5, mac, sk);
  const tank = allyFromRoster(CLASSES.find(x => x.id === 'lm-hk'), 20, 4, 5, null);
  const waves = [[{ kind: 'orc', boss: 0 }, { kind: 'stalker', boss: 0 }, { kind: 'orc', boss: 0 }, { kind: 'goblin', boss: 0 }]];
  const b = new Battle([u, tank], { waves, p: 30, boss: false }, { seed: 9 }); let casts = 0, last = 0, sawTile = false;
  for (let i = 0; i < 30 * 90 && !b.result; i++) { b.update(1 / 30); if (u.skl[2].cd > last + 0.5) casts++; last = u.skl[2].cd; if (b.tiles.length) sawTile = true; }
  if (!casts) { bad++; console.log('NO CAST', c.ko, sk[2].n, sk[2].k); }
  if (!Number.isFinite(b.reson) || !Number.isFinite(u.hp)) { bad++; console.log('NaN', c.ko); }
  if (['mine', 'firetile'].includes(sk[2].k) && !sawTile) { bad++; console.log('no tile', c.ko); }
}
console.log('skills3 bad', bad); process.exit(bad ? 1 : 0);
