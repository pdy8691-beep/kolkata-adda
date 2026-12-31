/* =============================================================================
 * shareCard.js — 자랑하기 그림. 하루 결산(별, 코인, 콤보, 그날의 사건)이나 대결 순위를 4:5 그림 한 장으로 그린다.
 *   KA.card({ type: 'day', day, place, coins, stars, combo, event })  → canvas (1080x1350)
 *   KA.card({ type: 'night', n: 손님 수, stars, date })                  → canvas
 *   KA.card({ type: 'duel', scores: [..], best: 이긴 사람 번호 })        → canvas
 * 게임에 이미 있는 그림과 웹폰트만 쓰고, 이름·위치 같은 개인정보는 넣지 않는다.
 * ========================================================================== */
(function (KA) {
  'use strict';
  const INK = '#3B0F2E', TAU = Math.PI * 2, DISP = '"Alkatra","Baloo Da 2",sans-serif', BODY = '"Baloo Da 2","Noto Sans Bengali",sans-serif', W = 360, H = 450, Z = 3;
  const T = function (k, v) { return KA.i18n.t(k, v); }, N = function (n) { return KA.i18n.num(n); };
  const TONE = { '': ['#FFC21F', '#FF8A1F'], rain: ['#3E7BD6', '#2F62B8'], match: ['#35A85A', '#258A47'], dark: ['#3A2A7E', '#2C1F66'], storm: ['#4B4A8E', '#3A3878'], night: ['#6A2C91', '#4B1B66'], duel: ['#F2508C', '#E5176F'] };
  const ICON = { rain: 'ic_rain', match: 'ic_ball', dark: 'ic_dark', storm: 'ic_storm' };

  function box(c, x, y, w, h, r, col) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fillStyle = col; c.fill(); }
  const plate = function (c, x, y, w, h, r, col) { box(c, x - 2.6, y - 2.2, w + 5.6, h + 6, r + 3, INK); box(c, x, y, w, h, r, col); };
  // 간판 글씨: 잉크 테두리와 옆면. max 폭을 넘으면 줄인다
  function sign(c, str, x, y, size, fill, shade, rot, max) {
    c.font = '700 ' + size + 'px ' + DISP; const w = c.measureText(str).width; if (max && w > max) size = size * max / w; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.font = '700 ' + size + 'px ' + DISP; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const d = size * 0.09; c.strokeStyle = INK; c.lineWidth = size * 0.17; for (let i = 0; i <= 3; i++) c.strokeText(str, d * i / 4, d * i / 3); c.fillStyle = shade; for (let i = 3; i > 0; i--) c.fillText(str, d * i / 4, d * i / 3); c.fillStyle = fill; c.fillText(str, 0, 0); c.restore();
  }
  function text(c, str, x, y, size, col, al, max, f) { c.font = '700 ' + size + 'px ' + (f || BODY); const w = c.measureText(str).width; if (max && w > max) { size = size * max / w; c.font = '700 ' + size + 'px ' + (f || BODY); } c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(str, x, y); return Math.min(w, max || w); }

  function stall(c, x, y, z) {                                 // 지금 내 노점 (간판·조명·천막 색이 그대로 나온다)
    const A = KA.assets, s = KA.state.save, up = s.up, roof = s.skin ? 'stall_roof_' + s.skin : 'stall_roof', sg = up.sign, sy = sg === 3 ? -86 : -70; c.save(); c.translate(x, y); c.scale(z, z);
    if (KA.scene.archOn()) KA.scene.arch(c, 0);                   // 조명 문
    A.put(c, 'stall_back', 0, 0, 1); const n = [1, 7, 10, 12][up.light]; for (let i = 0; i < n; i++) { const t = n === 1 ? 0.72 : (i + 0.5) / n; A.put(c, 'bulb', 5 + 332 * t, 84 + Math.sin(t * Math.PI) * 12, 0.8); }
    A.put(c, 'boss_cheer', 60, 40, 0.62); A.put(c, 'cups', 36, 178, 0.84); A.put(c, 'st_roll', 214, 154, 0.56); A.put(c, 'stall_front', 0, 196, 1); A.put(c, 'stand', 268, 196, 0.98); A.put(c, roof, 0, 8, 1); if (up.light >= 2) { A.put(c, 'lantern', -2, 88, 0.95); A.put(c, 'lantern', 322, 88, 0.95); }
    A.put(c, 'sign' + sg, 18, sy, 1.08); sign(c, T('signMain'), 180, -20, 38, sg === 1 ? '#FFFFFF' : sg === 0 ? '#8E0B2C' : '#E3262E', sg === 1 ? '#FFC21F' : sg === 0 ? '#FFE9BE' : '#FFFFFF', sg === 0 ? -0.035 : 0, [150, 186, 186, 196][sg]); c.restore();
  }

  KA.card = function (o) {
    const cv = document.createElement('canvas'), c = cv.getContext('2d'), A = KA.assets, duel = o.type === 'duel', night = o.type === 'night', tone = TONE[duel ? 'duel' : night ? 'night' : o.event || '']; cv.width = W * Z; cv.height = H * Z; c.scale(Z, Z); c.imageSmoothingQuality = 'high';
    c.fillStyle = tone[0]; c.fillRect(0, 0, W, H); for (let i = 0; i < 18; i += 2) { const a = i * TAU / 18 + 0.1; c.beginPath(); c.moveTo(W / 2, 190); c.lineTo(W / 2 + Math.cos(a) * 520, 190 + Math.sin(a) * 520); c.lineTo(W / 2 + Math.cos(a + TAU / 18) * 520, 190 + Math.sin(a + TAU / 18) * 520); c.closePath(); c.fillStyle = tone[1]; c.fill(); }
    if (o.event === 'rain' || o.event === 'storm') { c.beginPath(); for (let i = 0; i < 46; i++) { const x = (i * 83) % 372, y = (i * 137) % 330; c.moveTo(x, y); c.lineTo(x - 4, y + 17); } c.lineWidth = 2; c.lineCap = 'round'; c.strokeStyle = 'rgba(226,240,255,.55)'; c.stroke(); }
    if (duel) {
      const L = o.scores.map(function (v, i) { return { v: v, i: i }; }).sort(function (a, b) { return b.v - a.v; }), looks = KA.config.duel.looks, nm = T('player', { n: L[0].i + 1 }), up = (L.length - 2) * 8;      // 사람이 많을수록 얼굴을 올려 순위표 자리를 만든다
      A.mid(c, 'p_' + looks[L[0].i] + '_happy', W / 2, 196 - up, 180); A.mid(c, 'crown', W / 2, 101 - up, 62); sign(c, T('duelWin', { n: nm }), W / 2, 296 - up, 38, '#FFC21F', '#E3262E', -0.03, 320);
      L.forEach(function (q, k) { const h = 26, y = 411 - (L.length - k) * (h + 5); plate(c, 60, y, 240, h, 8, k ? '#FFFFFF' : '#FFD84A'); A.mid(c, 'p_' + looks[q.i] + '_' + (k ? 'idle' : 'happy'), 80, y + h / 2, 26); text(c, T('player', { n: q.i + 1 }), 98, y + h / 2 + 1, 14, INK, 'left', 110); A.mid(c, 'coin', 226, y + h / 2, 19); text(c, N(q.v), 240, y + h / 2 + 1, 17, '#E3262E', 'left', 56, DISP); });
    } else if (night) {
      stall(c, 54, 118, 0.7); A.mid(c, 'ic_moon', 316, 70, 66, 0.1); plate(c, 30, 326, 300, 84, 13, '#FFFFFF'); text(c, T('night'), 96, 350, 23, '#E3262E', 'center', 116, DISP); text(c, KA.i18n.digits(String(o.date || '').split('-').reverse().join('.')), 96, 373, 13, '#7A2A56', 'center', 116); for (let i = 0; i < 3; i++) A.mid(c, i < o.stars ? 'star' : 'star0', 76 + i * 20, 393, 19);
      c.fillStyle = '#F0C8DA'; c.fillRect(160, 337, 2, 62); text(c, N(o.n), 246, 361, 46, '#E3262E', 'center', 150, DISP); text(c, T('served'), 246, 394, 15, INK, 'center', 150);
    } else {
      stall(c, 54, 118, 0.7);
      plate(c, 30, 330, 300, 78, 13, '#FFFFFF'); const day = T('day', { n: o.day }); text(c, day, 92, 356, 25, '#E3262E', 'center', 108, DISP); text(c, KA.i18n.list('places')[o.place], 92, 379, 12.5, '#7A2A56', 'center', 108); for (let i = 0; i < 3; i++) A.mid(c, i < o.stars ? 'star' : 'star0', 72 + i * 20, 396, 19);
      c.fillStyle = '#F0C8DA'; c.fillRect(151, 341, 2, 56); A.mid(c, 'coin', 178, 360, 32); text(c, N(o.coins), 198, 361, 34, '#E3262E', 'left', 122, DISP); text(c, T('cardCombo', { n: o.combo }), 172, 391, 15, INK, 'left', 148);
      const ribbon = function (s, icon, x, y, rot, col) { c.save(); c.translate(x, y); c.rotate(rot); c.font = '700 14px ' + DISP; const w = Math.min(150, c.measureText(s).width); plate(c, -w / 2 - 20, -13, w + 34, 27, 9, col); A.mid(c, icon, -w / 2 - 6, 0, 26); text(c, s, 8, 1, 14, INK, 'center', 150, DISP); c.restore(); }, fest = KA.state.fest;
      if (fest) ribbon(T('fest_' + fest.id), fest.id === 'boro' ? 'star' : 'genda', 90, 312, 0.04, '#FFFFFF'); if (o.event) ribbon(T('cardEv_' + o.event), ICON[o.event], 258, 302, -0.05, '#FFD84A');      // 명절과 그날의 사건
    }
    sign(c, T('logo1'), W / 2 - 34, 26, 25, '#FFFFFF', '#0F8F7E', -0.05); sign(c, T('logo2'), W / 2 + 6, 56, 44, '#E3262E', '#FFC21F', -0.05);
    c.fillStyle = INK; c.fillRect(0, 418, W, 32); text(c, T('cardBeat'), 16, 435, 17, '#FFD84A', 'left', 170, DISP); text(c, T('cardOffline'), W - 16, 435, 12, '#FFFFFF', 'right', 160); return cv;
  };
})(window.KA = window.KA || {});
