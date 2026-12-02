// NaN/undefined 회귀 검사: 25클래스 전원, 여러 스테이지, 모든 유닛 수치와 피해 숫자가 유한한지 확인
import { Battle, buildWaves, allyFromRoster } from '../js/battle.js';
import { CLASSES } from '../js/data.js';
let bad = 0;
const chk = (b, tag) => { for (const u of b.units) for (const k of ['hp', 'maxhp', 'atk', 'def', 'x', 'y', 'lv']) if (!Number.isFinite(u[k])) { bad++; console.log('BAD unit', tag, u.ko, k, u[k]); }
  for (const p of b.pop) if (p.txt !== undefined && /NaN|undefined/.test(String(p.txt))) { bad++; console.log('BAD pop', tag, p.txt); }
  if (!Number.isFinite(b.reson)) { bad++; console.log('BAD reson', tag); } };
for (const [r, s] of [[0, 3], [4, 5], [9, 2]]) {
  const party = CLASSES.slice(0, 8).map((c, i) => allyFromRoster(c, 20, 1 + i % 4, 12 + Math.floor(i / 4), null));
  const party2 = CLASSES.slice(8, 16).map((c, i) => allyFromRoster(c, 20, 1 + i % 4, 12 + Math.floor(i / 4), null));
  const party3 = CLASSES.slice(16).map((c, i) => allyFromRoster(c, 20, 1 + i % 4, 12 + Math.floor(i / 4), null));
  for (const [pi, pt] of [party, party2, party3].entries()) { const b = new Battle(pt, buildWaves(r, s), { seed: 7 + pi }); for (let i = 0; i < 30 * 90 && !b.result; i++) { b.update(1 / 30); if (i % 15 === 0) chk(b, `${r}-${s}/p${pi}`); } }
}
console.log('nan-check bad', bad); process.exit(bad ? 1 : 0);
