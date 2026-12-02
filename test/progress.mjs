import { Battle, buildWaves, allyFromRoster } from '../js/battle.js';
import { CLASSES, lvCost, stageReward, maxParty, MAX_LV } from '../js/data.js';
const owned = { 'lm-mw3': 1, 'lm-hu2': 1, 'lm-wz': 1, 'lm-fw': 1 }; let odd = 200; const clear = new Set();
const order = ['lm-fw','lm-mw3','lm-hu2','lm-wz','lm-hk','lm-ew','lm-hu','lm-mw','lm-ew2','lm-mh2','ng-boy','lm-hk2','lm-mh3','lm-mw2','uf-knight','lm-kg','uf-gunner','vx-mage','lm-mh','ng-girl','uf-spearman','lm-ew3','vx-dk','vx-mf','uf-archer'];
function party() { const mx = maxParty(clear.size); const ids = order.filter(i => owned[i]).slice(0, mx); return ids; }
const rows = [[3,2,4,5],[2,3,4,5],[2,4,5,6],[1,3,6,5],[5,2,6,6],[3,4,6,6],[4,6,2,6],[6,3,5,5]];
function fight(r, s) {
  const ids = party(); const allies = ids.map((id, i) => { const c = CLASSES.find(c => c.id === id); const melee = c.rng < 2; const y = melee ? 12 : 14 - (i % 2); return allyFromRoster(c, owned[id], [2,3,1,4,2,3,1,4][i], y + (i>=4?0:0) , null); });
  const W = buildWaves(r, s); const b = new Battle(allies, W, { seed: r * 31 + s * 7 + Math.floor(Math.random() * 999) }); let t = 0; while (!b.result && t < 200 + W.waves.length * 30) { b.update(1 / 30); t += 1 / 30; } return { win: b.result === 'win', t, nW: W.waves.length };
}
function spend() {
  for (;;) {
    // 영입 우선(가장 싼 것) 후 강화(가장 낮은 레벨 파티원)
    const next = order.find(i => !owned[i]); const c = next && CLASSES.find(c => c.id === next);
    const ids = party(); const low = ids.sort((a, b) => owned[a] - owned[b])[0]; const lc = lvCost(owned[low]);
    if (c && c.cost <= odd && ids.length < maxParty(clear.size) + 0 && false) { }
    if (c && c.cost <= odd && Object.keys(owned).length < maxParty(clear.size) + 3) { odd -= c.cost; owned[next] = 1; continue; }
    if (lc <= odd && owned[low] < MAX_LV) { odd -= lc; owned[low]++; continue; }
    break;
  }
}
let totalT = 0, battles = 0; const rep = [];
for (let r = 0; r < 14; r++) for (let s = 0; s < 8; s++) {
  let tries = 0, ok = false;
  while (!ok && tries < 40) { const res = fight(r, s); tries++; battles++; totalT += res.t; if (res.win) { ok = true; const first = !clear.has(r + '-' + s); clear.add(r + '-' + s); odd += stageReward(r * 8 + s, first, res.nW); } else odd += Math.round(stageReward(r * 8 + s, false, res.nW) * 0.1); spend(); }
  rep.push([r + 1, s + 1, tries, Math.round(totalT / 60), ok ? 'ok' : 'STUCK', Math.round(Math.max(...party().map(i => owned[i])))]);
  if (!ok) break;
}
for (const x of rep) if (x[1] === 8 || x[4] !== 'ok' || x[2] > 4) console.log(x.join(' '));
console.log('battles', battles, 'minutes@1x', Math.round(totalT / 60), 'owned', Object.keys(owned).length);
