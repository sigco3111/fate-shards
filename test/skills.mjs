import { Battle, buildWaves, allyFromRoster } from '../js/battle.js';
import { CLASSES } from '../js/data.js';
let bad = 0;
for (const c of CLASSES) {
  const tank = CLASSES.find(x => x.id === 'lm-hk');
  const allies = [allyFromRoster(c, 20, 3, 5, null), allyFromRoster(tank, 20, 4, 5, null), allyFromRoster(CLASSES.find(x => x.id === 'lm-wz'), 20, 2, 6, null)];
  const b = new Battle(allies, buildWaves(3, 7), { seed: 7 }); let casts = 0, last = allies[0].cdS; let t = 0;
  while (!b.result && t < 120) { b.update(1 / 30); t += 1 / 30; if (allies[0].cdS > last + 0.5) casts++; last = allies[0].cdS; }
  const ok = casts > 0; if (!ok) bad++;
  console.log(c.id.padEnd(12), c.ko.padEnd(6), 'casts', casts, b.result, Math.round(t) + 's', ok ? '' : '<-- NO CAST');
}
console.log('bad', bad);
