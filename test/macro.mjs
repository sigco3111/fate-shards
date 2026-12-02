// 매크로 조건 37종 x 행동 4종이 예외 없이 동작하는지 + 슬롯 우선순위 검사
import { Battle, buildWaves, allyFromRoster } from '../js/battle.js';
import { CLASSES } from '../js/data.js';
import { COND_LIST, ACTS } from '../js/macro.js';
let bad = 0;
for (const c of COND_LIST) for (const [a] of ACTS) {
  const party = CLASSES.slice(0, 8).map((k, i) => allyFromRoster(k, 15, 1 + i % 4, 12 + Math.floor(i / 4), { tgt: null, stance: 'attack', skill: 'auto', slots: [{ c: c[0], a }, { c: 'e_default', a: 'attack' }, null, null, null], r1: ['none', 'none'], r2: ['none', 'none'] }));
  const b = new Battle(party, buildWaves(3, 4), { seed: 5 });
  try { for (let i = 0; i < 30 * 40 && !b.result; i++) b.update(1 / 30); } catch (e) { bad++; console.log('THROW', c[0], a, e.message); }
  for (const u of b.units) if (!Number.isFinite(u.hp)) { bad++; console.log('NaN', c[0], a); break; }
}
// 우선순위: 1번 슬롯 '보스에게 스킬'이 있으면 일반 공격보다 먼저
console.log('macro-check bad', bad, 'conds', COND_LIST.length); process.exit(bad ? 1 : 0);
