import './cfg.mjs';
import { CLASSES, CLS, REQS, derive, lvMult, startLv } from '../js/data.js';
const byKo = Object.fromEntries(CLASSES.map(c => [c.ko, c]));
const st = (c, lv) => { const m = lvMult(lv, c.g); const s = derive({ ...c, id: c.id }, m, lv, false); const atk = s.isMag ? s.mag : s.atk; return { hp: c.hp * m, atk, def: s.def, dps: atk / c.aspd * (1 + s.crit * .5) }; };
const pw = s => Math.sqrt(s.hp * s.dps); // 종합 전투력(체력x공격속도 반영 DPS의 기하평균)
const viol = []; let tot = 0;
for (const c of CLASSES) { const a = st(c, startLv(c)); for (const [n, l] of (REQS[c.ko] || [])) { const y = byKo[n]; if (!y) continue; const b = st(y, l); tot++; const r = pw(a) / pw(b); if (r < 1) viol.push({ up: c.ko, dn: n, l, r, a: pw(a), b: pw(b) }); } }
viol.sort((x, y) => x.r - y.r);
console.log('비교 쌍', tot, '위반', viol.length, '(상위 해금 시작레벨 전투력 < 하위 조건레벨 전투력)');
if (!process.env.QUIET) for (const v of viol.slice(0, +process.env.TOP || 30)) console.log(`${v.up.padEnd(6)} Lv1 ${v.a.toFixed(0).padStart(5)} < ${v.dn} Lv${v.l} ${v.b.toFixed(0).padStart(5)}  (${(v.r * 100).toFixed(0)}%)`);
const g = {}; for (const v of viol) g[v.dn] = Math.max(g[v.dn] || 0, 1 / v.r); console.log('하위 직업별 필요 너프(전투력 감소 배율 최대)', Object.entries(g).map(([k, x]) => k + ' ' + (1 / x).toFixed(2)).join(', '));
