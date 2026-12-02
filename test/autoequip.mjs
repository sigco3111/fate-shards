// 자동 장비 효율 검증: 같은 보유 장비로 자동 배정 / 무작위 배정 / 단순(좋은 것부터 앞 유닛 순서대로) 비교
import { Battle, buildWaves, allyFromRoster, DEFAULT_MACRO } from '../js/battle.js';
import { CLASSES, CLS, skillsFor } from '../js/data.js';
import { rollItem } from '../js/items.js';
import { autoFormation, autoMacro } from '../js/auto.js';
import { autoEquip } from '../js/auto.js';
import { OWNED_DEFAULT } from '../js/macro.js';
const OWN = {}; CLASSES.slice(0, 14).forEach((c, i) => OWN[c.id] = 25 - (i % 5));
const condOwn = OWNED_DEFAULT(), form = autoFormation(OWN, 14), units = form.map(f => CLS[f.id]);
const lcg = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const inv = []; { const r = lcg(99); for (let i = 0; i < 8; i++) for (const sl of ['w', 'a', 'c']) inv.push(rollItem(2 + (i % 3), sl, r)); }
const byUid = Object.fromEntries(inv.map(i => [i.uid, i]));
const asItems = m => units.map(c => ['w', 'a', 'c'].map(s => byUid[(m[c.id] || {})[s]] || null));
function randomEq(r) { const m = Object.fromEntries(units.map(c => [c.id, {}])); for (const sl of ['w', 'a', 'c']) { const its = inv.filter(i => i.slot === sl).sort(() => r() - 0.5); units.slice().sort(() => r() - 0.5).forEach((c, k) => { if (its[k]) m[c.id][sl] = its[k].uid; }); } return m; }
function naiveEq() { const m = Object.fromEntries(units.map(c => [c.id, {}])); for (const sl of ['w', 'a', 'c']) { const its = inv.filter(i => i.slot === sl).sort((a, b) => b.tier - a.tier || b.rar - a.rar); units.forEach((c, k) => { if (its[k]) m[c.id][sl] = its[k].uid; }); } return m; }
function run(eq, r, s, seed) { const items = asItems(eq); const al = form.map((f, i) => allyFromRoster(CLS[f.id], OWN[f.id], f.x, f.y, autoMacro(CLS[f.id], condOwn, skillsFor(CLS[f.id], OWN)), skillsFor(CLS[f.id], OWN), items[i])); const b = new Battle(al, buildWaves(r, s), { seed }); for (let i = 0; i < 30 * 400 && !b.result; i++) b.update(1 / 30); return { win: b.result === 'win', t: b.t, alive: b.allies.length / form.length }; }
const agg = rs => { const w = rs.filter(x => x.win); return { win: (w.length / rs.length * 100).toFixed(0) + '%', t: w.length ? (w.reduce((a, x) => a + x.t, 0) / w.length).toFixed(0) + 's' : '-', alive: (rs.reduce((a, x) => a + x.alive, 0) / rs.length * 100).toFixed(0) + '%' }; };
const STAGES = process.env.HARD ? [[8, 3], [9, 5], [10, 2]] : [[6, 3], [7, 5], [8, 2]], SEEDS = [1, 2, 3, 4, 5, 6];
const R = { '자동 장비': [], '단순(좋은 것부터 앞 유닛부터)': [], '무작위 배정': [], '장비 없음': [] }; const A = autoEquip(units, inv), N = naiveEq();
for (const [r, s] of STAGES) for (const seed of SEEDS) { const rr = lcg(seed * 13 + r); R['자동 장비'].push(run(A, r, s, seed)); R['단순(좋은 것부터 앞 유닛부터)'].push(run(N, r, s, seed)); R['무작위 배정'].push(run(randomEq(rr), r, s, seed)); R['장비 없음'].push(run({}, r, s, seed)); }
console.log('편성:', units.map(c => c.ko).join(','), '| 장비', inv.length, '개');
for (const k of Object.keys(R)) console.log(k.padEnd(28), JSON.stringify(agg(R[k])));
