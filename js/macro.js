// 배틀 매크로: 조건 패널(대상 선택) + 실행 패널(행동), 유닛당 5슬롯, 위에서부터 처리 (원작 방식)
const hp = u => u.hp / u.maxhp;
const nearest = (u, l) => l.slice().sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0] || null;
const by = (l, f, dir = 1) => l.slice().sort((a, b) => dir * (f(a) - f(b)))[0] || null;
const one = l => l.length ? l[0] : null;
// [id, 이름, 분류, 가격(0=기본 지급), 함수(b,u,foes,fr)->대상]
export const COND_LIST = [
  ['e_default', '직업 기본 대상', '적', 0, (b, u, e) => b.pickTarget(u, e)],
  ['e_near', '가장 가까운 적', '적', 0, (b, u, e) => nearest(u, e)],
  ['e_far', '가장 먼 적', '적', 0, (b, u, e) => e.slice().sort((a, c) => Math.hypot(c.x - u.x, c.y - u.y) - Math.hypot(a.x - u.x, a.y - u.y))[0] || null],
  ['self', '자신', '자신', 0, (b, u) => u],
  ['a_any', '아군 아무나', '아군', 0, (b, u, e, f) => nearest(u, f.filter(x => x !== u))],
  ['e_lowhp', 'HP 가장 낮은 적', '적', 150, (b, u, e) => by(e, x => x.hp)],
  ['e_highhp', 'HP 가장 높은 적', '적', 150, (b, u, e) => by(e, x => x.hp, -1)],
  ['e_hp50', 'HP 50% 이하 적', '적', 200, (b, u, e) => nearest(u, e.filter(x => hp(x) <= 0.5))],
  ['e_hp30', 'HP 30% 이하 적', '적', 250, (b, u, e) => nearest(u, e.filter(x => hp(x) <= 0.3))],
  ['e_highatk', '공격력 높은 적', '적', 300, (b, u, e) => by(e, x => Math.max(x.atk, x.mag), -1)],
  ['e_lowdef', '방어력 낮은 적', '적', 300, (b, u, e) => by(e, x => x.def)],
  ['e_highdef', '방어력 높은 적', '적', 300, (b, u, e) => by(e, x => x.def, -1)],
  ['e_range', '원거리 적', '적', 350, (b, u, e) => nearest(u, e.filter(x => x.rng > 2.4))],
  ['e_melee', '근접 적', '적', 350, (b, u, e) => nearest(u, e.filter(x => x.rng <= 2.4))],
  ['e_mage', '마법 공격 적', '적', 400, (b, u, e) => nearest(u, e.filter(x => x.isMag))],
  ['e_fast', '속도 빠른 적', '적', 400, (b, u, e) => by(e, x => x.speed, -1)],
  ['e_fly', '비행 적', '적', 450, (b, u, e) => nearest(u, e.filter(x => x.fly))],
  ['e_summon', '소환된 적', '적', 450, (b, u, e) => nearest(u, e.filter(x => x.summon))],
  ['e_boss', '보스', '적', 500, (b, u, e) => nearest(u, e.filter(x => x.boss))],
  ['e_attacker', '나를 공격한 적', '적', 600, (b, u, e) => (u.lastBy && !u.lastBy.dead && e.includes(u.lastBy)) ? u.lastBy : null],
  ['e_cluster', '적이 모여 있는 곳', '적', 700, (b, u, e) => by(e, x => -e.filter(y => Math.hypot(x.x - y.x, x.y - y.y) <= 1.6).length)],
  ['e_many', '적 3명 이상일 때', '적', 500, (b, u, e) => e.length >= 3 ? nearest(u, e) : null],
  ['e_few', '적 1명 남았을 때', '적', 500, (b, u, e) => e.length === 1 ? e[0] : null],
  ['a_lowhp', 'HP 가장 낮은 아군', '아군', 200, (b, u, e, f) => by(f, x => hp(x))],
  ['a_hp70', 'HP 70% 이하 아군', '아군', 200, (b, u, e, f) => by(f.filter(x => hp(x) <= 0.7), x => hp(x))],
  ['a_hp50', 'HP 50% 이하 아군', '아군', 250, (b, u, e, f) => by(f.filter(x => hp(x) <= 0.5), x => hp(x))],
  ['a_hp30', 'HP 30% 이하 아군', '아군', 300, (b, u, e, f) => by(f.filter(x => hp(x) <= 0.3), x => hp(x))],
  ['a_noshield', '보호막 없는 아군', '아군', 400, (b, u, e, f) => nearest(u, f.filter(x => !(x.shield > 0)))],
  ['a_tank', '전열 아군', '아군', 450, (b, u, e, f) => nearest(u, f.filter(x => x.role === '전열'))],
  ['a_dps', '공격력 높은 아군', '아군', 450, (b, u, e, f) => by(f, x => Math.max(x.atk, x.mag), -1)],
  ['a_back', '후열 아군', '아군', 450, (b, u, e, f) => by(f.filter(x => x.rng > 2.4), x => x.y, -1)],
  ['self_hp70', '자신 HP 70% 이하', '자신', 150, (b, u) => hp(u) <= 0.7 ? u : null],
  ['self_hp50', '자신 HP 50% 이하', '자신', 200, (b, u) => hp(u) <= 0.5 ? u : null],
  ['self_hp30', '자신 HP 30% 이하', '자신', 250, (b, u) => hp(u) <= 0.3 ? u : null],
  ['self_shield', '자신 보호막 없음', '자신', 300, (b, u) => !(u.shield > 0) ? u : null],
  ['res_low', '공명 30% 이하', '상황', 350, (b, u) => b.reson / b.resonMax <= 0.3 ? u : null],
  ['res_high', '공명 80% 이상', '상황', 350, (b, u) => b.reson / b.resonMax >= 0.8 ? u : null],
  ['once', '전투 중 한 번만', '상황', 600, (b, u, e, f, slot) => slot.used ? null : (nearest(u, e) || null)],
  ['wave_late', '마지막 웨이브', '상황', 600, (b, u, e) => b.wave >= b.waves.length - 1 ? nearest(u, e) : null],
];
export const COND = Object.fromEntries(COND_LIST.map(c => [c[0], { id: c[0], ko: c[1], grp: c[2], price: c[3], fn: c[4] }]));
export const OWNED_DEFAULT = () => Object.fromEntries(COND_LIST.filter(c => c[3] === 0).map(c => [c[0], 1]));
export const ACTS = [['attack', '공격'], ['skill', '스킬 1'], ['skill2', '스킬 2'], ['skill3', '스킬 3'], ['skill4', '스킬 4'], ['retreat', '후퇴'], ['hold', '제자리 대기']];
export const defaultSlots = def => {
  const r = def && def.role;
  if (r === '치유' || r === '지원') return [{ c: 'a_any', a: 'skill' }, { c: 'a_any', a: 'skill2' }, { c: 'e_default', a: 'attack' }, null, null];
  return [{ c: 'e_default', a: 'skill' }, { c: 'e_default', a: 'skill2' }, { c: 'e_default', a: 'attack' }, null, null];
};
// 슬롯 이전 호환: 구버전 규칙 -> 슬롯 (tgt는 폴백으로 유지)
export function ensureSlots(m, def) { if (!Array.isArray(m.slots)) m.slots = defaultSlots(def); while (m.slots.length < 5) m.slots.push(null); return m; }
