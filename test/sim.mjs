import { Battle, buildWaves, allyFromRoster } from '../js/battle.js';
import { CLASSES, REGIONS, STAGES_PER_REGION } from '../js/data.js';
export function simulate(party, lv, r, s) {
  const allies = party.map((cid, i) => allyFromRoster(CLASSES.find(c => c.id === cid), lv, (i % 4) + 2, 5 + Math.floor(i / 4), null));
  const b = new Battle(allies, buildWaves(r, s), { seed: r * 10 + s });
  let t = 0; while (!b.result && t < 300) { b.update(1 / 30); t += 1 / 30; }
  return { res: b.result, t: Math.round(b.t), alive: b.allies.length };
}
if (process.argv[1].endsWith('sim.mjs')) {
  const party = ['lm-mw3', 'lm-hu2', 'lm-wz', 'lm-fw', 'lm-ew', 'lm-hk', 'lm-hu', 'ng-girl'];
  for (const [r, s, lv] of [[0, 0, 1], [0, 7, 3], [1, 0, 5], [6, 3, 25], [13, 7, 70]]) console.log(r, s, lv, simulate(party.slice(0, 4 + (r > 3 ? 4 : 0)), lv, r, s));
}
