// 게임풍 스크롤 인디케이터: 기본 스크롤바를 숨기고 스크롤 중에만 얇은 픽셀 바를 겹쳐 그린다.
const bars = { y: null, x: null }; let timer = 0, cur = null;
function mk(ax) { const t = document.createElement('div'); t.className = 'sbar ' + ax; const th = document.createElement('i'); t.appendChild(th); document.body.appendChild(t); return t; }
function show(el) {
  const sy = el.scrollHeight - el.clientHeight > 4, sx = el.scrollWidth - el.clientWidth > 4;
  const r = el.getBoundingClientRect();
  for (const ax of ['y', 'x']) {
    const on = ax === 'y' ? sy : sx; const b = bars[ax] || (bars[ax] = mk(ax));
    if (!on) { b.classList.remove('on'); continue; }
    const len = ax === 'y' ? r.height : r.width, tot = ax === 'y' ? el.scrollHeight : el.scrollWidth, vis = ax === 'y' ? el.clientHeight : el.clientWidth, pos = ax === 'y' ? el.scrollTop : el.scrollLeft;
    const track = len - 16, th = Math.max(26, track * vis / tot), off = (track - th) * (pos / Math.max(1, tot - vis));
    const i = b.firstChild;
    if (ax === 'y') { b.style.cssText = `left:${r.right - 12}px;top:${r.top + 8}px;height:${track}px`; i.style.cssText = `top:${off}px;height:${th}px`; }
    else { b.style.cssText = `left:${r.left + 8}px;top:${r.bottom - 12}px;width:${track}px`; i.style.cssText = `left:${off}px;width:${th}px`; }
    b.classList.add('on');
  }
  clearTimeout(timer); timer = setTimeout(() => { for (const ax of ['y', 'x']) bars[ax] && bars[ax].classList.remove('on'); }, 1400);
}
export function initScrollbars() {
  document.addEventListener('scroll', e => { const t = e.target; if (t && t.nodeType === 1 && t !== document.documentElement) { cur = t; show(t); } }, true);
}
