// 전투 시뮬레이션 (DOM 없음: 노드에서 밸런스 테스트 가능)
import { PFX } from './pfxmeta.js';
import { T } from './i18n.js';
import { applyEquip } from './items.js';
import { COND, ensureSlots, defaultSlots } from './macro.js';
import { GX, GY, GCD_TIME, CLS, CLASSES, skillsFor, ENEMY, lvMult, derive, DEF_CAP, enemyMult, enemyAtkMult, REGIONS, STAGES_PER_REGION } from './data.js';

let UID = 1;
// 평타 휘두르기 이펙트(클래스 스프라이트 id별). 배열이면 번갈아 사용
const SWING = { 'lm-mw3': ['melee-sword-slash'], 'lm-fw': ['impacts-blunt-hit'], 'lm-hk': ['melee-sword-slash', 'melee-double-slash'], 'lm-hk2': ['melee-sword-slash', 'melee-double-slash'], 'lm-mw': ['melee-sword-slash', 'melee-double-slash'], 'lm-kg': ['melee-sword-slash'], 'uf-knight': ['melee-double-slash'], 'uf-spearman': ['melee-thrust'], 'ng-boy': ['melee-claw-swipe'], 'ng-girl': ['melee-dagger-flurry'], 'lm-mh3': ['melee-dagger-flurry'], 'vx-dk': ['melee-spin-slash'], 'lm-mw2': ['impacts-blunt-hit'] };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const DEFAULT_MACRO = def => ({ tgt: null, stance: 'attack', skill: 'auto', slots: defaultSlots(def), r1: ['none', 'none'], r2: ['none', 'none'] });
// 규칙 조건: self30(자신 HP 30% 이하) enemy3(적 3명 이상) boss(보스 생존) ally50(아군 HP 50% 이하 존재) 행동: retreat skillnow focuslow focusboss
export const RULE_CONDS = [['none', '(없음)'], ['self30', '자신 HP 30% 이하'], ['enemy3', '적 3명 이상'], ['boss', '보스가 있을 때'], ['ally50', '아군 HP 50% 이하']];
export const RULE_ACTS = [['none', '(없음)'], ['retreat', '뒤로 물러남'], ['skillnow', '스킬 즉시 사용'], ['focuslow', '체력 낮은 적 집중'], ['focusboss', '보스 집중']];

export function makeUnit(def, team, x, y, lv, extra = {}) {
  const m = lvMult(lv, def.g); const ds = derive({ ...def, id: def.sprite }, m, lv, team === 'e' || !!extra.summon);
  const u = {
    uid: UID++, team, sprite: def.sprite, ko: def.ko, role: def.role || '', x, y, tx: x, ty: y, fx: x, fy: y,
    maxhp: Math.round(def.hp * m), atk: ds.atk, mag: ds.mag, mdef: ds.mdef, isMag: ds.isMag, speed: ds.speed, crit: ds.crit, def: ds.def, aspd: def.aspd, rng: def.rng, mv: def.mv, proj: def.proj || null,
    sk: def.sk || null, lv, fly: !!def.fly, scale: def.scale || 1, boss: !!def.boss,
    state: 'idle', st: 0, face: team === 'a' ? -1 : 1, cdA: Math.random() * 0.5, cdS: def.sk ? def.sk.cd * 0.4 : 0, target: null,
    shield: 0, shieldT: 0, buffs: [], dots: [], stun: 0, taunt: null, flash: 0, kb: 0, dead: false, deadT: 0,
    macro: ensureSlots(extra.macro || DEFAULT_MACRO(def), def), tgtMode: def.tgt || 'near', pend: null, retreat: 0, summon: !!extra.summon, life: extra.life || 0, manual: false,
  };
  u.hp = u.maxhp; return u;
}
export function allyFromRoster(cls, lv, x, y, macro, skills, equip) { const u = makeUnit({ ...cls, sprite: cls.id }, 'a', x, y, lv, { macro }); if (equip) applyEquip(u, equip); const l = skills || [cls.sk, cls.sk2]; u.skl = l.filter(Boolean).map((s, i) => ({ s, cd: s.cd * 0.4 })); u.sk = u.skl[0].s; u.cdS = u.skl[0].cd; u.skl[0].cd = 0; return u; }
export function classFoe(cid, lv, x, y) {
  const cls = CLS[cid]; const u = makeUnit({ ...cls, sprite: cls.id }, 'e', x, y, lv, {}); u.tr = []; u.face = 1;
  const l = skillsFor(cls, { [cid]: lv }).filter(Boolean); u.skl = l.map((s, i) => ({ s, cd: s.cd * 0.5 })); if (u.skl.length) { u.sk = u.skl[0].s; u.cdS = u.skl[0].cd; u.skl[0].cd = 0; } u.sumT = 6; return u;
}
// 투기장: 상대 팀은 직업 유닛. 값은 내 설정(추정)
export function buildArena(rank, avgLv, seed) {
  const rnd = mulberry(seed * 31 + rank), ids = CLASSES.map(c => c.id), n = Math.min(8, 4 + Math.floor(rank / 2));
  const lv = Math.max(1, Math.round(avgLv * Math.min(1.6, 0.9 + rank * 0.05)));
  const list = []; for (let i = 0; i < n; i++) list.push({ kind: 'cls:' + ids[Math.floor(rnd() * ids.length)], lv, boss: 0 });
  return { waves: [list], p: 0, boss: false, arena: true };
}
export const SEEN = new Set();
export function enemyUnit(kind, p, x, y, boss = 0, elite = 0) {
  const t = ENEMY[kind], em = enemyMult(p), ema = enemyAtkMult(p), b = boss || 1;
  const hpm = boss ? 3.2 * b * (p < 40 ? (globalThis.BOSSE ?? 0.8) : 1) : (elite ? 1.7 : 1), atkm = boss ? 1.25 : (elite ? 1.2 : 1);
  const u = makeUnit({ ko: t.ko, role: '', hp: t.hp * em * hpm, atk: t.atk * ema * atkm, def: t.def * (1 + 0.03 * p), aspd: t.aspd, rng: t.rng, mv: t.mv, proj: t.proj, fly: t.fly, scale: boss ? 1.25 + 0.15 * b : (elite ? 1.2 : 1), boss: !!boss, sprite: 'e-' + (t.spr || kind) }, 'e', x, y, 1); u.tr = t.tr || []; if (u.tr.includes('armored')) { u.def *= 1.8; } if (u.tr.includes('stealth')) u.hidden = true; u.sumT = 6; if (p >= 80) { u.pas = { ign: (globalThis.LIGN ?? 0.15) * Math.max(0, Math.min(31, p - 80)) / 31, heal: 0, gath: 0, vamp: 0 }; } // 후반 적 방어 관통 램프(22:25, p80→p111에서 0→30%)
  u.maxhp = Math.round(t.hp * em * hpm); u.hp = u.maxhp; { const ds = derive({ ko: t.ko, atk: t.atk * ema * atkm, def: t.def, mv: t.mv, proj: t.proj, rng: t.rng }, 1, 1, true); u.atk = ds.atk; u.mag = ds.mag; u.isMag = ds.isMag; u.mdef = t.def * (1 + 0.03 * p) * (ds.isMag ? 1.3 : 0.6); } return u;
}
export function buildWaves(r, s) {
  const reg = REGIONS[r], p = r * STAGES_PER_REGION + s, boss = s === STAGES_PER_REGION - 1;
  const rnd = mulberry(r * 97 + s * 13 + 5);
  const waves = [], nW = Math.min(36, 3 + Math.floor(p * 0.2)) + (boss ? 2 : 0);
  for (let w = 0; w < nW; w++) {
    const last = w === nW - 1, mid = boss && w === Math.floor(nW / 2), cnt = Math.min(p >= 80 ? (globalThis.LCNT ?? 10) : 10, 3 + Math.floor(p / 16) + Math.floor(w / 8) + (last ? 1 : 0));
    const list = [];
    const kindW = w > 0 && !last && !mid && p >= 4 ? (w % 6 === 3 ? 'elite' : (w % 6 === 1 && p >= 8 ? 'swarm' : '')) : '';
    const n2 = kindW === 'elite' ? Math.max(2, Math.ceil(cnt / 2.5)) : kindW === 'swarm' ? Math.min(p >= 80 ? (globalThis.LCNT ?? 10) + 2 : 12, Math.ceil(cnt * 1.5)) : cnt;
    for (let i = 0; i < n2; i++) list.push({ kind: reg.pool[Math.floor(rnd() * reg.pool.length)], boss: 0, elite: kindW === 'elite' ? 1 : 0 });
    if (boss && last) list.unshift({ kind: reg.boss[0], boss: reg.boss[1] });
    else if (mid || (w > 0 && w % 10 === 9)) list.unshift({ kind: reg.boss[0], boss: Math.max(0.6, reg.boss[1] * 0.55) });
    waves.push(list);
  }
  return { waves, p, boss };
}
// 심연 탑(딥 다크): 지역 한계를 넘는 무한 층. 5층마다 보스. 값은 내 설정(추정)
export function buildDeep(f) {
  const p = 14 * STAGES_PER_REGION + f * 3, boss = f % 5 === 0, rnd = mulberry(f * 131 + 7);
  const pool = [...new Set(REGIONS.flatMap(r => r.pool))], bosses = REGIONS.map(r => r.boss);
  const nW = Math.min(20, 4 + Math.floor(f / 3)) + (boss ? 1 : 0), waves = [];
  for (let w = 0; w < nW; w++) {
    const last = w === nW - 1, cnt = Math.min(10, 4 + Math.floor(f / 6) + Math.floor(w / 6) + (last ? 1 : 0)), list = [];
    for (let i = 0; i < cnt; i++) list.push({ kind: pool[Math.floor(rnd() * pool.length)], boss: 0 });
    if (boss && last) { const bb = bosses[Math.floor(rnd() * bosses.length)]; list.unshift({ kind: bb[0], boss: Math.max(1.2, bb[1]) }); }
    waves.push(list);
  }
  return { waves, p, boss };
}
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export const RESON_GATHER = new Set(['힐러', '알케미스트', '클레릭', '프리스트']);
export const resonCost = s => s.ec ?? Math.round(s.cd * 1.1 + (s.r ? 2 : 0) + (s.k === 'summon' ? 10 : 0));
export class Battle {
  constructor(allies, stageInfo, opts = {}) {
    this.units = allies.slice(); this.fx = []; this.proj = []; this.pop = []; this.t = 0; this.wave = -1; this.waves = stageInfo.waves; this.p = stageInfo.p; this.boss = stageInfo.boss;
    this.result = null; this.kills = 0; this.sfx = []; this.opts = opts; this.waveDelay = 0.6; this.log = [];
    this.occ = Array.from({ length: GY }, () => Array(GX).fill(null));
    for (const u of this.units) { this.occ[u.y][u.x] = u; u.hx = u.x; u.hy = u.y; }
    this.rand = mulberry(opts.seed || 1234);
    const na = this.units.filter(u => u.team === 'a').length; this.resonMax = 60 + na * 12; this.reson = this.resonMax * 0.6; this.gcd = {}; this.tiles = [];
  }
  get allies() { return this.units.filter(u => u.team === 'a' && !u.dead); }
  get enemies() { return this.units.filter(u => u.team === 'e' && !u.dead); }
  spawnWave() {
    this.wave++; const list = this.waves[this.wave]; const cells = [];
    for (let y = 0; y < 4; y++) for (let x = 0; x < GX; x++) cells.push([x, y]);
    // 중앙 우선 배치
    cells.sort((a, b) => (a[1] - b[1]) * 0.6 + Math.abs(a[0] - 2.5) * 0.3 + this.rand() * 1.2 - ((b[1] - a[1]) * 0.6 + Math.abs(b[0] - 2.5) * 0.3 + this.rand() * 1.2));
    const used = [];
    for (const e of list) {
      let c = cells.find(([x, y]) => !this.occ[y][x] && !used.includes(x + ',' + y)); if (!c) break;
      used.push(c[0] + ',' + c[1]);
      const u = e.kind.startsWith('cls:') ? classFoe(e.kind.slice(4), e.lv || 1, c[0], c[1]) : (SEEN.add(e.kind), enemyUnit(e.kind, this.p, c[0], c[1], e.boss, e.elite)); u.spawnT = 0.5; u.face = 1;
      this.units.push(u); this.occ[c[1]][c[0]] = u;
      this.fx.push({ n: 'teleport', x: c[0], y: c[1], t: 0, s: 1, z: 10 });
    }
    this.sfx.push('wave'); this.announce = { t: 0, txt: this.boss && this.wave === this.waves.length - 1 ? T('보스 출현!') : T('웨이브 {w}/{n}', { w: this.wave + 1, n: this.waves.length }) };
  }
  update(dt) {
    if (this.result) return;
    this.t += dt;
    if (this.wave < 0 || (this.enemies.length === 0 && this.wave < this.waves.length - 1)) {
      this.waveDelay -= dt; if (this.waveDelay <= 0) { this.spawnWave(); this.waveDelay = 1.0; }
    }
    // 공명: 부대 공유 자원. 기본 회복 + 공명 모으기 패시브 보유 직업
    for (const k in this.gcd) if (this.gcd[k] > 0) this.gcd[k] -= dt;
    for (const tl of this.tiles) { tl.life -= dt;
      if (tl.kind === 'mine') { const trig = this.units.find(e => !e.dead && e.team !== tl.team && Math.hypot(e.x - tl.x, e.y - tl.y) <= 1.0); if (trig) { tl.life = 0; this.pfx('explosions-small-explosion', tl.x, tl.y, 1, null); for (const e of this.units.filter(e => !e.dead && e.team !== tl.team && Math.hypot(e.x - tl.x, e.y - tl.y) <= tl.r)) this.hurt(e, tl.dmg, tl.owner, { noFx: true }); } }
      else { tl.tick -= dt; if (tl.tick <= 0) { tl.tick += 1; for (const e of this.units.filter(e => !e.dead && Math.hypot(e.x - tl.x, e.y - tl.y) <= tl.r)) this.hurt(e, tl.dps, tl.owner, { pure: true, dot: true, noFx: true }); } } }
    this.tiles = this.tiles.filter(t => t.life > 0);
    { let g = 1.0 + 0.45 * this.allies.filter(a => !a.summon).length; for (const a of this.allies) if (!a.summon) { if (a.pas) g += a.pas.gath || 0; else if (RESON_GATHER.has(a.ko)) g += 0.9; } this.reson = Math.min(this.resonMax, this.reson + g * dt); }
    for (const u of this.units) if (!u.dead) this.tick(u, dt); else u.deadT += dt;
    this.units = this.units.filter(u => !(u.dead && u.deadT > 1.6));
    for (const f of this.fx) f.t += dt; this.fx = this.fx.filter(f => f.t < (f.dur || 1.2));
    for (const p of this.proj) { p.t += dt; if (!p.done && p.t >= p.dur) { p.done = true; p.cb && p.cb(); } }
    this.proj = this.proj.filter(p => !p.done);
    for (const p of this.pop) p.t += dt; this.pop = this.pop.filter(p => p.t < 0.9);
    if (this.announce) { this.announce.t += dt; if (this.announce.t > 1.6) this.announce = null; }
    if (this.wave >= 0 && this.enemies.length === 0 && this.wave >= this.waves.length - 1 && this.pendingEnemies() === 0) { this.result = 'win'; }
    if (this.allies.filter(u => !u.summon).length === 0 && this.wave >= 0) this.result = 'lose';
    if (this.t > 200 + this.waves.length * 30 && !this.result) this.result = 'lose';
  }
  pendingEnemies() { return 0; }
  statMul(u, stat) { let m = 1; for (const b of u.buffs) if (b.stat === stat) m += b.v; return m; }
  tick(u, dt) {
    u.st += dt; if (u.flash > 0) u.flash -= dt; if (u.kb > 0) u.kb -= dt;
    if (u.spawnT > 0) { u.spawnT -= dt; return; }
    if (u.life) { u.life -= dt; if (u.life <= 0) { this.kill(u, null, true); return; } }
    if (u.tr && u.tr.length && u.team === 'e') {
      if (u.tr.includes('enrage') && !u.enr && u.hp < u.maxhp * 0.35) { u.enr = 1; u.atk *= 1.5; u.mag *= 1.5; this.pop.push({ x: u.x, y: u.y, t: 0, txt: T('분노!'), c: '#ff7a5a', ox: 0 }); this.pfx('status-rage', u.x, u.y, 1, null); this.sfx.push('rage'); }
      if (u.tr.includes('charge')) { if (u.chg == null) { u.chg = 2.5; u.mv0 = u.mv; u.mv *= 2.2; } else if (u.chg > 0 && (u.chg -= dt) <= 0) u.mv = u.mv0; }
      if (u.tr.includes('regen') && u.hp < u.maxhp) u.hp = Math.min(u.maxhp, u.hp + u.maxhp * 0.02 * dt);
      if (u.hidden && this.allies.some(a => dist(a, u) <= 2.4)) { u.hidden = false; this.pfx('arcane-blink-in', u.x, u.y, 0.7, null); this.pop.push({ x: u.x, y: u.y, t: 0, txt: T('은신 해제'), c: '#ffd0ff', ox: 0 }); }
      if (u.tr.includes('summoner') && (u.sumT -= dt) <= 0 && this.allies.length) { u.sumT = 11; this.summonFor(u); }
    }
    if (u.shieldT > 0) { u.shieldT -= dt; if (u.shieldT <= 0) u.shield = 0; }
    for (const b of u.buffs) b.t -= dt; u.buffs = u.buffs.filter(b => b.t > 0);
    for (const d of u.dots) { d.t -= dt; d.tick -= dt; if (d.tick <= 0) { d.tick += 1; this.hurt(u, d.pct ? Math.max(1, Math.round(u.hp * d.pct)) : d.v, d.src, { dot: true, pure: d.pct ? true : false }); if (u.dead) return; } } u.dots = u.dots.filter(d => d.t > 0);
    if (u.taunt) { u.taunt.t -= dt; if (u.taunt.t <= 0) u.taunt = null; }
    u.cdA -= dt * u.speed; u.cdS -= dt * u.speed; if (u.skl) for (let i = 1; i < u.skl.length; i++) u.skl[i].cd -= dt * u.speed; if (u.retreat > 0) u.retreat -= dt;
    if (u.stun > 0) { u.stun -= dt; if (u.state === 'atk') { u.state = 'idle'; u.pend = null; } u.state = u.state === 'hit' ? 'hit' : 'idle'; return; }
    if (u.state === 'hit') { if (u.st > 0.28) { u.state = 'idle'; u.st = 0; } else return; }
    if (u.state === 'atk') {
      if (u.pend && u.st >= u.pend.at) { const f = u.pend.fn; u.pend = null; f(); }
      if (u.st >= u.atkDur) { u.state = 'idle'; u.st = 0; u.pend = null; }
      return;
    }
    if (u.state === 'move') {
      u.mt += dt; const k = Math.min(1, u.mt / u.mdur);
      u.fx = u.sx + (u.tx - u.sx) * k; u.fy = u.sy + (u.ty - u.sy) * k;
      if (k >= 1) { this.occ[u.y][u.x] = null; u.x = u.tx; u.y = u.ty; u.fx = u.x; u.fy = u.y; u.state = 'idle'; u.st = 0; } else return;
    }
    this.think(u);
  }
  foes(u) { return u.team === 'a' ? this.enemies.filter(e => !e.hidden) : this.allies; }
  friends(u) { return u.team === 'a' ? this.allies : this.enemies; }
  condTrue(u, c) {
    if (c === 'self30') return u.hp / u.maxhp <= 0.3;
    if (c === 'enemy3') return this.foes(u).length >= 3;
    if (c === 'boss') return this.foes(u).some(e => e.boss);
    if (c === 'ally50') return this.friends(u).some(a => a.hp / a.maxhp <= 0.5);
    return false;
  }
  pickTarget(u, foes) {
    if (!foes.length) return null;
    const tn = foes.filter(f => f.taunt && f.taunt.by === u);
    // 도발 당한 상태면 도발자 우선
    for (const f of this.foes(u)) if (f.taunt && f.taunt.by && !f.taunt.by.dead && f.team !== u.team && false) { }
    const tauntedBy = this.friends(u).filter(a => a.taunt).length; void tauntedBy;
    const forced = foes.filter(f => u.taunt && u.taunt.by === f);
    if (forced.length) return forced[0];
    if (u.team === 'a' && this.focus && !this.focus.dead && foes.includes(this.focus)) return this.focus;
    if (u.slotTgt && !u.slotTgt.dead && foes.includes(u.slotTgt)) return u.slotTgt;
    let mode = u.macro.tgt || u.tgtMode;
    for (const r of [u.macro.r1, u.macro.r2]) { if (r[0] !== 'none' && this.condTrue(u, r[0])) { if (r[1] === 'focuslow') mode = 'low'; if (r[1] === 'focusboss') mode = 'boss'; } }
    const d = f => dist(u, f);
    let best = null, bs = 1e9;
    for (const f of foes) {
      let s = d(f);
      if (mode === 'low') s = f.hp / f.maxhp * 10 + d(f) * 0.2;
      else if (mode === 'boss') s = (f.boss ? -100 : 0) + d(f);
      else if (mode === 'ranged') s = (f.rng > 2 ? -50 : 0) + d(f);
      else if (mode === 'back') s = (u.team === 'a' ? f.y : -f.y) + d(f) * 0.1;
      if (s < bs) { bs = s; best = f; }
    }
    return best;
  }
  // i번째 스킬 시전 시도 (0번은 u.sk/u.cdS 사용)
  // 소모품: 플레이어가 전투 중 직접 쓰는 유일한 행동 (원작 방식)
  usePotion(kind) {
    if (this.result) return false;
    if (kind === 'hp') { for (const a of this.allies) { this.heal(a, a.maxhp * 0.35); this.pfx('holy-heal-aoe', a.x, a.y, 0.7, null); } this.sfx.push('skill'); return true; }
    if (kind === 'res') { this.reson = Math.min(this.resonMax, this.reson + this.resonMax * 0.5); this.sfx.push('skill'); return true; }
    return false;
  }
  summonFor(u) {
    let n = 0; for (let dy = -2; dy <= 2 && n < 2; dy++) for (let dx = -2; dx <= 2 && n < 2; dx++) { const cx = u.x + dx, cy = u.y + dy; if (!this.freeCell(cx, cy)) continue;
      const m = enemyUnit(Math.random() < 0.5 ? 'skeleton' : 'rat', this.p, cx, cy, 0); m.maxhp = Math.round(m.maxhp * 0.6); m.hp = m.maxhp; m.spawnT = 0.4; m.face = 1; m.tr = []; this.units.push(m); this.occ[cy][cx] = m; this.pfx('arcane-magic-circle-cast', cx, cy, 0.6, null); n++; }
    this.pop.push({ x: u.x, y: u.y, t: 0, txt: T('소환!'), c: '#ffb0ff', ox: 0 });
  }
  castIdx(u, foes, i) {
    if (!u.skl || !u.skl[i]) return false; if (i === 0) return u.cdS <= 0 && this.trySkill(u, foes);
    const e = u.skl[i]; if (e.cd > 0) return false;
    const s0 = u.sk, c0 = u.cdS; u.sk = e.s; u.cdS = 0; const r = this.trySkill(u, foes); if (r) e.cd = u.cdS; u.sk = s0; u.cdS = c0; return r;
  }
  think(u) {
    const foes = this.foes(u); if (!foes.length) { if (u.team === 'a' && u.hx !== undefined && (u.x !== u.hx || u.y !== u.hy) && !u.summon) this.stepToward(u, { x: u.hx, y: u.hy }); return; }
    const m = u.macro;
    let retreat = u.retreat > 0, hold = false; u.slotTgt = null;
    const fr = this.friends(u);
    // 수동 스킬 버튼
    if (u.manual && u.sk && u.cdS <= 0) { if (this.trySkill(u, foes)) { u.manual = false; return; } }
    if (u.team === 'a' && !u.summon) {
      // 매크로: 위에서부터 조건 패널이 대상을 찾으면 실행 패널 수행
      for (const slot of m.slots) {
        if (!slot || !COND[slot.c]) continue;
        const t = COND[slot.c].fn(this, u, foes, fr, slot); if (!t) continue;
        const isEnemy = t.team !== u.team;
        if (slot.a === 'attack') { if (!isEnemy) continue; u.slotTgt = t; break; }
        if (slot.a === 'skill') {
          if (!u.sk || m.skill === 'hold') continue;
          u.slotTgt = t; if (this.castIdx(u, foes, 0)) { slot.used = true; return; } u.slotTgt = null; continue;
        }
        if (/^skill[234]$/.test(slot.a)) { if (m.skill === 'hold') continue; u.slotTgt = t; if (this.castIdx(u, foes, +slot.a.slice(5) - 1)) { slot.used = true; return; } u.slotTgt = null; continue; }
        if (slot.a === 'retreat') { retreat = true; slot.used = true; break; }
        if (slot.a === 'hold') { hold = true; slot.used = true; if (isEnemy) u.slotTgt = t; break; }
      }
    } else if (u.sk && u.cdS <= 0 && (m.skill === 'auto')) { if (this.trySkill(u, foes)) return; }
    let tgt = this.pickTarget(u, foes);
    // 힐러/지원은 부상 아군이 없고 적도 사거리 밖이면 전진
    u.target = tgt; if (!tgt) return;
    const d = dist(u, tgt), range = u.rng + 0.01;
    // 거리유지(카이팅)
    if ((m.stance === 'kite' || (u.rng > 2.5 && m.stance === 'attack')) && d < Math.min(2.2, u.rng - 1) && !u.fly) { if (this.stepAway(u, foes)) return; }
    if (retreat) { if (this.stepAway(u, foes)) return; }
    if (d <= range) {
      if (u.cdA <= 0) this.startAttack(u, tgt);
      else u.face = Math.sign((tgt.x - tgt.y) - (u.x - u.y)) || u.face;
      return;
    }
    if (m.stance === 'hold' || hold) return;
    this.stepToward(u, tgt);
  }
  freeCell(x, y) { if (x < 0 || y < 0 || x >= GX || y >= GY) return false; const o = this.occ[y][x]; if (o && o.dead) { this.occ[y][x] = null; return true; } return !o; } // 12/3: 시체가 칸을 막아 적이 멈추던 버그 수정(죽은 유닛 점유 무시)
  beginMove(u, nx, ny) {
    this.occ[ny][nx] = u; u.sx = u.x; u.sy = u.y; u.tx = nx; u.ty = ny; u.state = 'move'; u.mt = 0; const dd = Math.hypot(nx - u.x, ny - u.y);
    u.mdur = dd / (u.mv * this.statMul(u, 'spd')); u.st = 0;
    u.face = Math.sign((nx - ny) - (u.x - u.y)) || u.face;
  }
  stepToward(u, t) {
    let best = null, bs = dist(u, t) - 1e-6;
    // 도달 가능 시도: 인접 8방향 (코너 컷 허용)
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = u.x + dx, ny = u.y + dy; if (!this.freeCell(nx, ny)) continue;
      let s = Math.hypot(nx - t.x, ny - t.y) + (dx && dy ? 0.05 : 0) + this.rand() * 0.04;
      if (s < bs) { bs = s; best = [nx, ny]; }
    }
    if (best) this.beginMove(u, best[0], best[1]);
    else { // 막힘: 옆으로 비껴가기
      const opts = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if ((dx || dy) && this.freeCell(u.x + dx, u.y + dy)) opts.push([u.x + dx, u.y + dy]); }
      if (opts.length && this.rand() < 0.3) { const o = opts[Math.floor(this.rand() * opts.length)]; this.beginMove(u, o[0], o[1]); }
    }
  }
  stepAway(u, foes) {
    let near = foes[0]; for (const f of foes) if (dist(u, f) < dist(u, near)) near = f;
    let best = null, bs = dist(u, near) + 0.2;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = u.x + dx, ny = u.y + dy; if (!this.freeCell(nx, ny)) continue;
      const s = Math.hypot(nx - near.x, ny - near.y); if (s > bs) { bs = s; best = [nx, ny]; }
    }
    if (best) { this.beginMove(u, best[0], best[1]); return true; } return false;
  }
  faceTo(u, t) { u.face = Math.sign((t.x - t.y) - (u.x - u.y)) || u.face; }
  startAttack(u, tgt) {
    const sp = this.statMul(u, 'aspd'); u.cdA = u.aspd / sp; u.state = 'atk'; u.st = 0; u.atkDur = Math.min(0.9, Math.max(0.35, u.aspd * 0.6 / sp)); this.faceTo(u, tgt);
    u.pend = { at: u.atkDur * 0.55, fn: () => this.doAttack(u, tgt) };
  }
  dmgOf(u, mult = 1) { return (u.isMag ? u.mag : u.atk) * this.statMul(u, 'atk') * mult; }
  doAttack(u, tgt) {
    if (u.dead) return; if (tgt.dead) { tgt = this.pickTarget(u, this.foes(u)); if (!tgt) return; }
    const dmg = this.dmgOf(u, 1);
    if (u.rng > 2.4 || u.proj) {
      this.proj.push({ x0: u.x, y0: u.y, x1: tgt.x, y1: tgt.y, t: 0, dur: Math.max(0.12, dist(u, tgt) * 0.07), kind: u.proj || 'arrow', cb: () => { if (!tgt.dead) this.hurt(tgt, dmg, u, { basic: true }); } });
    } else { this.hurt(tgt, dmg, u, { basic: true });
      if (u.tr && u.tr.includes('aoe')) for (const o2 of this.foes(u)) if (o2 !== tgt && Math.hypot(o2.x - tgt.x, o2.y - tgt.y) <= 1.3) this.hurt(o2, dmg * 0.6, u, { noFx: false });
      if (u.tr && u.tr.includes('poison') && !tgt.dead) { const ex = tgt.dots.find(d => d.pct && d.src === u); if (ex) ex.t = 5; else tgt.dots.push({ t: 5, tick: 1, pct: 0.05, src: u }); }; }
    // 힐러 계열: 약한 평타
  }
  // 피해 계산
  hurt(t, raw, src, o = {}) {
    if (t.dead) return 0;
    const magic = !!(src && src.isMag), df = (magic ? t.mdef : t.def) * this.statMul(t, 'def') * (src && src.pas ? 1 - Math.min(0.8, src.pas.ign) : 1);
    if (!o.pure && !o.dot && t.speed > 1 && this.rand() < Math.min(0.25, (t.speed - 1) * 0.5)) { this.pop.push({ x: t.x, y: t.y, t: 0, txt: T('회피'), c: '#cfe8ff', ox: 0 }); return 0; }
    if (magic && t.tr && t.tr.includes('magnull') && !o.pure) { this.pop.push({ x: t.x, y: t.y, t: 0, txt: T('무효'), c: '#aab', ox: 0 }); return 0; }
    let dmg = o.pure ? raw : raw * Math.max(1 - DEF_CAP, 100 / (100 + df * 3));
    let crit = false; if (!o.dot && !o.noCrit && src && this.rand() < (src.crit || 0.08)) { dmg *= 1.5; crit = true; }
    if (!o.dot && !o.pure) dmg *= 0.92 + this.rand() * 0.16;   // 피해 편차 ±8% (추정)
    dmg = Math.max(1, Math.round(dmg));
    const sh0 = t.shield; if (t.shield > 0) { const a = Math.min(t.shield, dmg); t.shield -= a; dmg -= a; }
    if (src && src.pas && src.pas.vamp && !o.dot && dmg > 0 && !src.dead) this.heal(src, dmg * src.pas.vamp); t.hp -= dmg; t.flash = 0.12; if (src && src.team !== t.team) t.lastBy = src; if (!o.dot && t.state !== 'atk' && !t.boss && t.state !== 'dead') { t.state = 'hit'; t.st = 0; t.pend = null; }
    this.pop.push({ x: t.x, y: t.y, t: 0, txt: String(dmg), c: t.team === 'a' ? '#ff8080' : (crit ? '#ffe066' : '#ffffff'), big: crit, ox: (this.rand() - 0.5) * 14 });
    this.sfx.push('hit');
    if (!o.noFx) this.hitFx(t, src, o, crit, sh0 > 0 && dmg <= 0);
    if (magic && t.tr && t.tr.includes('reflect') && !o.reflect && src && !src.dead && dmg > 0) this.hurt(src, dmg * 0.3, t, { pure: true, noFx: true, noCrit: true, reflect: true });
    if (t.hp <= 0 && t.tr && t.tr.includes('revive') && !t.revived) { t.revived = true; t.hp = Math.round(t.maxhp * 0.4); this.pfx('holy-heal', t.x, t.y, 0.9, null); this.pop.push({ x: t.x, y: t.y, t: 0, txt: T('부활!'), c: '#ffe066', ox: 0 }); return dmg; }
    if (t.hp <= 0) this.kill(t, src); return dmg;
  }
  kill(t, src, silent) {
    if (t.boss && t.team === 'e') { this.pfx('explosions-small-explosion', t.x, t.y, 1.2, null); this.sfx.push('boom'); }
    this.sfx.push('die'); t.dead = true; t.hp = 0; t.state = 'dead'; t.st = 0; t.deadT = 0; this.occ[t.y][t.x] = null; if (t.state === 'move') this.occ[t.ty][t.tx] = null;
    if (t.tx !== t.x || t.ty !== t.y) { if (this.occ[t.ty] && this.occ[t.ty][t.tx] === t) this.occ[t.ty][t.tx] = null; }
    if (t.team === 'e') this.kills++;
  }
  heal(t, amt, by) { if (by && by.pas && by.pas.heal) amt *= 1 + by.pas.heal; if (t.team === 'a' && this.p >= 80) amt *= 1 - (globalThis.HEALCUT ?? 0) * Math.max(0, Math.min(31, this.p - 80)) / 31; /* 후반 힐 감소 실험(기본 0=꺼짐) */ if (t.dead) return; const a = Math.min(t.maxhp - t.hp, Math.round(amt)); if (a <= 0) return; t.hp += a; this.sfx.push('heal'); this.pop.push({ x: t.x, y: t.y, t: 0, txt: '+' + a, c: '#7dffa0', ox: 0 }); }
  addFx(n, x, y, s = 1, z = 15, src = null) {
    if (n.startsWith('pfx:')) { this.pfx(n.slice(4), x, y, s, src); return; }
    this.fx.push({ n, x, y, t: 0, s, z, dur: 1.2 });
  }
  // pixelfx 스프라이트시트 이펙트. melee-* 는 공격자 쪽(대상 방향 35%)에서 시작해 대상 쪽으로 휘두름, impacts-* 는 대상 위치에 터짐.
  pfx(k, x, y, s = 1, src = null) {
    if (this.fx.length > 60) return;
    let flip = false, ax = x, ay = y;
    if (src) { flip = ((x - y) - (src.x - src.y)) < 0 || (((x - y) === (src.x - src.y)) && src.face > 0); if (k.startsWith('melee-')) { ax = src.x + (x - src.x) * 0.35; ay = src.y + (y - src.y) * 0.35; } }
    const m = PFX[k]; const dur = m ? m.frames / m.fps + 0.05 : 0.8;
    this.fx.push({ n: 'pfx', k, x: ax, y: ay, t: 0, s, z: 25, flip, dur });
  }
  hitFx(t, src, o, crit, parried) {
    if (parried) { this.pfx('impacts-parry', t.x, t.y, 0.6, src); return; }
    if (crit) { this.pfx('impacts-crit-hit', t.x, t.y, 0.7, src); return; }
    if (o.basic && src) {
      const ranged = src.rng > 2.4 || src.proj;
      if (ranged) { this.pfx(src.proj && src.rng <= 4.6 ? 'impacts-hit-spark' : 'impacts-bullet-impact', t.x, t.y, src.proj && src.rng <= 4.6 ? 0.75 : 0.65, src); return; }
      const arr = SWING[src.sprite] || (src.team === 'e' ? (src.boss ? ['impacts-blunt-hit'] : ['melee-claw-swipe']) : ['melee-sword-slash']);
      const k = arr[(src.swing = (src.swing || 0) + 1) % arr.length]; this.pfx(k, t.x, t.y, k.startsWith('impacts') ? 0.7 : 0.8, src);
      if (!k.startsWith('impacts')) this.pfx('impacts-hit-spark', t.x, t.y, 0.7, src);
      return;
    }
    this.pfx('impacts-hit-spark', t.x, t.y, 0.7, src);
  }
  inRadius(c, list, r) { return list.filter(f => Math.hypot(f.x - c.x, f.y - c.y) <= r); }
  // 스킬 실행
  trySkill(u, foes) {
    const s = u.sk, fr = this.friends(u);
    const ec = u.team === 'a' ? resonCost(s) : 0; if (u.team === 'a' && s.g && this.gcd[s.g] > 0) return false;
    if (this.reson < ec) { u.noReson = true; return false; } u.noReson = false;
    const castAt = (fn, tgt) => { this.reson -= ec; if (u.team === 'a' && s.g) this.gcd[s.g] = GCD_TIME; u.cdS = s.cd; u.state = 'atk'; u.st = 0; u.atkDur = 0.55; if (tgt) this.faceTo(u, tgt); u.pend = { at: 0.28, fn }; u.castFlash = 0.5; this.sfx.push('skill'); this.pop.push({ x: u.x, y: u.y, t: 0, txt: T(s.n), c: '#a8d8ff', ox: 0, skill: true }); return true; };
    const K = s.k;
    if (K === 'heal') { const a = (u.slotTgt && u.slotTgt.team === u.team && !u.slotTgt.dead && u.slotTgt.hp < u.slotTgt.maxhp) ? u.slotTgt : fr.filter(x => x.hp / x.maxhp < 0.85).sort((a, b) => a.hp / a.maxhp - b.hp / b.maxhp)[0]; if (!a) return false; if (dist(u, a) > u.rng + 1) return false; return castAt(() => { this.heal(a, a.maxhp * s.m, u); this.addFx(s.fx, a.x, a.y, 1, 15, u); }, a); }
    if (K === 'healall') { if (!fr.some(x => x.hp / x.maxhp < 0.8)) return false; return castAt(() => { for (const a of fr) { this.heal(a, a.maxhp * s.m, u); this.addFx(s.fx, a.x, a.y, 0.8, 15, u); } }); }
    if (K === 'shield') { if (s.self) return castAt(() => { u.shield = u.maxhp * s.m; u.shieldT = s.dur; this.addFx(s.fx, u.x, u.y, 1, 15, u); }); const need = fr.some(x => !x.shield); if (!need) return false; return castAt(() => { for (const a of fr) { a.shield = a.maxhp * s.m; a.shieldT = s.dur; this.addFx(s.fx, a.x, a.y, 0.8, 15, u); } }); }
    if (K === 'buff') { if (!foes.length) return false; return castAt(() => { for (const a of fr) { a.buffs.push({ stat: s.stat, v: s.v, t: s.dur }); if (s.atk2) a.buffs.push({ stat: 'atk', v: s.atk2, t: s.dur }); this.addFx(s.fx, a.x, a.y, 0.8, 15, u); } }); }
    if (K === 'taunt') { const near = this.inRadius(u, foes, s.r); if (!near.length) return false; return castAt(() => { for (const e of this.inRadius(u, this.foes(u), s.r)) e.taunt = { by: u, t: s.dur }; u.shield = u.maxhp * s.shield; u.shieldT = s.dur; this.addFx(s.fx, u.x, u.y, 1.3, 15, u); }); }
    if (K === 'summon') { if (fr.filter(x => x.summon).length >= 4) return false; if (!foes.length) return false; return castAt(() => {
      const cells = []; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (this.freeCell(u.x + dx, u.y + dy)) cells.push([u.x + dx, u.y + dy]);
      cells.sort((a, b) => Math.hypot(a[0] - u.x, a[1] - u.y) - Math.hypot(b[0] - u.x, b[1] - u.y));
      for (let i = 0; i < s.n_ && i < cells.length; i++) {
        const [cx, cy] = cells[i]; const base = ENEMY[s.kind]; const mm = lvMult(u.lv) * 0.9;
        const su = makeUnit({ ko: s.kind === 'ghost' ? '정령' : '해골', hp: base.hp * 1.4 * mm, atk: base.atk * 1.6 * mm, def: base.def, aspd: base.aspd, rng: base.rng, mv: base.mv + 0.4, proj: base.proj, fly: base.fly, sprite: 'e-' + s.kind }, 'a', cx, cy, 1, { summon: true, life: s.dur });
        su.maxhp = Math.round(base.hp * 1.4 * mm); su.hp = su.maxhp; su.atk = base.atk * 1.6 * mm; su.face = u.face; su.spawnT = 0.3; this.units.push(su); this.occ[cy][cx] = su; this.addFx(s.fx, cx, cy, 0.8);
      } }); }
    if (K === 'gather') return castAt(() => { this.reson = Math.min(this.resonMax, this.reson + s.v); this.addFx(s.fx, u.x, u.y, 0.9, 15, u); });
    if (K === 'search') { if (!this.enemies.some(e => e.hidden)) return false; return castAt(() => { for (const e of this.enemies) if (e.hidden) { e.hidden = false; this.pop.push({ x: e.x, y: e.y, t: 0, txt: T('발각!'), c: '#ffd0ff', ox: 0 }); } this.addFx(s.fx, u.x, u.y, 1, 15, u); }); }
    if (K === 'debuff' || K === 'mine' || K === 'firetile') {
      const t0 = this.pickTarget(u, foes); if (!t0) return false; if (dist(u, t0) > u.rng + 2) return false;
      return castAt(() => {
        if (t0.dead) return;
        if (K === 'debuff') for (const e of this.inRadius(t0, this.foes(u), s.r || 0.1)) { e.buffs.push({ stat: s.stat, v: -s.v, t: s.dur }); this.addFx(s.fx, e.x, e.y, 0.6, 15, u); this.pop.push({ x: e.x, y: e.y, t: 0, txt: T('약화'), c: '#d6b0ff', ox: 0 }); }
        else if (K === 'mine') { this.tiles.push({ kind: 'mine', x: Math.round(t0.x), y: Math.round(t0.y), r: s.r, dmg: this.dmgOf(u, s.m), owner: u, team: u.team, life: 25, fx: s.fx }); }
        else this.tiles.push({ kind: 'fire', x: Math.round(t0.x), y: Math.round(t0.y), r: s.r, dps: u.lv * 1.2 + u.mag * 0.35, owner: u, life: s.dur, tick: 0 });
      }, t0);
    }
    // 공격형은 대상 필요
    let tgt = this.pickTarget(u, foes); if (!tgt) return false;
    const reach = (K === 'dash') ? 99 : (K === 'multi' && s.near ? 1.9 : u.rng + (K === 'dmg' ? 0.6 : 1));
    if (K !== 'dash' && dist(u, tgt) > reach) { if (K === 'chain' || K === 'multi') { /* 원거리 스킬은 사거리 여유 */ if (dist(u, tgt) > u.rng + 1.5) return false; } else return false; }
    if (K === 'dmg' || K === 'stunaoe' || K === 'drain' || K === 'exec') {
      return castAt(() => {
        if (u.dead) return; if (tgt.dead) tgt = this.pickTarget(u, this.foes(u)); if (!tgt) return;
        const apply = () => {
          const list = s.r ? this.inRadius(tgt, this.foes(u), s.r) : [tgt]; let tot = 0;
          for (const e of list) {
            let m = s.m; if (K === 'exec' && e.hp / e.maxhp <= s.thr) m = s.bonus;
            tot += this.hurt(e, this.dmgOf(u, m), u, { noFx: false }); if (K === 'stunaoe') e.stun = Math.max(e.stun, s.stun);
          }
          this.addFx(s.fx, tgt.x, tgt.y, s.r ? 1.3 : 1, 15, u);
          if (K === 'drain') this.heal(u, tot, u);
          if (s.heal) this.heal(u, u.maxhp * s.heal, u);
          if (s.healAlly) for (const a of this.inRadius(u, this.friends(u), s.r + 1)) this.heal(a, a.maxhp * s.healAlly, u);
        };
        if (s.fx === 'arrow' && s.r && !u.proj) { for (let i = 0; i < 9; i++) { const jx = tgt.x + (this.rand() - 0.5) * 2 * s.r, jy = tgt.y + (this.rand() - 0.5) * 2 * s.r; setTimeout0(this, i * 0.05, () => this.proj.push({ x0: jx, y0: jy, x1: jx, y1: jy, t: 0, dur: 0.28, kind: 'arrow', fall: 1, cb: () => {} })); } setTimeout0(this, 0.3, apply); }
        else if (u.rng > 2.4 || u.proj) this.proj.push({ x0: u.x, y0: u.y, x1: tgt.x, y1: tgt.y, t: 0, dur: Math.max(0.15, dist(u, tgt) * 0.07), kind: u.proj || 'arrow', cb: apply }); else apply();
      }, tgt);
    }
    if (K === 'dash') return castAt(() => {
      if (u.dead) return; const t = this.pickTarget(u, this.foes(u)); if (!t) return;
      // 대상 뒤(적 진영 쪽) 빈칸으로 이동
      let best = null, bs = 1e9; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = t.x + dx, ny = t.y + dy; if ((dx || dy) && this.freeCell(nx, ny)) { const sc = (u.team === 'a' ? -ny : ny) + Math.random() * 0.2; if (sc < bs) { bs = sc; best = [nx, ny]; } } }
      if (best) { this.occ[u.y][u.x] = null; this.addFx('pfx:arcane-blink-out', u.x, u.y, 0.8); u.x = u.tx = u.sx = u.fx = best[0]; u.y = u.ty = u.sy = u.fy = best[1]; this.occ[u.y][u.x] = u; this.addFx('pfx:arcane-blink-in', u.x, u.y, 0.8); }
      this.faceTo(u, t); this.hurt(t, this.dmgOf(u, s.m), u); this.addFx(s.fx, t.x, t.y, 1.2, 15, u);
    }, tgt);
    if (K === 'multi') return castAt(() => {
      if (u.dead) return; let list = this.foes(u).slice(); if (!list.length) return;
      list.sort((a, b) => dist(u, a) - dist(u, b)); const n = s.hits;
      for (let i = 0; i < n; i++) {
        const e = s.near ? list[i % Math.min(list.length, 3)] : list[i % list.length]; if (!e) break;
        const dly = i * 0.08; setTimeout0(this, dly, () => { if (u.dead || e.dead) return; if (u.proj || u.rng > 2.4) this.proj.push({ x0: u.x, y0: u.y, x1: e.x, y1: e.y, t: 0, dur: 0.18, kind: u.proj || 'arrow', cb: () => { if (!e.dead) this.hurt(e, this.dmgOf(u, s.m), u); } }); else { this.hurt(e, this.dmgOf(u, s.m), u); this.addFx(s.fx, e.x, e.y, 0.8, 15, u); } });
      }
    }, tgt);
    if (K === 'chain') return castAt(() => {
      if (u.dead) return; let cur = tgt.dead ? this.pickTarget(u, this.foes(u)) : tgt; const hit = new Set(); const pts = [{ x: u.x, y: u.y }];
      for (let i = 0; i < s.hits && cur; i++) { hit.add(cur); this.hurt(cur, this.dmgOf(u, s.m), u, { noFx: true }); this.pfx('lightning-zap-hit', cur.x, cur.y, 0.8, null); pts.push({ x: cur.x, y: cur.y }); const nxt = this.foes(u).filter(e => !hit.has(e)).sort((a, b) => dist(cur, a) - dist(cur, b))[0]; cur = nxt; }
      this.fx.push({ n: 'chain', pts, t: 0, dur: 0.5, z: 30 });
    }, tgt);
    if (K === 'poison') return castAt(() => {
      if (u.dead) return; const t = tgt.dead ? this.pickTarget(u, this.foes(u)) : tgt; if (!t) return;
      this.proj.push({ x0: u.x, y0: u.y, x1: t.x, y1: t.y, t: 0, dur: 0.3, kind: 'flask', cb: () => { for (const e of this.inRadius(t, this.foes(u), s.r)) e.dots.push({ v: this.dmgOf(u, s.m), t: s.ticks, tick: 1, src: u }); this.addFx(s.fx, t.x, t.y, 1.4, 15, u); } });
    }, tgt);
    return false;
  }
}
function setTimeout0(b, delay, fn) { b.proj.push({ x0: 0, y0: 0, x1: 0, y1: 0, t: 0, dur: delay, kind: 'none', cb: fn, hidden: true }); }
