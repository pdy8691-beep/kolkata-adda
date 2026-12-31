/* =============================================================================
 * audio.js — Web Audio API로 합성하는 효과음과 배경 장단. 음원 파일이 없다.
 *   KA.audio.play('serve')        효과음        KA.audio.music('lobby'|'play'|'last'|'fever'|null)   배경 장단
 *   KA.audio.setSfx / setMusic    켜기·끄기      KA.audio.duck(bool)   광고 중 소리 끔      KA.audio.pitch(콤보)   콤보만큼 음을 높인다
 * 배경은 벵골 민요에서 흔한 케헤르와(কাহারবা, 8박) 장단에 엑타라 비슷한 뜯는 소리를 얹은 자작 선율이다.
 * ========================================================================== */
(function (KA) {
  'use strict';
  let ctx = null, out = null, sfxBus = null, musBus = null, nz = null, sfxOn = true, musOn = true, ducked = false, mode = null, timer = 0, step = 0, nextT = 0;

  function ac() {
    try {
      if (!ctx) {
        const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C();
        const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(ctx.destination);
        out = ctx.createGain(); out.gain.value = 0.8; out.connect(comp); sfxBus = ctx.createGain(); sfxBus.gain.value = 0.75; sfxBus.connect(out); musBus = ctx.createGain(); musBus.gain.value = 0.34; musBus.connect(out);
        const n = Math.floor(ctx.sampleRate * 0.6); nz = ctx.createBuffer(1, n, ctx.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended' && !ducked) ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  function tone(f, dur, type, vol, when, to, bus, at) {
    const a = ctx, o = a.createOscillator(), g = a.createGain(), t = at != null ? at : a.currentTime + (when || 0);
    o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || sfxBus); o.start(t); o.stop(t + dur + 0.03);
  }
  function hiss(dur, f, vol, when, to, q, bus, at) {
    const a = ctx, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(), t = at != null ? at : a.currentTime + (when || 0);
    s.buffer = nz; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur); b.Q.value = q || 1;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b); b.connect(g); g.connect(bus || sfxBus); s.start(t, Math.random() * 0.2); s.stop(t + dur + 0.02);
  }
  let up = 1;                                                 // 콤보 음높이: 5콤보마다 반음, 최대 7반음
  const thump = function (v, w) { tone(170, 0.2, 'sine', 0.55 * v, w, 48); hiss(0.05, 700, 0.35 * v, w); };       // 북 한 번
  const slap = function (v, w) { hiss(0.06, 2300, 0.5 * v, w, 1100, 1.4); tone(300, 0.07, 'triangle', 0.25 * v, w, 180); };

  const S = {
    ui: function () { slap(0.35); tone(660, 0.05, 'triangle', 0.14); }, open: function () { hiss(0.16, 500, 0.2, 0, 2400); tone(520, 0.09, 'triangle', 0.14); tone(780, 0.12, 'triangle', 0.12, 0.06); }, back: function () { tone(520, 0.08, 'triangle', 0.13, 0, 330); },
    pour: function () { slap(0.3); hiss(0.24, 700 * up, 0.3, 0, 1700 * up, 2); tone(280 * up, 0.2, 'sine', 0.16, 0, 640 * up); }, sizzle: function () { slap(0.5); hiss(0.34, 4200, 0.26, 0, 5200, 0.7); }, flip: function () { slap(0.45); tone(300 * up, 0.1, 'triangle', 0.2, 0, 620 * up); },
    crunch: function (k) { hiss(0.05, 2400 + k * 500, 0.55, 0, 1200, 1.6); hiss(0.04, 3600, 0.3, 0.03); tone((420 + k * 130) * up, 0.06, 'square', 0.07); },
    serve: function (n) { const f = 523 * Math.pow(1.0595, Math.min(14, n)); thump(0.5); tone(f, 0.12, 'triangle', 0.24); tone(f * 1.5, 0.16, 'triangle', 0.16, 0.05); }, quick: function (n) { const f = 587 * Math.pow(1.0595, Math.min(14, n)); thump(0.75); slap(0.5); tone(f, 0.1, 'triangle', 0.26); tone(f * 1.26, 0.1, 'triangle', 0.2, 0.05); tone(f * 2, 0.2, 'triangle', 0.18, 0.1); },
    late: function () { tone(392, 0.12, 'triangle', 0.18); tone(330, 0.14, 'triangle', 0.14, 0.07); }, coin: function () { tone(1568 * up, 0.05, 'square', 0.05); tone(2093 * up, 0.14, 'triangle', 0.13, 0.04); },
    wrong: function () { tone(150, 0.24, 'sawtooth', 0.26, 0, 92); hiss(0.1, 400, 0.3); }, notready: function () { tone(230, 0.05, 'square', 0.09); tone(200, 0.06, 'square', 0.08, 0.07); }, ready: function () { tone(1320, 0.05, 'sine', 0.08); },
    miss: function () { thump(0.9); tone(350, 0.18, 'sawtooth', 0.15, 0, 190); tone(230, 0.3, 'triangle', 0.22, 0.12, 110); },
    combo: function () { thump(1); slap(0.8, 0.08); thump(0.8, 0.16); [659, 880, 1109, 1319].forEach(function (f, i) { tone(f, 0.14, 'triangle', 0.2, i * 0.055); }); },
    fever: function () { for (let i = 0; i < 7; i++) { thump(0.55 + i * 0.09, i * 0.075); slap(0.4 + i * 0.07, i * 0.075 + 0.037); } hiss(0.7, 400, 0.3, 0, 5200); [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.4, 'triangle', 0.2, 0.52 + i * 0.03); }); },
    feverend: function () { tone(880, 0.3, 'triangle', 0.16, 0, 330); }, goal: function () { [784, 988, 1175].forEach(function (f, i) { tone(f, 0.16, 'triangle', 0.2, i * 0.07); }); }, bless: function () { [659, 784, 988].forEach(function (f, i) { tone(f, 0.5, 'sine', 0.14, i * 0.09); }); },
    tick: function () { tone(1000, 0.05, 'square', 0.12); thump(0.3); }, go: function () { thump(1); [523, 659, 784].forEach(function (f, i) { tone(f, 0.18, 'triangle', 0.24, i * 0.06); }); },
    whistle: function () { tone(1700, 0.32, 'sine', 0.2, 0, 1500); tone(1690, 0.32, 'sine', 0.14, 0.02, 1520); },
    shutter: function () { for (let i = 0; i < 9; i++) hiss(0.045, 900 + (i % 3) * 420, 0.42, i * 0.03, 600, 2.4); }, bang: function () { thump(1.5); hiss(0.28, 300, 0.7, 0, 140, 0.8); [0.05, 0.1, 0.17].forEach(function (w, i) { hiss(0.05, 1500, 0.3 - i * 0.08, w, 900, 3); }); },
    star: function (i) { thump(1.1); slap(0.8); const f = [784, 988, 1319][i] || 784; tone(f, 0.3, 'triangle', 0.28); tone(f * 2, 0.4, 'sine', 0.13, 0.03); }, win: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.2, 'triangle', 0.2, i * 0.09); }); }, lose: function () { [392, 349, 311, 262].forEach(function (f, i) { tone(f, 0.28, 'triangle', 0.2, i * 0.17); }); },
    buy: function () { slap(0.8); [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.15, 'triangle', 0.2, i * 0.055); }); hiss(0.3, 3000, 0.18, 0.2, 6000); }, gift: function () { hiss(0.2, 600, 0.3, 0, 3000); [659, 831, 988, 1319, 1661].forEach(function (f, i) { tone(f, 0.24, 'triangle', 0.18, 0.12 + i * 0.07); }); },
    dish: function () { slap(0.6); [880, 1109, 1319, 1760].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.17, i * 0.05); }); hiss(0.25, 5200, 0.14, 0.12); },
    cheer: function () { thump(1.2); hiss(1.1, 700, 0.5, 0, 1500, 0.7); hiss(0.8, 1400, 0.34, 0.12, 2300, 0.8); [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.24, 'square', 0.07, 0.05 + i * 0.09); }); },
    zap: function () { tone(520, 0.5, 'sawtooth', 0.16, 0, 46); hiss(0.12, 3000, 0.4, 0, 500); thump(0.7, 0.32); }, lamp: function () { hiss(0.08, 2400, 0.3); [392, 523, 784].forEach(function (f, i) { tone(f, 0.26, 'triangle', 0.18, 0.05 + i * 0.06); }); },
    multi: function (n) { thump(1); slap(0.6, 0.03); const L = [659, 880, 1109, 1319, 1568]; for (let i = 0; i < Math.min(5, n + 1); i++) tone(L[i] * up, 0.17, 'triangle', 0.22, i * 0.06); if (n > 2) { thump(1.2, 0.14); hiss(0.3, 3000, 0.2, 0.1, 6200); } },   // 한꺼번에 내기
    smash: function (n) { const k = 1 + (n % 6) * 0.05; thump(0.7); hiss(0.07, 2600 * k, 0.75, 0, 900, 1.1); hiss(0.12, 1200 * k, 0.45, 0.02, 420, 0.9); [0.03, 0.06, 0.1].forEach(function (w, i) { tone((1500 + i * 420) * k, 0.03, 'triangle', 0.1, w, 700); }); },   // 흙잔이 깨지는 소리
    caw: function () { [0, 0.21].forEach(function (w) { tone(560, 0.15, 'sawtooth', 0.14, w, 380); hiss(0.13, 1500, 0.22, w, 1000, 2.4); }); }, thunder: function () { hiss(0.14, 2600, 0.7, 0, 500, 0.7); hiss(1.3, 160, 0.95, 0.06, 60, 0.6); tone(70, 0.9, 'sine', 0.5, 0.05, 34); },
    horn: function () { [0, 0.2].forEach(function (w, i) { tone(i ? 349 : 415, 0.15, 'square', 0.13, w); tone(i ? 440 : 523, 0.15, 'square', 0.1, w); }); }, bark: function () { [0, 0.17].forEach(function (w) { tone(420, 0.09, 'sawtooth', 0.22, w, 210); hiss(0.07, 900, 0.25, w); }); }, laugh: function () { [0, 0.13, 0.26, 0.39].forEach(function (w, i) { tone(260 - i * 14, 0.1, 'sawtooth', 0.12, w, 190); }); }
  };

  /* ---------------- 배경 장단: 앞질러 예약(look-ahead)하는 스케줄러 ---------------- */
  const N = { C: 261.6, D: 293.7, E: 329.6, G: 392, A: 440, a: 220, g: 196, c: 523.3 };
  const LOBBY = 'G.EGA.G.E.DEC...D.EGE.D.C.aCD.C.G.AcA.G.EDEGE...D.EGA.E.DCaCC...'.split(''), PLAY = 'C...G...D...E...C...A...G...E...'.split('');
  function beat(t, sp, m) {
    const s = step % 8, b = musBus;
    if (m === 'fever') { tone(150, 0.12, 'sine', s % 3 === 0 ? 0.9 : 0.4, 0, 55, b, t); hiss(0.05, 1800, s % 3 === 0 ? 0.6 : 0.34, 0, 900, 1.4, b, t); if (s % 2 === 0) tone(2100, 0.06, 'square', 0.1, 0, 0, b, t); const n = 'cAGcAGED'[s]; tone(N[n] * (step % 32 < 16 ? 1 : 1.122), sp * 0.9, 'triangle', 0.26, 0, 0, b, t); }
    else {
      const v = m === 'last' ? 0.95 : m === 'play' ? 0.75 : 0.5; if (m === 'last') { hiss(0.03, 3400, 0.3, 0, 0, 2, b, t); m = 'play'; }                    // 다 게 나 티 | 나 케 딘 나
      if (s === 0 || s === 6) { tone(118, 0.24, 'sine', 0.8 * v, 0, 66, b, t); tone(430, 0.06, 'sine', 0.24 * v, 0, 0, b, t); } if (s === 1) tone(82, 0.2, 'sine', 0.55 * v, 0, 116, b, t);
      if (s === 2 || s === 4 || s === 7) { tone(440, 0.09, 'sine', 0.42 * v, 0, 415, b, t); hiss(0.025, 2600, 0.24 * v, 0, 0, 2, b, t); } if (s === 3 || s === 5) hiss(0.03, 1300, 0.34 * v, 0, 0, 2, b, t);
      const L = m === 'play' ? PLAY : LOBBY, n = L[step % L.length]; if (n !== '.') { const f = N[n] * (m === 'play' ? 0.5 : 1); tone(f * 1.02, 0.55, 'triangle', m === 'play' ? 0.3 : 0.34, 0, f, b, t); tone(f * 2, 0.16, 'sawtooth', 0.045, 0, 0, b, t); } if (m === 'lobby' && step % 16 === 0) tone(130.8, 1.6, 'triangle', 0.16, 0, 0, b, t);
    }
  }
  let wet = null;                                             // 빗소리: 잡음을 낮게 깔아 되풀이한다
  function rain(on) {
    if (!on) { if (wet) { try { wet.stop(); } catch (e) { /* noop */ } wet = null; } return; }
    if (wet || !sfxOn || !ac()) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nz; s.loop = true; f.type = 'lowpass'; f.frequency.value = 1500; g.gain.value = 0.1; s.connect(f); f.connect(g); g.connect(sfxBus); s.start(); wet = s;
  }
  function pump() {
    if (!ctx || !mode || !musOn || ducked || ctx.state !== 'running') return;
    const sp = mode === 'fever' ? 0.125 : mode === 'last' ? 0.15 : mode === 'play' ? 0.2 : 0.25; if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.05;
    while (nextT < ctx.currentTime + 0.22) { beat(nextT, sp, mode); step++; nextT += sp; }
  }

  KA.audio = {
    play: function (name, arg) { if (!sfxOn || ducked || !S[name] || !ac()) return; try { S[name](arg || 0); } catch (e) { /* 소리 실패는 무시 */ } },
    pitch: function (combo) { up = Math.pow(1.0595, Math.min(7, Math.floor((combo || 0) / 5))); },
    music: function (m) { if (m === mode) return; mode = m; step = 0; nextT = 0; if (m && musOn && !timer) timer = setInterval(pump, 60); if (!m && timer) { clearInterval(timer); timer = 0; } },
    rain: function (on) { try { rain(on); } catch (e) { wet = null; } },
    setSfx: function (on) { sfxOn = !!on; if (!on) rain(false); }, setMusic: function (on) { musOn = !!on; if (on && mode && !timer) timer = setInterval(pump, 60); }, isSfx: function () { return sfxOn; }, isMusic: function () { return musOn; },
    isEnabled: function () { return sfxOn || musOn; },
    duck: function (on) { ducked = !!on; if (ctx) { try { on ? ctx.suspend() : ctx.resume(); } catch (e) { /* noop */ } } },
    unlock: ac
  };
})(window.KA = window.KA || {});
