/* =============================================================================
 * scene.js — 캔버스에 그리는 세계: 로비 거리, 플레이 장면, 셔터, 타격 연출
 * 규칙은 바꾸지 않고 엔진 상태를 읽어 그리기만 한다. 정적인 층은 한 번 그려 두고 매 프레임 복사한다(60fps).
 * 논리 좌표: 폭 360, 높이 H(화면 비율에 따라 470~800).
 * ========================================================================== */
(function (KA) {
  'use strict';
  const A = KA.assets, K = KA.ink, E = KA.engine, INK = K.INK, TAU = K.TAU;
  const T = function (k, v) { return KA.i18n.t(k, v); }, N = function (n) { return KA.i18n.num(n); }, snd = function (n, a) { KA.audio.play(n, a); };
  const DISP = '"Alkatra","Baloo Da 2","Noto Sans Bengali",system-ui,sans-serif', BODY = '"Baloo Da 2","Noto Sans Bengali","Nirmala UI",system-ui,sans-serif';
  const W = 360, LC = ['#FFC21F', '#5AE0C0', '#FFFFFF'], calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  let cv, ctx, H = 600, k = 2, css = 1, offX = 0, clock = 0, view = 'lobby', place = 'para1', dbg = '';
  const M = { W: W }; let back = null, frontTop = null, front = null, dirty = true, lobbyBg = null, fev = [], moved = false, quality = 1;
  const clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, eo = function (u) { return 1 - Math.pow(1 - u, 3); }, bk = function (u) { const s = 1.9; u -= 1; return u * u * ((s + 1) * u + s) + 1; };
  const rnd = function (a, b) { return a + Math.random() * (b - a); };
  const slotN = function () { return E.slotCount; }, slotX = function (i) { return W * (i + 0.5) / slotN(); }, tall = function () { return clamp((H - 470) / 140, 0, 1); }, sc = function () { return slotN() > 3 ? 0.43 + 0.08 * tall() : 0.5 + 0.12 * tall(); };   // 세로로 긴 화면에서는 손님을 더 크게

  /* =============================== 크기 · 정적 층 =============================== */
  function resize() {
    const b = cv.parentElement.getBoundingClientRect(); if (!b.width || !b.height) return;
    const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, KA.config.maxDpr) * quality); A.main = ctx; A.clearCuts(); css = Math.min(b.width / W, b.height / 470); H = b.height / css; offX = (b.width / css - W) / 2;
    cv.width = Math.round(b.width * dpr); cv.height = Math.round(b.height * dpr); k = css * dpr;
    M.H = H; M.counterY = H - 196; M.lane = function (i) { return 60 + 120 * i; }; M.barTop = H - (H < 590 ? 146 : 158) - (document.documentElement.classList.contains('ad-below') ? 24 : 0);   /* 로비 아래쪽(오늘 이름표·시작·단추 셋)의 윗선 */ M.ground = groundAt(); E.setLayout(M); words.clear(); dirty = true;
  }
  function groundAt() { return M.focus ? H * 0.44 - 20 : M.barTop - 30 - roadAt(); }
  const roadAt = function () { return Math.min(64, Math.max(0, (H - 560) * 0.4)); };      // 노점 앞 찻길의 폭. 긴 화면일수록 넓다
  const FW = function () { return W + offX * 2; };
  function drawBg(c, name, gy, z) { z = Math.max(z, gy / 520, FW() / 360); c.drawImage(A.bg(name), W / 2 - 180 * z, gy - 520 * z, 360 * z, 780 * z); const y = gy + 260 * z; if (y < H) { c.fillStyle = '#5A2A5E'; c.fillRect(-offX, y - 1, FW(), H - y + 2); } }
  // 정적 층: 필요한 높이(y0~y1)만 따로 그려 두고 픽셀 그대로 복사한다
  function layer(fn, y0, y1) { const c = document.createElement('canvas'), a = Math.floor(Math.max(0, y0 || 0) * k), b = Math.min(cv.height, Math.ceil((y1 || H) * k)); c.width = cv.width; c.height = Math.max(1, b - a); const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, offX * k, -a); fn(x); return { c: c, a: a }; }
  function lay(c, L) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(L.c, 0, L.a); c.setTransform(k, 0, 0, k, offX * k, 0); }
  const tile = function (c, name, y, s) { const w = 360 * s; for (let x = W / 2 - w / 2; x > -offX; x -= w) A.put(c, name, x - w, y, s); A.put(c, name, W / 2 - w / 2, y, s); for (let x = W / 2 + w / 2; x < W + offX; x += w) A.put(c, name, x, y, s); };

  const skin = function (n) { const k = KA.state.save.skin; return k ? n + '_' + k : n; }, wet = function (c) { c.save(); c.fillStyle = 'rgba(92,124,204,.42)'; c.fillRect(-offX, 0, FW(), H); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#B9C8EE'; c.fillRect(-offX, 0, FW(), H); c.restore(); };   // 비 오는 날의 푸르스름한 하늘빛
  const wetInfo = function () { return !!SH.info && (SH.info.event === 'rain' || SH.info.event === 'storm'); };
  function build() {
    dirty = false;
    lobbyBg = layer(function (c) { drawBg(c, place, M.ground, 1); c.fillStyle = place === 'para4' ? 'rgba(43,31,120,.34)' : 'rgba(255,244,222,.2)'; c.fillRect(-offX, 0, FW(), M.ground - 4);   // 배경을 한 톤 물려 노점이 먼저 보이게
      if (wetInfo()) wet(c); });
    if (view !== 'play') return;
    const up = KA.state.save.up;
    back = layer(function (c) {
      drawBg(c, place, M.counterY + 26, 1.06); c.fillStyle = place === 'para4' ? 'rgba(43,31,120,.12)' : 'rgba(255,246,228,.16)'; c.fillRect(-offX, 0, FW(), H); if (E.wet()) wet(c);
      // 좌석 단계: 손님 뒤로 아따 자리가 보인다
      const y = M.counterY - 34; if (up.seat >= 2) A.put(c, 'umbrella', 236, y - 104, 0.82); if (up.seat >= 1) { sitters(c, [['mashima', 20, 'happy'], ['taxi', 62, 'idle']], y - 48, 0.23); A.put(c, 'bench', 14, y - 2, 0.8); } if (up.seat >= 2) { sitters(c, [['babu', 246, 'idle'], ['didi', 288, 'happy']], y - 48, 0.23); A.put(c, 'bench', 240, y - 2, 0.8); } if (up.seat >= 3) A.put(c, 'carrom', 142, y - 14, 0.78);
    }, 0, M.counterY + 34);
    // 피버 배경: 햇살을 조금씩 돌린 4장을 번갈아 보여 준다 (손그림 애니메이션 느낌, 매 프레임 그리지 않아 가볍다)
    fev = [0, 1, 2, 3].map(function (n) { return layer(function (c) { c.fillStyle = '#F2508C'; c.fillRect(-offX, 0, FW(), H); c.beginPath(); const x = 180, y = M.counterY - 60, R = 760; for (let i = 0; i < 9; i++) { const a = (i + n / 4) * TAU / 9; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a + 0.35) * R, y + Math.sin(a + 0.35) * R); c.closePath(); } c.fillStyle = '#FFC247'; c.fill(); }, 0, M.counterY + 6); });
    front = layer(function (c) {
      tile(c, 'counter', M.counterY - 6, 1); if (H > M.counterY + 206) { c.fillStyle = '#7A1B4F'; c.fillRect(-offX, M.counterY + 204, FW(), 40); }
      for (let i = 0; i < 3; i++) { A.put(c, 'tray' + i, M.lane(i) - 61, M.counterY + 106, 0.95); A.put(c, 'tag' + i, M.lane(i) - 55, M.counterY + 160, 0.98); }
      const names = ['st_chai', 'st_roll', 'st_puchka']; c.textBaseline = 'middle'; c.fillStyle = INK;
      for (let i = 0; i < 3; i++) { const n = KA.config.stations[i].taps, w = n * 9; c.font = '700 18px ' + DISP; c.textAlign = 'center'; c.fillText(T(names[i]), M.lane(i) - w / 2, M.counterY + 178); const tw = c.measureText(T(names[i])).width; M['pip' + i] = M.lane(i) - w / 2 + tw / 2 + 9;
        const id = KA.config.stations[i].id, own = E.menuOf(id); if (own >= 1) A.mid(c, id + '1', M.lane(i) - 46, M.counterY + 36, 27); if (own >= 2) A.mid(c, id + '2', M.lane(i) - 46, M.counterY + 66, 27); }
    }, M.counterY - 12, H);
    frontTop = layer(function (c) {
      tile(c, skin('awning'), 0, 1);
      const plate = function (x, y, w, h) { c.save(); c.translate(x, y); c.scale(w / 96, h / 60); KA.places.parts.plate.draw(c); c.restore(); };
      plate(4, 3, 44, 35); A.mid(c, 'ic_pause', 26, 20.5, 19); plate(138, 1, 84, 48); plate(252, 3, 104, 35); A.mid(c, 'coin', 270, 20, 24);
      chip(c, 6, 43, 126); chip(c, 228, 43, 126);
    }, 0, 120);
    M.pause = { x: 0, y: 0, w: 54, h: 46 }; M.items = [['mishti', 27, M.counterY - 27, 'mishti2'], ['thala', W - 27, M.counterY - 27, 'thala']];
  }
  function chip(c, x, y, w) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, 22, 9); else c.rect(x, y, w, 22); c.fillStyle = 'rgba(43,8,32,.72)'; c.fill(); }
  function sitters(c, L, y, s) { L.forEach(function (q) { person(c, q[0], q[1], y, s, q[2], 0); }); }
  function person(c, who, x, y, s, mood, bob) { A.put(c, 'p_' + who + '_body', x, y, s); A.put(c, 'p_' + who + '_' + mood, x, y + (bob || 0), s); }

  /* =============================== 간판 글씨 =============================== */
  const words = new Map();
  // 인도 간판장이식 글씨: 잉크 테두리 + 옆면(블록 셰이드) + 면. 한 번 그려 캐시한다
  function word(str, size, o) {
    const key = str + '|' + size + '|' + (o.fill || '') + (o.shade || '') + (o.d || 0); let w = words.get(key); if (w) return w;
    if (words.size > 60) words.delete(words.keys().next().value);
    const z = k * 1.35, c = document.createElement('canvas'), x = c.getContext('2d'), f = (o.w || 700) + ' ' + size + 'px ' + DISP; x.font = f; const m = x.measureText(str), d = o.d == null ? Math.round(size * 0.1) : o.d, ow = o.ow || size * 0.17, pw = Math.ceil(m.width + ow * 2 + d + 8), ph = Math.ceil(size * 1.55 + ow + d);
    c.width = Math.max(1, Math.ceil(pw * z)); c.height = Math.max(1, Math.ceil(ph * z)); x.scale(z, z); x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const cx = (pw - d * 0.8) / 2, cy = ph / 2 + size * 0.04 - d * 0.4;
    x.strokeStyle = INK; x.lineWidth = ow; for (let i = d; i >= 0; i--) x.strokeText(str, cx + i * 0.8, cy + i); x.fillStyle = o.shade || '#8E0B2C'; for (let i = d; i > 0; i--) x.fillText(str, cx + i * 0.8, cy + i); x.fillStyle = o.fill || '#FFFFFF'; x.fillText(str, cx, cy);
    w = { c: c, w: pw, h: ph }; words.set(key, w); return w;
  }
  function drawWord(c, str, x, y, size, o, s, rot, a) { const w = word(str, size, o); c.save(); c.translate(x, y); if (rot) c.rotate(rot); s = s == null ? 1 : s; c.scale(s, s); if (a != null) c.globalAlpha = a; c.drawImage(w.c, -w.w / 2, -w.h / 2, w.w, w.h); c.restore(); }
  const RED = { fill: '#E3262E', shade: '#FFC21F' }, YEL = { fill: '#FFC21F', shade: '#E3262E' }, WHT = { fill: '#FFFFFF', shade: '#E5176F' }, GRN = { fill: '#FFFFFF', shade: '#1F9C4A' };
  function text(c, str, x, y, size, col, al, w, f) { c.font = (w || 700) + ' ' + size + 'px ' + (f || BODY); c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(str, x, y); }
  function outlined(c, str, x, y, size, col, al, w, f) { c.font = (w || 700) + ' ' + size + 'px ' + (f || BODY); c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * 0.3; c.strokeStyle = INK; c.strokeText(str, x, y); c.fillStyle = col; c.fillText(str, x, y); }

  /* =============================== 이펙트 =============================== */
  const fx = [], hit = [0, 0, 0], hitN = [0, 0, 0], sq = [0, 0, 0], glow = [0, 0, 0]; let shake = 0, zoom = 0, flashT = 0, flashC = '#fff', cut = null, banner = null, petalT = 0, coinPop = 0, goalPop = [0, 0, 0], gaugePop = [], cupPop = [], servedPop = 0, heartHit = 0, flipT = 0, pourT = 0;
  const add = function (o) { if (fx.length < 260) { o.t = -(o.delay || 0); fx.push(o); } };
  function ring(x, y, r, col, w, life) { add({ f: 'ring', x: x, y: y, r: r, c: col || '#FFFFFF', w: w || 6, life: life || 0.34 }); }
  function spray(x, y, n, cols, sp, g, r) { for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(0.4, 1) * sp; add({ f: 'dot', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: g || 520, r: rnd(0.5, 1) * (r || 4), c: cols[i % cols.length], life: rnd(0.35, 0.7) }); } }
  function streaks(x, y, n, r0, r1, col) { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(-0.1, 0.1); add({ f: 'line', x: x, y: y, a: a, r0: r0, r1: r1 * rnd(0.8, 1.15), c: col || '#FFFFFF', w: rnd(2.5, 4.5), life: 0.26 }); } }
  function petals(n, x, y, sp) { for (let i = 0; i < n; i++) add({ f: 'petal', x: x == null ? rnd(-offX, W + offX) : x, y: y == null ? rnd(-60, -10) : y, vx: x == null ? rnd(-20, 20) : rnd(-1, 1) * sp, vy: x == null ? rnd(60, 150) : rnd(-1.1, -0.1) * sp, g: x == null ? 0 : 420, a: rnd(0, 6), va: rnd(-5, 5), s: rnd(0.55, 1), life: x == null ? 5 : rnd(0.8, 1.5), n: Math.random() < 0.75 ? 'petal' : 'leafy' }); }
  function shout(str, x, y, size, sty, burst, life) { const w = word(str, size, sty); x = clamp(x, w.w / 2 - 6, W - w.w / 2 + 6); add({ f: 'word', s: str, x: x, y: y, z: size, o: sty, b: burst, rot: rnd(-0.1, 0.1), life: life || 0.8 }); }
  function boom(sh, z, fl, col) { if (calm) return; shake = Math.max(shake, sh); zoom = Math.max(zoom, z || 0); if (fl) { flashT = fl; flashC = col || '#FFFFFF'; } }
  function pow(x, y, r, col, life, delay) { add({ f: 'pow', back: true, x: x, y: y, r: r, c: col, a: rnd(0, 1), life: life || 0.2, delay: delay || 0 }); }
  const starPath = function (c, r1, r2, n, a0) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n, r = (i % 2 ? r2 : r1) * (i % 4 ? 1 : 1.14); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * 0.72); } c.closePath(); };

  function drawFx(c, dt, back) {                              // back: 손님 뒤에 까는 것만 따로 그린다
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; if (!f.back !== !back) continue; f.t += dt; if (f.t < 0) continue; const u = f.t / f.life; if (u >= 1) { fx.splice(i, 1); if (f.done) f.done(); continue; }
      if (f.f === 'dot') { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; const r = f.r * (1 - u * u); c.beginPath(); c.arc(f.x, f.y, r + 1.3, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(f.x, f.y, r, 0, TAU); c.fillStyle = f.c; c.fill(); }
      else if (f.f === 'ring') { const e = eo(u); c.beginPath(); c.ellipse(f.x, f.y, f.r * (0.35 + 0.65 * e), f.r * (0.35 + 0.65 * e) * (f.flat || 1), 0, 0, TAU); c.lineWidth = f.w * (1 - u) + 0.4; c.strokeStyle = f.c; c.stroke(); }
      else if (f.f === 'pow') { const s = 0.45 + 0.65 * bk(clamp(u / 0.45, 0, 1)), a = u > 0.6 ? (1 - u) / 0.4 : 1; c.save(); c.globalAlpha = a; c.translate(f.x, f.y); c.scale(s, s * 1.32); starPath(c, f.r, f.r * 0.58, 10, f.a); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = f.c; c.fill(); c.restore(); }
      else if (f.f === 'line') { const e = eo(u), a = f.r0 + (f.r1 - f.r0) * e, b = f.r0 + (f.r1 - f.r0) * Math.max(0, e - 0.35); c.beginPath(); c.moveTo(f.x + Math.cos(f.a) * b, f.y + Math.sin(f.a) * b); c.lineTo(f.x + Math.cos(f.a) * a, f.y + Math.sin(f.a) * a); c.lineWidth = f.w * (1 - u); c.lineCap = 'round'; c.strokeStyle = f.c; c.stroke(); }
      else if (f.f === 'petal') { f.vy += f.g * dt; f.x += (f.vx + Math.sin(f.t * 3 + f.a) * 22) * dt; f.y += f.vy * dt; if (f.y > H + 20) { fx.splice(i, 1); continue; } c.globalAlpha = f.g ? Math.min(1, (1 - u) * 3) : 1; A.mid(c, f.n, f.x, f.y, 22 * f.s, f.a + f.va * f.t); c.globalAlpha = 1; }
      else if (f.f === 'fly') { const e = u * u * (3 - 2 * u), x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e - Math.sin(u * Math.PI) * f.h; A.mid(c, f.n, x, y, f.s * (1 + 0.35 * Math.sin(u * Math.PI)), f.rot * u); }
      else if (f.f === 'shard') { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; c.save(); c.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; c.translate(f.x, f.y); c.rotate(f.a + f.va * f.t); c.beginPath(); for (let i = 0; i < f.p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](f.p[i] * f.r, f.p[i + 1] * f.r); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 3.4; c.strokeStyle = INK; c.stroke(); c.fillStyle = f.c; c.fill(); c.restore(); }
      else if (f.f === 'steam') { c.globalAlpha = 0.8 * (1 - u); c.beginPath(); c.arc(f.x + Math.sin(f.t * 5 + f.a) * 4, f.y - 34 * u, 3 + 7 * u, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); c.globalAlpha = 1; }
      else if (f.f === 'word') {
        const s = u < 0.16 ? bk(u / 0.16) : 1, y = f.y - 16 * eo(clamp((u - 0.2) / 0.8, 0, 1)), a = u > 0.8 ? (1 - u) / 0.2 : 1;
        if (f.b) { const q = word(f.s, f.z, f.o); c.save(); c.globalAlpha = a; c.translate(f.x, y); c.rotate(f.rot); c.scale(s, s); starPath(c, q.w * 0.62, q.w * 0.47, 11, 0.2); c.fillStyle = INK; c.lineWidth = 6; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.fillStyle = f.b; c.fill(); c.restore(); }
        drawWord(c, f.s, f.x, y, f.z, f.o, s, f.rot, a);
      }
    }
  }

  /* 빗줄기: 선 하나로 이어 그려 가볍다 */
  const drops = []; for (let i = 0; i < 34; i++) drops.push([Math.random(), Math.random(), rnd(0.75, 1.25)]);
  function drawRain(c, y0, y1) {
    const h = y1 - y0, w = FW() + 60; c.beginPath(); for (let i = 0; i < drops.length; i++) { const d = drops[i], u = (d[1] + clock * 1.5 * d[2]) % 1, x = -offX + ((d[0] * w + u * 46) % w) - 30, y = y0 + u * h, l = 17 * d[2]; c.moveTo(x, y); c.lineTo(x - l * 0.2, Math.max(y0, y - l)); } c.lineWidth = 2.2; c.lineCap = 'round'; c.strokeStyle = 'rgba(236,246,255,.85)'; c.stroke();
  }

  /* 찬단나가르식 조명 문: 조명 3단계이거나 두르가 푸자 주간일 때 노점을 감싼다. 전구는 색깔별로 한 번에 칠해 가볍다 */
  const LAMP = (function () { const P = [[], [], []]; for (let r = 0; r < 3; r++) { const R = 177 + r * 12; for (let i = 0; i < 13; i++) P[r].push([180 - R, 292 - i * 20.5]); for (let i = 0; i <= 28; i++) { const a = Math.PI + i / 28 * Math.PI; P[r].push([180 + Math.cos(a) * R, 26 + Math.sin(a) * R * 0.82]); } for (let i = 12; i >= 0; i--) P[r].push([180 + R, 292 - i * 20.5]); } return P; })();
  const archOn = function () { return KA.state.save.up.light >= 3 || !!(KA.state.fest && KA.state.fest.arch); };
  function arch(c, step) {
    c.save(); c.lineCap = 'butt'; [[44, INK], [37, '#4B1B66']].forEach(function (q) { c.beginPath(); c.moveTo(-9, 302); c.lineTo(-9, 26); c.ellipse(180, 26, 189, 155, 0, Math.PI, TAU); c.lineTo(369, 302); c.lineWidth = q[0]; c.strokeStyle = q[1]; c.stroke(); });
    const off = new Path2D(); LAMP.forEach(function (L, r) { const on = new Path2D(); L.forEach(function (p, i) { const lit = (i + r * 2 + step) % 4 < 2, q = lit ? on : off, z = lit ? 4.4 : 3; q.moveTo(p[0] + z, p[1]); q.arc(p[0], p[1], z, 0, TAU); }); c.fillStyle = ['#FFE27A', '#FF6A98', '#5AF0D0'][r]; c.fill(on); }); c.fillStyle = '#7E4A96'; c.fill(off); c.restore();
  }

  /* =============================== 로비 =============================== */
  const LB = { taxi: 1.6, horn: 0, bossMood: 'idle', bossT: 0, dogT: 0, quip: '', quipT: 0, nextQuip: 5, kiss: 0, hits: {} };
  function drawLobby(c, dt) {
    const s = KA.state.save, up = s.up, g = M.ground, tall = clamp((H - 560) / 170, 0, 1), top = M.focus ? 14 : 114 + 38 * tall, z = clamp((g + 14 - top) / 392, 0.45, 0.94), ox = W / 2 - 180 * z, oy = g + 14 - 300 * z;
    lay(c, lobbyBg);
    if (KA.state.fest && !M.focus && H > 520) [[40, 146], [320, 146]].forEach(function (q, i) { const w = Math.sin(clock * 1.5 + i) * 0.1, x = q[0] + Math.sin(w) * -40; c.beginPath(); c.moveTo(q[0], 40); c.lineTo(x, q[1] - 13); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); A.mid(c, KA.state.fest.id === 'boro' ? 'star' : i ? 'genda' : 'gendaY', x, q[1], 36, w); });   // 명절 장식은 양옆에 하나씩만
    if (place !== 'para4' && !M.focus && H > 560) { const w = Math.sin(clock * 1.1); A.mid(c, 'kite1', 330 + w * 6, oy - 10 * z + Math.sin(clock * 1.7) * 5, 32, 0.3 + w * 0.14); A.mid(c, 'kite2', 30 - w * 5, oy + 6 * z + Math.cos(clock * 1.3) * 5, 28, -0.3 - w * 0.16); }   // 연
    // 택시: 길이 넓은 화면에서는 노점 앞으로, 좁은 화면에서는 뒤로 지나간다
    LB.taxi -= dt * 0.13; if (LB.taxi < -1) LB.taxi = rnd(1.9, 3.2); const near = !M.focus && roadAt() > 26, ts = near ? 0.78 : 0.68, tx = LB.taxi * 300 + 20, ty = near ? g + 24 : g - 52, cab = function () { if (tx > -220 && tx < W + 60) { A.put(c, 'taxi', tx, ty + Math.abs(Math.sin(clock * 9)) * -1.2, ts); LB.hits.taxi = [tx, ty, 240 * ts, 112 * ts]; } else LB.hits.taxi = null; }; if (!near) cab();
    c.save(); c.translate(ox, oy); c.scale(z, z);
    if (archOn()) arch(c, Math.floor(clock * 7));
    A.put(c, 'stall_back', 0, 0, 1);
    const n = [1, 7, 10, 12][up.light]; for (let i = 0; i < n; i++) { const t = n === 1 ? 0.72 : (i + 0.5) / n, x = 14 + 332 * t, y = 84 + Math.sin(t * Math.PI) * 12, on = 0.7 + 0.3 * Math.sin(clock * 5 + i * 1.7); c.globalAlpha = 0.34 * on; c.beginPath(); c.arc(x + 0.5, y + 13, 17, 0, TAU); c.fillStyle = '#FFE98A'; c.fill(); c.globalAlpha = 1; A.put(c, 'bulb', x - 9, y, 0.8); }
    LB.bossT -= dt; if (LB.bossT <= 0) { if (LB.bossMood === 'idle' && Math.random() < 0.8) { LB.bossMood = 'blink'; LB.bossT = 0.13; } else { LB.bossMood = 'idle'; LB.bossT = rnd(1.4, 3.4); } }
    const bob = Math.sin(clock * 2.2) * 1.6, j = LB.bossMood === 'happy' ? Math.abs(Math.sin(clock * 11)) * -5 : 0, bs = 0.62, bx = 60, by = 38 + bob + j; A.put(c, 'boss_' + LB.bossMood, bx, by, bs); LB.hits.boss = [ox + 90 * z, oy + 50 * z, 180 * z, 160 * z];
    if (LB.bossMood !== 'happy') { const x0 = bx + 99 * bs, y0 = by + 92 * bs, y1 = by + 246 * bs; [[7, INK], [4, '#C98445']].forEach(function (q) { c.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8; c[i ? 'lineTo' : 'moveTo'](x0 + Math.sin(u * 7 - clock * 16) * 1.1 * u, y0 + (y1 - y0) * u); } c.lineWidth = q[0]; c.lineCap = 'round'; c.strokeStyle = q[1]; c.stroke(); }); }
    A.put(c, 'cups', 36, 178, 0.84); A.put(c, 'st_roll', 214, 154, 0.56); A.put(c, 'stall_front', 0, 196, 1); A.put(c, 'stand', 268, 196 + Math.sin(clock * 2) * 0.4, 0.98); A.put(c, skin('stall_roof'), 0, 8, 1);
    if (up.light >= 2) [[-2, 1], [322, -1]].forEach(function (q) { c.save(); c.translate(q[0] + 21, 88); c.rotate(Math.sin(clock * 1.8 + q[1]) * 0.08); A.put(c, 'lantern', -21, 0, 0.95); c.restore(); });
    const sg = up.sign, sy = sg === 3 ? -86 : -70, fit = [150, 186, 186, 196][sg]; A.put(c, 'sign' + sg, 18, sy, 1.08); LB.hits.sign = [ox + 20 * z, oy + sy * z, 320 * z, 160 * z];
    if (sg === 3) for (let i = 0; i < 18; i++) { const on = (i + Math.floor(clock * 7)) % 3; c.beginPath(); c.arc(52 + i * 15.1, sy + 32, 2.9, 0, TAU); c.arc(52 + i * 15.1, sy + 94, 2.9, 0, TAU); c.fillStyle = on ? '#FFF6C9' : '#FF7AA8'; c.fill(); }
    let fs = 38; const st = T('signMain'); c.font = '700 38px ' + DISP; const mw = c.measureText(st).width; if (mw > fit) fs = Math.floor(38 * fit / mw); drawWord(c, st, 180, -20, fs, sg === 0 ? { fill: '#8E0B2C', shade: '#FFE9BE', d: 2 } : sg === 1 ? { fill: '#FFFFFF', shade: '#FFC21F', d: 3 } : { fill: '#E3262E', shade: '#FFFFFF', d: 3 }, 1, sg === 0 ? -0.035 : 0);
    c.restore();
    // 아따 자리: 로비에는 늘 세 사람, 주인과 단골 둘이다. 좌석을 올리면 사람이 느는 대신 자리가 좋아진다 (나무 걸상 → 긴 의자 → 파라솔 → 캐럼 판)
    const y = g + 2, b = function (o) { return Math.sin(clock * 2.6 + o) * 1.3; };
    if (up.seat >= 2) A.put(c, 'umbrella', -14, y - 118, 0.86); person(c, 'kaku', 4, y - 60 + b(0), 0.33, 'idle', b(2)); person(c, 'thakuma', 57, y - 60 + b(1), 0.33, Math.sin(clock * 0.7) > 0 ? 'happy' : 'idle', b(3)); if (up.seat >= 1) A.put(c, 'bench', 4, y + 8, 0.92); else { A.put(c, 'stool', 9, y + 6, 0.9); A.put(c, 'stool', 62, y + 6, 0.9); }
    if (up.seat >= 3) A.put(c, 'carrom', 252, y + 2, 0.82);
    LB.dogT -= dt; const dx = up.seat >= 3 ? 168 : 268, dy = y + 8; A.put(c, LB.dogT > 0 ? 'dog1' : 'dog0', dx, dy + (LB.dogT > 0 ? -8 + Math.abs(Math.sin(clock * 14)) * -3 : 0), 0.56); LB.hits.dog = [dx - 4, dy - 14, 76, 50];
    if (LB.dogT <= 0 && Math.sin(clock * 1.4) > 0.2) text(c, 'z', dx + 4, dy - 4 - (clock * 6 % 8), 11, '#FFFFFF', 'center', 800);
    if (SH.info && SH.info.event === 'match') { const u = clock * 1.6 % 1; A.mid(c, 'ic_ball', dx - 22, y + 26 - Math.sin(u * Math.PI) * 34, 27, clock * 3); } if (near) cab(); if (wetInfo()) drawRain(c, 0, H);
    // 로고
    if (!M.focus) { const bn = KA.i18n.lang === 'bn', ls = 0.8 + 0.2 * tall, ly = 7 + 33 * tall, lx = W / 2, pulse = 1 + Math.sin(clock * 1.6) * 0.008; drawWord(c, T('logo1'), lx + 12 * ls, 26 * ls + ly, 27, { fill: '#FFFFFF', shade: '#0F8F7E', d: 3 }, ls, -0.06); drawWord(c, T('logo2'), lx + 4, 69 * ls + ly, bn ? 58 : 62, { fill: '#E3262E', shade: '#FFC21F', d: 6 }, ls * pulse, -0.06); }
    // 말풍선
    LB.nextQuip -= dt; if (LB.nextQuip <= 0 && LB.quipT <= 0) { quip(); LB.nextQuip = rnd(9, 15); }
    if (LB.quipT > 0) { LB.quipT -= dt; const u = clamp((2.4 - LB.quipT) / 0.18, 0, 1), a = clamp(LB.quipT / 0.2, 0, 1); balloon(c, LB.quip, ox + 262 * z, oy + 58 * z, bk(u), a, ox + 214 * z, oy + 112 * z); }
  }
  function balloon(c, str, x, y, s, a, tx, ty) {
    c.save(); c.globalAlpha = a; c.font = '700 14px ' + BODY; const w = Math.min(190, c.measureText(str).width + 22); x = clamp(x, w / 2 + 6, W - w / 2 - 6); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    const d = new Path2D(); d.moveTo(-w / 2 + 10, -15); d.quadraticCurveTo(0, -20, w / 2 - 9, -15); d.quadraticCurveTo(w / 2 + 4, 0, w / 2 - 10, 14); d.quadraticCurveTo(0, 18, -w / 2 + 34, 14); d.lineTo(tx - x, ty - y + 4); d.lineTo(-w / 2 + 14, 12); d.quadraticCurveTo(-w / 2 - 5, 0, -w / 2 + 10, -15); d.closePath();
    c.strokeStyle = INK; c.lineWidth = 5; c.stroke(d); c.fillStyle = '#FFFFFF'; c.fill(d); text(c, str, 0, 0, 14, INK, 'center', 700); c.restore();
  }
  function quip(str) { const L = KA.i18n.list('quips'); LB.quip = str || L[(Math.random() * L.length) | 0]; LB.quipT = 2.4; }
  function tapLobby(x, y) {
    const inR = function (r, p) { p = p || 0; return r && x > r[0] - p && x < r[0] + r[2] + p && y > r[1] - p && y < r[1] + r[3] + p; }, h = LB.hits;
    if (inR(h.dog, 4)) { LB.dogT = 1.4; snd('bark'); shout(T('bark'), h.dog[0] + 26, h.dog[1] - 6, 18, WHT, null, 0.7); return 'dog'; }
    if (inR(h.boss)) { LB.bossMood = 'happy'; LB.bossT = 1.3; quip(); snd('laugh'); petals(8, h.boss[0] + h.boss[2] / 2, h.boss[1] + 30, 190); return 'boss'; }
    if (inR(h.sign)) return 'shop';
    if (inR(h.taxi, 6)) { snd('horn'); shout(T('horn'), clamp(x, 60, 300), h.taxi[1] - 6, 17, YEL, null, 0.8); LB.taxi -= 0.12; return 'taxi'; }
    ring(x, y, 22, '#FFFFFF', 4); return null;
  }

  /* =============================== 플레이 =============================== */
  const cpos = function (c) { const s = sc(); return [slotX(c.slot), M.counterY + 6 - 240 * s, s]; };
  function drawCustomers(c, dt) {
    if (E.wet()) for (let i = 0; i < E.customers.length; i++) { const q = E.customers[i]; if (q.id % 2 || (q.state !== 'wait' && q.state !== 'in' && q.state !== 'served')) continue; const p = cpos(q), s = p[2], u = q.state === 'in' ? bk(clamp(q.t / 0.26, 0, 1)) : 1; A.put(c, 'chhata', p[0] - 110 * s * 0.86, p[1] + (1 - u) * 250 * s - 4 * s, s * 0.86); }   // 우산은 손님 뒤에
    for (let i = 0; i < E.customers.length; i++) {
      const q = E.customers[i], p = cpos(q), s = p[2]; let x = p[0], y = p[1], rx = 1, ry = 1, rot = 0, hb = Math.sin(q.age * 3.1 + q.id) * 1.4;
      const f = q.patience / q.maxPatience, party = E.feverT > 0 || E.last, urg = q.state === 'wait' && f < 0.33 && !party && !E.tut;
      let mood = q.state === 'served' || q.state === 'happy' ? 'happy' : q.state === 'angry' ? 'angry' : q.state === 'out' ? (q.exitMood === 'angry' ? 'angry' : 'happy') : urg ? 'worry' : party ? 'happy' : 'idle';
      if (mood === 'idle' && (q.age * 1.3 + q.id * 0.7) % 3.1 < 0.12) mood = 'blink';
      if (q.state === 'in') { const u = q.t / 0.26; y += (1 - bk(clamp(u, 0, 1))) * 250 * s; ry = 1 + 0.12 * (1 - u); rx = 2 - ry; }
      else if (q.state === 'out') { const u = clamp(q.t / 0.26, 0, 1); if (q.exitMood === 'angry') { x += (q.slot < slotN() / 2 ? -1 : 1) * u * u * 130; y += u * u * 80; rot = (q.slot < slotN() / 2 ? -1 : 1) * u * 0.3; } else { y += (-Math.sin(u * Math.PI) * 24 + u * u * 270) * s * 1.2; } }
      else if (q.state === 'happy') { const u = clamp(q.t / 0.46, 0, 1); y -= Math.abs(Math.sin(u * Math.PI * 2)) * 17 * (1 - u * 0.5); ry = 1 + 0.09 * Math.cos(u * Math.PI * 4); rx = 2 - ry; }
      else if (q.state === 'angry') { x += Math.sin(clock * 62) * 3.2; ry = 1.05; }
      else if (urg) { x += Math.sin(clock * 34) * 1.2; } if (party && q.state === 'wait') { y -= Math.abs(Math.sin(clock * 10 + q.id)) * 7; }
      c.save(); c.translate(x, y + 240 * s); if (rot) c.rotate(rot); c.scale(rx, ry); person(c, q.look, -100 * s, -240 * s, s, mood, hb); c.restore();
      if (q.state === 'angry' && Math.random() < dt * 26) add({ f: 'steam', x: x + rnd(-1, 1) * 40 * s, y: y + 50 * s, a: rnd(0, 6), life: 0.5 });
    }
  }
  function drawBubbles(c) {
    for (let i = 0; i < E.customers.length; i++) {
      const q = E.customers[i]; if (q.state !== 'wait' && q.state !== 'in') continue; const p = cpos(q), s = p[2], f = clamp(q.patience / q.maxPatience, 0, 1), urg = f < 0.33 && E.feverT <= 0 && !E.last && !E.tut, gold = q.kind !== 'normal';
      const pop = q.state === 'in' ? bk(clamp(q.t / 0.26, 0, 1)) : 1, R = (slotN() > 3 ? 24 : q.orders.length > 1 ? 27 : 27 + 6 * tall()) * pop * (urg ? 1 + Math.sin(clock * 18) * 0.05 : 1), n = q.orders.length, y = Math.max(136, p[1] - 8 + 6 * Math.sin(q.age * 2.4) * 0.3), jx = urg ? Math.sin(clock * 44) * 1.4 : 0;
      for (let j = 0; j < n; j++) {
        const o = q.orders[j], x = clamp(p[0] + (n > 1 ? (j ? 1 : -1) * R * 0.98 : 0), R + 3, W - R - 3) + jx; c.lineJoin = 'round';
        if (j === n - 1 || n === 1) { c.beginPath(); c.moveTo(p[0] - 7 + jx, y + R * 0.72); c.lineTo(p[0] + jx, y + R + 11); c.lineTo(p[0] + 8 + jx, y + R * 0.72); c.closePath(); c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fill(); }
        c.beginPath(); c.arc(x + 0.8, y + 1.2, R + 2.6, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = o.done ? '#BDEBC4' : urg ? '#FFD0CF' : gold ? '#FFE98A' : '#FFFFFF'; c.fill();
        c.beginPath(); c.arc(x, y, R - 2.6, -Math.PI / 2, -Math.PI / 2 + TAU * f); c.lineWidth = 5.2; c.lineCap = 'butt'; c.strokeStyle = E.feverT > 0 || E.last ? '#FF7A1A' : f > 0.6 ? '#2FB457' : f > 0.33 ? '#FFB01F' : '#E3262E'; c.stroke();
        if (o.done) A.mid(c, 'ic_check', x, y, R * 1.1); else if (o.lane < 0) anyMark(c, x, y, R - 5.6); else A.mid(c, o.key, x, y, R * 1.52, Math.sin(q.age * 3 + j) * 0.05);
      }
      if (q.kind === 'vip') { outlined(c, '×' + N(3), p[0] + R * 0.86 + jx, y - R * 0.78, 16, '#FFC21F', 'center', 800, DISP); if (Math.random() < 0.08) add({ f: 'dot', x: p[0] + rnd(-26, 26), y: y + rnd(-24, 24), vx: 0, vy: -20, g: 30, r: 2.6, c: '#FFE98A', life: 0.5 }); }
      else if (q.kind === 'elder') A.mid(c, 'heart', p[0] + R * 0.86 + jx, y - R * 0.78, 18);
      if (urg && n === 1) outlined(c, '!', p[0] - R * 0.86 + jx, y - R * 0.76, 20, '#FF4A4A', 'center', 800, DISP);
    }
  }
  // '아무거나' 말풍선: 세 자리의 색을 모두 칠한 물음표. 어느 자리에서 내도 된다는 뜻
  function anyMark(c, x, y, r) { for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3 + clock * 0.5; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a, a + TAU / 3); c.closePath(); c.fillStyle = ['#FFC21F', '#5AE0C0', '#FF8FB4'][i]; c.fill(); } outlined(c, '?', x, y + r * 0.08, r * 1.5, '#FFFFFF', 'center', 700, DISP); }
  function drawStations(c, dt) {
    const C = KA.config, fev = E.feverT > 0 || E.quickT > 0;       // 골 러시 중에도 피버처럼 쟁반이 번쩍인다
    for (let i = 0; i < 3; i++) {
      const s = E.stations[i], x = M.lane(i), y0 = M.counterY, need = E.waitingFor(i), live = E.state === 'playing', ty = y0 + 133;
      // 쟁반 테두리 = 진행 표시
      let pr = 0, col = LC[i]; if (i === 0) pr = s.cups >= E.cap(0) ? (need && live ? 1 : 0) : s.brewT / C.stations[0].cooldown; else if (i === 1) pr = s.progress ? clamp(s.cookT / (C.stations[1].cook * E.mod.cook), 0, 1) : 0; else pr = s.progress / s.taps; if (fev) pr = 1;
      if ((need && live) || fev) { const a = 0.55 + 0.45 * Math.sin(clock * (fev ? 16 : 7) + i); c.beginPath(); c.ellipse(x, ty, 63 + a * 3, 27 + a * 2, 0, 0, TAU); c.lineWidth = 3 + a * 2; c.strokeStyle = fev ? ['#FFE27A', '#FF5A8A', '#5AF0D0'][(i + Math.floor(clock * 8)) % 3] : 'rgba(255,246,201,' + (0.35 + a * 0.5) + ')'; c.stroke(); }
      if (pr > 0) { c.beginPath(); c.ellipse(x, ty, 58, 23.5, 0, Math.PI * 0.5, Math.PI * 0.5 + TAU * pr); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = pr >= 1 ? '#7CF08A' : '#FFE27A'; c.stroke(); }
      if (hit[i] > 0) { hit[i] -= dt; const u = 1 - clamp(hit[i] / 0.16, 0, 1), s = 0.62 + 0.5 * bk(clamp(u / 0.5, 0, 1)); c.save(); c.globalAlpha = u > 0.55 ? (1 - u) / 0.45 : 1; c.translate(x, y0 + 84); c.scale(s, s * 1.3); starPath(c, 74, 46, 11, i * 0.3 + hitN[i] * 0.7); c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillStyle = i === 2 ? '#FF8FB4' : LC[i]; c.fill(); c.restore(); }
      if (sq[i] > 0) sq[i] = Math.max(0, sq[i] - dt / 0.2); const q = sq[i], sx = 1 + Math.sin(q * Math.PI) * 0.17, sy = 1 - Math.sin(q * Math.PI) * 0.2, stun = s.stun > 0 && live, jx = stun ? Math.sin(clock * 70) * 3 : 0;
      c.save(); c.translate(x + jx, y0 + 134); c.scale(sx, sy);
      if (i === 0) { const r = s.ready && live ? Math.sin(clock * 26) * 0.9 : 0; pourT = Math.max(0, pourT - dt); c.rotate(pourT > 0 ? Math.sin(pourT / 0.24 * Math.PI) * 0.34 : r * 0.012); A.put(c, 'st_chai', -53, -112 + r, 0.74); if (s.ready && live && Math.random() < dt * 9) add({ f: 'steam', x: x + 54, y: y0 + 46, a: rnd(0, 6), life: 0.75 }); }
      else if (i === 1) { A.put(c, 'st_roll', -55, -95, 0.76); flipT = Math.max(0, flipT - dt); if (s.progress === 1 || flipT > 0) { const u = flipT / 0.3, done = s.cookT >= C.stations[1].cook * E.mod.cook, two = E.cap(1) > 1 && need > 1; for (let j = 0; j < (two ? 2 : 1); j++) { c.save(); c.translate(two ? (j ? 14 : -14) : 0, -52 + (two ? j * 7 - 3 : 0) - Math.sin(u * Math.PI) * 40); c.scale(two ? 0.82 : 1, (two ? 0.82 : 1) * (flipT > 0 ? Math.cos(u * Math.PI * 2) : 1)); A.put(c, 'paratha', -40, -18 + (done ? Math.sin(clock * 30) * 0.8 : 0), 0.74); c.restore(); } if (Math.random() < dt * 14) add({ f: 'steam', x: x + rnd(-24, 24), y: y0 + 74, a: rnd(0, 6), life: 0.5 }); } }
      else { A.put(c, 'st_puchka', -62, -104, 0.74); A.put(c, 'bowl', 4, -38, 0.54); for (let n = 0; n < s.progress; n++) A.put(c, 'ball', 11 + n * 13 - (n === 1 ? 1 : 0), -40 - (n === 1 ? 6 : 0), 0.44); }
      c.restore();
      if (i === 0) {                                           // 끓은 만큼 쟁반 앞에 찻잔이 찬다. 찬 잔 수만큼 한 번에 나간다
        const cap = E.cap(0), gap = Math.min(27, 84 / cap); for (let n = 0; n < cap; n++) { const full = n < s.cups, cx = x + (n - (cap - 1) / 2) * gap, cy = y0 + 146 + (Math.abs(n - (cap - 1) / 2) < 0.6 ? 4 : 0); cupPop[n] = Math.max(0, (cupPop[n] || 0) - dt * 4); const z = 1 + cupPop[n] * 0.5; if (full) A.mid(c, 'chai0', cx, cy - cupPop[n] * 8, 27 * z); else { c.globalAlpha = 0.5; A.mid(c, 'bhar', cx, cy, 23); c.globalAlpha = 1; } }
      }
      if (stun) outlined(c, '✕', x, y0 + 84, 44, '#FF4A4A', 'center', 800);
      for (let p = 0; p < s.taps; p++) { const px = M['pip' + i] + p * 10, on = fev || p < s.progress || (i === 1 && p === 1 && s.progress === 1 && s.cookT >= C.stations[1].cook * E.mod.cook && Math.sin(clock * 16) > 0); c.beginPath(); c.arc(px, y0 + 178, 4.4, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(px, y0 + 178, 2.7, 0, TAU); c.fillStyle = on ? '#E3262E' : '#FFFFFF'; c.fill(); }
      if (need > 1 && live) {                                  // 기다리는 수. 한꺼번에 낼 수 있으면 금빛으로 커진다
        const cs = E.canServe(i), go = cs > 1, z = go ? 1.18 + Math.sin(clock * 9) * 0.07 : 1, bx = x + 46, by = y0 + 32; c.save(); c.translate(bx, by); c.scale(z, z); c.beginPath(); c.arc(0.6, 1, 13.4, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fillStyle = go ? '#FFC21F' : '#E3262E'; c.fill(); text(c, go ? '×' + N(cs) : N(need), 0, 1, go ? 14 : 16, go ? INK : '#FFFFFF', 'center', 700, DISP); c.restore();
      }
    }
  }
  function drawGarland(c, dt) {                              // 금잔화 줄 = 피버 게이지
    const n = 11, fev = E.feverT > 0, v = fev ? E.feverT / KA.config.fever.seconds : E.fever, y = function (t) { return 88 + Math.sin(t * Math.PI) * 15; };
    c.beginPath(); for (let i = 0; i <= 20; i++) { const t = i / 20; c[i ? 'lineTo' : 'moveTo'](8 + 344 * t, y(t) + 2); } c.lineWidth = 4.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#4FAE4B'; c.stroke();
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, on = v * n > i + 0.02; gaugePop[i] = Math.max(0, (gaugePop[i] || 0) - dt * 3.4); const pz = 1 + gaugePop[i] * 0.7 + (fev ? Math.sin(clock * 14 + i) * 0.1 : 0), Y = y(t) + 6 + (fev ? Math.sin(clock * 12 + i * 0.8) * 4 : 0); A.mid(c, on ? (i % 2 ? 'gendaY' : 'genda') : 'genda0', 8 + 344 * t, Y, (on ? 27 : 24) * pz, fev ? clock * 2 : 0); }
  }
  function drawHearts(c, dt) { heartHit = Math.max(0, heartHit - dt * 2.4); if (E.duel) return; const n = E.maxLives, gap = n > 4 ? 80 / n : 20; for (let i = 0; i < n; i++) { const lost = i >= E.lives, z = i === E.lives && heartHit > 0 ? 1 + heartHit : 1; c.globalAlpha = lost && heartHit <= 0 ? 0.25 : lost ? heartHit : 1; A.mid(c, 'heart', 62 + i * gap, 20, 21 * z); c.globalAlpha = 1; } }
  function drawCoins(c, dt) { coinPop = Math.max(0, coinPop - dt * 5); c.save(); c.translate(286, 21); c.scale(1 + coinPop * 0.22, 1 + coinPop * 0.22); text(c, N(E.coins), 0, 0, 20, '#FFD84A', 'left', 700, DISP); c.restore(); }
  /* 야시장 상단: 가운데는 낸 손님 수, 왼쪽은 다음 별, 오른쪽은 다음 선물까지 */
  function fitText(c, str, x, y, max, col) { let z = 13.5; c.font = '700 13.5px ' + BODY; const w = c.measureText(str).width; if (w > max) z = 13.5 * max / w; text(c, str, x, y, z, col, 'left', 700); }
  function drawNightHud(c, dt) {
    const G = E.night, k = E.goalDone.indexOf(false), mk = k < 0 ? null : E.goals[k].n, over = G.best > 0 && E.served > G.best; servedPop = Math.max(0, servedPop - dt * 5); c.save(); c.translate(180, 25); c.scale(1 + servedPop * 0.25, 1 + servedPop * 0.25); outlined(c, N(E.served), 0, 0, E.served > 99 ? 27 : 32, over ? '#FFC21F' : '#FFFFFF', 'center', 700, DISP); c.restore();
    if (over && !G.over && E.state === 'playing') { G.over = true; say(T('newBest'), 44, YEL, H > 560 ? 160 : H * 0.34, 0.95, null, true); snd('goal'); petals(24, 180, H * 0.3, 400); }
    drawHearts(c, dt); drawCoins(c, dt); goalPop[1] = Math.max(0, goalPop[1] - dt * 1.6); goalPop[2] = Math.max(0, goalPop[2] - dt * 1.6);
    A.mid(c, mk ? 'star0' : 'star', 19, 53.5, 20 * (1 + goalPop[1] * 1.2), goalPop[1] * 3); fitText(c, mk ? N(E.served) + '/' + N(mk) : T('nightBest', { n: Math.max(G.best, E.served) }), 32, 54.5, 98, '#FFFFFF');
    const left = Math.max(0, G.next - E.served), u = clamp((E.served - G.from) / Math.max(1, G.next - G.from), 0, 1); A.mid(c, 'ic_gift', 242, 53, 21 * (1 + goalPop[2] * 0.9)); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(256, 50, 66, 8); c.fillStyle = '#FFC21F'; c.fillRect(256, 50, 66 * u, 8); text(c, N(left), 328, 54.5, 13.5, '#FFFFFF', 'left', 700); drawCombo(c, dt);
  }
  /* 까마귀: 금잔화 줄에 내려앉는다. 처음 만난 사람에게는 손가락으로 알려 준다 */
  const crowPt = function () { return [34 + 292 * E.crow.x, 82]; };
  function drawCrow(c) {
    const q = E.crow; if (!q || E.state !== 'playing') return; const p = crowPt(), a = q.len - q.t, inn = clamp(a / 0.32, 0, 1), out = clamp((0.34 - q.t) / 0.34, 0, 1), fly = inn < 1 || out > 0, dx = (1 - eo(inn)) * 150 - out * out * 170, dy = -(1 - eo(inn)) * 80 - out * 70, hop = fly ? 0 : Math.abs(Math.sin(clock * 5.2)) * -3, z = 1 + Math.sin(clock * 9) * 0.03;
    if (!fly) { c.beginPath(); c.arc(p[0], p[1], 30 + Math.sin(clock * 8) * 3, 0, TAU); c.lineWidth = 4; c.strokeStyle = 'rgba(255,226,122,.85)'; c.stroke(); }
    c.save(); c.translate(p[0] + dx, p[1] + dy + hop); if (fly) c.rotate(Math.sin(clock * 30) * 0.12); A.mid(c, fly ? 'crow2' : 'crow', 0, 0, (fly ? 58 : 50) * z); A.mid(c, 'coin', fly ? -30 : -26, fly ? -8 : -6, 19, Math.sin(clock * 7) * 0.2); c.restore();
    if (KA.state.crowHint && !fly) { const b = Math.abs(Math.sin(clock * 5)); A.mid(c, 'hand', p[0] + 8, p[1] + 36 + b * 9, 42); }
  }
  function crowHit(x, y) { if (!E.crow || E.state !== 'playing') return false; const p = crowPt(); return Math.abs(x - p[0]) < 40 && Math.abs(y - p[1]) < 34; }
  function drawHud(c, dt) {
    if (E.night) { drawNightHud(c, dt); return; }
    const t = Math.ceil(E.time), low = E.state === 'playing' && E.time <= 10 && !E.tut, p = low ? 1 + 0.16 * Math.pow(1 - (E.time % 1 === 0 ? 1 : E.time % 1), 0) * Math.max(0, Math.sin((E.time % 1) * Math.PI)) : 1;
    c.save(); c.translate(180, 26); c.scale(p, p); outlined(c, N(t), 0, 0, 32, E.last ? '#FFC21F' : low ? '#FF5A5A' : '#FFFFFF', 'center', 700, DISP); c.restore();
    if (E.duel) {
      const D = E.duel, nm = T('player', { n: D.turn + 1 }), done = D.best > 0 && E.coins > D.best; A.put(c, 'p_' + KA.config.duel.looks[D.turn] + '_' + (E.feverT > 0 || done ? 'happy' : 'idle'), 56, -3, 0.24); if (done && !D.over && E.state === 'playing') { D.over = true; say(T('overtake'), 46, YEL, H > 560 ? 160 : H * 0.34, 0.9, null, true); snd('goal'); petals(20, 180, H * 0.3, 380); }
      A.mid(c, done || !D.best ? 'star' : 'star0', 19, 53.5, 20); let q = D.best ? T('beat', { n: D.best }) : nm, z = 13.5; c.font = '700 13.5px ' + BODY; let w = c.measureText(q).width; if (w > 98) z = 13.5 * 98 / w; text(c, q, 32, 54.5, z, done ? '#FFE27A' : '#FFFFFF', 'left', 700); A.mid(c, 'crown', 241, 53, 20); z = 13.5; c.font = '700 13.5px ' + BODY; w = c.measureText(nm).width; if (w > 98) z = 13.5 * 98 / w; text(c, nm, 254, 54.5, z, '#FFFFFF', 'left', 700);
    }
    drawHearts(c, dt); drawCoins(c, dt);
    for (let i = 1; i < 3; i++) { const g = E.goals[i]; if (!g) continue; const x = i === 1 ? 6 : 228, d = E.goalDone[i] || false, bad = g.t === 'calm' && E.missed > 0; goalPop[i] = Math.max(0, goalPop[i] - dt * 1.6); A.mid(c, d ? 'star' : 'star0', x + 13, 53.5, 20 * (1 + goalPop[i] * 1.2), goalPop[i] * 3);
      const L = g.t === 'calm' ? (bad ? '✕' : '✓') : N(Math.min(g.n, E.goalValue(g))) + '/' + N(g.n), nm = g.t === 'combo' ? T('combo') : g.t === 'multi' ? T('multi') : g.t === 'fever' ? T('fever').split(' ')[0] : g.t === 'quick' ? T('quick') : g.t === 'serve' ? T('served') : g.t === 'calm' ? T('g_calm') : T('st_' + g.t); let s = 13.5; c.font = '700 13.5px ' + BODY; const full = nm + ' ' + L, w = c.measureText(full).width; if (w > 98) s = 13.5 * 98 / w; text(c, full, x + 26, 54.5, s, d ? '#FFE27A' : bad ? '#FF9A9A' : '#FFFFFF', 'left', 700); }
    drawCombo(c, dt);
  }
  function drawCombo(c, dt) {
    if (E.combo >= 3 && E.state === 'playing') { const z = 1 + Math.max(0, comboPop) * 0.5; comboPop = Math.max(0, comboPop - dt * 5); const up = H > 560, st = E.comboMult >= 2 ? RED : E.comboMult >= 1.5 ? YEL : WHT; if (!up) drawWord(c, T('combo') + ' ' + N(E.combo), W / 2, M.counterY - 4, 21, st, z, -0.03); else if (!banner && !cut && !tutMsg) { drawWord(c, N(E.combo), W / 2, 146, 42, st, z, -0.04); drawWord(c, T('combo') + (E.comboMult > 1 ? ' ×' + N(E.comboMult) : ''), W / 2, 176, 17, WHT, 1, -0.03); } }
  }
  let comboPop = 0;

  function drawRays(c, x, y, R, n, a, c1, c2) { c.save(); c.translate(x, y); c.rotate(a); for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(0, 0); const t = i * TAU / n; c.lineTo(Math.cos(t) * R, Math.sin(t) * R); c.lineTo(Math.cos(t + TAU / n / 2) * R, Math.sin(t + TAU / n / 2) * R); c.closePath(); c.fillStyle = i % 2 ? c1 : c2; c.fill(); } c.restore(); }
  function drawPlay(c, dt) {
    if (E.feverT <= 0) lay(c, back);
    else { lay(c, fev[Math.floor(clock * 5) % fev.length]); petalT -= dt; if (petalT <= 0) { petalT = 0.16; petals(1); } }
    drawFx(c, dt, true); if (E.wet() && E.feverT <= 0) drawRain(c, 84, M.counterY); drawCustomers(c, dt);
    darkA = clamp(darkA + (E.darkT > 0 ? 7 : -9) * dt, 0, 1); const flick = darkA > 0 && darkA < 1 && Math.sin(clock * 90) > 0.2 ? 0.45 : 1, dk = darkA * flick * (E.feverT > 0 ? 0.35 : 1); if (dk > 0) { c.fillStyle = 'rgba(16,8,44,' + (0.68 * dk).toFixed(3) + ')'; c.fillRect(-offX, 0, FW(), M.counterY + 10); }
    lay(c, front); lay(c, frontTop); if (dk > 0) { c.fillStyle = 'rgba(16,8,44,' + (0.44 * dk).toFixed(3) + ')'; c.fillRect(-offX, M.counterY + 2, FW(), H - M.counterY); c.fillRect(-offX, 0, FW(), 72); }
    const lv = KA.state.save.up.light, n = [1, 5, 8, 10][lv]; for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : (i + 0.5) / n; c.globalAlpha = dk > 0.5 ? 0 : 0.28 + 0.1 * Math.sin(clock * 5 + i); if (dk <= 0.5) { c.beginPath(); c.arc(14 + 332 * t, 80, 12, 0, TAU); c.fillStyle = '#FFE98A'; c.fill(); } c.globalAlpha = dk > 0.5 ? 0.35 : 1; A.mid(c, 'bulb', 14 + 332 * t, 78, 14); } c.globalAlpha = 1; if (lv >= 2) [16, 344].forEach(function (x, i) { c.save(); c.translate(x, 92); c.rotate(Math.sin(clock * 2 + i) * 0.1); A.put(c, 'lantern', -14, 0, 0.66); c.restore(); });
    drawGarland(c, dt); drawBubbles(c); drawCrow(c); drawStations(c, dt); if (E.itemsOn) drawItems(c, dt); drawHud(c, dt); if (E.tut || tutMsg) drawTut(c, dt);
    if (E.last && E.state === 'playing') {                     // 마지막 10초: 금빛 테두리와 꽃잎
      const u = 0.5 + 0.5 * Math.sin(clock * 11); c.globalAlpha = 0.5 + 0.4 * u; c.lineWidth = 9 + 4 * u; c.strokeStyle = '#FFC21F'; c.strokeRect(-offX, 0, FW(), H); c.globalAlpha = 1; petalT -= dt; if (petalT <= 0) { petalT = 0.2; petals(1); } outlined(c, '×' + N(KA.config.last.mult), 232, 27, 17 + u * 2, '#FFC21F', 'center', 700, DISP);
    }
  }

  /* 도우미 단추: 조리대 양 끝. 급한 손님이 둘 이상이면 출렁인다 */
  let darkA = 0; const itPop = { mishti: 0, thala: 0 };
  function drawItems(c, dt) {
    let hot = 0, wait = 0; E.customers.forEach(function (q) { if (q.state === 'wait') { wait++; if (q.patience / q.maxPatience < 0.42) hot++; } });
    M.items.forEach(function (m, i) {
      const n = KA.state.save.items[m[0]], on = n > 0 && E.state === 'playing', x = m[1], y = m[2]; itPop[m[0]] = Math.max(0, itPop[m[0]] - dt * 3); const z = 1 + itPop[m[0]] * 0.5 + (on && hot > 1 && E.feverT <= 0 ? Math.sin(clock * 9 + i) * 0.07 : 0);
      c.save(); c.translate(x, y); c.scale(z, z); if (!on) c.globalAlpha = 0.5; c.beginPath(); c.arc(1, 1.6, 23.6, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.fillStyle = on ? (hot > 1 && E.feverT <= 0 ? '#FFC21F' : '#FFF1E4') : '#CDB9C8'; c.fill(); A.mid(c, m[3], 0, 0, 34); c.beginPath(); c.arc(15, 15, 9.6, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(15, 15, 7.8, 0, TAU); c.fillStyle = on ? '#E3262E' : '#8A6A80'; c.fill(); text(c, N(n), 15, 16, 12.5, '#FFFFFF', 'center', 700, DISP); c.restore();
    });
    if (KA.state.itemHint && wait > 1 && E.state === 'playing') { const b = Math.abs(Math.sin(clock * 5)), m = M.items[1]; A.mid(c, 'hand', m[1] - 6, m[2] + 34 + b * 9, 44); c.font = '700 14px ' + BODY; const s = T('itemHint'), w = c.measureText(s).width + 22, y = m[2] - 44; c.fillStyle = INK; c.beginPath(); if (c.roundRect) c.roundRect(W - w - 9, y - 16, w + 5, 34, 11); else c.rect(W - w - 9, y - 16, w + 5, 34); c.fill(); c.fillStyle = '#FFC21F'; c.beginPath(); if (c.roundRect) c.roundRect(W - w - 6.5, y - 13.5, w, 28, 9); else c.rect(W - w - 6.5, y - 13.5, w, 28); c.fill(); text(c, s, W - w / 2 - 6.5, y + 1, 14, INK, 'center', 700); }
  }
  function itemAt(x, y) { if (!E.itemsOn || !M.items || y > M.counterY - 1) return null; for (let i = 0; i < 2; i++) { const m = M.items[i]; if (Math.abs(x - m[1]) < 28 && Math.abs(y - m[2]) < 29) return m[0]; } return null; }

  /* 첫 판 안내: 손가락 + 문장 */
  let tutMsg = null;
  function drawTut(c, dt) {
    if (tutMsg) { tutMsg.t += dt; const u = clamp(tutMsg.t / 0.2, 0, 1); c.font = '700 17px ' + BODY; const w = Math.min(344, c.measureText(tutMsg.s).width + 34), y = 142; c.save(); c.translate(180, y); c.scale(bk(u), bk(u)); c.fillStyle = INK; c.beginPath(); if (c.roundRect) c.roundRect(-w / 2 - 3, -20, w + 6, 42, 13); else c.rect(-w / 2 - 3, -20, w + 6, 42); c.fill(); c.fillStyle = '#FFC21F'; c.beginPath(); if (c.roundRect) c.roundRect(-w / 2, -17, w, 34, 11); else c.rect(-w / 2, -17, w, 34); c.fill(); let s = 17; const tw = c.measureText(tutMsg.s).width; if (tw > w - 20) s = 17 * (w - 20) / tw; text(c, tutMsg.s, 0, 1, s, INK, 'center', 700); c.restore(); if (tutMsg.life && tutMsg.t > tutMsg.life) tutMsg = null; }
    if (E.tut && E.tut.lane != null && E.waitingFor(E.tut.lane) && E.state === 'playing') { const b = Math.abs(Math.sin(clock * 5)), x = M.lane(E.tut.lane), y = M.counterY + 104 + b * 13; c.globalAlpha = 0.5 - b * 0.3; c.beginPath(); c.ellipse(x, M.counterY + 96, 44 - b * 12, 30 - b * 8, 0, 0, TAU); c.lineWidth = 5; c.strokeStyle = '#FFFFFF'; c.stroke(); c.globalAlpha = 1; A.mid(c, 'hand', x + 16, y + 26, 58); }
  }

  /* =============================== 셔터 =============================== */
  const SH = { p: 1, a: null, banged: true, info: null };
  const slam = function () { snd('bang'); boom(0.34, 0, 0); if (KA.ui && KA.ui.haptic) KA.ui.haptic(28); for (let i = 0; i < 10; i++) add({ f: 'dot', x: rnd(0, W), y: H - 6, vx: rnd(-90, 90), vy: rnd(-190, -60), g: 620, r: rnd(3, 6), c: '#D9C3D8', life: rnd(0.3, 0.6) }); };
  function shutterTo(p, dur, cb) { SH.a = { from: SH.p, to: p, t: 0, d: dur, cb: cb }; if (p > SH.p) snd('shutter'); else snd('shutter'); }
  function stepShutter(dt) {
    const C = KA.config;                                       // 셔터가 열리는 중에 멈추고 '다시 시작'·'로비로'를 누르면 닫히는 셔터(SH.a)가 먼저다. 여기서 지우면 다음 화면으로 넘어가지 못한다
    if (E.state === 'intro' && !(E.paused && SH.a)) { const o = C.shutterOpen, n = E.introT > o ? 1 : Math.pow(E.introT / o, 0.7); if (n < 1 && SH.p >= 1) snd('shutter'); SH.p = n; SH.a = null; return; }
    if (E.state === 'playing' && !SH.a) { SH.p = 0; return; }   // 인트로 마지막 프레임 값이 남아 상단을 가리지 않게
    if (E.state === 'ending') { const t = C.endFreezeSeconds - E.endT, n = clamp((t - 0.66) / 0.2, 0, 1); if (n > 0 && SH.p <= 0) snd('shutter'); const before = SH.p; SH.p = n * n; if (SH.p >= 1 && before < 1) slam(); SH.a = null; return; }
    if (SH.a) { const a = SH.a; a.t += dt; const u = clamp(a.t / a.d, 0, 1); SH.p = a.from + (a.to - a.from) * (a.to > a.from ? u * u : eo(u)); if (u >= 1) { SH.a = null; if (a.to >= 1) slam(); if (a.cb) a.cb(); } }
  }
  function drawShutter(c) {
    if (SH.p <= 0) return; const im = A.bg('shutter'), z = Math.max(FW() / 360, H / 760), h = 780 * z, y = SH.p * H - h; c.drawImage(im, W / 2 - 180 * z, y, 360 * z, h); c.fillStyle = 'rgba(43,8,32,.35)'; c.fillRect(-offX, SH.p * H, FW(), 7);
    if (E.state === 'intro' && SH.info && SH.info.duel) {
      const dy = (SH.p - 1) * H, u = clamp((E.introLen - E.introT) / 0.24, 0, 1), D = SH.info.duel; drawWord(c, T('player', { n: D.turn + 1 }), 180, H * 0.14 + dy, 40, YEL, 0.6 + 0.4 * bk(u), -0.04); drawWord(c, D.best ? T('beat', { n: D.best }) : T('letsgo'), 180, H * 0.235 + dy, 26, WHT, bk(clamp(u * 1.4 - 0.3, 0, 1)), 0.02); const cy = y + 563 * z; c.beginPath(); c.arc(180, cy, 78 * z, 0, TAU); c.fillStyle = '#FFF1E4'; c.fill(); c.save(); c.translate(180, cy); c.scale(bk(u), bk(u)); A.put(c, 'p_' + KA.config.duel.looks[D.turn] + '_happy', -76, -84, 0.76); c.restore(); return;
    }
    if (E.state === 'intro' && SH.info && SH.info.night) {
      const dy = (SH.p - 1) * H, u = clamp((E.introLen - E.introT) / 0.24, 0, 1), L = KA.i18n.list('nightRules'); A.mid(c, 'ic_moon', 180, H * 0.115 + dy, 78 * bk(u), Math.sin(clock * 2) * 0.06); drawWord(c, T('night'), 180, H * 0.235 + dy, 46, YEL, 0.6 + 0.4 * bk(u), -0.04);
      for (let i = 0; i < 3; i++) { const v = clamp((E.introLen - E.introT - 0.18 - i * 0.12) / 0.2, 0, 1); if (v <= 0) continue; const y2 = H * 0.34 + i * 35 + dy, x = 180 + (1 - bk(v)) * 200; let z = 17.5; c.font = '700 17.5px ' + BODY; let w = c.measureText(L[i]).width; if (w > 292) { z = 17.5 * 292 / w; w = 292; } A.mid(c, ['heart', 'ic_gift', 'star'][i], x - w / 2 - 14, y2 - 1, 24); outlined(c, L[i], x - w / 2 + 4, y2, z, '#FFFFFF', 'left', 700); }
      if (E.night && E.night.best) drawWord(c, T('nightBest', { n: E.night.best }), 180, H * 0.34 + 122 + dy, 22, WHT, bk(clamp((E.introLen - E.introT - 0.55) / 0.2, 0, 1)), 0.02); return;
    }
    if (E.state === 'intro' && SH.info) {
      const dy = (SH.p - 1) * H, u = clamp((E.introLen - E.introT) / 0.24, 0, 1), I = SH.info; drawWord(c, T('day', { n: I.day }), 180, H * 0.13 + dy, 54, YEL, 0.6 + 0.4 * bk(u), -0.04); drawWord(c, KA.i18n.list('places')[I.placeIndex], 180, H * 0.225 + dy, 25, WHT, bk(clamp(u * 1.4 - 0.3, 0, 1)), 0.02);
      for (let i = 0; i < 3; i++) { const v = clamp((E.introLen - E.introT - 0.18 - i * 0.12) / 0.2, 0, 1); if (v <= 0) continue; const y2 = H * 0.32 + i * 34 + dy, x = 180 + (1 - bk(v)) * 200; c.font = '700 18px ' + BODY; const s = goalText(I.goals[i]), w = c.measureText(s).width; A.mid(c, 'star', x - w / 2 - 18, y2 - 1, 25); outlined(c, s, x - w / 2 + 2, y2, 18, '#FFFFFF', 'left', 700); }
      if (I.event) { const v = bk(clamp((E.introLen - E.introT - 0.5) / 0.26, 0, 1)), y3 = H * 0.32 + 3 * 34 + 24 + dy; if (v > 0) { c.save(); c.translate(180, y3); c.scale(v, v); const nm = T('ev_' + I.event), ds = T('evd_' + I.event, { n: KA.config.events[I.event].pay }); c.font = '700 15.5px ' + BODY; let z = 15.5; const dw = c.measureText(ds).width; if (dw > 296) z = 15.5 * 296 / dw; const bw = Math.min(326, Math.max(dw, 150) + 30); c.fillStyle = INK; c.beginPath(); if (c.roundRect) c.roundRect(-bw / 2 - 3, -31, bw + 6, 66, 15); else c.rect(-bw / 2 - 3, -31, bw + 6, 66); c.fill(); c.fillStyle = '#FFC21F'; c.beginPath(); if (c.roundRect) c.roundRect(-bw / 2, -28, bw, 58, 13); else c.rect(-bw / 2, -28, bw, 58); c.fill(); c.font = '700 21px ' + DISP; const nw = c.measureText(nm).width; A.mid(c, { rain: 'ic_rain', match: 'ic_ball', dark: 'ic_dark', storm: 'ic_storm' }[I.event], -nw / 2 - 6, -12, 33); text(c, nm, -nw / 2 + 16, -11, 21, '#8E0B2C', 'left', 700, DISP); text(c, ds, 0, 14, z, INK, 'center', 700); c.restore(); } }
    }
  }
  const goalText = function (g) { return T('g_' + g.t, { n: g.n }); };

  /* 느린 기기 도우미: 2초쯤 연속으로 느리면 그리는 해상도를 한 단계 낮춘다. 낮춰도 빨라지지 않으면(절전 30fps 고정 등) 되돌리고 그만둔다 */
  const Q = { t: 0, n: 0, bad: 0, lv: 0, was: 0, skip: 1, view: '', off: false }, QS = [1, 0.8, 0.65, 0.5];
  function setLv(n) { Q.lv = n; quality = QS[n]; Q.skip = 2; resize(); }
  function watchSpeed(dt) {
    if (Q.off || dt <= 0) return; if (Q.view !== view) { Q.view = view; Q.t = Q.n = Q.bad = Q.was = 0; Q.skip = 1; } Q.t += dt; Q.n++; if (Q.t < 1) return; const fps = Q.n / Q.t; Q.t = Q.n = 0; if (Q.skip > 0) { Q.skip--; return; }
    if (Q.was) { const w = Q.was; Q.was = 0; if (fps < w * 1.08) { Q.off = true; setLv(Q.lv - 1); return; } }
    if (fps >= 47) { Q.bad = 0; return; } if (++Q.bad >= 2 && Q.lv < QS.length - 1 && k > 1.05) { Q.bad = 0; Q.was = fps; setLv(Q.lv + 1); }
  }

  /* =============================== 찻잔 깨기 ===============================
     판이 끝나고 닫힌 셔터 앞에, 그동안 쌓인 흙잔을 늘어놓고 깬다. 시간이 끝나거나 다 깨면 cb(번 코인, 금잔을 깼는지) */
  let SM = null; const CLAY = ['#D0672C', '#B4501E', '#EE9A62', '#C25A25'], GOLDS = ['#FFC21F', '#FFE27A', '#E3262E'];
  function smash(o, cb) {
    const rows = H > 700 ? 4 : H > 560 ? 3 : 2, y0 = H * 0.36 + 30, dy = Math.min(112, (H - y0 - 34) / rows), L = []; for (let i = 0; i < rows * 4; i++) L.push({ x: 54 + (i % 4) * 84, y: y0 + Math.floor(i / 4) * dy + 24, t: -(i * 0.02), on: true });
    SM = { t: 0, goldAt: o.goldAt, T: o.seconds, L: L, left: Math.max(0, o.cups - L.length), all: o.cups, n: 0, each: o.each, gold: o.gold, coins: 0, pop: 0, end: 0, cb: cb, got: false, rows: rows, dy: dy, y0: y0, seq: 0 }; if (o.cups < L.length) L.length = o.cups; L.forEach(function (q) { q.gold = SM.seq++ === o.goldAt; }); fx.length = 0; banner = null; cut = null; snd('open');
  }
  function shards(x, y, gold) { const C = gold ? GOLDS : CLAY; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + rnd(-0.3, 0.3), v = rnd(120, 300); add({ f: 'shard', x: x + Math.cos(a) * 12, y: y + Math.sin(a) * 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130, g: 900, a: rnd(0, 6), va: rnd(-9, 9), r: rnd(8, 15), c: C[i % C.length], p: [rnd(-1, -0.6), rnd(-0.7, 0), rnd(0, 0.5), rnd(-1, -0.6), rnd(0.6, 1), rnd(0, 0.6), rnd(-0.4, 0.2), rnd(0.6, 1)], life: rnd(0.45, 0.7) }); } }
  function tapSmash(x, y) {
    if (!SM || SM.end) return false; let b = null, bd = 56 * 56; SM.L.forEach(function (q) { if (!q.on || q.t < 0.05) return; const d = (q.x - x) * (q.x - x) + (q.y - y) * (q.y - y); if (d < bd) { bd = d; b = q; } }); if (!b) return false;
    b.on = false; b.t = 0; SM.n++; const c = SM.each * (b.gold ? SM.gold : 1); SM.coins += c; if (b.gold) SM.got = true; shards(b.x, b.y, b.gold); ring(b.x, b.y, b.gold ? 70 : 44, b.gold ? '#FFE27A' : '#FFFFFF', 6, 0.26); snd('smash', SM.n); if (KA.ui) KA.ui.haptic(b.gold ? [20, 30, 40] : 12); boom(b.gold ? 0.2 : 0.07, 0);
    for (let i = 0; i < (b.gold ? 8 : 1); i++) add({ f: 'fly', n: 'coin', x0: b.x + rnd(-10, 10), y0: b.y, x1: 150, y1: H * 0.285, h: 40, s: 21, rot: rnd(-3, 3), life: rnd(0.3, 0.44), delay: i * 0.03, done: function () { if (SM) SM.pop = 1; snd('coin'); } }); if (b.gold) { shout(T('smashGold'), b.x, b.y - 30, 26, RED, '#FFE27A', 0.9); petals(18, b.x, b.y, 300); } return true;
  }
  function drawSmash(c, dt) {
    const S = SM, d = dt * KA.config.timeScale; if (S.end) { S.end -= d; if (S.end <= 0) { SM = null; S.cb(S.coins, S.got, S.n); return; } } else { S.t += d; if (S.t >= S.T || S.n >= S.all) { S.end = 0.95; snd(S.n >= S.all ? 'win' : 'whistle'); if (S.n) petals(26, 180, H * 0.4, 380); } } S.pop = Math.max(0, S.pop - dt * 5);
    c.fillStyle = 'rgba(43,8,32,.4)'; c.fillRect(-offX, 0, FW(), H); const u = clamp(S.t / 0.22, 0, 1), low = S.T - S.t < 2 && !S.end; drawWord(c, T(S.end ? (S.n >= S.all ? 'smashAll' : 'timeUp') : 'smash'), 180, H * 0.125, 42, YEL, (0.6 + 0.4 * bk(u)) * (1 + (S.end ? 0 : Math.sin(clock * 9) * 0.02)), -0.03);
    const bw = 236, by = H * 0.205, k = clamp(1 - S.t / S.T, 0, 1); c.fillStyle = INK; c.fillRect(180 - bw / 2 - 4, by - 4, bw + 9, 22); c.fillStyle = '#6B3358'; c.fillRect(180 - bw / 2, by, bw, 13); c.fillStyle = low && Math.sin(clock * 22) > 0 ? '#FF5A5A' : '#FFC21F'; c.fillRect(180 - bw / 2, by, bw * k, 13);
    A.mid(c, 'coin', 150, H * 0.285, 30 * (1 + S.pop * 0.25)); outlined(c, '+' + N(S.coins), 172, H * 0.287, 25 * (1 + S.pop * 0.12), '#FFD84A', 'left', 700, DISP);
    for (let r = 0; r < S.rows; r++) { const y = S.y0 + r * S.dy + 56; c.fillStyle = INK; c.fillRect(8, y - 3, 344, 17); c.fillStyle = '#8A4B22'; c.fillRect(11, y, 338, 10); c.fillStyle = '#B4693A'; c.fillRect(11, y, 338, 4); }
    S.L.forEach(function (q) { q.t += d; if (!q.on) { if (q.t > 0.2 && S.left > 0 && !S.end) { S.left--; q.on = true; q.t = 0; q.gold = S.seq++ === S.goldAt; } return; } const v = clamp(q.t / 0.18, 0, 1); if (v <= 0) return; const w = q.gold ? Math.sin(clock * 10) * 0.07 : Math.sin(clock * 3 + q.x) * 0.02; if (q.gold) { c.globalAlpha = 0.5 + 0.3 * Math.sin(clock * 9); c.beginPath(); c.arc(q.x, q.y, 42, 0, TAU); c.fillStyle = '#FFE98A'; c.fill(); c.globalAlpha = 1; } A.mid(c, q.gold ? 'bharG' : 'bhar', q.x, q.y + 2, 74 * bk(v), w); });
  }

  /* =============================== 한 프레임 =============================== */
  function render(dt) {
    if (E.resting()) Q.t = Q.n = 0; else watchSpeed(dt);      // 일부러 천천히 그리는 동안은 느린 기기로 오해하지 않는다
    clock += dt; stepShutter(dt); if (dirty) build(); comboPop = Math.max(0, comboPop);
    let sx = 0, sy = 0, z = 1; if (shake > 0) { shake = Math.max(0, shake - dt); const a = shake * shake * 95 + shake * 9; sx = Math.sin(clock * 101) * a; sy = Math.cos(clock * 83) * a; } if (zoom > 0) { zoom = Math.max(0, zoom - dt * 0.34); z = 1 + zoom; }
    // 흔들림과 확대는 캔버스 요소를 CSS로 움직인다. 다시 그리지 않으므로 느린 폰에서도 부담이 없다 (가장자리가 비지 않게 살짝 키운다)
    const c = ctx; if (sx || sy || z !== 1) { moved = true; cv.style.transform = 'translate(' + (sx * css).toFixed(1) + 'px,' + (sy * css).toFixed(1) + 'px) scale(' + (z + Math.max(Math.abs(sx) / 150, Math.abs(sy) / 230)).toFixed(4) + ')'; } else if (moved) { moved = false; cv.style.transform = ''; }
    A.frame++; c.setTransform(k, 0, 0, k, offX * k, 0);
    const covered = SH.p >= 1 && !SH.a;
    if (!covered) { if (view === 'lobby') drawLobby(c, dt); else drawPlay(c, dt); }
    if (!covered) drawFx(c, dt); drawShutter(c); if (SM) drawSmash(c, dt); if (covered) drawFx(c, dt);
    if (cut) drawCut(c, dt); if (banner) drawBanner(c, dt);
    if (flashT > 0) { flashT -= dt; c.globalAlpha = clamp(flashT / 0.16, 0, 1) * 0.72; c.fillStyle = flashC; c.fillRect(-offX - 20, -20, FW() + 40, H + 40); c.globalAlpha = 1; }
    if (E.state === 'playing' && E.lives === 1 && !E.duel && !E.tut && view === 'play') { c.globalAlpha = 0.16 + 0.12 * Math.sin(clock * 7); c.lineWidth = 16; c.strokeStyle = '#E3262E'; c.strokeRect(-offX, 0, FW(), H); c.globalAlpha = 1; }
    if (dbg) { c.setTransform(k, 0, 0, k, offX * k, 0); c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(0, H - 14, 190, 14); text(c, dbg, 4, H - 7, 10, '#fff', 'left', 600); }
  }
  /* 피버 시작 컷인: 비스듬한 띠 위로 주인아저씨가 튀어나온다 */
  function drawCut(c, dt) {
    cut.t += dt; const L = 1.05, u = cut.t / L; if (u >= 1) { cut = null; return; } const i = eo(clamp(u / 0.2, 0, 1)), o = clamp((u - 0.8) / 0.2, 0, 1), y = H * 0.4, x = (1 - i) * -460 + o * o * 520;
    c.save(); c.globalAlpha = 0.5 * (1 - o); c.fillStyle = INK; c.fillRect(-offX, 0, FW(), H); c.globalAlpha = 1; c.beginPath(); const l = -offX - 20, r = W + offX + 20; c.moveTo(l, y - 62 + (1 - i) * 62 + o * 60); c.lineTo(r, y - 92 + (1 - i) * 92 + o * 90); c.lineTo(r, y + 70 - (1 - i) * 70 - o * 70); c.lineTo(l, y + 100 - (1 - i) * 100 - o * 100); c.closePath(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.save(); c.clip(); c.fillStyle = '#E5176F'; c.fillRect(l, 0, r - l, H); drawRays(c, 84, y, 520, 22, clock * 0.9, '#FF7A1A', '#FFC21F'); c.restore();
    A.put(c, 'boss_cheer', x - 26, y - 106 + Math.abs(Math.sin(cut.t * 16)) * -7, 0.66); c.restore(); const z = u < 0.3 ? 0.4 + 0.6 * bk(clamp((u - 0.08) / 0.2, 0, 1)) : 1; if (u > 0.08) { let s = 38; c.font = '700 38px ' + DISP; const w = c.measureText(T('fever')).width; if (w > 176) s = Math.max(22, 38 * 176 / w); drawWord(c, T('fever'), 252 - x * 0.7, y - 12, Math.round(s), { fill: '#FFFFFF', shade: '#E3262E' }, z, -0.06); outlined(c, T('feverSub'), 252 - x * 0.7, y + 24, 14, '#FFE27A', 'center', 700); }
  }
  function drawBanner(c, dt) { banner.t += dt; const u = banner.t / banner.life; if (u >= 1) { banner = null; return; } const z = u < 0.14 ? bk(u / 0.14) : 1, a = u > 0.84 ? (1 - u) / 0.16 : 1; c.globalAlpha = a; if (banner.rays) { c.save(); c.globalAlpha = a * 0.8; c.beginPath(); c.rect(-offX, 0, FW(), H); c.clip(); drawRays(c, 180, banner.y, (H > 560 ? 118 : 104) * z, 16, clock, '#FFC21F', '#FF7A1A'); c.restore(); } c.globalAlpha = 1; let s = banner.size; c.font = '700 ' + s + 'px ' + DISP; const w = c.measureText(banner.s).width; if (w > 310) s = Math.floor(s * 310 / w); drawWord(c, banner.s, 180, banner.y, s, banner.o, z, -0.04, a); if (banner.sub) { c.globalAlpha = a; outlined(c, banner.sub, 180, banner.y + s * 0.82, 16, '#FFFFFF', 'center', 700); c.globalAlpha = 1; } }
  const say = function (s, size, o, y, life, sub, rays) { banner = { s: s, size: size, o: o, y: y || H * 0.36, t: 0, life: life || 0.9, sub: sub, rays: rays }; };

  /* =============================== 엔진 이벤트 → 타격감 =============================== */
  const lanePt = function (i) { return [M.lane(i), M.counterY + 88]; };
  const pick = function (key) { const L = KA.i18n.list(key); return L[(Math.random() * L.length) | 0]; };
  const on = {
    tap: function (e) {
      const p = lanePt(e.lane); sq[e.lane] = 1; if (!e.hit && !e.fever) return; hit[e.lane] = 0.16; hitN[e.lane]++;
      ring(p[0], p[1], 70, '#FFFFFF', 7); streaks(p[0], p[1], 9, 44, 86, '#FFFFFF');
      if (e.id === 'chai') { pourT = 0.24; spray(p[0] + 36, p[1] - 10, 9, ['#C98445', '#E9C08F'], 200, 620, 4.4); } else if (e.id === 'roll') { if (e.step === 1) spray(p[0], p[1] - 10, 9, ['#FFE27A', '#FF7A1A'], 210, 560, 3.6); else { flipT = 0.3; spray(p[0], p[1] - 14, 7, ['#F0BE6A', '#2F9E3A', '#F58BC0'], 210, 560, 3.8); } } else spray(p[0] + 20, p[1] + 16, 8, ['#F7A928', '#C46A10', '#2F9E3A'], 200, 620, 3.8);
    },
    cooked: function () { const p = lanePt(1); ring(p[0], p[1] - 6, 46, '#7CF08A', 5, 0.3); },
    serve: function (e) {
      const a = lanePt(e.lane), b = cpos(e.cust), s = b[2], tx = b[0], ty = b[1] + 150 * s; servedPop = 1; add({ f: 'fly', n: e.order.key, x0: a[0], y0: a[1] - 20, x1: tx, y1: ty, h: 34, s: 54, rot: rnd(-0.6, 0.6), life: 0.16, delay: e.nth * 0.07, done: function () { pow(tx, ty - 34 * s, (e.judge === 'quick' ? 92 : 70) * (0.78 + 0.22 * tall()), e.judge === 'quick' ? '#FFC21F' : '#FFFFFF', e.judge === 'quick' ? 0.24 : 0.18); ring(tx, ty, 60, '#FFFFFF', 6, 0.3); streaks(tx, ty, e.judge === 'quick' ? 13 : 8, 22, e.judge === 'quick' ? 84 : 58, e.judge === 'quick' ? '#FFE27A' : '#FFFFFF'); if (e.judge === 'quick') { boom(0.1, 0.012); if (!e.fever && !e.nth) E.hold(0.028); } } });
      comboPop = 1; if (!e.all) { const y = Math.max(136, b[1] - 8); ring(b[0], y, 40, '#7CF08A', 6); }
      if (e.fever) boom(0.13, 0.014);
    },
    arrive: function (e) { const n = e.cust.heart, p = cpos(e.cust); for (let i = 0; i < n; i++) add({ f: 'fly', n: 'heart', x0: p[0] + (i - (n - 1) / 2) * 17, y0: p[1] + 60 * p[2], x1: p[0] + (i - (n - 1) / 2) * 21, y1: Math.max(112, p[1] - 46), h: 8, s: 17, rot: 0, life: 0.75, delay: 0.24 + i * 0.07 }); },   // 단골이 오면 쌓인 하트가 떠오른다
    paid: function (e) {
      if (e.cust.heart) for (let i = 0; i < e.cust.heart; i++) { const p = cpos(e.cust); add({ f: 'fly', n: 'heart', x0: p[0] + rnd(-14, 14), y0: p[1] + 70 * p[2], x1: p[0] + rnd(-40, 40), y1: p[1] - 10, h: 12, s: 16, rot: rnd(-0.5, 0.5), life: rnd(0.45, 0.7) }); }
      const q = e.cust, p = cpos(q), y = Math.max(150, p[1] + 26), n = q.kind === 'vip' ? 9 : q.judge === 'quick' ? 4 : 2; for (let i = 0; i < n; i++) add({ f: 'fly', n: 'coin', x0: p[0] + rnd(-16, 16), y0: p[1] + 90 * p[2], x1: 270, y1: 20, h: rnd(10, 60), s: 21, rot: rnd(-3, 3), life: rnd(0.36, 0.52), delay: i * 0.035, done: function () { coinPop = 1; snd('coin'); } });
      shout('+' + N(q.total), p[0] + 22, y + 26, 20, { fill: '#FFE27A', shade: '#8E0B2C', d: 2 }, null, 0.75);
      if (q.batch > 1) { /* '한꺼번에' 글씨가 대신한다 */ } else if (q.judge === 'quick' && E.combo % 3 === 0) shout(pick('w_quick'), p[0], y - 6, 26, RED, '#FFE27A', 0.7); else if (q.judge === 'late') shout(T('w_late'), p[0], y - 2, 18, { fill: '#D9C9DC', shade: '#6B3358' }, null, 0.7);
      if (q.kind === 'vip') { petals(16, p[0], p[1] + 40, 260); boom(0.18, 0.02); } if (q.kind === 'elder') { shout(T('w_bless'), p[0], y - 6, 22, GRN, null, 1); petals(10, p[0], p[1] + 40, 200); snd('bless'); }
    },
    gauge: function (e) { const i = Math.min(10, Math.floor(e.v * 11 - 0.02)); if (e.up && i >= 0) gaugePop[i] = 1; },
    // 한꺼번에 내기: 둘이면 손님 머리 위에 짧게, 셋부터는 크게
    multi: function (e) {
      const M2 = KA.config.multi.mult, L = KA.i18n.list('w_multi'), w = L[Math.min(L.length - 1, e.n - 2)], x = e.custs.reduce(function (a, c) { return a + cpos(c)[0]; }, 0) / e.n, sub = '×' + N(M2[Math.min(e.n, M2.length - 1)]); snd('multi', e.n);
      if (e.n > 2) { say(w, 48, RED, H > 560 ? 160 : H * 0.34, 0.8, sub + ' ' + T('coins'), true); boom(0.24, 0.03, 0.06, '#FFF6C9'); petals(14, x, M.counterY - 90, 330); E.hold(0.05); } else { shout(w, x, Math.max(150, M.counterY - 118), 27, GRN, '#FFE27A', 0.75); boom(0.12, 0.015); }
      if (!banner || e.n < 3) { const p = lanePt(e.lane); ring(p[0], p[1], 92, '#FFE27A', 8, 0.36); }
    },
    cup: function (e) { cupPop[e.n - 1] = 0.6; }, chaiready: function () { cupPop[0] = 0.6; },
    last: function (e) { say(T('last', { n: e.sec }), 54, YEL, H > 560 ? 164 : H * 0.34, 1.15, T('lastSub', { n: e.mult }), true); boom(0.3, 0.04, 0.12, '#FFF6C9'); petals(30, 180, H * 0.34, 430); streaks(180, H * 0.34, 16, 60, 210, '#FFE27A'); },
    crow: function () { snd('caw'); }, crowgone: function () { },
    crowhit: function (p) { const q = [34 + 292 * (p.x == null ? 0.5 : p.x), 82]; shout(T('caw'), q[0], q[1] + 40, 24, WHT, '#8D7BC0', 0.8); for (let i = 0; i < 6; i++) add({ f: 'dot', x: q[0], y: q[1], vx: rnd(-160, 160), vy: rnd(-200, -40), g: 420, r: rnd(3, 5), c: i % 2 ? '#4A3A66' : '#A79FBC', life: rnd(0.4, 0.7) }); add({ f: 'fly', n: 'crow2', x0: q[0], y0: q[1], x1: -60, y1: -30, h: 30, s: 58, rot: -0.3, life: 0.5 });
      if (p.kind === 'coins') { shout('+' + N(p.n), q[0] + 6, q[1] + 72, 22, { fill: '#FFE27A', shade: '#8E0B2C', d: 2 }, null, 0.9); for (let i = 0; i < 7; i++) add({ f: 'fly', n: 'coin', x0: q[0], y0: q[1], x1: 270, y1: 20, h: rnd(-10, 40), s: 21, rot: rnd(-3, 3), life: rnd(0.36, 0.5), delay: i * 0.035, done: function () { coinPop = 1; snd('coin'); } }); }
      else if (p.kind === 'item') { add({ f: 'fly', n: 'mishti2', x0: q[0], y0: q[1], x1: 27, y1: M.counterY - 27, h: 60, s: 38, rot: 0.6, life: 0.55, done: function () { itPop.mishti = 1; snd('gift'); } }); } else for (let i = 0; i < 11; i++) gaugePop[i] = 1; },
    perk: function (e) { goalPop[2] = 1; ring(242, 53, 46, '#FFE27A', 7, 0.5); say(T('pk_' + e.id), 34, YEL, H > 560 ? 160 : H * 0.34, 0.85, null, true); boom(0.16, 0.02, 0.08, '#FFF6C9'); if (e.id === 'purse') for (let i = 0; i < 9; i++) add({ f: 'fly', n: 'coin', x0: 242, y0: 53, x1: 270, y1: 20, h: rnd(-60, 20), s: 21, rot: rnd(-3, 3), life: rnd(0.4, 0.55), delay: i * 0.035, done: function () { coinPop = 1; snd('coin'); } }); },
    wrong: function (e) { const p = lanePt(e.lane); shout(T('w_wrong'), p[0], M.counterY + 14, 19, { fill: '#FF6A6A', shade: '#5A0B2A' }, null, 0.85); boom(0.24, 0, 0.09, '#FF5A5A'); },
    wasted: function (e) { shout(T('w_cold'), lanePt(e.lane)[0], M.counterY + 14, 17, { fill: '#D9C9DC', shade: '#6B3358' }, null, 0.7); },
    notready: function (e) { if (sq[e.lane] < 0.2) { sq[e.lane] = 0.5; shout(T('w_boil'), lanePt(e.lane)[0], M.counterY + 20, 16, { fill: '#FFFFFF', shade: '#6B3358', d: 2 }, null, 0.5); } },
    miss: function (e) { const p = cpos(e.cust); shout(T('w_angry'), p[0], Math.max(150, p[1] + 10), 25, { fill: '#FFFFFF', shade: '#E3262E' }, '#FF6A5A', 0.95); boom(0.36, 0, 0.12, '#FF3A3A'); if (E.duel) { shout('−' + N(KA.config.duel.missCost), 300, 52, 22, { fill: '#FF8A8A', shade: '#5A0B2A', d: 2 }, null, 0.9); return; } heartHit = 1; ring(62 + e.lives * 20, 20, 34, '#FF5A6E', 6); },
    combo: function (e) { const L = KA.i18n.list('w_combo'), s = e.mult >= 2 ? L[1 + (e.n >= 30 ? 1 : 0)] : e.mult >= 1.5 ? L[0] : pick('w_quick'); say(s, e.mult >= 2 ? 50 : 42, RED, H > 560 ? 160 : H * 0.34, 0.85, '×' + N(e.mult) + ' ' + T('coins'), true); boom(0.22, 0.03, 0.06, '#FFF6C9'); petals(14, 180, H > 560 ? 160 : H * 0.34, 330); E.hold(0.06); },
    fever: function () { cut = { t: 0 }; E.hold(0.92); boom(0.4, 0.05, 0.16, '#FFE27A'); petals(30, 180, H * 0.4, 460); for (let i = 0; i < 11; i++) gaugePop[i] = 1; },
    item: function (e) {
      itPop[e.id] = 1; const m = M.items[e.id === 'mishti' ? 0 : 1]; ring(m[1], m[2], 60, '#FFFFFF', 8); boom(0.2, 0.03, 0.08, '#FFF6C9'); streaks(m[1], m[2], 12, 24, 90, '#FFE27A');
      E.customers.forEach(function (q, i) { if (q.state !== 'wait' && q.state !== 'in') return; const p = cpos(q); if (e.id === 'mishti') { add({ f: 'fly', n: 'mishti2', x0: m[1], y0: m[2], x1: p[0], y1: p[1] + 120 * p[2], h: 60, s: 40, rot: 0.6, life: 0.3, delay: i * 0.04, done: function () { ring(p[0], p[1] + 110 * p[2], 60, '#7CF08A', 7); for (let k = 0; k < 4; k++) add({ f: 'fly', n: 'heart', x0: p[0] + rnd(-20, 20), y0: p[1] + 100 * p[2], x1: p[0] + rnd(-40, 40), y1: p[1] - 20, h: 10, s: 17, rot: rnd(-0.5, 0.5), life: rnd(0.4, 0.7) }); } }); } });
      say(T('it_' + e.id), 34, YEL, H > 560 ? 160 : H * 0.34, 0.8, null, true);
    },
    goalwave: function () { say(T('w_goal'), 60, YEL, H > 560 ? 168 : H * 0.34, 1.15, T('rushSub'), true); boom(0.34, 0.04, 0.1, '#FFF6C9'); petals(34, 180, H * 0.34, 430); add({ f: 'fly', n: 'ic_ball', x0: -40, y0: M.counterY - 60, x1: W + 50, y1: 120, h: 90, s: 54, rot: 14, life: 0.85 }); },
    lightoff: function (e) { if (e.storm) { boom(0.5, 0.03, 0.26, '#F2F6FF'); snd('thunder'); } say(T('w_off'), 38, WHT, H > 560 ? 160 : H * 0.34, 0.9); boom(0.16, 0); },
    lighton: function () { say(T('w_on'), 34, YEL, H > 560 ? 160 : H * 0.34, 0.9, null, true); boom(0.14, 0.02, 0.16, '#FFF6C9'); },
    feverend: function () { ring(180, 96, 190, '#FFE27A', 8, 0.5); },
    goal: function (e) { goalPop[e.i] = 1; const x = e.i === 1 ? 19 : 241; ring(x, 54, 40, '#FFE27A', 7, 0.45); streaks(x, 54, 10, 12, 52, '#FFE27A'); shout(T('goalDone'), x + 60, 82, 20, YEL, null, 1.1); if (E.night) petals(20, 180, H * 0.3, 380); },
    go: function (e) { say(T(e.tutorial || E.night ? 'letsgo' : 'go'), 58, YEL, H * 0.36, 0.62); boom(0.2, 0.03); streaks(180, H * 0.36, 16, 60, 210, '#FFFFFF'); },
    roundend: function (e) { say(T(e.reason === 'fail' ? 'shut' : 'timeUp'), 48, e.reason === 'fail' ? { fill: '#FFFFFF', shade: '#E3262E' } : YEL, H * 0.36, 0.95); boom(0.26, 0.03, 0.08); },
    tutorial: function (e) { tutMsg = { s: T('tut' + e.step), t: 0 }; }, tutorialdone: function () { tutMsg = { s: T('tutDone'), t: 0, life: 1.6 }; petals(18, 180, 160, 300); },
    nudge: function (e) { sq[e.lane] = 0.4; }, tick: function () { boom(0.06, 0.006); }, revived: function () { say(T('letsgo'), 44, YEL, H * 0.36, 0.8); petals(24, 180, H * 0.4, 380); heartHit = 0; boom(0.2, 0.03, 0.1); }
  };
  for (const n in on) E.on(n, on[n]);

  function init(canvas) {
    cv = canvas; ctx = cv.getContext('2d', { alpha: false }); resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(cv.parentElement); else window.addEventListener('resize', resize);
    A.onLate(function () { dirty = true; if (KA.ui) KA.ui.repaint(); }); KA.i18n.onChange(function () { dirty = true; words.clear(); if (tutMsg && E.tut) tutMsg.s = T('tut' + E.tut.step); });
  }
  KA.scene = {
    init: init, render: render, M: M, goalText: goalText, petals: petals, quip: quip, tapLobby: tapLobby,
    show: function (v, p) { view = v; if (p) place = p; dirty = true; if (v === 'lobby') { fx.length = 0; tutMsg = null; cut = null; banner = null; } }, clear: function () { fx.length = 0; cut = null; banner = null; tutMsg = null; darkA = 0; shake = zoom = flashT = 0; goalPop = [0, 0, 0]; cupPop.length = 0; servedPop = 0; SM = null; },
    setInfo: function (i) { SH.info = i; }, focus: function (on) { if (!!M.focus === !!on) return; M.focus = !!on; M.ground = groundAt(); dirty = true; },   // 꾸미기 창이 열리면 노점을 위쪽 화면에 맞춘다
    arch: arch, archOn: archOn, shutterTo: shutterTo, shutterAt: function () { return SH.p; }, moving: function () { return SH.a !== null; }, invalidate: function () { dirty = true; }, freeWords: function () { words.clear(); dirty = true; },
    smash: smash, tapSmash: tapSmash, smashing: function () { return !!SM; }, crowHit: crowHit,
    itemAt: itemAt, resting: function () { return !SM && SH.a === null && fx.length === 0 && shake <= 0 && zoom <= 0 && flashT <= 0 && !cut && !banner; },   // 움직임이 거의 없는 순간 (그리는 횟수를 줄여도 되는지)
    toLogical: function (x, y) { const b = cv.parentElement.getBoundingClientRect(); return [(x - b.left) / css - offX, (y - b.top) / css]; }, burst: function (x, y) { ring(x, y, 40, '#FFFFFF', 7); streaks(x, y, 10, 16, 60, '#FFE27A'); }, setDebug: function (s) { dbg = s; }, quality: function (q) { if (q == null) return quality; if (q !== quality) { quality = q; resize(); } return quality; }, celebrate: function () { petals(46); petals(26, 180, H * 0.3, 420); }
  };
})(window.KA = window.KA || {});
