import { CLASSES } from './data.js';
const KEY = 'fate-shards.v1';
export const defaultSave = () => ({ v: 1, odd: 200, owned: { 'lm-mw3': 1, 'lm-hu2': 1, 'lm-wz': 1, 'lm-fw': 1 }, form: [{ id: 'lm-fw', x: 2, y: 12 }, { id: 'lm-mw3', x: 3, y: 12 }, { id: 'lm-hu2', x: 2, y: 13 }, { id: 'lm-wz', x: 3, y: 14 }], macros: {}, clear: {}, speed: 1, repeat: false, stats: { battles: 0, wins: 0 } });
let mem = null;
export function load() {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
  if (!s || s.v !== 1) s = defaultSave(); s.owned = s.owned || {}; s.clear = s.clear || {}; s.macros = s.macros || {}; s.inv = s.inv || []; s.pot = s.pot || { hp: 2, res: 2 }; s.eq = s.eq || {}; s.form = (s.form || []).filter(f => s.owned[f.id]);
  { const used = new Set(), ok = f => f.x >= 1 && f.x <= 4 && f.y >= 12 && f.y <= 14; for (const f of s.form) if (ok(f)) used.add(f.x + ',' + f.y); for (const f of s.form) if (!ok(f)) { outer: for (let y = 12; y <= 14; y++) for (let x = 1; x <= 4; x++) if (!used.has(x + ',' + y)) { f.x = x; f.y = y; used.add(x + ',' + y); break outer; } } }
  return s;
}
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
export function reset() { try { localStorage.removeItem(KEY); } catch (e) { } }
export const clearedCount = s => Object.keys(s.clear).length;
export function nextStage(s) { for (let r = 0; r < 14; r++) for (let st = 0; st < 8; st++) if (!s.clear[r + '-' + st]) return [r, st]; return [13, 7]; }
export const isUnlocked = (s, r, st) => { const [nr, ns] = nextStage(s); return r * 8 + st <= nr * 8 + ns; };
export function exportCode(s) { try { return btoa(unescape(encodeURIComponent(JSON.stringify(s)))); } catch (e) { return ''; } }
export function importCode(c) { try { const o = JSON.parse(decodeURIComponent(escape(atob(c.trim())))); if (!o || typeof o !== 'object' || !o.owned || !o.clear) return false; localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
