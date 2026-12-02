import { Battle, buildDeep, allyFromRoster } from '../js/battle.js';
import { CLASSES } from '../js/data.js';
let bad = 0;
for (const f of [1, 5, 10, 30]) { const info = buildDeep(f); if (!info.waves.length || info.waves.some(w => !w.length)) bad++; const al = CLASSES.slice(0, 8).map((c, i) => allyFromRoster(c, 50, 1 + (i % 4), 12 + (i >> 2), null, null, [])); const b = new Battle(al, info, { seed: 3 }); for (let i = 0; i < 30 * 40; i++) b.update(1 / 30); if (!Number.isFinite(b.reson)) bad++; console.log(f, info.p, info.waves.length, b.result); }
console.log('deep bad', bad); process.exit(bad ? 1 : 0);
