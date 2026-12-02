import { initScrollbars } from './scrollbar.js'; initScrollbars();
import { startLv, CLASSES, CLS, REGIONS, GX, GY, inForm, formCells, lvCost, lvMult, MAX_LV, stageReward, maxParty, ratioOf, capacity, MAX_UNITS, ENEMY, LORE, REGION_LORE, TRAIT_KO, derive, REQS, skillsFor } from './data.js';
import { SLOTS, rollItem, itemName, itemDesc } from './items.js';
import { COND, COND_LIST, ACTS, OWNED_DEFAULT, ensureSlots } from './macro.js';
import { Battle, buildWaves, buildDeep, buildArena, allyFromRoster, DEFAULT_MACRO, RULE_CONDS, RULE_ACTS, SEEN } from './battle.js';
import { Renderer, loadAssets, Assets, drawSprite, spriteThumb, CW, CH, iso } from './render.js';
import * as SV from './save.js';
import { autoFormation, autoMacro, autoEquip } from './auto.js';
function autoEquipForm(ids) {
  const set = new Set(ids), other = new Set(Object.entries(G.eq || {}).flatMap(([cid, e]) => set.has(cid) ? [] : Object.values(e)));
  const pool = (G.inv || []).filter(i => !other.has(i.uid)), r = autoEquip(ids.map(i => CLS[i]), pool); let n = 0;
  for (const id of ids) { G.eq[id] = r[id] || {}; n += Object.keys(G.eq[id]).length; } return n;
}
import { sfx, isMuted, setMuted } from './audio.js';

const $ = (s, r = document) => r.querySelector(s);
const h = (tag, a = {}, ...kids) => { const e = document.createElement(tag); for (const k in a) { if (k === 'class') e.className = a[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]); else if (k === 'html') e.innerHTML = a[k]; else e.setAttribute(k, a[k]); } for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
const app = $('#app');
let G = SV.load(); let tab = 'map'; let selRegion = 0; let selUnit = null; let hub, content, oddEl; let battleRun = null;
const params = new URLSearchParams(location.search);
export function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 1800); }
const persist = () => SV.save(G);
const macroOf = id => ensureSlots(G.macros[id] || (G.macros[id] = DEFAULT_MACRO(CLS[id])), CLS[id]);
const condOwned = () => (G.conds = G.conds || OWNED_DEFAULT());
const fmt = n => Math.round(n).toLocaleString('ko-KR');
const partyMax = () => capacity(SV.clearedCount(G));
const equipOf = id => SLOTS.map(([k]) => (G.inv || []).find(i => i.uid === (G.eq[id] || {})[k]) || null);
const usedCap = () => G.form.reduce((a, f) => a + ratioOf(CLS[f.id]), 0);

function show(id) { for (const s of app.querySelectorAll('.screen')) s.classList.add('hidden'); const e = $('#' + id); if (e) e.classList.remove('hidden'); }

// ───────── 타이틀
function logoEl() {
  const W = 150, H = 44, c = h('canvas', { class: 'logoc', width: W, height: H }), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  // 파편: 푸른 수정 조각 3개
  const shard = (px, py, s, col, hi) => { x.fillStyle = '#0b0f1c'; x.beginPath(); x.moveTo(px, py - s - 1); x.lineTo(px + s * .6 + 1, py); x.lineTo(px, py + s + 1); x.lineTo(px - s * .6 - 1, py); x.fill(); x.fillStyle = col; x.beginPath(); x.moveTo(px, py - s); x.lineTo(px + s * .6, py); x.lineTo(px, py + s); x.lineTo(px - s * .6, py); x.fill(); x.fillStyle = hi; x.beginPath(); x.moveTo(px, py - s); x.lineTo(px - s * .6, py); x.lineTo(px, py); x.fill(); };
  shard(14, 22, 11, '#4aa3ff', '#bfe6ff'); shard(8, 30, 6, '#7c5cff', '#d2c6ff'); shard(21, 32, 5, '#4ad0c0', '#c8fff6');
  x.font = '900 22px "Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left';
  const T = '운명의 파편', tx = 32, ty = 24;
  for (let fs = 22; fs >= 10 && x.measureText(T).width > W - tx - 4; fs--) x.font = `900 ${fs}px "Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif`;
  x.fillStyle = '#0b0f1c'; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [2, 2]]) x.fillText(T, tx + dx, ty + dy);
  const g = x.createLinearGradient(0, 10, 0, 38); g.addColorStop(0, '#fff6d0'); g.addColorStop(0.55, '#f3c25a'); g.addColorStop(1, '#c9772c'); x.fillStyle = g; x.fillText(T, tx, ty);
  return c;
}
function buildTitle() {
  const hero = h('canvas', { class: 'hero', width: 840, height: 400 });
  const el = h('div', { id: 'title', class: 'screen hidden' }, hero, logoEl(), h('div', { class: 'sub' }, '오드를 모아 25클래스를 이끌고 파편의 비밀을 쫓아라'),
    h('button', { class: 'btn gold', onclick: () => enterHub() }, Object.keys(G.clear).length ? '이어하기' : '모험 시작'),
    h('div', { class: 'row2', style: 'justify-content:center' },
      h('button', { class: 'btn ghost sm', onclick: async () => { const c = SV.exportCode(G); try { await navigator.clipboard.writeText(c); toast('백업 코드를 복사했어요'); } catch (e) { prompt('백업 코드를 복사해 보관하세요', c); } } }, '백업 복사'),
      h('button', { class: 'btn ghost sm', onclick: () => { const c = prompt('백업 코드를 붙여넣으세요'); if (!c) return; if (confirm('현재 저장을 덮어쓸까요?') && SV.importCode(c)) { G = SV.load(); toast('복원했어요'); buildTitle2(); } else toast('복원하지 않았어요'); } }, '백업 복원')),
    h('button', { class: 'btn ghost sm', onclick: () => { if (confirm('저장 데이터를 지우고 처음부터 시작할까요?')) { SV.reset(); G = SV.load(); toast('초기화했어요'); buildTitle2(); } } }, '처음부터'),
    h('div', { class: 'hint', style: 'margin-top:16px;text-align:center;padding:0 24px' }, '에셋: LuizMelo, UnitForge, Cole Foster(Voxel Dungeon), OpenGameArt 닌자 팩 (모두 CC0). 전투 배경과 월드맵은 이미지 생성 도구로 제작'));
  app.append(el);
  const ctx = hero.getContext('2d'); const ids = ['lm-hk', 'lm-ew', 'lm-hu2', 'lm-wz', 'lm-fw', 'lm-mh3'];
  (function loop(t) { if (!el.classList.contains('hidden')) { ctx.clearRect(0, 0, 840, 400); ids.forEach((id, i) => { const m = Assets.meta[id]; if (m) { const x = 100 + i * 130, y = 330 - (i % 2) * 20; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y + 6, 40, 12, 0, 0, 7); ctx.fill(); drawSprite(ctx, id, 'idle', t / 1000 + i * 0.2, x, y, { h: 170, face: i < 3 ? 1 : -1 }); } }); } requestAnimationFrame(loop); })(0);
}
function buildTitle2() { $('#title')?.remove(); buildTitle(); show('title'); }

// ───────── 허브
function enterHub() { if (!params.get('form')) { while (G.form.length && usedCap() > partyMax()) G.form.pop(); } show('hub'); renderHub(); }
function buildHub() {
  oddEl = h('div', { class: 'odd' }, '0');
  const tt = h('div', { class: 't' }, '운명의 파편');
  content = h('div', { class: 'content' });
  const tabs = h('div', { class: 'tabs' }, [['map', '모험'], ['form', '편성'], ['units', '부대'], ['hire', '고용소']].map(([k, n]) => h('button', { 'data-t': k, onclick: () => { tab = k; renderHub(); } }, n)));
  const mb = h('button', { class: 'btn ghost sm', 'aria-label': '소리 켜기/끄기', style: 'margin-right:8px', onclick: () => { setMuted(!isMuted()); mb.textContent = isMuted() ? '소리 끔' : '소리 켬'; sfx('ui'); } }, isMuted() ? '소리 끔' : '소리 켬');
  const big0 = (() => { try { return localStorage.getItem('fs.big') === '1'; } catch (e) { return false; } })(); document.body.classList.toggle('big', big0);
  const zb = h('button', { class: 'btn ghost sm', 'aria-label': '글자 크게/작게', style: 'margin-right:6px', onclick: () => { const on = !document.body.classList.contains('big'); document.body.classList.toggle('big', on); zb.textContent = on ? '가-' : '가+'; try { localStorage.setItem('fs.big', on ? '1' : '0'); } catch (e) { } sfx('ui'); } }, big0 ? '가-' : '가+');
  hub = h('div', { id: 'hub', class: 'screen hidden' }, h('div', { class: 'top' }, tt, zb, mb, oddEl), content, tabs); app.append(hub);
}
const TUT = [['모험', '월드맵의 거점을 눌러 지역을 고르고, 스테이지를 누르면 전투가 시작돼요. 전투는 자동으로 진행돼요.'], ['편성', '유닛을 고른 뒤 파란 칸을 눌러 배치해요. "자동 편성"과 "매크로 자동"으로 한 번에 정할 수도 있어요.'], ['부대', '전투에서 번 오드로 유닛을 강화해요. 레벨이 오르면 체력과 공격력이 늘어요.'], ['고용소', '새 직업을 영입해요. 조건을 채우면 더 강한 직업이 열려요. 전투 중에는 공명으로 스킬을 눌러 쓸 수 있어요.']];
function showTut(i) {
  const old = document.querySelector('#tut'); if (old) old.remove();
  if (i >= TUT.length) { G.tut = 1; persist(); return; }
  const [t, d] = TUT[i]; const last = i === TUT.length - 1;
  const el = h('div', { id: 'tut' }, h('div', { class: 'box' }, h('h3', {}, `${t} (${i + 1}/${TUT.length})`), h('div', {}, d),
    h('div', { class: 'btns' }, h('button', { class: 'btn ghost sm', onclick: () => { G.tut = 1; persist(); el.remove(); } }, '건너뛰기'), h('button', { class: 'btn gold sm', onclick: () => showTut(i + 1) }, last ? '시작하기' : '다음'))));
  app.append(el);
}
function renderHub() {
  oddEl.textContent = fmt(G.odd); for (const b of hub.querySelectorAll('.tabs button')) b.classList.toggle('on', b.dataset.t === tab);
  content.innerHTML = ''; content.classList.toggle('hirebg', tab === 'hire'); content.classList.toggle('unitsbg', tab === 'units' || tab === 'form'); if (formLoop) { cancelAnimationFrame(formLoop); formLoop = 0; }
  if (tab === 'map') renderMap(); else if (tab === 'form') renderForm(); else if (tab === 'hire') renderHire(); else renderUnits();
  if (!G.tut && !params.get('all') && !document.querySelector('#tut')) showTut(0);
  persist();
}
// 월드맵: 큰 이미지 위의 지역 거점(스크롤/드래그로 이동). 좌표는 이미지 대비 비율(설계값)
let mapMode = 'world', mapScroll = null;
const NODES = [[.19,.75],[.40,.46],[.19,.46],[.19,.23],[.36,.12],[.45,.27],[.28,.36],[.55,.40],[.87,.41],[.65,.32],[.63,.61],[.71,.11],[.85,.25],[.90,.065]];
function worldMap(nr, ns) {
  const W = 1000, Hh = 750; const sc = h('div', { class: 'wmap' }); const inner = h('div', { class: 'wmi', style: `width:${W}px;height:${Hh}px` });
  { const ns2 = 'http://www.w3.org/2000/svg'; const svg = document.createElementNS(ns2, 'svg'); svg.setAttribute('class', 'wpath'); svg.setAttribute('width', W); svg.setAttribute('height', Hh);
    for (let r = 0; r < 13; r++) { const [a, b] = [NODES[r], NODES[r + 1]]; const l = document.createElementNS(ns2, 'path'); const mx = (a[0] + b[0]) / 2 * W + (r % 2 ? 24 : -24), my = (a[1] + b[1]) / 2 * Hh; l.setAttribute('d', `M${a[0] * W} ${a[1] * Hh} Q${mx} ${my} ${b[0] * W} ${b[1] * Hh}`); l.setAttribute('class', G.clear[r + '-7'] ? 'on' : ''); svg.append(l); }
    inner.append(svg); }
  REGIONS.forEach((reg, r) => {
    const unlocked = r * 8 <= nr * 8 + ns && SV.isUnlocked(G, r, 0); const done = Array.from({ length: 8 }, (_, i) => G.clear[r + '-' + i] ? 1 : 0).reduce((a, b) => a + b, 0);
    const [fx, fy] = NODES[r];
    inner.append(h('div', { class: 'wn' + (unlocked ? '' : ' lock') + (done === 8 ? ' done' : '') + (r === nr ? ' cur' : '') + (selRegion === r ? ' sel' : ''), style: `left:${fx * W}px;top:${fy * Hh}px`, onclick: () => { if (unlocked) { selRegion = selRegion === r ? -1 : r; mapScroll = [sc.scrollLeft, sc.scrollTop]; renderHub(); } } },
      r === nr ? h('em', { class: 'wm' }, '▼') : null, h('b', {}, unlocked ? r + 1 : '🔒'), h('span', {}, unlocked ? reg.ko : '???'), unlocked ? h('small', {}, `${done}/8`) : null));
  });
  sc.append(inner); content.append(h('div', { class: 'wmwrap' }, sc));
  requestAnimationFrame(() => { if (mapScroll) sc.scrollTo(mapScroll[0], mapScroll[1]); else { const [fx, fy] = NODES[Math.min(13, nr)]; sc.scrollTo(fx * W - sc.clientWidth / 2, fy * Hh - sc.clientHeight / 2); } });
  let d = null; sc.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') d = [e.clientX, e.clientY, sc.scrollLeft, sc.scrollTop]; });
  window.addEventListener('pointermove', e => { if (d && sc.isConnected) { sc.scrollLeft = d[2] - (e.clientX - d[0]); sc.scrollTop = d[3] - (e.clientY - d[1]); } });
  window.addEventListener('pointerup', () => { d = null; });
  const r = selRegion;
  if (r >= 0 && r * 8 <= nr * 8 + ns && SV.isUnlocked(G, r, 0)) {
    const box = h('div', { class: 'region' }); box.append(h('div', { class: 'rh' }, h('div', { class: 'n' }, r + 1), h('div', { class: 'nm' }, `지역 ${r + 1} · ${REGIONS[r].ko}`)));
    box.append(h('div', { class: 'hint' }, REGION_LORE[r] || ''));
    box.append(poolRow(REGIONS[r]));
    const g = h('div', { class: 'stages' });
    for (let s2 = 0; s2 < 8; s2++) { const ok = G.clear[r + '-' + s2], isCur = r === nr && s2 === ns, lock = !SV.isUnlocked(G, r, s2);
      g.append(h('div', { class: 'st' + (ok ? ' done' : '') + (s2 === 7 ? ' boss' : '') + (lock ? ' lock' : '') + (isCur ? ' cur' : ''), onclick: () => startStage(r, s2) }, `${r + 1}-${s2 + 1}`, h('small', {}, s2 === 7 ? '보스' : ok ? '클리어' : '전투'))); }
    box.append(g); content.append(box);
  } else content.append(h('div', { class: 'hint', style: 'text-align:center;margin:6px 0' }, '거점을 눌러 지역을 선택하세요. 지도는 드래그해서 움직여요.'));
}
// 지역 등장 적 미리보기 줄(목록/월드맵 공용). 발견한 적만 스프라이트, 미발견은 '?'
function poolRow(reg) {
  const pk = [...new Set(reg.pool)], bk = reg.boss[0], seen = G.seen || [];
  return h('div', { class: 'pool' }, h('small', {}, '등장 적 '), pk.map(k => { const t = ENEMY[k], kn = seen.includes(k); return h('span', { class: 'pe', title: kn ? t.ko : '???' }, kn ? spriteThumb('e-' + (t.spr || k), 26) : h('span', { class: 'pq' }, '?')); }), h('small', {}, ' 보스 '), seen.includes(bk) ? h('span', { class: 'pe boss', title: ENEMY[bk].ko }, spriteThumb('e-' + (ENEMY[bk].spr || bk), 26)) : h('span', { class: 'pe boss' }, h('span', { class: 'pq' }, '?')));
}
// 모험 지도
function renderMap() {
  const [nr, ns] = SV.nextStage(G); const cl = SV.clearedCount(G);
  content.append(h('div', { class: 'panel' }, h('div', { class: 'hint' }, `클리어 ${cl}/112 · 편성 가능 ${partyMax()}명 · 스테이지를 누르면 편성 확인 후 전투를 시작해요. 지역은 순서대로 열려요.`)));
  content.append(h('div', { class: 'mrow', style: 'justify-content:flex-end;margin:0 0 6px' }, h('button', { class: 'btn sm', onclick: () => { mapMode = mapMode === 'world' ? 'list' : 'world'; renderHub(); } }, mapMode === 'world' ? '목록으로 보기' : '월드맵으로 보기')));
  if (mapMode === 'world') worldMap(nr, ns);
  else REGIONS.forEach((reg, r) => {
    const unlocked = r * 8 <= nr * 8 + ns && SV.isUnlocked(G, r, 0); const done = Array.from({ length: 8 }, (_, s) => G.clear[r + '-' + s] ? 1 : 0).reduce((a, b) => a + b, 0);
    const box = h('div', { class: 'region' + (unlocked ? '' : ' locked') });
    box.append(h('div', { class: 'rh', onclick: () => { if (unlocked) { selRegion = selRegion === r ? -1 : r; renderHub(); } } }, h('div', { class: 'rt', style: `background-image:url(assets/bg/r${String(r).padStart(2, '0')}.jpg)` }), h('div', { class: 'n' }, r + 1), h('div', { class: 'nm' }, `지역 ${r + 1} · ${reg.ko}`), h('div', { class: 'pr' }, unlocked ? `${done}/8` : '🔒')));
    if (selRegion === r && unlocked) {
      box.append(h('div', { class: 'hint' }, REGION_LORE[r] || ''));
      box.append(poolRow(reg));
      const g = h('div', { class: 'stages' });
      for (let s = 0; s < 8; s++) { const ok = G.clear[r + '-' + s], isCur = r === nr && s === ns, lock = !SV.isUnlocked(G, r, s);
        g.append(h('div', { class: 'st' + (ok ? ' done' : '') + (s === 7 ? ' boss' : '') + (lock ? ' lock' : '') + (isCur ? ' cur' : ''), onclick: () => startStage(r, s) }, `${r + 1}-${s + 1}`, h('small', {}, s === 7 ? '보스' : ok ? '클리어' : '전투'))); }
      box.append(g);
    }
    content.append(box);
  });
  { const open = !!G.clear['6-7'] || params.get('all'), nf = (G.deep || 0) + 1;
    const dp = h('div', { class: 'panel mode' }, h('div', { class: 'rt', style: 'background-image:url(assets/bg/r13.jpg)' }), h('b', {}, '심연 탑'), h('div', { class: 'hint' }, open ? `끝없이 이어지는 층. 5층마다 보스와 장비 보상이 나와요. 최고 기록 ${G.deep || 0}층.` : '지역 7 보스를 쓰러뜨리면 열려요.'));
    if (open) dp.append(h('div', { class: 'mrow' }, h('span', { style: 'flex:1' }, `${nf}층 도전`), h('button', { class: 'btn gold sm', onclick: () => startDeep(nf) }, '입장')));
    content.append(dp); }
  { const open = !!G.clear['2-7'] || params.get('all'), nk = (G.arena || 0) + 1;
    const ap = h('div', { class: 'panel mode' }, h('div', { class: 'rt', style: 'background-image:url(assets/bg/r05.jpg)' }), h('b', {}, '투기장'), h('div', { class: 'hint' }, open ? `다른 직업 팀과 겨뤄요. 이길수록 상대가 늘고 강해져요. 3단마다 장비 보상. 현재 ${G.arena || 0}단 통과.` : '지역 3 보스를 쓰러뜨리면 열려요.'));
    if (open) ap.append(h('div', { class: 'mrow' }, h('span', { style: 'flex:1' }, `${nk}단 도전`), h('button', { class: 'btn gold sm', onclick: () => startArena() }, '입장')));
    content.append(ap); }
  { G.ach = G.ach || {}; const own = Object.keys(G.owned).length, maxLv = Math.max(0, ...Object.values(G.owned)), wins = (G.stats && G.stats.wins) || 0;
    const AL = [['첫 걸음', '스테이지 1개 클리어', cl >= 1, 100], ['초원의 끝', '지역 1 클리어', cl >= 8, 200], ['모험가', '스테이지 24개 클리어', cl >= 24, 400], ['절반의 길', '스테이지 56개 클리어', cl >= 56, 900], ['운명을 마주하다', '스테이지 112개 클리어', cl >= 112, 3000],
      ['동료 모으기', '유닛 8종 보유', own >= 8, 300], ['대부대', '유닛 16종 보유', own >= 16, 900], ['수련', '유닛 Lv 30 달성', maxLv >= 30, 500], ['한계 돌파', '유닛 Lv 70 달성', maxLv >= 70, 1500],
      ['승전보', '전투 50회 승리', wins >= 50, 600], ['투기장 도전자', '투기장 5단 통과', (G.arena || 0) >= 5, 700], ['심연을 걷다', '심연 탑 10층 도달', (G.deep || 0) >= 10, 1200], ['박물학자', '적 도감 20종 등록', (G.seen || []).length >= 20, 500],
      ['전설의 부대', '유닛 25종 모두 영입', own >= 25, 2500], ['정점', '유닛 Lv 99 달성', maxLv >= 99, 2500], ['백전노장', '전투 200회 승리', wins >= 200, 1500], ['투기장의 왕', '투기장 15단 통과', (G.arena || 0) >= 15, 2000], ['심연의 끝자락', '심연 탑 25층 도달', (G.deep || 0) >= 25, 3000]];
    const ap = h('div', { class: 'panel' }, h('b', {}, '업적'), h('div', { class: 'hint' }, `누적 승리 ${wins}회 · 달성 ${AL.filter(a => a[2]).length}/${AL.length}. 달성하면 오드를 받을 수 있어요.`));
    for (const [nm, ds, ok, rw] of AL) { const got = !!G.ach[nm]; ap.append(h('div', { class: 'mrow' }, h('span', { style: 'flex:1' }, `${ok ? '★ ' : ''}${nm} · ${ds}`), got ? h('small', {}, '수령 완료') : ok ? h('button', { class: 'btn gold sm', onclick: () => { G.ach[nm] = 1; G.odd += rw; persist(); renderHub(); } }, `+${rw} 오드`) : h('small', {}, `보상 ${rw}`))); }
    content.append(ap); }
  { G.seen = G.seen || []; let ch = false; for (const k of SEEN) if (!G.seen.includes(k)) { G.seen.push(k); ch = true; } if (params.get('all')) for (const k of Object.keys(ENEMY)) if (!G.seen.includes(k)) G.seen.push(k); if (ch) persist();
    const keys = Object.keys(ENEMY), got = keys.filter(k => G.seen.includes(k)).length;
    const bp = h('div', { class: 'panel' }, h('b', {}, '적 도감'), h('div', { class: 'hint' }, `만난 적 ${got}/${keys.length}. 이름과 기본 능력, 특성이 기록돼요. 카드를 누르면 설명이 나와요.`));
    const grid = h('div', { class: 'bestiary' });
    for (const k of keys) { const t = ENEMY[k], seen = G.seen.includes(k);
      grid.append(h('div', { class: 'be' + (seen ? '' : ' un'), onclick: () => toast(seen ? (LORE[k] || t.ko) : '아직 만나지 못한 적이에요') }, seen ? spriteThumb('e-' + (t.spr || k), 44) : h('div', { class: 'qq' }, '?'), h('b', {}, seen ? t.ko : '???'), seen ? h('small', {}, `HP ${t.hp} · 공 ${t.atk} · 방 ${t.def}`) : null, seen && t.tr && t.tr.length ? h('small', { class: 'tr' }, t.tr.map(x => TRAIT_KO[x] || x).join(' · ')) : null)); }
    bp.append(grid); content.append(bp); }
  if (selRegion >= 0) setTimeout(() => $('.region:not(.locked) .stages')?.scrollIntoView?.({ block: 'nearest' }), 0);
}
// 편성
let fr, formLoop = 0, selCls = null;
function renderForm() {
  const cv = h('canvas', { class: 'board', width: 10, height: 10 }); fr = new Renderer(cv);
  const placedIds = new Set(G.form.map(f => f.id)); const mx = partyMax();
  content.append(h('div', { class: 'panel' }, h('div', { class: 'row2', style: 'flex-wrap:wrap;gap:8px' }, h('b', { style: 'width:100%' }, `전투 편성 ${G.form.length}명 · 용량 ${usedCap()}/${mx}`), h('div', { class: 'row2' }, h('button', { class: 'btn sm', onclick: () => { const f = autoFormation(G.owned, partyMax()); if (!f.length) return toast('영입한 직업이 없어요'); G.form = f; for (const x of f) { const c = CLS[x.id]; G.macros[x.id] = autoMacro(c, condOwned(), skillsFor(c, G.owned), G.macros[x.id]); } const ne = autoEquipForm(f.map(x => x.id)); toast(`자동 편성 ${f.length}명 (매크로, 장비 ${ne}개도 자동)`); renderHub(); } }, '자동 편성'), h('button', { class: 'btn sm', onclick: () => { if (!G.form.length) return toast('먼저 편성해 주세요'); const n = autoEquipForm(G.form.map(f => f.id)); toast(`장비 자동 장착 ${n}개`); renderHub(); } }, '장비 자동'), h('button', { class: 'btn sm', onclick: () => { if (!G.form.length) return toast('먼저 편성해 주세요'); for (const x of G.form) { const c = CLS[x.id]; G.macros[x.id] = autoMacro(c, condOwned(), skillsFor(c, G.owned), G.macros[x.id]); } toast('편성 전체 매크로 자동 설정'); renderHub(); } }, '매크로 자동'), h('button', { class: 'btn ghost sm', onclick: () => { G.form = []; renderHub(); } }, '모두 해제'))), cv, h('div', { class: 'hint' }, '아래에서 유닛을 고른 뒤 파란 칸(앞쪽 3줄)을 눌러 배치해요. 배치된 유닛을 누르면 설정이 열려요.')));
  const ro = h('div', { class: 'roster' });
  for (const c of CLASSES) { if (!G.owned[c.id]) continue; const rc = h('div', { class: 'rc' + (selCls === c.id ? ' sel' : '') + (placedIds.has(c.id) ? ' placed' : ''), onclick: () => { selCls = selCls === c.id ? null : c.id; selUnit = c.id; renderHub(); } }, h('span', { class: 'lv' }, 'Lv' + G.owned[c.id]), placedIds.has(c.id) ? h('span', { class: 'pl' }, '배치') : null, spriteThumb(c.id, 52), h('div', {}, c.ko)); ro.append(rc); }
  content.append(h('div', { class: 'panel' }, h('h4', {}, '보유 유닛'), ro));
  if (selUnit && G.owned[selUnit]) { content.append(macroPanel(selUnit)); content.append(equipPanel(selUnit)); }
  const resizeLoop = () => { cv.style.height = ''; fr.resize(); };
  requestAnimationFrame(resizeLoop); fr.setTheme(REGIONS[Math.max(0, Math.min(13, selRegion < 0 ? 0 : selRegion))].th, 3);
  cv.addEventListener('pointerdown', ev => {
    const r = cv.getBoundingClientRect(); const px = (ev.clientX - r.left) / r.width * CW, py = (ev.clientY - r.top) / r.height * CH; const [x, y] = fr.tileAt(px, py);
    if (x < 0 || y < 0 || x >= GX || y >= GY) return;
    const at = G.form.find(f => f.x === x && f.y === y);
    if (selCls) {
      if (!inForm(x, y)) return toast('파란 칸(3열 x 4행)에만 배치할 수 있어요');
      const ex = G.form.find(f => f.id === selCls);
      if (ex) { if (at && at !== ex) { at.x = ex.x; at.y = ex.y; } ex.x = x; ex.y = y; }
      else { if (at) G.form = G.form.filter(f => f !== at); else if (G.form.length >= MAX_UNITS) return toast(`편성은 최대 ${MAX_UNITS}명이에요`); else if (usedCap() + ratioOf(CLS[selCls]) > mx) return toast(`용량 부족: ${CLS[selCls].ko}는 용량 ${ratioOf(CLS[selCls])} 필요 (남은 ${mx - usedCap()}, 클리어하면 늘어나요)`); G.form.push({ id: selCls, x, y }); }
      selCls = null; renderHub();
    } else if (at) { selUnit = at.id; renderHub(); }
  });
  const loop = t => { const form = G.form.map(f => ({ fx: f.x, fy: f.y, sprite: f.id, face: -1, scale: 1, state: 'idle', uid: f.x * 9 + f.y, hp: 1, maxhp: 1, team: 'a', shield: 0, flash: 0, stun: 0, st: 0, dead: false, deadT: 0, fly: 0, boss: 0 })); fr.frame({ units: form, fx: [], proj: [], pop: [] }, t / 1000, { deploy: true, camFix: true, hl: selCls ? [] : [] });
    formLoop = requestAnimationFrame(loop); }; formLoop = requestAnimationFrame(loop);
}
function equipPanel(id) {
  const c = CLS[id]; G.eq[id] = G.eq[id] || {}; const used = new Set(Object.entries(G.eq).flatMap(([cid, e]) => cid === id ? [] : Object.values(e)));
  const p = h('div', { class: 'panel' }, h('div', { class: 'row2', style: 'justify-content:space-between' }, h('b', {}, `${c.ko} 장비`), h('button', { class: 'btn sm', onclick: () => { const mine = G.eq[id] || {}; const other = new Set(Object.entries(G.eq).flatMap(([cid, e]) => cid === id ? [] : Object.values(e))); const r = autoEquip([c], (G.inv || []).filter(i => !other.has(i.uid))); G.eq[id] = r[id] || {}; toast('장비 자동 장착'); renderHub(); } }, '자동 장착')), h('div', { class: 'hint' }, '무기/방어구/부적을 장착해요. 부적을 끼면 직업 패시브(공명 모으기)는 사라지고 부적 효과가 적용돼요. 장비는 전투 승리 시 드랍돼요.'));
  for (const [k, n] of SLOTS) {
    const opts = [['', '(비어 있음)'], ...(G.inv || []).filter(i => i.slot === k && (!used.has(i.uid))).sort((a, b) => b.tier - a.tier || b.rar - a.rar).map(i => [i.uid, `${itemName(i)}: ${itemDesc(i)}`])];
    p.append(h('div', { class: 'mrow' }, h('label', {}, n), h('select', { onchange: e => { G.eq[id][k] = e.target.value || null; persist(); renderHub(); } }, opts.map(([v, t]) => { const it = (G.inv || []).find(x => x.uid === v); return h('option', { value: v, ...(it ? { style: 'color:' + tierCol(it) } : {}), ...(v === (G.eq[id][k] || '') ? { selected: '' } : {}) }, t); }))));
  }
  p.append(h('div', { class: 'hint' }, `보유 장비 ${(G.inv || []).length}개`));
  return p;
}
function macroPanel(id) {
  const c = CLS[id], m = macroOf(id), sk = skillsFor(c, G.owned); const sel = (opts, val, fn) => { const s = h('select', { onchange: e => fn(e.target.value) }, opts.map(([v, n]) => h('option', { value: v, ...(String(v) === String(val) ? { selected: '' } : {}) }, n))); return s; };
  const placed = G.form.find(f => f.id === id);
  return h('div', { class: 'panel' }, h('div', { class: 'row2', style: 'flex-wrap:wrap;gap:8px' }, h('b', { style: 'width:100%' }, `${c.ko} 배틀 매크로`), h('div', { class: 'row2' }, h('button', { class: 'btn sm', onclick: () => { G.macros[id] = autoMacro(c, condOwned(), skillsFor(c, G.owned), G.macros[id]); toast('매크로 자동 설정'); renderHub(); } }, '자동 설정'), placed ? h('button', { class: 'btn ghost sm', onclick: () => { G.form = G.form.filter(f => f.id !== id); renderHub(); } }, '배치 해제') : null)),
    sk.map((s, i) => h('div', { class: 'hint' }, `스킬 ${i + 1} "${s.n}"${s.inh ? ' (계승: ' + s.inh + ')' : ''}: ${s.d} (쿨 ${s.cd}초)`)),
    h('div', { class: 'mrow' }, h('label', {}, '자세'), sel([['attack', '공격적'], ['kite', '거리 유지'], ['hold', '제자리 방어']], m.stance, v => { m.stance = v; persist(); })),
    h('div', { class: 'mrow' }, h('label', {}, '스킬'), sel([['auto', '자동 사용'], ['manual', '수동 (버튼)'], ['hold', '아껴두기']], m.skill, v => { m.skill = v; persist(); })),
    h('div', { class: 'hint' }, '매크로 5칸: 위에서부터 조건에 맞는 대상이 있으면 행동을 해요. 조건 패널은 부대 탭 "주점"에서 사요.'),
    [0, 1, 2, 3, 4].map(i => { const sl = m.slots[i]; const ow = condOwned(); const opts = [['', '(비어 있음)'], ...COND_LIST.filter(c => ow[c[0]] || (sl && sl.c === c[0])).map(c => [c[0], `[${c[2]}] ${c[1]}`])];
      return h('div', { class: 'mrow mslot' }, h('label', {}, `${i + 1}`), sel(opts, sl ? sl.c : '', v => { m.slots[i] = v ? { c: v, a: (sl && sl.a) || 'attack' } : null; persist(); renderHub(); }), h('span', {}, '→'), sel(ACTS.map(([v, n]) => /^skill/.test(v) ? [v, n + (sk[(+v.slice(5) || 1) - 1] ? ': ' + sk[(+v.slice(5) || 1) - 1].n : ' (없음)')] : [v, n]), sl ? sl.a : 'attack', v => { if (m.slots[i]) { m.slots[i].a = v; persist(); } })); }));
}
const TIERC = ['#9aa4b0', '#8fd6a0', '#7fb2e8', '#c39ae8', '#e8c06a', '#e89a5a', '#e86a6a'];
const tierCol = i => TIERC[Math.min(6, (i.tier || 1) - 1)];
function dropLine(drops) {
  const row = h('div', { class: 'hint' }, '획득: ');
  drops.forEach((i, k) => {
    if (k) row.append(' / ');
    if (i.slot === 'p') row.append(i.ko);
    else row.append(h('span', { style: 'color:' + tierCol(i) }, `${itemName(i)} (${itemDesc(i)})`));
  });
  return row;
}
// 부대(영입/강화)
function renderHire() { renderUnits(true); }
const RUMORS = [
  '파편이 부서진 밤, 하늘에서 오드가 비처럼 내렸다지.',
  '치유사들은 공명을 모으는 재주가 있대. 전투가 길어질수록 빛을 보지.',
  '전열을 세우지 않으면 암살자들이 곧장 후방으로 파고든다더군.',
  '심연 탑 꼭대기에는 아무도 닿지 못했대. 장비 없이는 가지 마.',
  '투기장은 배치가 전부라더군. 같은 부대도 자리가 바뀌면 결과가 달라져.',
  '보스를 처음 쓰러뜨리면 주점에서 매크로 조건을 하나 공짜로 준대.',
  '정예는 셋째 물결마다 섞여 나온대. 무리는 첫째 물결부터 몰려오고.',
  '체력 낮은 적부터 노리는 사냥꾼들이 있어. 스카우트, 시프 같은 녀석들이지.',
  '장비는 세 칸뿐이야. 뭘 입힐지가 곧 전략이라더군.',
  '자동 편성이 마음에 안 들면 파란 칸을 직접 눌러봐. 손맛이 다르다고.',
  '위자드의 연쇄 번개는 뭉칠수록 아프대. 전열한테는 비밀로 해줘.',
  '강화는 고르게 하는 게 좋아. 한 녀석만 키우면 뒤가 무너져.',
  '이 선술집 단골 중에 해골을 부리는 손님이 있대. 본 사람은 없지만 말이야.',
  '심해의 파편은 빛을 삼킨대. 오드가 스치면 소리 없이 흔들려.',
  '고블린도 떼로 몰려오면 용사를 쓰러뜨린다더군. 얕보지 마.',
  '버섯 숲의 포자는 눈에 들어가면 한동안 따갑대.',
  '미믹은 열어 보기 전에는 상자인지 괴물인지 모른다지.',
  '부적을 끼면 직업의 고유 힘은 사라지는 대신 부적의 힘을 얻는대.',
  '투기장의 상대는 이길수록 낯선 직업을 데려온다더라.',
  '심연 탑 5층마다 문지기가 서 있다는데, 그놈이 장비를 지키고 있대.',
];
function renderUnits(hire) {
  if (hire) content.append(h('div', { class: 'rumor' }, '\u201c' + RUMORS[Math.floor(Math.random() * RUMORS.length)] + '\u201d', h('span', { class: 'who' }, ' \u2014 선술집 소문')));
  content.append(h('div', { class: 'panel' }, h('div', { class: 'hint' }, hire ? `고용소: 전직 조건을 채운 직업을 오드로 영입해요. 영입 가능한 직업이 위에 나와요. (미영입 ${CLASSES.filter(c => !G.owned[c.id]).length}종)` : '오드로 직업의 레벨을 올려요. 레벨이 오르면 체력과 공격력이 늘어나요. 새 직업은 고용소에서 영입해요.')));
  const grid = h('div', { class: 'cls' });
  const reqOk = c => (REQS[c.ko] || []).every(([n, l]) => (G.owned[(CLASSES.find(x => x.ko === n) || {}).id] || 0) >= l);
  const list = CLASSES.filter(c => hire ? !G.owned[c.id] : G.owned[c.id]);
  if (hire) list.sort((a, b) => reqOk(b) - reqOk(a));
  if (!hire && !list.length) grid.append(h('div', { class: 'hint' }, '아직 부대원이 없어요. 고용소에서 영입하세요.'));
  for (const c of list) {
    const lv = G.owned[c.id]; const m = lvMult(lv || 1, c.g);
    const card = h('div', { class: 'cc' + (lv ? '' : ' lock') }, spriteThumb(c.id, 64), h('div', { class: 'nm' }, c.ko + (lv ? ` Lv${lv}` : '')), h('div', { class: 'rl' }, c.role + ` · 사거리 ${c.rng > 2 ? Math.round(c.rng) : '근접'} · 용량 ${ratioOf(c)}`),
      h('div', { class: 'stat' }, (() => { const s = derive({ ...c, id: c.id }, m, lv || 1, false); return `HP ${fmt(c.hp * m)} · ${s.isMag ? '마공 ' + fmt(s.mag) : '공격 ' + fmt(s.atk)} · 방어 ${fmt(s.def)} · 마방 ${fmt(s.mdef)} · 속도 ${s.speed.toFixed(2)} · 치명 ${Math.round(s.crit * 100)}%`; })()), h('div', { class: 'sd' }, `${c.sk.n}: ${c.sk.d}`));
    if (!lv) { const rq = REQS[c.ko] || [], okAll = rq.every(([n, l]) => (G.owned[(CLASSES.find(x => x.ko === n) || {}).id] || 0) >= l); if (rq.length) card.append(h('div', { class: 'sd' }, '영입 조건: ' + rq.map(([n, l]) => { const ok = (G.owned[(CLASSES.find(x => x.ko === n) || {}).id] || 0) >= l; return `${n} Lv${l}${ok ? '✓' : ''}`; }).join(' · '))); card.classList.toggle('lock', true); if (okAll) card.append(h('button', { class: 'btn gold sm', onclick: () => { if (G.odd < c.cost) return toast('오드가 부족해요'); G.odd -= c.cost; G.owned[c.id] = startLv(c); toast(`${c.ko} 영입! Lv${startLv(c)}부터`); renderHub(); } }, `영입 ◆${fmt(c.cost)}`)); }
    else if (lv < MAX_LV) { const cost = lvCost(lv); card.append(h('button', { class: 'btn sm', onclick: () => { if (G.odd < cost) return toast('오드가 부족해요'); G.odd -= cost; G.owned[c.id]++; renderHub(); } }, `강화 ◆${fmt(cost)}`)); }
    grid.append(card);
  }
  content.append(grid);
  if (hire) return;
  // 주점: 조건 패널 구매
  const ow = condOwned(); const shop = h('div', { class: 'panel' }, h('b', {}, '주점 · 조건 패널'), h('div', { class: 'hint' }, '매크로의 조건 패널을 사요. 보스를 처음 클리어하면 무료로 하나씩 받아요.'));
  for (const c of COND_LIST.filter(c => c[3] > 0)) { const own = !!ow[c[0]];
    shop.append(h('div', { class: 'mrow' }, h('label', { style: 'min-width:46px' }, c[2]), h('span', { style: 'flex:1' }, c[1]), own ? h('span', {}, '✓ 보유') : h('button', { class: 'btn sm', onclick: () => { if (G.odd < c[3]) return toast('오드가 부족해요'); G.odd -= c[3]; ow[c[0]] = 1; toast(`${c[1]} 구매`); persist(); renderHub(); } }, `◆${c[3]}`))); }
  content.append(shop);
  const cs = h('div', { class: 'panel' }, h('b', {}, '주점 · 소모품'), h('div', { class: 'hint' }, '전투 중 직접 쓸 수 있는 유일한 행동이에요. 체력 포션: 아군 전체 35% 회복. 공명 약: 공명 50% 충전.'));
  for (const [k, n, pr] of [['hp', '체력 포션', 90], ['res', '공명 약', 120]]) cs.append(h('div', { class: 'mrow' }, h('span', { style: 'flex:1' }, `${n} (보유 ${G.pot[k] || 0})`), h('button', { class: 'btn sm', onclick: () => { if (G.odd < pr) return toast('오드가 부족해요'); G.odd -= pr; G.pot[k] = (G.pot[k] || 0) + 1; persist(); renderHub(); } }, `◆${pr}`)));
  content.append(cs);
  // 주점: 소문 (다음 지역의 적 특성/보스 정보)
  const [rr] = SV.nextStage(G); const R = REGIONS[Math.min(rr, REGIONS.length - 1)];
  const rp = h('div', { class: 'panel' }, h('b', {}, '주점 · 소문'), h('div', { class: 'hint' }, `다음 지역 "${R.ko}"의 소문을 들어요. 한 번 들으면 계속 볼 수 있어요.`));
  G.rumor = G.rumor || {};
  const trs = [...new Set(R.pool.flatMap(k => (ENEMY[k] || {}).tr || []))].map(t => TRAIT_KO[t]);
  if (G.rumor[rr]) rp.append(h('div', { class: 'hint' }, `보스: ${(ENEMY[R.boss[0]] || {}).ko || '?'} · 특성 적: ${trs.length ? trs.join(', ') : '없음'} · 권장 대비: ${trs.includes('마법 무효') ? '물리 직업 ' : ''}${trs.includes('은신') ? '탐색 스킬 ' : ''}${trs.includes('독') ? '치유 ' : ''}${trs.length ? '' : '특별한 대비 없음'}`));
  else rp.append(h('div', { class: 'mrow' }, h('span', { style: 'flex:1' }, '소문 듣기'), h('button', { class: 'btn sm', onclick: () => { if (G.odd < 150) return toast('오드가 부족해요'); G.odd -= 150; G.rumor[rr] = 1; persist(); renderHub(); } }, '◆150')));
  content.append(rp);
  // 장비 판매
  const eqUsed = new Set(Object.values(G.eq || {}).flatMap(e => Object.values(e)));
  const spare = (G.inv || []).filter(i => !eqUsed.has(i.uid));
  const price = i => Math.round(25 * i.tier * (1 + i.rar));
  const sp = h('div', { class: 'panel' }, h('b', {}, `장비 판매 (미장착 ${spare.length}개)`), h('div', { class: 'hint' }, '장착하지 않은 장비를 오드로 바꿔요.'));
  if (spare.length) sp.append(h('button', { class: 'btn sm', onclick: () => { const low = spare.filter(i => i.rar === 0); if (!low.length) return toast('일반 등급이 없어요'); const g = low.reduce((a, i) => a + price(i), 0); const ids = new Set(low.map(i => i.uid)); G.inv = G.inv.filter(i => !ids.has(i.uid)); G.odd += g; toast(`일반 ${low.length}개 판매 +${g}`); persist(); renderHub(); } }, '일반 등급 모두 판매'));
  for (const i of spare.sort((a, b) => b.tier - a.tier || b.rar - a.rar).slice(0, 12)) sp.append(h('div', { class: 'mrow' }, h('span', { style: 'flex:1;font-size:12px;color:' + tierCol(i) }, `${itemName(i)}: ${itemDesc(i)}`), h('button', { class: 'btn sm', onclick: () => { G.inv = G.inv.filter(x => x.uid !== i.uid); G.odd += price(i); persist(); renderHub(); } }, `+${price(i)}`)));
  content.append(sp);
}

// ───────── 전투
let eBar, potEl, cmdEl, bscr, bcv, br, hudT, hudW, banner, cardsEl, resultEl;
function buildBattle() {
  bcv = h('canvas', { class: 'board', style: 'border-radius:0' });
  hudT = h('div', { class: 't' }, ''); hudW = h('div', { class: 'w' }, '');
  banner = h('div', { id: 'banner' }, '');
  const sp = [1, 2, 3].map(k => h('button', { 'data-sp': k, 'aria-label': `전투 속도 ${k}배`, onclick: () => { G.speed = k; updSpeed(); persist(); } }, 'x' + k));
  const rep = h('button', { id: 'rep', onclick: () => { G.repeat = !G.repeat; updSpeed(); persist(); } }, '반복');
  const hud = h('div', { class: 'hud' }, hudT, hudW, sp, rep, h('button', { onclick: () => { if (battleRun && !battleRun.b.result) { battleRun.b.result = 'lose'; battleRun.quit = true; } } }, '포기'));
  eBar = h('div', { class: 'ebar' }, h('i'), h('span')); cardsEl = h('div', { class: 'cards' }); cmdEl = h('div', { class: 'cmds' }, h('button', { id: 'gd', onclick: () => { G.guides = G.guides === false; br.guides = G.guides; $('#gd', bscr).classList.toggle('on', G.guides !== false); persist(); } }, '가이드'), h('button', { onclick: () => { if (battleRun) for (const u of battleRun.b.allies) if (u.cdS <= 0 && u.sk) u.manual = true; } }, '스킬'), h('button', { onclick: () => { if (battleRun) battleRun.b.focus = null; toast('집중 공격 해제'); } }, '해제'), h('button', { onclick: () => setStance('hold') }, '제자리'), h('button', { onclick: () => setStance('attack') }, '돌격'), h('button', { onclick: () => setStance('kite') }, '거리')); potEl = h('div', { class: 'cmds pot' }, ...[['hp', '체력 포션'], ['res', '공명 약']].map(([k, n]) => h('button', { 'data-pot': k, onclick: () => { if (!battleRun || battleRun.b.result) return; if ((G.pot[k] || 0) <= 0) return toast('남은 소모품이 없어요'); if (battleRun.b.usePotion(k)) { G.pot[k]--; persist(); toast(n + ' 사용'); } } }, n)));
  resultEl = h('div', { id: 'result', class: 'hidden' });
  bscr = h('div', { id: 'battle', class: 'screen hidden' }, hud, h('div', { id: 'bwrap' }, bcv, banner), eBar, cmdEl, potEl, cardsEl, resultEl); app.append(bscr);
  br = new Renderer(bcv); br.guides = G.guides !== false;
  bcv.addEventListener('pointerdown', ev => { if (!battleRun) return; const r = bcv.getBoundingClientRect(); const px = (ev.clientX - r.left) / r.width * CW, py = (ev.clientY - r.top) / r.height * CH; const [x, y] = br.tileAt(px, py);
    const e = battleRun.b.enemies.filter(u => Math.abs(u.x - x) <= 1 && Math.abs(u.y - y) <= 1).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
    if (e) { battleRun.b.focus = battleRun.b.focus === e ? null : e; toast(battleRun.b.focus ? `집중 공격: ${e.ko}` : '집중 공격 해제'); } });
  window.addEventListener('resize', () => br && br.resize());
}
function setStance(st) { if (!battleRun) return; for (const u of battleRun.b.allies) u.macro.stance = st; toast({ hold: '전원 제자리 방어', attack: '전원 돌격', kite: '전원 거리 유지' }[st]); }
function updSpeed() { br.guides = G.guides !== false; $('#gd', bscr).classList.toggle('on', G.guides !== false); for (const b of bscr.querySelectorAll('[data-sp]')) b.classList.toggle('on', +b.dataset.sp === G.speed); $('#rep', bscr).classList.toggle('on', G.repeat); }
function startDeep(f) {
  if (!G.form.length) { toast('먼저 편성에서 유닛을 배치해 주세요'); tab = 'form'; renderHub(); return; }
  const info = buildDeep(f); const allies = G.form.map(x => allyFromRoster(CLS[x.id], G.owned[x.id] || 1, x.x, x.y, G.macros[x.id] ? JSON.parse(JSON.stringify(G.macros[x.id])) : null, skillsFor(CLS[x.id], G.owned), equipOf(x.id)));
  const b = new Battle(allies, info, { seed: Date.now() & 0xffff });
  battleRun = { b, r: 13, s: 7, deep: f, rewarded: false, startedAt: performance.now() }; show('battle'); resultEl.classList.add('hidden'); br.resize(); br.setTheme(REGIONS[13].th, 200 + f); updSpeed();
  hudT.textContent = `심연 ${f}층`; buildCards(b); stats.battles++;
}
function startArena() {
  if (!G.form.length) { toast('먼저 편성에서 유닛을 배치해 주세요'); tab = 'form'; renderHub(); return; }
  const rank = G.arena || 0, avg = G.form.reduce((a, x) => a + (G.owned[x.id] || 1), 0) / G.form.length;
  const info = buildArena(rank, avg, (Date.now() >> 10) & 0xffff); const allies = G.form.map(x => allyFromRoster(CLS[x.id], G.owned[x.id] || 1, x.x, x.y, G.macros[x.id] ? JSON.parse(JSON.stringify(G.macros[x.id])) : null, skillsFor(CLS[x.id], G.owned), equipOf(x.id)));
  const b = new Battle(allies, info, { seed: Date.now() & 0xffff });
  battleRun = { b, r: 6, s: 7, arena: rank + 1, rewarded: false, startedAt: performance.now() }; show('battle'); resultEl.classList.add('hidden'); br.resize(); br.setTheme(REGIONS[5].th, 300 + rank); updSpeed();
  hudT.textContent = `투기장`; buildCards(b); stats.battles++;
}
function finishArena(b, br_) {
  br_.rewarded = true; const k = br_.arena, win = b.result === 'win' && !br_.quit; G.stats = G.stats || { battles: 0, wins: 0 };
  const rw = win ? Math.round(stageReward(40 + k * 6, false, 3)) : 0; let drop = null;
  if (win) { G.arena = Math.max(G.arena || 0, k); G.odd += rw; G.stats.wins++; if (k % 3 === 0) { drop = rollItem(Math.min(7, 2 + Math.floor(k / 3)), 'wac'[k % 3], Math.random, 1); G.inv.push(drop); } }
  persist(); resultEl.innerHTML = ''; resultEl.classList.remove('hidden');
  const box = h('div', { class: 'box' }, h('h2', { class: win ? 'win' : 'lose' }, win ? '승리!' : (br_.quit ? '전투 포기' : '패배')), h('div', {}, win ? `투기장 ${k}단 승리` : '상대 팀이 더 강했어요. 편성을 바꿔 다시 도전하세요'), h('div', { class: 'rw' }, win ? `오드 ◆ +${fmt(rw)}` : '보상 없음'));
  if (drop) box.append(dropLine([drop]));
  box.append(h('div', { class: 'btns' }, h('button', { class: 'btn ghost', onclick: () => { battleRun = null; tab = 'map'; enterHub(); } }, '지도'), win ? h('button', { class: 'btn gold', onclick: () => startArena() }, '다음 상대') : h('button', { class: 'btn', onclick: () => startArena() }, '재도전')));
  resultEl.append(box);
}
function finishDeep(b, br_) {
  br_.rewarded = true; const f = br_.deep, win = b.result === 'win' && !br_.quit; G.stats = G.stats || { battles: 0, wins: 0 };
  const p = 14 * 8 + f * 3; let rw = 0, drops = [];
  if (win) { const first = f > (G.deep || 0); if (first) G.deep = f; rw = Math.round(stageReward(p, first, b.waves.length)); G.odd += rw; G.stats.wins++; if (f % 5 === 0) { const it = rollItem(7, 'wac'[f % 3], Math.random, 1 + (f >= 15 ? 1 : 0)); G.inv.push(it); drops.push(it); } }
  else { rw = Math.round(stageReward(p, false, b.waves.length) * 0.1 * Math.min(1, b.kills / 6)); G.odd += rw; }
  persist(); resultEl.innerHTML = ''; resultEl.classList.remove('hidden');
  const box = h('div', { class: 'box' }, h('h2', { class: win ? 'win' : 'lose' }, win ? '승리!' : (br_.quit ? '전투 포기' : '패배')), h('div', {}, win ? `심연 ${f}층 돌파 (최고 ${G.deep || 0}층)` : '장비와 레벨을 올리고 다시 도전하세요'), h('div', { class: 'rw' }, `오드 ◆ +${fmt(rw)}`));
  if (drops.length) box.append(dropLine(drops));
  box.append(h('div', { class: 'btns' }, h('button', { class: 'btn ghost', onclick: () => { battleRun = null; tab = 'map'; enterHub(); } }, '지도'), h('button', { class: 'btn', onclick: () => startDeep(f) }, '다시'), win ? h('button', { class: 'btn gold', onclick: () => startDeep(f + 1) }, '다음 층') : h('button', { class: 'btn gold', onclick: () => { battleRun = null; tab = 'units'; enterHub(); } }, '강화')));
  resultEl.append(box);
}
function startStage(r, s) {
  if (!G.form.length) { toast('먼저 편성에서 유닛을 배치해 주세요'); tab = 'form'; renderHub(); return; }
  const info = buildWaves(r, s); const allies = G.form.map(f => allyFromRoster(CLS[f.id], G.owned[f.id] || 1, f.x, f.y, G.macros[f.id] ? JSON.parse(JSON.stringify(G.macros[f.id])) : null, skillsFor(CLS[f.id], G.owned), equipOf(f.id)));
  const b = new Battle(allies, info, { seed: Date.now() & 0xffff });
  battleRun = { b, r, s, rewarded: false, startedAt: performance.now() }; show('battle'); resultEl.classList.add('hidden'); br.resize(); br.setTheme(REGIONS[r].th, r * 8 + s + 1); updSpeed();
  hudT.textContent = `지역 ${r + 1}-${s + 1}`; buildCards(b); stats.battles++;
}
const stats = { battles: 0 };
function buildCards(b) {
  cardsEl.innerHTML = ''; battleRun.cards = [];
  for (const u of b.units.filter(u => u.team === 'a')) {
    const sk = h('button', { class: 'sk', onclick: () => { if (u.dead) return; if (u.cdS <= 0) { u.manual = true; } else toast('스킬 재사용 대기 중'); } }, h('i'), h('span', {}, u.sk.n));
    const modeT = h('span', { class: 'mode' }, { auto: '자동', manual: '수동', hold: '보류' }[u.macro.skill]);
    const hp = h('div', { class: 'hp' }, h('i')); const card = h('div', { class: 'uc' }, modeT, spriteThumb(u.sprite, 44), h('div', { class: 'un' }, u.ko + ' Lv' + u.lv), hp, sk); cardsEl.append(card); battleRun.cards.push({ u, card, hp: hp.firstChild, sk, skI: sk.firstChild });
  }
}
function updCards() {
  for (const c of battleRun.cards) { const u = c.u; c.card.classList.toggle('dead', u.dead); c.hp.style.width = Math.max(0, u.hp / u.maxhp * 100) + '%'; const rdy = !u.dead && u.cdS <= 0; c.sk.classList.toggle('rdy', rdy); c.sk.classList.toggle('noreson', !u.dead && u.cdS <= 0 && !!u.noReson); c.skI.style.width = (u.cdS > 0 ? Math.min(100, u.cdS / u.sk.cd * 100) : 0) + '%'; }
  // 소환수 카드는 생략
}
function finish(b) {
  const br_ = battleRun; if (br_.rewarded) return; if (br_.deep) return finishDeep(b, br_); if (br_.arena) return finishArena(b, br_); br_.rewarded = true; const p = br_.r * 8 + br_.s; const win = b.result === 'win' && !br_.quit; G.stats = G.stats || { battles: 0, wins: 0 }; G.stats.battles++;
  let rw = 0, first = false;
  if (win) { first = !G.clear[br_.r + '-' + br_.s]; G.clear[br_.r + '-' + br_.s] = 1; rw = stageReward(p, first, b.waves.length); G.odd += rw; G.stats.wins++; } else { rw = Math.round(stageReward(p, false, b.waves.length) * 0.15 * Math.min(1, b.kills / 6)); G.odd += rw; }
  if (win && first && br_.s === 7) { const ow = condOwned(); const pool = COND_LIST.filter(c => c[3] > 0 && !ow[c[0]]); if (pool.length) { const c = pool[(br_.r * 7) % pool.length]; ow[c[0]] = 1; setTimeout(() => toast(`보스 보상: 조건 패널 [${c[1]}] 획득!`), 600); } }
  let drops = []; if (win) { const tier = 1 + Math.floor(br_.r / 2), rn = Math.random, n = 1 + (first ? 1 : 0) + (br_.s === 7 ? 1 : 0); for (let i = 0; i < n; i++) { const slot = (br_.s === 7 && i === 0) ? 'c' : 'wac'[Math.floor(rn() * 3)]; const it = rollItem(tier, slot, rn, br_.s === 7 && i === 0 ? 1 : 0); G.inv.push(it); drops.push(it); } }
  if (win) { if (Math.random() < 0.4) { G.pot.hp++; drops.push({ ko: '체력 포션', slot: 'p' }); } if (Math.random() < 0.3) { G.pot.res++; drops.push({ ko: '공명 약', slot: 'p' }); } }
  persist();
  const nxt = win && (br_.s < 7 || br_.r < 13) ? [br_.s < 7 ? br_.r : br_.r + 1, br_.s < 7 ? br_.s + 1 : 0] : null;
  resultEl.innerHTML = ''; resultEl.classList.remove('hidden');
  const box = h('div', { class: 'box' }, h('h2', { class: win ? 'win' : 'lose' }, win ? '승리!' : (br_.quit ? '전투 포기' : '패배')), h('div', {}, win ? `지역 ${br_.r + 1}-${br_.s + 1} 클리어` : '유닛을 강화하거나 편성을 바꿔 보세요'), h('div', { class: 'hint rs' }, `소요 ${Math.round(b.t)}초 · 생존 ${b.allies.length}명 · 처치 ${b.kills}`), h('div', { class: 'rw' }, `오드 ◆ +${fmt(rw)}${first ? ' (첫 클리어 보너스)' : ''}`));
  const btns = h('div', { class: 'btns' });
  if (win && G.repeat && !br_.manualStop) { btns.append(h('div', { class: 'hint', style: 'width:100%' }, '반복 전투 중... 곧 다시 시작해요')); br_.auto = setTimeout(() => { if (battleRun === br_) startStage(br_.r, br_.s); }, 1800); }
  btns.append(h('button', { class: 'btn ghost', onclick: () => { clearTimeout(br_.auto); battleRun = null; selRegion = br_.r; tab = 'map'; enterHub(); } }, '지도'), h('button', { class: 'btn', onclick: () => { clearTimeout(br_.auto); startStage(br_.r, br_.s); } }, '다시'));
  if (nxt) btns.append(h('button', { class: 'btn gold', onclick: () => { clearTimeout(br_.auto); startStage(nxt[0], nxt[1]); } }, '다음'));
  if (!win) btns.append(h('button', { class: 'btn gold', onclick: () => { battleRun = null; tab = 'units'; enterHub(); } }, '강화'));
  if (drops.length) box.append(dropLine(drops));
  box.append(btns); resultEl.append(box);
}
let last = 0;
function loop(ts) {
  const dt = Math.min(0.1, (ts - last) / 1000 || 0.016); last = ts;
  if (battleRun && !bscr.classList.contains('hidden')) {
    const b = battleRun.b; const sp = G.speed || 1; let rem = dt * sp; while (rem > 0) { const d = Math.min(1 / 30, rem); b.update(d); rem -= d; if (b.result) break; }
    br.frame(b, ts / 1000); for (const n of b.sfx.splice(0)) sfx(n); updCards(); hudW.textContent = `웨이브 ${Math.max(1, b.wave + 1)}/${b.waves.length} · 적 ${b.enemies.length}`; eBar.firstChild.style.width = Math.round(b.reson / b.resonMax * 100) + '%'; for (const bt of potEl.children) bt.dataset.n = G.pot[bt.dataset.pot] || 0; eBar.lastChild.textContent = `공명 ${Math.floor(b.reson)}/${b.resonMax}`;
    if (b.announce) { banner.textContent = b.announce.txt; banner.classList.toggle('on', b.announce.t < 1.2); } else banner.classList.remove('on');
    if (b.result && !battleRun.rewarded) { sfx(b.result === 'win' && !battleRun.quit ? 'win' : 'lose'); finish(b); }
  }
  requestAnimationFrame(loop);
}

// ───────── 시작
(async function boot() {
  const TIPS = ['전투 중 공명이 모이면 스킬 버튼으로 직접 쓸 수 있어요.', '매크로 조건은 보스를 처음 쓰러뜨리면 주점에서 공짜로 받아요.', '장비는 부대 탭에서 "자동 장착"으로 한 번에 맞출 수 있어요.', '전열이 무너지면 암살자가 후방으로 파고들어요. 앞줄을 단단히 세우세요.', '치유사는 전투가 길어질수록 공명을 많이 모아요.', '막히면 부대 탭에서 유닛을 먼저 강화해 보세요.', '지역 목록의 "등장 적" 줄로 어떤 적이 나올지 미리 볼 수 있어요.', '"백업 복사"로 저장 데이터를 코드로 보관할 수 있어요.'];
  const lt = $('#ltxt'); if (lt) lt.textContent = '팁: ' + TIPS[Math.floor(Math.random() * TIPS.length)];
  const lbar = $('#lbar'); await loadAssets(p => { lbar.style.width = Math.round(p * 100) + '%'; });
  buildTitle(); buildHub(); buildBattle(); $('#loading').remove(); show('title'); requestAnimationFrame(loop);
  window.__fs = { get G() { return G; }, get run() { return battleRun; }, startStage, enterHub, renderHub, setTab: t => { tab = t; renderHub(); }, save: persist };
  if (params.get('all')) { for (const c of CLASSES) G.owned[c.id] = Math.max(G.owned[c.id] || 0, +params.get('lv') || 10); G.odd = 99999; }
  if (params.get('gear')) { let sd = 7; const rn = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296; for (let i = 0; i < 6; i++) for (const sl of 'wac') G.inv.push(rollItem(2 + (i % 3), sl, rn)); }
  if (params.get('rich')) { for (const k of Object.keys(G.owned)) G.owned[k] = Math.max(G.owned[k], +params.get('rich')); G.odd = 99999; }
  if (params.get('form') === 'all') { G.form = CLASSES.slice(0, 8).map((c, i) => ({ id: c.id, x: 1 + i % 4, y: GY - 4 + Math.floor(i / 4) })); }
  if (params.get('go')) { const [r, s] = params.get('go').split('-').map(Number); startStage(r, s); }
  else if (params.get('tab')) { tab = params.get('tab'); if (params.get('unit')) selUnit = params.get('unit'); enterHub(); }
})();
