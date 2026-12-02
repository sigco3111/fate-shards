import { CLASSES } from './data.js';
const KEY = 'fate-shards.v1';
export const defaultSave = () => ({ v: 1, odd: 200, owned: { 'lm-mw3': 1, 'lm-hu2': 1, 'lm-wz': 1, 'lm-fw': 1 }, form: [{ id: 'lm-fw', x: 3, y: 5 }, { id: 'lm-mw3', x: 4, y: 5 }, { id: 'lm-hu2', x: 2, y: 6 }, { id: 'lm-wz', x: 4, y: 6 }], macros: {}, clear: {}, speed: 1, repeat: false, stats: { battles: 0, wins: 0 } });
let mem = null;
export function load() {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
  if (!s || s.v !== 1) s = defaultSave(); s.owned = s.owned || {}; s.clear = s.clear || {}; s.macros = s.macros || {}; s.form = (s.form || []).filter(f => s.owned[f.id]);
  return s;
}
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
export function reset() { try { localStorage.removeItem(KEY); } catch (e) { } }
export const clearedCount = s => Object.keys(s.clear).length;
export function nextStage(s) { for (let r = 0; r < 14; r++) for (let st = 0; st < 8; st++) if (!s.clear[r + '-' + st]) return [r, st]; return [13, 7]; }
export const isUnlocked = (s, r, st) => { const [nr, ns] = nextStage(s); return r * 8 + st <= nr * 8 + ns; };
