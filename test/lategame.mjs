if (process.env.HPX) globalThis.HPX = +process.env.HPX; if (process.env.ATX) globalThis.ATX = +process.env.ATX; if (process.env.TIERK) globalThis.TIERK = +process.env.TIERK; if (process.env.TIERLOW) globalThis.TIERLOW = +process.env.TIERLOW; // 후반부(R11~R14) 현실적 조건 측정: 전 클래스 보유(Lv 85~99), 자동 편성/매크로/장비, 티어 5~7 장비
import { Battle, buildWaves, allyFromRoster } from '../js/battle.js';
import { CLASSES, CLS, skillsFor } from '../js/data.js';
import { rollItem } from '../js/items.js';
import { autoFormation, autoMacro, autoEquip } from '../js/auto.js';
import { OWNED_DEFAULT } from '../js/macro.js';
const LV = +(process.env.LV || 90);
const OWN = {}; CLASSES.forEach((c, i) => OWN[c.id] = Math.max(1, Math.min(99, LV - (i % 5))));
const condOwn = OWNED_DEFAULT();
const CAP = 30; // cleared 48+ 이면 용량 30
const lcg = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const form = autoFormation(OWN, CAP, +(process.env.MU || 12)), units = form.map(f => CLS[f.id]);
const inv = []; { const r = lcg(7); for (let i = 0; i < 10; i++) for (const sl of ['w', 'a', 'c']) inv.push(rollItem(5 + (i % 3), sl, r)); }
const byUid = Object.fromEntries(inv.map(i => [i.uid, i]));
const EQ = autoEquip(units, inv);
const asItems = m => units.map(c => ['w', 'a', 'c'].map(s => byUid[(m[c.id] || {})[s]] || null));
function run(eq, r, s, seed) {
  const items = asItems(eq);
  const al = form.map((f, i) => allyFromRoster(CLS[f.id], OWN[f.id], f.x, f.y, autoMacro(CLS[f.id], condOwn, skillsFor(CLS[f.id], OWN)), skillsFor(CLS[f.id], OWN), items[i]));
  const b = new Battle(al, buildWaves(r, s), { seed });
  for (let i = 0; i < 30 * 400 && !b.result; i++) b.update(1 / 30);
  return { win: b.result === 'win', t: b.t };
}
const STAGES = [[10, 2], [10, 7], [11, 2], [11, 7], [12, 2], [12, 7], [13, 2], [13, 5]];
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
console.log('편성 ' + form.length + '명:', units.map(c => c.ko).join(','), '| Lv', LV, '| 장비', inv.length, '개(티어 5~7)');
for (const [r, s] of STAGES) {
  let we = 0, wn = 0, te = 0;
  for (const seed of SEEDS) { const a = run(EQ, r, s, seed), b2 = run({}, r, s, seed); if (a.win) { we++; te += a.t; } if (b2.win) wn++; }
  console.log(`R${r + 1}-${s + 1}: 자동장비 ${we}/${SEEDS.length} (${(we / SEEDS.length * 100).toFixed(0)}%)` + (we ? ` 평균 ${(te / we).toFixed(0)}초` : '') + ` | 무장비 ${wn}/${SEEDS.length} (${(wn / SEEDS.length * 100).toFixed(0)}%)`);
}
