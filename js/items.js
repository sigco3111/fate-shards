// 장비: 무기/방어구/부적 3슬롯. 부적은 패시브를 가지며 있으면 직업 패시브(공명 모으기)를 덮어씀 (원작 규칙).
// 슬롯 구성과 수치는 이 게임용 설계값(추정).
import { T, isEn } from './i18n.js';
export const SLOTS = [['w', '무기'], ['a', '방어구'], ['c', '부적']];
const RAR = [['일반', 1, 0.62], ['고급', 1.3, 0.28], ['희귀', 1.7, 0.10]];
const WPN = ['낡은', '강철', '은빛', '룬', '미스릴', '용린', '운명의'], ARM = ['가죽', '사슬', '강철', '미스릴', '룬', '용린', '운명의'];
export const CHARMS = [
  { k: 'ign', ko: '관통의 부적', d: v => T('방어 {v}% 무시', { v: Math.round(v * 100) }), v: t => 0.06 + 0.03 * t },
  { k: 'heal', ko: '치유의 부적', d: v => T('치유량 +{v}%', { v: Math.round(v * 100) }), v: t => 0.12 + 0.07 * t },
  { k: 'gath', ko: '공명의 부적', d: v => T('공명 모으기 (초당 +{v})', { v: v.toFixed(1) }), v: t => 0.5 + 0.1 * t },
  { k: 'crit', ko: '예리함의 부적', d: v => T('치명 +{v}%', { v: Math.round(v * 100) }), v: t => 0.03 + 0.015 * t },
  { k: 'spd', ko: '질풍의 부적', d: v => T('속도 +{v}%', { v: Math.round(v * 100) }), v: t => 0.04 + 0.02 * t },
  { k: 'vamp', ko: '흡혈의 부적', d: v => T('준 피해의 {v}% 회복', { v: Math.round(v * 100) }), v: t => 0.02 + 0.01 * t },
];
let UIDN = 1;
export function rollItem(tier, slot, rnd, minRar = 0) {
  let x = rnd(), r = 0, acc = 0; for (let i = 0; i < RAR.length; i++) { acc += RAR[i][2]; if (x < acc) { r = i; break; } r = i; } r = Math.max(r, minRar);
  const mul = RAR[r][1], t = Math.max(1, Math.min(7, tier));
  const it = { uid: Date.now().toString(36) + (UIDN++) + Math.floor(rnd() * 1e4), slot, tier: t, rar: r };
  if (slot === 'w') { it.ko = `${WPN[t - 1]} 무기`; it.atk = +(0.08 * t * mul).toFixed(3); }
  else if (slot === 'a') { it.ko = `${ARM[t - 1]} 방어구`; it.hp = +(0.07 * t * mul).toFixed(3); it.def = +(1.2 * t * mul).toFixed(1); }
  else { const c = CHARMS[Math.floor(rnd() * CHARMS.length)]; it.ko = c.ko; it.k = c.k; it.v = +(c.v(t) * mul).toFixed(3); }
  return it;
}
export const itemName = it => isEn() ? `${T(it.ko)} (${T(RAR[it.rar][0])}, T${it.tier})` : `${RAR[it.rar][0]} ${it.ko} (T${it.tier})`;
export function itemDesc(it) {
  if (it.slot === 'w') return T('공격/마공 +{v}%', { v: Math.round(it.atk * 100) });
  if (it.slot === 'a') return T('HP +{hp}% · 방어/마방 +{def}', { hp: Math.round(it.hp * 100), def: it.def });
  return CHARMS.find(c => c.k === it.k).d(it.v);
}
// 장착 효과를 유닛 능력치에 반영
export function applyEquip(u, items) {
  for (const it of items) {
    if (!it) continue;
    if (it.slot === 'w') { u.atk *= 1 + it.atk; u.mag *= 1 + it.atk; }
    else if (it.slot === 'a') { const r = 1 + it.hp; u.maxhp = Math.round(u.maxhp * r); u.hp = u.maxhp; u.def += it.def; u.mdef += it.def; }
    else { u.pas = { ign: 0, heal: 0, gath: 0, vamp: 0 }; u.pas[it.k] = it.v; if (it.k === 'crit') u.crit += it.v; if (it.k === 'spd') u.speed *= 1 + it.v; }
  }
}
