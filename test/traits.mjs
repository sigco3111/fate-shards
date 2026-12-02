// 적 특성 검사: 모든 변종이 스폰/전투/NaN 없이 동작, 특성 효과 확인
import { Battle, buildWaves, allyFromRoster, enemyUnit } from '../js/battle.js';
import { CLASSES, ENEMY } from '../js/data.js';
let bad = 0;
const vars = Object.keys(ENEMY).filter(k => ENEMY[k].tr);
console.log('enemy kinds', Object.keys(ENEMY).length, 'trait variants', vars.length);
for (const k of vars) {
  const party = CLASSES.slice(0, 8).map((c, i) => allyFromRoster(c, 25, 1 + i % 4, 12 + Math.floor(i / 4), null));
  const b = new Battle(party, { waves: [[{ kind: k, boss: 0 }, { kind: k, boss: 0 }, { kind: 'rat', boss: 0 }]], p: 40, boss: false }, { seed: 4 });
  let sawHidden = false, revived = 0;
  for (let i = 0; i < 30 * 60 && !b.result; i++) { b.update(1 / 30); if (b.units.some(u => u.hidden)) sawHidden = true; revived = Math.max(revived, b.units.filter(u => u.revived).length); }
  for (const u of b.units) for (const f of ['hp', 'atk', 'mag', 'def', 'x', 'y']) if (!Number.isFinite(u[f])) { bad++; console.log('NaN', k, f); }
  if (ENEMY[k].tr.includes('stealth') && !sawHidden) { bad++; console.log('no stealth', k); }
  if (ENEMY[k].tr.includes('revive') && !revived) { bad++; console.log('no revive', k); }
  if (!b.result) console.log('note: unresolved', k);
}
console.log('traits bad', bad); process.exit(bad ? 1 : 0);
