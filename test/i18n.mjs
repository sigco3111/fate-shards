// i18n 사전 검증: 모든 표시 문자열에 영어 번역이 있고, 사전 키가 실제 데이터와 일치하는지 확인
import { CLASSES, ENEMY, TRAIT_KO, LORE, REGIONS, REGION_LORE } from '../js/data.js';
import { COND_LIST, ACTS } from '../js/macro.js';
import { CHARMS, rollItem, itemName, itemDesc } from '../js/items.js';
import * as I from '../js/i18n.js';
I.setLang('en');
const miss = [], ko = s => /[가-힯]/.test(s || '');
const chk = s => { if (!ko(s)) return; const t = I.T(s); if (t === s || ko(t)) miss.push(s); };
for (const c of CLASSES) { chk(c.ko); chk(c.role); for (const sk of [c.sk, c.sk2, c.sk3]) if (sk) { chk(sk.n); chk(sk.d); } }
for (const k in ENEMY) { chk(ENEMY[k].ko); chk(LORE[k]); }
for (const k in TRAIT_KO) chk(TRAIT_KO[k]);
for (const r of REGIONS) chk(r.ko);
for (const l of REGION_LORE) chk(l);
for (const c of COND_LIST) { chk(c[1]); chk(c[2]); }
for (const a of ACTS) chk(a[1]);
for (const c of CHARMS) { chk(c.ko); const d = c.d(0.1); if (ko(d)) miss.push('charm desc ' + c.k + ': ' + d); }
const rnd = (s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)(7);
for (const sl of 'wac') for (let t = 1; t <= 3; t++) { const it = rollItem(t, sl, rnd); if (ko(itemName(it))) miss.push('itemName ' + it.ko); if (ko(itemDesc(it))) miss.push('itemDesc ' + it.ko); }
if (miss.length) { console.error('MISSING/UNTRANSLATED', miss.length); for (const m of miss.slice(0, 30)) console.error(' -', m); process.exit(1); }
console.log('i18n ok: all data strings translated');
