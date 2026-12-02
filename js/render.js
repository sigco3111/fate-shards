import { PFX } from './pfxmeta.js';
import { GX, GY, inForm, TRAIT_KO } from './data.js';
export const TW = 64, TH = 32, SPR_H = 52;
export const UP_CAP = 1.55;   // 작은 도트 스프라이트는 이 배율 이상 확대하지 않음 (픽셀 크기 통일)
const BGIMG = {}; function bgImage(i) { if (i == null) return null; if (!BGIMG[i]) { const im = new Image(); im.src = `assets/bg/r${String(i).padStart(2, '0')}.jpg`; BGIMG[i] = im; } return BGIMG[i]; }
export const CW = 540, CH = 352;           // 캔버스 논리 해상도
let CAMX = 0, CAMY = 0;                   // 카메라 오프셋(픽셀)
const OX = CW / 2, OY = 70;                // 보드 기준점
export const iso = (x, y) => [OX + (x - y) * TW / 2 - CAMX, OY + (x + y) * TH / 2 - CAMY];
const rawIso = (x, y) => [OX + (x - y) * TW / 2, OY + (x + y) * TH / 2];
export const unIso = (px, py) => { const a = (px + CAMX - OX) / (TW / 2), b = (py + CAMY - OY) / (TH / 2); return [(a + b) / 2 - 0.5 + 0.5, (b - a) / 2 - 0.5 + 0.5]; };
const FXN = ['arrow', 'dust_puff', 'explosion', 'fireball', 'frost_shard', 'heal', 'hit_spark', 'level_up', 'lightning', 'magic_circle', 'poison_cloud', 'shield_bubble', 'slash', 'smoke', 'sparkle', 'teleport', 'venom_spit'];
const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
export const Assets = { units: {}, meta: {}, fx: {}, pfx: {}, ready: false };
export async function loadAssets(onProgress) {
  const [um, em] = await Promise.all([fetch('assets/units.json').then(r => r.json()), fetch('assets/enemies.json').then(r => r.json())]);
  const jobs = [];
  for (const m of um) { Assets.meta[m.id] = m; jobs.push(img(`assets/units/${m.id}.png`).then(i => Assets.units[m.id] = i)); }
  // 원본 스프라이트 방향 보정: 자동 추정(dx)이 칼 휘두름 때문에 틀린 유닛이 있어 명시 (+1 오른쪽, -1 왼쪽)
  const FACE = { 'ng-boy': 1, 'ng-girl': 1, 'vx-mf': 1, 'vx-dk': 1, 'vx-mage': 1, 'uf-archer': 1, 'uf-gunner': -1, 'uf-knight': 1, 'uf-spearman': 1 };
  for (const m of um) { const f = m.id.startsWith('lm-') ? 1 : FACE[m.id]; if (f) m.dx = f * (Math.abs(m.dx) || 1); }
  for (const m of em) { Assets.meta[m.id] = m; jobs.push(img(`assets/enemies/${m.id}.png`).then(i => Assets.units[m.id] = i)); }
  for (const n of FXN) jobs.push(img(`assets/fx/${n}.png`).then(i => Assets.fx[n] = i));
  let d = 0; for (const j of jobs) j.then(() => onProgress && onProgress(++d / jobs.length));
  await Promise.all(jobs); Assets.ready = true;
  // 이펙트 시트(628KB)는 부팅 후 백그라운드 로딩 — 그리기 쪽에서 미로딩 시 프레임 건너뜀
  for (const n of Object.keys(PFX)) img(`assets/pfx/${n}.png`).then(i => Assets.pfx[n] = i).catch(() => 0);
}
const tmp = document.createElement('canvas'); const tctx = tmp.getContext('2d');
export function drawSprite(ctx, id, anim, t, x, y, o = {}) {
  const m = Assets.meta[id], im = Assets.units[id]; if (!m || !im) return;
  let a = m.anims[anim]; if (!a) { anim = 'idle'; a = m.anims.idle; }
  let f = a.loop ? Math.floor(t * a.fps) % a.n : Math.min(a.n - 1, Math.floor(o.prog != null ? o.prog * a.n : t * a.fps));
  if (o.frame != null) f = o.frame % a.n;
  const sc = (o.h ? o.h / m.bodyH : Math.min(SPR_H / m.bodyH, UP_CAP)) * (o.scale || 1);
  const flip = (o.face || 1) * (m.dx >= 0 ? 1 : -1) < 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -sc : sc, sc); ctx.imageSmoothingEnabled = false;
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  const sx = f * m.cw, sy = a.row * m.ch;
  if (o.flash > 0) {
    tmp.width = m.cw; tmp.height = m.ch; tctx.clearRect(0, 0, m.cw, m.ch); tctx.drawImage(im, sx, sy, m.cw, m.ch, 0, 0, m.cw, m.ch);
    tctx.globalCompositeOperation = 'source-atop'; tctx.fillStyle = `rgba(255,255,255,${Math.min(0.85, o.flash * 6)})`; tctx.fillRect(0, 0, m.cw, m.ch); tctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(tmp, -m.ax, -m.ay);
  } else ctx.drawImage(im, sx, sy, m.cw, m.ch, -m.ax, -m.ay, m.cw, m.ch);
  ctx.restore();
}
export function spriteThumb(id, px = 56, anim = 'idle') {
  const c = document.createElement('canvas'); c.width = px * 2; c.height = px * 2; c.style.width = px + 'px'; c.style.height = px + 'px'; c.className = 'thumb';
  const ctx = c.getContext('2d'); c.dataset.id = id;
  const paint = () => { const m = Assets.meta[id]; if (!m) return; ctx.clearRect(0, 0, c.width, c.height); const h = Math.min(px * 1.5, m.bodyH * Math.max(1, Math.floor(px * 1.3 / m.bodyH * 10) / 10)); drawSprite(ctx, id, anim, 0, px, px * 1.75, { h: px * 1.55, face: 1, frame: 0 }); };
  paint(); return c;
}
const th0 = { top: '#5d9a4a', alt: '#68a654', l: '#3d6b34', r: '#2f5429', bg: ['#9cd3e8', '#d7efd0'] };
function quad(ctx, x, y, w = 1, h = 1) { const [a, b] = iso(x, y), [c, d] = iso(x + w, y), [e, f] = iso(x + w, y + h), [g, k] = iso(x, y + h); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.lineTo(g, k); ctx.closePath(); }
const rnd = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
export class Renderer {
  constructor(canvas) { this.cv = canvas; this.ctx = canvas.getContext('2d'); this.th = th0; this.t = 0; this.resize(); this.bg = null; this.props = []; this.shake = 0; }
  resize() { const dpr = Math.min(2.5, window.devicePixelRatio || 1); const w = this.cv.clientWidth || CW; this.k = w / CW; this.cv.width = Math.round(CW * dpr * this.k); this.cv.height = Math.round(CH * dpr * this.k); this.dpr = dpr * this.k; }
  setTheme(th, seed = 1) {
    this.th = th; this.props = [];
    for (let i = 0; i < 26; i++) { const x = rnd(seed, i) * GX, y = rnd(i, seed + 3) * GY; if (y >= GY - 5 && x >= 1 && x < 5) continue; if (x >= 1 && x < 5 && rnd(i, 5) < 0.6) continue; this.props.push({ x: Math.floor(x), y: Math.floor(y), kind: Math.floor(rnd(seed + i, 9) * 3), r: rnd(i, i) }); }
    this.bgCache = null;
  }
  cam(S, o, tt) {
    let cx = 2.5, cy = GY - 3;
    if (!o.camFix) { const us = S.units.filter(u => !u.dead && u.state !== 'dead'); if (us.length) { let sx = 0, sy = 0; for (const u of us) { sx += u.fx; sy += u.fy; } cx = sx / us.length; cy = sy / us.length; } }
    const [px, py] = rawIso(cx + .5, cy + .5); const tx = px - CW / 2, ty = py - CH * 0.46;
    const dt = Math.min(0.1, Math.max(0, tt - (this.lastT || tt))); this.lastT = tt;
    if (o.camFix || this.camInit !== S) { CAMX = tx; CAMY = ty; this.camInit = o.camFix ? null : S; } else { const k = 1 - Math.pow(0.02, dt); CAMX += (tx - CAMX) * k; CAMY += (ty - CAMY) * k; }
  }
  tileAt(px, py) { const [x, y] = unIso(px, py); return [Math.floor(x), Math.floor(y)]; }
  drawBoard(opts = {}) {
    const ctx = this.ctx, th = this.th;
    // 하늘 + 원경
    const g = ctx.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
    const bgi = bgImage(th.i);
    if (bgi && bgi.complete && bgi.naturalWidth) { const sc = Math.max(CW / bgi.naturalWidth, CH / bgi.naturalHeight), w = bgi.naturalWidth * sc, h = bgi.naturalHeight * sc; ctx.imageSmoothingEnabled = true; ctx.drawImage(bgi, (CW - w) / 2, (CH - h) / 2, w, h); }
    else { ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 7; i++) { const bx = i * 110 - 20, bh = 40 + rnd(i, 4) * 40; ctx.beginPath(); ctx.moveTo(bx, 110); ctx.lineTo(bx + 60, 110 - bh); ctx.lineTo(bx + 120, 110); ctx.fill(); } }
    // 보드 두께
    const [lx, ly] = iso(0, GY), [bx, by] = iso(GX, GY), [rx, ry] = iso(GX, 0), T = 14;
    ctx.fillStyle = th.l; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(bx, by); ctx.lineTo(bx, by + T); ctx.lineTo(lx, ly + T); ctx.fill();
    ctx.fillStyle = th.r; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(rx, ry); ctx.lineTo(rx, ry + T); ctx.lineTo(bx, by + T); ctx.fill();
    for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) {
      const [sx, sy] = iso(x, y); if (sy < -TH * 2 || sy > CH + TH || sx < -TW * 2 || sx > CW + TW * 2) continue;
      quad(ctx, x, y); ctx.fillStyle = (x + y) % 2 ? th.alt : th.top; ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.14)'; ctx.lineWidth = 1; ctx.stroke();
      if (opts.deploy && inForm(x, y)) { quad(ctx, x, y); ctx.fillStyle = 'rgba(90,170,255,.38)'; ctx.fill(); }
    }
    if (opts.hl) for (const [x, y, c] of opts.hl) { quad(ctx, x, y); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.stroke(); }
  }
  drawProp(p) {
    const ctx = this.ctx, [cx, cy] = iso(p.x + .5, p.y + .5); ctx.save(); ctx.translate(cx, cy + 4);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(0, 2, 12, 5, 0, 0, 7); ctx.fill();
    if (p.kind === 0) { ctx.fillStyle = this.th.l; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-6, -14); ctx.lineTo(4, -17); ctx.lineTo(10, -3); ctx.lineTo(8, 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(4, -17); ctx.lineTo(2, -8); ctx.fill(); }
    else if (p.kind === 1) { ctx.fillStyle = '#6a4a2e'; ctx.fillRect(-2, -14, 4, 15); ctx.fillStyle = this.th.alt; ctx.beginPath(); ctx.arc(0, -20, 11, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.arc(-3, -23, 5, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = this.th.r; ctx.fillRect(-6, -22, 12, 24); ctx.fillStyle = this.th.l; ctx.fillRect(-6, -22, 4, 24); ctx.fillStyle = this.th.top; ctx.fillRect(-7, -25, 14, 4); }
    ctx.restore();
  }
  bar(x, y, w, v, col, back = 'rgba(0,0,0,.6)', h = 4) { const ctx = this.ctx; ctx.fillStyle = back; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2); ctx.fillStyle = col; ctx.fillRect(x - w / 2, y, w * Math.max(0, Math.min(1, v)), h); }
  drawUnit(u, tt) {
    const ctx = this.ctx; const [cx, cy] = iso(u.fx + .5, u.fy + .5);
    let anim = 'idle', o = { face: u.face, scale: u.scale, flash: u.flash };
    let ox = 0, oy = 0, alpha = 1;
    const m = Assets.meta[u.sprite]; if (!m) return;
    if (u.state === 'dead') { anim = 'death'; const d = m.anims.death; const dur = 0.9; o.prog = Math.min(1, u.deadT / dur); if (u.deadT > 1.0) alpha = Math.max(0, 1 - (u.deadT - 1.0) / 0.6); if (!d) { oy = 0; alpha = Math.max(0, 1 - u.deadT / 0.8); } }
    else if (u.state === 'atk') { anim = 'attack'; o.prog = Math.min(0.999, u.st / (u.atkDur || 0.5)); const lunge = Math.sin(o.prog * Math.PI) * 5; ox = u.face * lunge; }
    else if (u.state === 'hit') { if (m.anims.hit) { anim = 'hit'; o.prog = Math.min(0.999, u.st / 0.28); } else { ox = -u.face * Math.sin(Math.min(1, u.st / 0.28) * Math.PI) * 7; oy = -Math.sin(Math.min(1, u.st / 0.28) * Math.PI) * 2; o.flash = Math.max(o.flash, 0.14); } }
    else if (u.state === 'move') { anim = m.anims.run ? 'run' : 'idle'; if (!m.anims.run) oy = -Math.abs(Math.sin(tt * 14)) * 3; }
    else if (u.stun > 0) { anim = 'idle'; o.flash = 0.02; }
    if (u.spawnT > 0) { alpha = 1 - u.spawnT / 0.5; }
    let fy = u.fly ? -10 + Math.sin(tt * 3 + u.uid) * 2 : 0;
    // 그림자
    ctx.fillStyle = `rgba(0,0,0,${0.28 * alpha})`; ctx.beginPath(); ctx.ellipse(cx, cy + 2, 14 * u.scale, 5.5 * u.scale, 0, 0, 7); ctx.fill();
    if (u.castFlash > 0) u.castFlash -= 0.016;
    o.alpha = alpha; o.t = tt;
    if (u.hidden) ctx.globalAlpha = 0.35;
    drawSprite(ctx, u.sprite, anim, u.state === 'move' || anim === 'idle' || anim === 'run' ? tt + u.uid * 0.37 : u.st, cx + ox, cy + oy + fy + 4, o);
    ctx.globalAlpha = 1;
    if (u.shield > 0) { ctx.strokeStyle = 'rgba(120,200,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy - 14 + fy, 15 * u.scale, 20 * u.scale, 0, 0, 7); ctx.stroke(); }
    if (u.stun > 0) { ctx.fillStyle = '#ffe066'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★', cx + Math.sin(tt * 8) * 6, cy - 54 * u.scale + fy); }
    if (u.taunt) { ctx.fillStyle = '#ff6060'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', cx, cy - 56 * u.scale + fy); }
    if (u.state !== 'dead') { const mm = Assets.meta[u.sprite]; const bh = mm ? Math.min(SPR_H, mm.bodyH * UP_CAP) : SPR_H; const by = cy - bh * u.scale - 8 + fy; const w = u.boss ? 44 : 26; this.bar(cx, by, w, u.hp / u.maxhp, u.team === 'a' ? (u.summon ? '#6fe0ff' : '#5fe07a') : '#ff5a5a', 'rgba(0,0,0,.65)', u.boss ? 5 : 3); if (u.shield > 0) this.bar(cx, by - 4, w, u.shield / u.maxhp, '#8fd4ff', 'rgba(0,0,0,0)', 2); }
    if (u.tr && u.tr.length && u.state !== 'dead') { const mm2 = Assets.meta[u.sprite]; const bh2 = mm2 ? Math.min(SPR_H, mm2.bodyH * UP_CAP) : SPR_H; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd0ff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2; const tx = u.tr.map(k => TRAIT_KO[k]).join('/'); const ty = cy - bh2 * u.scale - 13 + fy; ctx.strokeText(tx, cx, ty); ctx.fillText(tx, cx, ty); }
    if (u.state !== 'dead' && (u.stun > 0 || (u.dots && u.dots.length) || (u.buffs && u.buffs.length))) { const mm3 = Assets.meta[u.sprite]; const bh3 = mm3 ? Math.min(SPR_H, mm3.bodyH * UP_CAP) : SPR_H; const sy = cy - bh3 * u.scale - 24 + fy, T = (tt || 0);
      ctx.save();
      if (u.stun > 0) { ctx.fillStyle = '#ffe066'; for (let k = 0; k < 3; k++) { const a = T * 5 + k * 2.09; const px = cx + Math.cos(a) * 11, py = sy + Math.sin(a) * 3; ctx.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3); ctx.fillRect(Math.round(px), Math.round(py) - 2, 1, 5); ctx.fillRect(Math.round(px) - 2, Math.round(py), 5, 1); } }
      if (u.dots && u.dots.length) { ctx.fillStyle = '#7bff6a'; for (let k = 0; k < 3; k++) { const ph = (T * 1.4 + k / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(cx - 8 + k * 8, sy + 22 - ph * 22, 2 + (k % 2), 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
      if (u.buffs && u.buffs.length) { const dn = u.buffs.some(b => b.v < 0), up = u.buffs.some(b => b.v > 0); const ar = (x0, c, d) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x0, sy + 8 - d * 5); ctx.lineTo(x0 - 4, sy + 8 + d * 1); ctx.lineTo(x0 + 4, sy + 8 + d * 1); ctx.fill(); }; if (dn) ar(cx + 14, '#ff5a5a', -1); if (up) ar(cx - 14, '#6ec8ff', 1); }
      ctx.restore(); }
  }
  drawFx(f) {
    const ctx = this.ctx;
    if (f.n === 'pfx') {
      const m = PFX[f.k], im = Assets.pfx[f.k]; if (!m || !im) return; const k = Math.min(m.frames - 1, Math.floor(f.t * m.fps)); if (f.t * m.fps >= m.frames) return;
      const [cx, cy] = iso(f.x + .5, f.y + .5), sc = (f.s || 1) * 1.35; ctx.save(); ctx.translate(cx, cy + 2); ctx.scale(f.flip ? -1 : 1, 1); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(im, (k % m.cols) * m.fw, Math.floor(k / m.cols) * m.fh, m.fw, m.fh, -m.px * sc, -m.py * sc, m.fw * sc, m.fh * sc); ctx.restore(); return;
    }
    if (f.n === 'chain') { ctx.save(); ctx.strokeStyle = `rgba(190,230,255,${1 - f.t / f.dur})`; ctx.lineWidth = 3; ctx.shadowColor = '#7fd0ff'; ctx.shadowBlur = 10; ctx.beginPath(); f.pts.forEach((p, i) => { const [x, y] = iso(p.x + .5, p.y + .5); const yy = y - 20; if (i === 0) ctx.moveTo(x, yy); else { const [px, py] = iso(f.pts[i - 1].x + .5, f.pts[i - 1].y + .5); for (let k = 1; k <= 4; k++) ctx.lineTo(px + (x - px) * k / 4 + (k < 4 ? (Math.random() - .5) * 14 : 0), py - 20 + (yy - py + 20) * k / 4 + (k < 4 ? (Math.random() - .5) * 14 : 0)); } }); ctx.stroke(); ctx.restore(); return; }
    const im = Assets.fx[f.n === 'lightning' ? 'lightning' : f.n]; if (!im) return; const h = im.height, n = Math.round(im.width / h); const k = Math.min(n - 1, Math.floor(f.t * 1000 / 70)); if (f.t * 1000 / 70 >= n) return;
    const [cx, cy] = iso(f.x + .5, f.y + .5); const s = (f.s || 1) * (h <= 32 ? 1.8 : 1.3);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(im, k * h, 0, h, h, cx - h * s / 2, cy - h * s * 0.7, h * s, h * s);
  }
  drawProj(p, tt) {
    if (p.kind === 'none') return; const ctx = this.ctx; const k = Math.min(1, p.t / p.dur); const [ax, ay] = iso(p.x0 + .5, p.y0 + .5), [bx, by] = iso(p.x1 + .5, p.y1 + .5);
    const at = kk => p.fall ? [bx + (p.jx || 0) * (1 - kk) * 0 , by - 14 - (1 - kk) * 150] : [ax + (bx - ax) * kk, ay + (by - ay) * kk - 18 - Math.sin(kk * Math.PI) * 12];
    const [x, y] = at(k); const [x2, y2] = at(Math.max(0, k - 0.12));
    const col = { fire: '#ff8a3c', frost: '#8fe0ff', dark: '#b06cff', orb: '#fff2a0', bolt: '#bfe6ff', spore: '#b5ff6a', flask: '#6ee06e', cannon: '#333' }[p.kind];
    if (p.kind === 'arrow') {
      const ang = Math.atan2(y - y2, x - x2); ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x, y); ctx.stroke();
      ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = '#8a6a3c'; ctx.fillRect(-11, -1, 13, 2); ctx.fillStyle = '#e9e2cf'; ctx.fillRect(-12, -3, 4, 2); ctx.fillRect(-12, 1, 4, 2); ctx.fillStyle = '#d8dde0'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(1, -3); ctx.lineTo(1, 3); ctx.fill(); ctx.restore(); return;
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 4; i >= 1; i--) { const [tx, ty] = at(Math.max(0, k - i * 0.05)); ctx.globalAlpha = 0.14 * (5 - i); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(tx, ty, 2.5 + (5 - i) * 0.6, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; const pul = 1 + 0.2 * Math.sin((tt || 0) * 22);
    if (p.kind === 'orb') { const g = ctx.createRadialGradient(x, y, 0, x, y, 11 * pul); g.addColorStop(0, '#fff'); g.addColorStop(0.35, col); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 11 * pul, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill(); }
    else { ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, p.kind === 'cannon' ? 5 : 4, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  // 적 추적 가이드: 아군 -> 현재 타겟 포물선 광선 (가산 합성, 꼬리는 투명 -> 타겟 쪽으로 밝아짐, 흐르는 빛 입자)
  drawGuides(S, tt) {
    if (this.guides === false) return; const ctx = this.ctx; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const N = 14;
    for (const u of S.units) {
      const e = u.target; if (u.team !== 'a' || u.dead || u.state === 'dead' || !e || e.dead || e.state === 'dead') continue;
      const [ax, ay0] = iso(u.fx + .5, u.fy + .5), [bx, by0] = iso(e.fx + .5, e.fy + .5); const ay = ay0 - 26, by = by0 - 22;
      const d = Math.hypot(bx - ax, by - ay); if (d < 18) continue; const h = Math.min(70, 14 + d * 0.32);
      const pt = k => [ax + (bx - ax) * k, ay + (by - ay) * k - Math.sin(k * Math.PI) * h];
      const P = []; for (let i = 0; i <= N; i++) P.push(pt(i / N));
      // 글로우(넓고 약함) + 코어(가늘고 밝음): 구간별 알파로 그라데이션
      for (let i = 0; i < N; i++) {
        const k = (i + 1) / N, al = 0.05 + 0.5 * k * k;
        ctx.strokeStyle = `rgba(110,190,255,${al * 0.55})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[i + 1][0], P[i + 1][1]); ctx.stroke();
        ctx.strokeStyle = `rgba(215,240,255,${0.12 + 0.8 * k})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[i + 1][0], P[i + 1][1]); ctx.stroke();
      }
      // 흐르는 빛줄기: 곡선을 따라 달리는 가는 혜성형 줄기 (꼬리가 길고 끝이 밝음, 원형 없음)
      for (let j = 0; j < 2; j++) {
        const hd = ((tt * 0.8 + j * 0.5 + (u.uid % 7) * 0.13) % 1), L = 0.22, M = 6;
        for (let m = 0; m < M; m++) {
          const k0 = hd - L * (m + 1) / M, k1 = hd - L * m / M; if (k1 <= 0 || k0 >= 1) continue; const q0 = pt(Math.max(0, k0)), q1 = pt(Math.min(1, k1)), f = 1 - m / M;
          ctx.strokeStyle = `rgba(235,248,255,${0.15 + 0.8 * f * f})`; ctx.lineWidth = 1 + 1.6 * f; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke();
        }
      }
      // 타겟 표시: 원 대신 위에서 내려오는 작은 역삼각 마커 (위아래로 살짝 흔들림)
      const [rx, ry] = iso(e.fx + .5, e.fy + .5), mm = Assets.meta[e.sprite], top = ry - (mm ? Math.min(SPR_H, mm.bodyH * UP_CAP) : SPR_H) * (e.scale || 1) - 18 + Math.sin(tt * 5) * 2;
      ctx.fillStyle = 'rgba(190,230,255,.95)'; ctx.beginPath(); ctx.moveTo(rx, top + 7); ctx.lineTo(rx - 5, top - 1); ctx.lineTo(rx + 5, top - 1); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  frame(S, tt, o = {}) {
    const ctx = this.ctx; ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (this.shake > 0) { ctx.translate((Math.random() - .5) * this.shake, (Math.random() - .5) * this.shake); this.shake *= 0.9; if (this.shake < .3) this.shake = 0; }
    this.cam(S, o, tt); this.drawBoard(o);
    const items = [];
    for (const p of this.props) items.push({ z: p.x + p.y + 1, f: () => this.drawProp(p) });
    for (const u of S.units) items.push({ z: u.fx + u.fy + 1 + (u.state === 'dead' ? -0.4 : 0), f: () => this.drawUnit(u, tt) });
    items.sort((a, b) => a.z - b.z); for (const i of items) i.f();
    if (S.tiles) for (const tl of S.tiles) { const [px, py] = iso(tl.x + .5, tl.y + .5); const ctx2 = this.ctx; ctx2.save(); ctx2.translate(px, py); ctx2.scale(1, 0.5); const rr = tl.r * TW * 0.5; const fire = tl.kind === 'fire'; const gr = ctx2.createRadialGradient(0, 0, rr * 0.1, 0, 0, rr); gr.addColorStop(0, fire ? 'rgba(255,170,40,.65)' : 'rgba(255,230,120,.5)'); gr.addColorStop(1, fire ? 'rgba(255,60,0,.15)' : 'rgba(255,200,60,.08)'); ctx2.fillStyle = gr; ctx2.beginPath(); ctx2.arc(0, 0, fire ? rr : rr * 0.35, 0, 7); ctx2.fill(); ctx2.restore(); }
    if (!o.deploy) this.drawGuides(S, tt);
    for (const p of S.proj) this.drawProj(p, tt);
    for (const f of S.fx) this.drawFx(f);
    ctx.textAlign = 'center'; for (const p of S.pop) { const [cx, cy] = iso(p.x + .5, p.y + .5); const k = p.t / 0.9; ctx.globalAlpha = 1 - k * k; ctx.font = `bold ${p.skill ? 13 : (p.big ? 18 : 13)}px sans-serif`; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; const yy = cy - 56 - k * 26 - (p.skill ? 12 : 0); ctx.strokeText(p.txt, cx + p.ox, yy); ctx.fillStyle = p.c; ctx.fillText(p.txt, cx + p.ox, yy); ctx.globalAlpha = 1; }
    if (S.focus && !S.focus.dead) { const [cx, cy] = iso(S.focus.fx + .5, S.focus.fy + .5); ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy + 2, 18, 8, 0, 0, 7); ctx.stroke(); }
    // 비네트
    const g = ctx.createRadialGradient(CW / 2, CH / 2, CH * 0.45, CW / 2, CH / 2, CW * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
  }
}
