// 간단한 WebAudio 효과음 (외부 파일 없음)
let ac = null, muted = false, lastT = {};
export const isMuted = () => muted; export const setMuted = m => { muted = m; try { localStorage.setItem('fs.mute', m ? '1' : '0'); } catch (e) { } };
try { muted = localStorage.getItem('fs.mute') === '1'; } catch (e) { }
function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
function tone(f0, f1, dur, type = 'square', vol = 0.05, delay = 0) { const a = ctx(); if (!a) return; const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02); }
function noise(dur, vol = 0.05) { const a = ctx(); if (!a) return; const n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = a.createBufferSource(), g = a.createGain(); g.gain.value = vol; s.buffer = b; s.connect(g).connect(a.destination); s.start(); }
export function sfx(n) {
  if (muted) return; const now = performance.now(); if (lastT[n] && now - lastT[n] < (n === 'hit' ? 60 : n === 'heal' ? 250 : 120)) return; lastT[n] = now;
  try { const V = { boom: 40, win: [30, 40, 60], lose: [80, 40, 80], skill: 12 }[n]; if (V && navigator.vibrate) navigator.vibrate(V); } catch (e) { }
  if (n === 'hit') { noise(0.06, 0.04); tone(180, 70, 0.07, 'square', 0.03); }
  else if (n === 'skill') { tone(420, 900, 0.18, 'triangle', 0.05); tone(600, 1200, 0.18, 'sine', 0.03, 0.05); }
  else if (n === 'die') { tone(220, 50, 0.25, 'sawtooth', 0.04); }
  else if (n === 'win') { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.06, i * 0.12)); }
  else if (n === 'lose') { [392, 330, 262].forEach((f, i) => tone(f, f * 0.9, 0.3, 'sawtooth', 0.05, i * 0.18)); }
  else if (n === 'boom') { noise(0.5, 0.09); tone(120, 35, 0.5, 'sawtooth', 0.07); }
  else if (n === 'wave') { tone(330, 330, 0.1, 'triangle', 0.05); tone(495, 495, 0.14, 'triangle', 0.05, 0.1); }
  else if (n === 'rage') { tone(150, 300, 0.25, 'sawtooth', 0.05); }
  else if (n === 'heal') { tone(880, 1320, 0.14, 'sine', 0.025); }
  else if (n === 'ui') tone(660, 880, 0.06, 'square', 0.03);
}
