// 2번째 스킬 + 계승 스킬 시전 검사
import { Battle, buildWaves, allyFromRoster } from '../js/battle.js';
import { CLASSES, skillsFor } from '../js/data.js';
let bad = 0;
const owned = Object.fromEntries(CLASSES.map(c => [c.id, 30]));
for (const c of CLASSES) {
  const sk = skillsFor(c, owned);
  const mac = { tgt: null, stance: 'attack', skill: 'auto', slots: [{ c: 'e_default', a: 'skill2' }, { c: 'e_default', a: 'skill3' }, { c: 'a_any', a: 'skill2' }, { c: 'e_default', a: 'attack' }, null], r1: ['none', 'none'], r2: ['none', 'none'] };
  const u = allyFromRoster(c, 20, 3, 5, mac, sk);
  const allies = [u, allyFromRoster(CLASSES.find(x => x.id === 'lm-hk'), 20, 4, 5, null), allyFromRoster(CLASSES.find(x => x.id === 'lm-wz'), 20, 2, 6, null)];
  const b = new Battle(allies, buildWaves(3, 7), { seed: 7 }); let casts = 0; const last = sk.map(() => 0); let t = 0;
  while (!b.result && t < 120) { b.update(1 / 30); t += 1 / 30; u.skl.forEach((e, i) => { if (i > 0 && e.cd > last[i] + 0.5) casts++; last[i] = e.cd; }); }
  const ok = casts > 0; if (!ok) { bad++; console.log('NO CAST', c.ko, sk.map(s => s.n).join('/')); }
}
console.log('skills2 bad', bad); process.exit(bad ? 1 : 0);
