if (process.env.HPX) globalThis.HPX = +process.env.HPX; if (process.env.ATX) globalThis.ATX = +process.env.ATX; if (process.env.TIERK) globalThis.TIERK = +process.env.TIERK; if (process.env.TIERLOW) globalThis.TIERLOW = +process.env.TIERLOW; if (process.env.EA) globalThis.EA = +process.env.EA; if (process.env.RWD) globalThis.RWD = +process.env.RWD; if (process.env.DIFF) globalThis.DIFF = +process.env.DIFF; if (process.env.LATE) globalThis.LATE = +process.env.LATE;
import { Battle, buildWaves, allyFromRoster } from '../js/battle.js';
import { CLASSES, lvCost, stageReward, capacity, ratioOf, MAX_LV, REQS } from '../js/data.js';
const byKo = n => CLASSES.find(c => c.ko === n);
const owned = { 'lm-mw3': 1, 'lm-hu2': 1, 'lm-wz': 1, 'lm-fw': 1 }; let odd = 200; const clear = new Set();
const order = ['lm-fw','lm-mw3','lm-hu2','lm-wz','lm-hk','lm-ew','lm-hu','lm-mw','lm-ew2','lm-mh2','ng-boy','lm-hk2','lm-mh3','lm-mw2','uf-knight','lm-kg','uf-gunner','vx-mage','lm-mh','ng-girl','uf-spearman','lm-ew3','vx-dk','vx-mf','uf-archer'];
function party() { let cap = capacity(clear.size), ids = []; for (const i of order.filter(i => owned[i])) { const r = ratioOf(CLASSES.find(c => c.id === i)); if (r <= cap && ids.length < 12) { ids.push(i); cap -= r; } } return ids; }
const deficits = c => (REQS[c.ko] || []).map(([n, l]) => [byKo(n), l - (owned[byKo(n).id] || 0)]).filter(x => x[1] > 0);
const rows = [[3,2,4,5],[2,3,4,5],[2,4,5,6],[1,3,6,5],[5,2,6,6],[3,4,6,6],[4,6,2,6],[6,3,5,5]];
function fight(r, s) {
  const ids = party(); const allies = ids.map((id, i) => { const c = CLASSES.find(c => c.id === id); const melee = c.rng < 2; const y = melee ? 12 : 14 - (i % 2); return allyFromRoster(c, owned[id], [2,3,1,4,2,3,1,4][i], y + (i>=4?0:0) , null); });
  const W = buildWaves(r, s); const b = new Battle(allies, W, { seed: r * 31 + s * 7 + Math.floor(Math.random() * 999) }); let t = 0, mn = 1, k = 0; const al = b.units.filter(u => u.team === 'a'); const mx = al.reduce((a, u) => a + u.maxhp, 0); while (!b.result && t < 200 + W.waves.length * 30) { b.update(1 / 30); t += 1 / 30; if (++k % 15 === 0) mn = Math.min(mn, al.reduce((a, u) => a + (u.dead ? 0 : Math.max(0, u.hp)), 0) / mx); } return { win: b.result === 'win', t, nW: W.waves.length, mn, dead: al.filter(u => u.dead).length };
}
function spend() {
  for (;;) {
    const next = order.find(i => !owned[i]); const c = next && CLASSES.find(c => c.id === next);
    const ids = party(); const low = ids.sort((a, b) => owned[a] - owned[b])[0]; const lc = lvCost(owned[low]);
    if (c) { const d = deficits(c); if (!d.length) { if (c.cost <= odd) { odd -= c.cost; owned[next] = 1; continue; } }
      else if (ids.length >= 4) { const [pc] = d[0]; const cost = lvCost(owned[pc.id] || 1); if (owned[pc.id] && cost <= odd) { odd -= cost; owned[pc.id]++; continue; } if (!owned[pc.id] && pc.cost <= odd) { odd -= pc.cost; owned[pc.id] = 1; continue; } } }
    if (lc <= odd && owned[low] < MAX_LV) { odd -= lc; owned[low]++; continue; }
    break;
  }
}
let totalT = 0, battles = 0; const rep = [];
const ACH = !!process.env.ACH, achGiven = new Set(); // 업적 오드 유입 시뮬(ACH=1): 클리어 수/보유/레벨/승수 기준 1회 지급
function achGive() { if (!ACH) return; const cl = clear.size, own = Object.keys(owned).length, ml = Math.max(0, ...Object.values(owned));
  const L = [['c1', cl >= 1, 100], ['c8', cl >= 8, 200], ['c24', cl >= 24, 400], ['c56', cl >= 56, 900], ['o8', own >= 8, 300], ['o16', own >= 16, 900], ['l30', ml >= 30, 500], ['l70', ml >= 70, 1500], ['w50', battles >= 50, 600]];
  for (const [k, ok, rw] of L) if (ok && !achGiven.has(k)) { achGiven.add(k); odd += rw; } }
const SR = +process.env.SR || 0; // 시작 지역 건너뛰기: 이전 지역 클리어+고레벨 보유 상태로 가정(막힘 검사용)
if (SR) { for (let r = 0; r < SR; r++) for (let s = 0; s < 8; s++) clear.add(r + '-' + s); order.slice(0, 18).forEach((id, i) => owned[id] = Math.min(99, 99 - (i % 4) * 8)); odd = 5000; }
import fs from 'fs';
if (process.env.LOAD && fs.existsSync(process.env.LOAD)) { const st = JSON.parse(fs.readFileSync(process.env.LOAD)); for (const k of Object.keys(owned)) delete owned[k]; Object.assign(owned, st.owned); odd = st.odd; battles = st.battles || 0; totalT = st.totalT || 0; for (const c of st.clear) clear.add(c); }
for (let r = +(process.env.START || SR); r < (+process.env.MAXR || 14); r++) for (let s = 0; s < 8; s++) {
  let tries = 0, ok = false;
  while (!ok && tries < 40) { const res = fight(r, s); globalThis.__mn = res.mn; globalThis.__dead = res.dead; tries++; battles++; totalT += res.t; if (res.win) { ok = true; const first = !clear.has(r + '-' + s); clear.add(r + '-' + s); odd += stageReward(r * 8 + s, first, res.nW); achGive(); } else odd += Math.round(stageReward(r * 8 + s, false, res.nW) * 0.1); spend(); }
  if (s === 7 || !ok) console.log('region', r + 1, 'tries', tries, 'min', Math.round(totalT / 60), ok ? 'ok' : 'STUCK');
  rep.push([r + 1, s + 1, tries, (globalThis.__mn ?? 0).toFixed(2), globalThis.__dead ?? 0, Math.round(totalT / 60), ok ? 'ok' : 'STUCK', Math.round(Math.max(...party().map(i => owned[i]))), Object.keys(owned).length]);
  if (!ok) break;
}
if (process.env.SAVE) fs.writeFileSync(process.env.SAVE, JSON.stringify({ owned, odd, clear: [...clear], battles, totalT }));
for (const x of rep) console.log("ROW", x.join(" "));
console.log('battles', battles, 'minutes@1x', Math.round(totalT / 60), 'owned', Object.keys(owned).length);
