// 자동 편성/자동 매크로 효율 검증: 같은 조건에서 기본 설정, 무작위 설정과 비교 (승률, 클리어 시간, 생존자)
import { Battle, buildWaves, allyFromRoster, DEFAULT_MACRO } from '../js/battle.js';
import { CLASSES, CLS, skillsFor, ratioOf, formCells } from '../js/data.js';
import { autoFormation, autoMacro } from '../js/auto.js';
import { COND_LIST, defaultSlots, OWNED_DEFAULT } from '../js/macro.js';
const LV = +process.env.LV || 25; const OWN = OWN_FN(); function OWN_FN() { const o = {}; CLASSES.slice(0, 14).forEach((c, i) => o[c.id] = Math.max(1, LV - (i % 5))); return o; }
const CAP = +process.env.CAP || 14, condOwn = OWNED_DEFAULT(); // 기본 지급 조건만 보유
const rngSeed = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
function randomForm(r) { const ids = CLASSES.filter(c => OWN[c.id]).map(c => c.id).sort(() => r() - 0.5), cells = formCells().sort(() => r() - 0.5), out = []; let cap = 0; for (const id of ids) { if (out.length >= 12 || cap + ratioOf(CLS[id]) > CAP) continue; cap += ratioOf(CLS[id]); const c = cells[out.length]; out.push({ id, x: c[0], y: c[1] }); } return out; }
function randomMacro(cls, r) { const sk = skillsFor(cls, OWN), conds = COND_LIST.filter(c => condOwn[c[0]]).map(c => c[0]), slots = []; for (let i = 0; i < 5; i++) { const a = r() < 0.7 && i < Math.min(4, sk.length) ? ['skill', 'skill2', 'skill3', 'skill4'][Math.floor(r() * Math.min(4, sk.length))] : 'attack'; slots.push({ c: conds[Math.floor(r() * conds.length)], a }); } return { tgt: null, stance: 'attack', skill: 'auto', slots, r1: ['none', 'none'], r2: ['none', 'none'] }; }
function run(form, macroOf, r, s, seed) { const al = form.map(f => allyFromRoster(CLS[f.id], OWN[f.id], f.x, f.y, macroOf(CLS[f.id]), skillsFor(CLS[f.id], OWN), [])); const b = new Battle(al, buildWaves(r, s), { seed }); for (let i = 0; i < 30 * 400 && !b.result; i++) b.update(1 / 30); return { win: b.result === 'win', t: b.t, alive: b.allies.length / form.length }; }
function agg(rs) { const w = rs.filter(x => x.win); return { win: (w.length / rs.length * 100).toFixed(0) + '%', t: w.length ? (w.reduce((a, x) => a + x.t, 0) / w.length).toFixed(0) + 's' : '-', alive: (rs.reduce((a, x) => a + x.alive, 0) / rs.length * 100).toFixed(0) + '%' }; }
const STAGES = process.env.ST ? JSON.parse(process.env.ST) : process.env.HARD ? [[8, 3], [9, 5], [10, 2]] : [[3, 3], [5, 4], [7, 2]], SEEDS = [1, 2, 3, 4, 5, 6];
const autoF = autoFormation(OWN, CAP), defF = [{ id: 'lm-fw', x: 2, y: 12 }, { id: 'lm-mw3', x: 3, y: 12 }, { id: 'lm-hu2', x: 2, y: 13 }, { id: 'lm-wz', x: 3, y: 14 }];
const mAuto = c => autoMacro(c, condOwn, skillsFor(c, OWN)), mDef = c => DEFAULT_MACRO(c);
console.log('자동 편성:', autoF.map(f => CLS[f.id].ko).join(','));
const rows = { 'A 자동편성+자동매크로': [autoF, mAuto], 'B 자동편성+기본매크로': [autoF, mDef], 'C 자동편성+무작위매크로': null, 'D 무작위편성+자동매크로': null, 'E 무작위편성+무작위매크로': null, 'F 기본 4인편성+기본매크로': null };
const res = {}; for (const k of Object.keys(rows)) res[k] = [];
for (const [r, s] of STAGES) for (const seed of SEEDS) {
  const rr = rngSeed(seed * 7 + r);
  res['A 자동편성+자동매크로'].push(run(autoF, mAuto, r, s, seed));
  res['B 자동편성+기본매크로'].push(run(autoF, mDef, r, s, seed));
  res['C 자동편성+무작위매크로'].push(run(autoF, c => randomMacro(c, rr), r, s, seed));
  res['D 무작위편성+자동매크로'].push(run(randomForm(rr), mAuto, r, s, seed));
  res['E 무작위편성+무작위매크로'].push(run(randomForm(rr), c => randomMacro(c, rr), r, s, seed));
  res['F 기본 4인편성+기본매크로'].push(run(defF, mDef, r, s, seed));
}
for (const k of Object.keys(res)) console.log(k.padEnd(22), JSON.stringify(agg(res[k])));
