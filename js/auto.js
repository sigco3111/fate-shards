// 자동 설정: 매크로 자동 구성 + 자동 편성. 무작위 없음(같은 입력이면 같은 결과). 값은 내 설계(추정)
import { CLASSES, CLS, derive, lvMult, ratioOf, formCells, MAX_UNITS, skillsFor } from './data.js';
import { COND } from './macro.js';

// 스킬 종류별: [우선순위(작을수록 위 슬롯), 조건 후보(보유 중인 첫 번째 사용)]
const PRI = { heal: 0, healall: 0, shield: 1, taunt: 1, buff: 2, gather: 2, summon: 2, debuff: 3, stunaoe: 3, exec: 3, mine: 3, firetile: 3, search: 4, dash: 4, poison: 4, chain: 5, drain: 5, multi: 5, dmg: 5 };
function condsFor(s) {
  const K = s.k;
  if (K === 'heal' || K === 'healall') return ['a_hp50', 'a_hp70', 'a_lowhp', 'a_any'];
  if (K === 'shield') return s.self ? ['self_shield', 'self_hp70', 'self'] : ['a_noshield', 'a_any'];
  if (K === 'buff') return ['e_many', 'e_default'];
  if (K === 'taunt' || K === 'stunaoe' || K === 'chain' || K === 'mine' || K === 'firetile') return ['e_cluster', 'e_many', 'e_default'];
  if (K === 'summon' || K === 'multi') return ['e_many', 'e_default'];
  if (K === 'exec') return ['e_hp30', 'e_hp50', 'e_lowhp', 'e_default'];
  if (K === 'dash') return ['e_mage', 'e_range', 'e_lowhp', 'e_default'];
  if (K === 'poison') return ['e_highhp', 'e_default'];
  if (K === 'debuff') return s.stat === 'def' ? ['e_highdef', 'e_default'] : ['e_highatk', 'e_default'];
  if (K === 'gather') return ['res_low', 'self'];
  if (K === 'dmg') return s.r ? ['e_cluster', 'e_many', 'e_default'] : (s.m >= 3 ? ['e_boss', 'e_highhp', 'e_default'] : ['e_default']);
  return ['e_default'];
}
const pick = (cands, owned) => cands.find(c => COND[c] && (!owned || owned[c])) || 'e_default';
// 직업 하나의 매크로 슬롯 5칸
export function autoSlots(cls, owned, skills) {
  const sk = (skills || skillsFor(cls, {})).slice(0, 4).map((s, i) => ({ s, i })).filter(x => x.s);
  sk.sort((a, b) => (PRI[a.s.k] ?? 6) - (PRI[b.s.k] ?? 6) || a.i - b.i);
  const slots = sk.slice(0, 4).map(x => ({ c: pick(condsFor(x.s), owned), a: x.i === 0 ? 'skill' : 'skill' + (x.i + 1) }));
  const ranged = cls.rng > 2.4;
  slots.push({ c: pick(ranged ? ['e_lowhp', 'e_default'] : ['e_default'], owned), a: 'attack' });
  while (slots.length < 5) slots.push(null);
  return slots.slice(0, 5);
}
export function autoMacro(cls, owned, skills, old) { return { ...(old || { tgt: null, stance: 'attack', skill: 'auto', r1: ['none', 'none'], r2: ['none', 'none'] }), slots: autoSlots(cls, owned, skills) }; }

// ───── 자동 편성
const isTank = c => c.role === '전열', isSup = c => c.role === '치유' || c.role === '지원';
function stat(c, lv) { const s = derive({ ...c, id: c.id }, lvMult(lv, c.g), lv, false); const dps = (s.isMag ? s.mag : s.atk) / c.aspd * (1 + s.crit * 0.5); const ehp = c.hp * lvMult(lv) * (1 + s.def * 0.03); return { dps, ehp }; }
export function autoFormation(owned, cap, maxUnits = MAX_UNITS) {
  const have = CLASSES.filter(c => owned[c.id]);
  if (!have.length) return [];
  const st = Object.fromEntries(have.map(c => [c.id, stat(c, owned[c.id])]));
  const md = Math.max(...have.map(c => st[c.id].dps)), me = Math.max(...have.map(c => st[c.id].ehp));
  const val = c => { const d = st[c.id].dps / md, e = st[c.id].ehp / me; return isTank(c) ? 0.65 * e + 0.35 * d : isSup(c) ? 0.45 + 0.2 * e : 0.8 * d + 0.2 * e; };
  const n = Math.min(maxUnits, formCells().length);
  // 편성 점수: 개별 가치 합 + 구성 보너스(전열 2, 치유/지원 1~2, 원거리 딜러 균형)
  const score = ids => { const l = ids.map(i => CLS[i]); let s = l.reduce((a, c) => a + val(c), 0); const t = l.filter(isTank).length, h = l.filter(c => c.role === '치유').length, u = l.filter(isSup).length, r = l.filter(c => c.rng > 2.4 && !isSup(c)).length;
    s += 0.55 * Math.min(t, 2) + 0.15 * Math.max(0, Math.min(t, 3) - 2) + 0.7 * Math.min(h, 1) + 0.2 * Math.min(u - h, 1) + 0.3 * Math.min(r, 3) - 0.25 * Math.max(0, t - 3) - 0.3 * Math.max(0, u - 2); return s; };
  const cost = ids => ids.reduce((a, i) => a + ratioOf(CLS[i]), 0);
  let cur = []; // 탐욕: 가치/용량이 높은 순으로 채움
  for (const c of have.slice().sort((a, b) => val(b) / ratioOf(b) - val(a) / ratioOf(a) || a.id.localeCompare(b.id))) if (cur.length < n && cost(cur) + ratioOf(c) <= cap) cur.push(c.id);
  // 지역 탐색: 추가/교체/제거로 점수가 오르는 동안 반복
  for (let it = 0; it < 60; it++) { let best = score(cur), mv = null;
    for (const c of have) { if (cur.includes(c.id)) continue;
      if (cur.length < n && cost(cur) + ratioOf(c) <= cap) { const s = score([...cur, c.id]); if (s > best + 1e-9) { best = s; mv = [...cur, c.id]; } }
      for (let j = 0; j < cur.length; j++) { const t = cur.slice(); t[j] = c.id; if (cost(t) <= cap) { const s = score(t); if (s > best + 1e-9) { best = s; mv = t; } } } }
    if (!mv) break; cur = mv; }
  return place(cur.map(i => CLS[i]));
}
// 배치: 전열은 앞줄 가운데, 근접/암살은 앞줄 가장자리와 둘째 줄, 원거리/마법은 뒷줄, 치유/지원은 맨 뒷줄 가운데 (적은 위쪽(y 작음)에서 온다)
function place(list) {
  const cells = formCells(), ys = [...new Set(cells.map(c => c[1]))].sort((a, b) => a - b), cx = [2, 3, 1, 4];
  const rows = ys.map(y => cx.map(x => [x, y])); const taken = new Set(); const out = [];
  const prefer = c => isTank(c) ? [0, 1, 2] : isSup(c) ? [2, 1, 0] : c.rng > 2.4 ? [1, 2, 0] : [0, 1, 2];
  const order = list.slice().sort((a, b) => (isTank(a) ? 0 : isSup(a) ? 3 : a.rng > 2.4 ? 2 : 1) - (isTank(b) ? 0 : isSup(b) ? 3 : b.rng > 2.4 ? 2 : 1) || a.id.localeCompare(b.id));
  for (const c of order) { let done = false; for (const r of prefer(c)) { const cell = rows[r].find(([x, y]) => !taken.has(x + ',' + y)); if (cell) { taken.add(cell[0] + ',' + cell[1]); out.push({ id: c.id, x: cell[0], y: cell[1] }); done = true; break; } } if (!done) break; }
  return out;
}

// ───── 자동 장비: 슬롯별로 (유닛, 아이템) 가치 계산 후 가치가 큰 짝부터 배정. 무작위 없음
const GATHERER = new Set(['힐러', '알케미스트', '클레릭', '프리스트']);
function roleW(c) { // [공격 비중, 생존 비중]
  if (c.role === '전열') return [0.5, 1.0];
  if (c.role === '치유' || c.role === '지원') return [0.2, 0.7];
  if (c.role === '원거리' || c.role === '마법') return [1.0, 0.45];
  return [0.95, 0.6];
}
export function itemValue(c, it) {
  const [aw, sw] = roleW(c), sup = c.role === '치유' || c.role === '지원', melee = c.rng <= 2.4;
  if (it.slot === 'w') return it.atk * aw;
  if (it.slot === 'a') return (it.hp + it.def * 0.02) * sw;
  let v = 0;
  if (it.k === 'ign') v = it.v * 1.0 * aw;
  else if (it.k === 'heal') v = sup ? it.v * 1.3 * (c.role === '치유' ? 1.2 : 0.8) : 0;
  else if (it.k === 'gath') v = it.v * 0.3 * (GATHERER.has(c.ko) ? 0.2 : 1);
  else if (it.k === 'crit') v = it.v * 1.5 * aw;
  else if (it.k === 'spd') v = it.v * 1.0;
  else if (it.k === 'vamp') v = it.v * (melee ? 1.5 : 0.8) * Math.max(aw, 0.5);
  if (it.k !== 'gath' && GATHERER.has(c.ko)) v -= 0.03; // 직업 공명 패시브를 잃는 대가
  return v;
}
// units: 편성된 직업 목록(CLS 객체), items: 쓸 수 있는 아이템 전체. 반환: {직업id: {w,a,c}}
export function autoEquip(units, items) {
  const out = Object.fromEntries(units.map(c => [c.id, {}])), used = new Set();
  // 중요도 순(공격 비중 높은 순)으로 먼저 고르면 한 슬롯의 좋은 아이템을 가장 쓸모 있는 유닛이 가져감
  for (const slot of ['w', 'a', 'c']) {
    const pairs = []; for (const c of units) for (const it of items) if (it.slot === slot) { const v = itemValue(c, it); if (v > 0.0005) pairs.push([v, c.id, it.uid]); }
    pairs.sort((a, b) => b[0] - a[0] || a[1].localeCompare(b[1]) || a[2].localeCompare(b[2]));
    for (const [, id, uid] of pairs) { if (out[id][slot] || used.has(uid)) continue; out[id][slot] = uid; used.add(uid); }
  }
  return out;
}
