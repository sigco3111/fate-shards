import './cfg.mjs';
// 적 종류별 공격 횟수 집계 (시뮬). R=지역(0기반) S=스테이지(0기반) LV=아군 레벨
import { Battle, buildWaves, allyFromRoster } from '../js/battle.js';
import { CLASSES } from '../js/data.js';
const R = +(process.env.R ?? 2), S = +(process.env.S ?? 4), LV = +(process.env.LV ?? 25);
const ids = ['lm-fw', 'lm-mw3', 'lm-hu2', 'lm-wz', 'lm-hk', 'lm-hu'].slice(0, +(process.env.N ?? 4));
const stat = {}; const g = k => stat[k] ??= { spawned: 0, atk: 0, skill: 0, dmgOut: 0, aliveS: 0, moved: 0 };
const P = Battle.prototype, oa = P.doAttack, oh = P.hurt, ot = P.trySkill, ou = P.update;
P.doAttack = function (u, t) { if (u.team === 'e' && !u.dead) g(u.ko).atk++; return oa.call(this, u, t); };
P.trySkill = function (u, f) { const r = ot.call(this, u, f); if (r && u.team === 'e') g(u.ko).skill++; return r; };
P.hurt = function (t, raw, src, o) { if (src && src.team === 'e' && t.team === 'a' && !o?.dot) g(src.ko).dmgOut++; return oh.call(this, t, raw, src, o); };
const seen = new Set();
P.update = function (dt) { ou.call(this, dt); for (const u of this.units) if (u.team === 'e') { if (!seen.has(u)) { seen.add(u); g(u.ko).spawned++; } if (!u.dead) g(u.ko).aliveS += dt; } };
const al = ids.map((id, i) => { const c = CLASSES.find(c => c.id === id); return allyFromRoster(c, LV, [2, 3, 1, 4, 2, 3][i], c.rng < 2 ? 12 : 14 - (i % 2), null); });
const b = new Battle(al, buildWaves(R, S), { seed: 5 + (+process.env.SEED || 0) }); let t = 0; while (!b.result && t < 400) { b.update(1 / 30); t += 1 / 30; }
console.log(`R${R + 1}-${S + 1} Lv${LV} ${ids.length}명 결과 ${b.result} ${t.toFixed(0)}초`);
for (const [k, v] of Object.entries(stat)) console.log(k.padEnd(10), '등장', String(v.spawned).padStart(3), '평타', String(v.atk).padStart(4), '스킬', String(v.skill).padStart(3), '피해적중', String(v.dmgOut).padStart(4), '생존초', v.aliveS.toFixed(0).padStart(5), '1체당 평타', (v.atk / Math.max(1, v.spawned)).toFixed(1));
if (!b.result) console.log('종료 시 아군', b.allies.map(a => a.ko + ':' + Math.round(a.hp) + '@' + a.x + ',' + a.y).join(' '), '| 적', b.enemies.map(e => e.ko + '@' + e.x + ',' + e.y + ':' + e.state).join(' '));
