/* things.js — 음식, 조리도구, 탈것, 아이콘, 노점 주인. 이름마다 상자 크기 [w,h] 와 그리는 함수를 가진다. */
(function (KA) {
  'use strict';
  const K = KA.ink, INK = K.INK, cel = K.cel, flat = K.flat, brush = K.brush, dot = K.dot, oval = K.oval, ovalD = K.ovalD, inside = K.inside, at = K.at, dark = K.dark, mix = K.mix, TAU = K.TAU;
  const C = { haldi: '#FFC21F', genda: '#FF7A1A', rani: '#E5176F', sindoor: '#E3262E', tota: '#3FA648', mayur: '#0FA3A8', neel: '#1E4FC2', chuna: '#FFFAF2', clay: '#D2703A', wood: '#A85A24', steel: '#C9D6E2', leaf: '#4FAE4B', gold: '#FFC21F', begun: '#7A3FC9', tarp: '#1F7BE0' };
  const T = {};
  const def = function (n, w, h, fn) { T[n] = { w: w, h: h, draw: fn }; };
  const line = function (c, d, w, col) { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = col || INK; c.stroke(K.P(d)); };
  function limb(c, d, w, col) { line(c, d, w + 5, INK); c.save(); c.translate(1.2, 1.8); line(c, d, w + 5, INK); c.restore(); line(c, d, w, dark(col, 0.28)); c.save(); c.translate(-w * 0.1, -w * 0.12); line(c, d, w * 0.76, col); c.restore(); }

  /* ------------------------------- 음식 (100x100) ------------------------------- */
  function bhar(c, tea, foam) {
    cel(c, 'M20 34L80 34C78 60 73 80 67 90C58 96 42 96 33 90C27 80 22 60 20 34Z', C.clay, { dx: 9, dy: 2, w: 3 });
    inside(c, 'M20 34L80 34C78 60 73 80 67 90C58 96 42 96 33 90C27 80 22 60 20 34Z', function () { brush(c, [18, 52, 34, 60, 62, 60, 84, 51], 3, '#A84A1E', 0.4); brush(c, [24, 72, 38, 79, 60, 79, 78, 71], 3, '#A84A1E', 0.4); brush(c, [27, 44, 29, 54, 30, 62, 33, 72], 4, '#EE9A62', 0.3); });
    cel(c, ovalD(50, 34, 30, 10.5), '#EE9A62', { w: 3, dx: 0, dy: 2 }); oval(c, 50, 35, 24.5, 7.4, tea); if (foam) { brush(c, [28, 36, 34, 44, 60, 44, 73, 36], 4, foam, 0.3); dot(c, 41, 33, 2.4, foam); dot(c, 47, 36, 1.7, foam); dot(c, 60, 33, 2, foam); }
  }
  def('chai0', 100, 100, function (c) { bhar(c, '#B9723A', '#F0C08C'); });
  /* 찻잔 깨기: 다 마신 흙잔(차 자국만 남았다)과, 흰 알포나 무늬를 그린 금잔 */
  def('bhar', 100, 100, function (c) { bhar(c, '#5A2412', null); brush(c, [31, 37, 40, 41, 58, 41, 68, 36], 3, '#8E4A22', 0.3); line(c, 'M71 45L68 54L72 61', 2.2, '#8A3B16'); });
  def('bharG', 100, 100, function (c) {
    const B = 'M20 34L80 34C78 60 73 80 67 90C58 96 42 96 33 90C27 80 22 60 20 34Z'; cel(c, B, '#FFC21F', { sh: '#E08A12', dx: 9, dy: 2, w: 3 });
    inside(c, B, function () { line(c, 'M16 62C24 52 32 52 40 62C48 72 56 72 64 62C70 54 78 52 86 58', 3.4, '#E3262E'); [[28, 50], [50, 52], [73, 48], [30, 76], [50, 80], [69, 74]].forEach(function (q) { dot(c, q[0], q[1], 2.6, '#FFFFFF'); }); brush(c, [27, 44, 29, 54, 30, 62, 33, 72], 4, '#FFF1B8', 0.3); });
    cel(c, ovalD(50, 34, 30, 10.5), '#FFE27A', { w: 3, dx: 0, dy: 2 }); oval(c, 50, 35, 24.5, 7.4, '#A85A0A');
  });
  def('chai1', 100, 100, function (c) {
    const G = 'M22 20L76 20L69 92C60 97 38 97 29 92Z'; cel(c, G, '#E4F7FB', { sh: '#A9D8E6', w: 3, dx: 6, dy: 0 });
    inside(c, G, function () { cel(c, 'M18 38L82 38L74 100L24 100Z', '#FFA51F', { sh: '#D9660F', w: 0, dx: 9, dy: 0 }); [36, 49, 62].forEach(function (x) { brush(c, [x, 40, x, 60, x, 74, x, 92], 3.2, '#FFD27A', 0.5); }); brush(c, [18, 39, 40, 43, 60, 43, 82, 38], 2.6, '#7A2E08', 0.5); });
    at(c, 72, 24, 1, 1, 0.35, function () { cel(c, ovalD(0, 0, 18, 18), '#FFD91F', { w: 3, dx: 3, dy: 3 }); dot(c, -0.6, -0.6, 12.5, '#FFF3A0'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; line(c, 'M' + Math.cos(a) * 12 + ' ' + Math.sin(a) * 12 + 'L' + -Math.cos(a) * 12 + ' ' + -Math.sin(a) * 12, 2, '#E0A800'); } });
  });
  def('chai2', 100, 100, function (c) {
    at(c, 73, 26, 1, 1, 0.3, function () { cel(c, 'M-9 -24L9 -24C12 -10 12 10 9 26L-9 26C-12 10 -12 -10 -9 -24Z', '#E0A050', { w: 2.8, dx: 4, dy: 2 }); [-14, -4, 6].forEach(function (y) { dot(c, -3, y, 1.7, '#8A4B12'); dot(c, 4, y + 4, 1.7, '#8A4B12'); }); });
    bhar(c, '#7E3B1C', '#C98A52'); at(c, 36, 24, 1, 1, -0.45, function () { cel(c, 'M-4 -18L4 -18L4 16L-4 16Z', '#8A3F14', { w: 2.4, dx: 2, dy: 0 }); }); at(c, 55, 35, 0.8, 0.5, 0, function () { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; oval(c, Math.cos(a) * 6, Math.sin(a) * 6, 5, 2.6, '#4A1A08', a); } });
  });
  /* 찻잔 무늬: chai0·chai2 의 흙잔 위에 같은 자리로 덧그린다 (assetLoader.js 의 over) */
  const CUP = 'M21.5 45C30 51.5 70 51.5 78.5 45C76.5 62 72.5 80 67 90C58 96 42 96 33 90C27.5 80 23.5 62 21.5 45Z';
  def('cup_al', 100, 100, function (c) { inside(c, CUP, function () { const w = '#FFF6E8'; line(c, 'M18 68C26 58 34 58 42 68C50 78 58 78 66 68C72 60 78 58 86 62', 3, w); [[30, 74, -0.6], [42, 58, 0.6], [55, 81, -0.5], [67, 59, 0.6]].forEach(function (q) { oval(c, q[0], q[1], 5.4, 2.6, w, q[2]); }); [[24, 82], [35, 86], [48, 89], [62, 88], [28, 52], [52, 57], [74, 52]].forEach(function (q) { dot(c, q[0], q[1], 1.7, w); }); }); });
  def('cup_lp', 100, 100, function (c) { inside(c, CUP, function () { flat(c, 'M16 54C30 62 70 62 84 54L82 74C70 82 30 82 18 74Z', '#FFF6E8'); brush(c, [17, 56, 34, 63, 66, 63, 83, 56], 3.6, '#D4182A', 0.9); brush(c, [18, 73, 34, 81, 66, 81, 82, 73], 3.6, '#D4182A', 0.9); for (let i = 0; i < 6; i++) dot(c, 27 + i * 9.4, 69 + Math.sin(i / 5 * Math.PI) * 2.6, 2.1, '#D4182A'); }); });
  def('cup_bl', 100, 100, function (c) { inside(c, CUP, function () { flat(c, 'M10 30H90V100H10Z', '#1E6FD0'); flat(c, 'M64 40C70 60 66 84 58 98L92 98L92 40Z', '#1450A0'); brush(c, [17, 57, 34, 64, 66, 64, 83, 57], 4, '#FFC21F', 0.9); [[30, 74], [42, 78], [55, 78], [67, 73], [36, 86], [49, 89], [62, 86]].forEach(function (q) { dot(c, q[0], q[1], 2.7, '#FFFFFF'); }); brush(c, [27, 46, 28, 53], 3, '#8CC4FF', 0.4); }); });
  function rollArt(c, kind) {
    at(c, 48, 54, 1, 1, 0.5, function () {
      const col = kind === 1 ? '#FFD257' : '#F0BE6A';
      cel(c, 'M-20 -34C-20 -46 20 -46 20 -34L17 30L-17 30Z', col, { w: 3, dx: 8, dy: 2 });
      inside(c, 'M-20 -34C-20 -46 20 -46 20 -34L17 30L-17 30Z', function () { [[-9, -18, 5], [5, -8, 4], [-5, 2, 3.4], [9, -24, 3.2], [-13, -4, 2.6]].forEach(function (q) { oval(c, q[0], q[1], q[2], q[2] * 0.7, '#B0671F', 0.4); }); brush(c, [-14, -38, -6, -10, 2, 6, 14, 20], 3, '#C98A35', 0.3); });
      cel(c, ovalD(0, -36, 20, 11), '#FFE2A8', { w: 2.8, dx: 0, dy: 2 });
      if (kind === 0) { [[-9, -39], [2, -42], [10, -37], [-2, -35]].forEach(function (q, i) { cel(c, ovalD(q[0], q[1], 6, 4.6), i % 2 ? '#C6452B' : '#8E2E16', { w: 1.6, dx: 2, dy: 1 }); }); line(c, 'M-15 -37C-10 -48 0 -47 1 -38', 3, '#F58BC0'); line(c, 'M2 -44C8 -50 16 -44 13 -36', 3, '#F58BC0'); brush(c, [-6, -46, -2, -54, 4, -56, 9, -52], 4.6, '#2F9E3A', 0.4); }
      if (kind === 1) { cel(c, ovalD(-2, -38, 13, 7.6), '#FFFFFF', { w: 1.8, sh: '#E7DCEB', dx: 2, dy: 2 }); cel(c, ovalD(-3, -39, 6, 4.4), '#FF9E14', { w: 1.4, dx: 2, dy: 1 }); line(c, 'M6 -44C13 -47 17 -41 14 -35', 3, '#F58BC0'); brush(c, [9, -34, 12, -30, 12, -22, 9, -16], 5, '#D4182A', 0.5); }
      if (kind === 2) { [[-10, -38, '#FF7A1A'], [0, -43, '#E85412'], [10, -38, '#FF7A1A'], [1, -35, '#E85412']].forEach(function (q) { cel(c, 'M' + (q[0] - 7) + ' ' + (q[1] - 4) + 'L' + (q[0] + 5) + ' ' + (q[1] - 6) + 'L' + (q[0] + 8) + ' ' + (q[1] + 3) + 'L' + (q[0] - 4) + ' ' + (q[1] + 6) + 'Z', q[2], { w: 1.8, dx: 2, dy: 2 }); }); brush(c, [-14, -44, -10, -52, -4, -54, 2, -51], 4.6, '#2F9E3A', 0.4); brush(c, [8, -46, 12, -52, 17, -51, 19, -46], 4.6, '#2F9E3A', 0.4); }
      const W = 'M-23 0L23 -8L20 40C12 46 -12 46 -20 40Z'; cel(c, W, '#FFFFFF', { sh: '#D9D3EA', w: 3, dx: 8, dy: 2 });
      inside(c, W, function () { const a = kind === 2 ? C.sindoor : kind === 1 ? C.tota : C.rani; for (let i = 0; i < 4; i++) flat(c, 'M-26 ' + (6 + i * 11) + 'L26 ' + (-3 + i * 11) + 'L26 ' + (1.5 + i * 11) + 'L-26 ' + (10.5 + i * 11) + 'Z', a); brush(c, [14, -6, 12, 10, 12, 26, 14, 42], 3, '#B9AECF', 0.3); });
    });
  }
  def('roll0', 100, 100, function (c) { rollArt(c, 0); }); def('roll1', 100, 100, function (c) { rollArt(c, 1); }); def('roll2', 100, 100, function (c) { rollArt(c, 2); });
  function ball(c, x, y, r, top) {
    cel(c, ovalD(x, y, r, r * 0.96), '#F7A928', { sh: '#C46A10', w: 2.8, dx: 4, dy: 4 }); dot(c, x - r * 0.45, y + r * 0.35, 1.7, '#FFD98A'); dot(c, x - r * 0.1, y + r * 0.6, 1.4, '#FFD98A'); dot(c, x - r * 0.6, y - r * 0.05, 1.3, '#FFD98A');
    if (top === 1) { cel(c, 'M' + (x - r * 0.72) + ' ' + (y - r * 0.25) + 'C' + (x - r * 0.6) + ' ' + (y - r * 1.15) + ' ' + (x + r * 0.6) + ' ' + (y - r * 1.15) + ' ' + (x + r * 0.72) + ' ' + (y - r * 0.25) + 'C' + (x + r * 0.5) + ' ' + (y + r * 0.35) + ' ' + (x + r * 0.2) + ' ' + (y - r * 0.05) + ' ' + x + ' ' + (y + r * 0.15) + 'C' + (x - r * 0.3) + ' ' + (y + r * 0.4) + ' ' + (x - r * 0.4) + ' ' + y + ' ' + (x - r * 0.72) + ' ' + (y - r * 0.25) + 'Z', '#FFFFFF', { sh: '#DDD3EA', w: 1.8, dx: 2, dy: 2 }); dot(c, x - 4, y - r * 0.55, 2, C.sindoor); dot(c, x + 3, y - r * 0.4, 2, C.tota); dot(c, x + 5, y - r * 0.75, 1.7, C.genda); dot(c, x - 1, y - r * 0.8, 1.6, C.rani); }
    else { oval(c, x, y - r * 0.42, r * 0.55, r * 0.34, '#6B2A0A'); oval(c, x, y - r * 0.34, r * 0.4, r * 0.2, '#3E7A2A'); dot(c, x - 2, y - r * 0.46, 1.6, '#FFE27A'); }
  }
  function bowlFront(c) { const D = 'M8 54C20 58 80 58 92 54C90 78 74 95 50 95C26 95 10 78 8 54Z'; cel(c, D, C.leaf, { sh: '#1F7A3A', w: 3, dx: 7, dy: 4 }); inside(c, D, function () { brush(c, [50, 56, 49, 70, 50, 82, 50, 95], 3.4, '#1F7A3A', 0.3); [[-1, 1], [1, 1]].forEach(function (q) { brush(c, [50, 72, 50 + q[0] * 14, 70, 50 + q[0] * 26, 66, 50 + q[0] * 36, 58], 2.6, '#1F7A3A', 0.3); brush(c, [50, 84, 50 + q[0] * 12, 83, 50 + q[0] * 20, 79, 50 + q[0] * 28, 72], 2.4, '#1F7A3A', 0.3); }); }); brush(c, [10, 56, 34, 62, 66, 62, 90, 56], 3, '#A6E07A', 0.4); }
  def('puchka0', 100, 100, function (c) { ball(c, 28, 44, 16); ball(c, 72, 44, 16); ball(c, 50, 34, 17); ball(c, 41, 52, 15); ball(c, 62, 53, 15); bowlFront(c); });
  def('puchka1', 100, 100, function (c) { ball(c, 26, 46, 17, 1); ball(c, 74, 46, 17, 1); ball(c, 50, 38, 19, 1); bowlFront(c); });
  def('puchka2', 100, 100, function (c) {
    const D = 'M12 58C14 38 32 20 52 20C72 20 88 40 88 58Z'; cel(c, D, '#E8902A', { sh: '#A8500E', w: 3, dx: 6, dy: 4 });
    inside(c, D, function () { [[30, 46, '#FFD98A'], [44, 32, '#FFF6E0'], [62, 36, '#FFD98A'], [74, 50, '#FFF6E0'], [54, 50, '#FFD98A'], [36, 58, '#FFF6E0']].forEach(function (q, i) { cel(c, 'M' + (q[0] - 8) + ' ' + q[1] + 'L' + q[0] + ' ' + (q[1] - 7) + 'L' + (q[0] + 8) + ' ' + (q[1] - 1) + 'L' + (q[0] + 1) + ' ' + (q[1] + 6) + 'Z', q[2], { w: 1.6, dx: 2, dy: 2 }); }); [[38, 40], [56, 28], [70, 42], [48, 44], [26, 54], [64, 54]].forEach(function (q, i) { oval(c, q[0], q[1], 4, 2.6, i % 2 ? '#2F9E3A' : C.sindoor, i); }); });
    at(c, 78, 30, 1, 1, 0.5, function () { cel(c, 'M-3 -24L3 -24L3 20L-3 20Z', '#E9C08F', { w: 2.2, dx: 1, dy: 0 }); }); bowlFront(c);
  });
  def('bowl', 100, 100, function (c) { cel(c, 'M8 54C20 44 80 44 92 54C80 62 20 62 8 54Z', '#2C8A3C', { w: 3, flat: true }); bowlFront(c); });
  def('ball', 44, 44, function (c) { ball(c, 21, 23, 15); });

  /* ------------------------------ 조리도구 (150 상자) ------------------------------ */
  function stove(c, x, y, w, h) {                      // 진흙 화덕(উনুন): 불구멍에 숯불
    const D = 'M' + (x - w * 0.5) + ' ' + y + 'L' + (x + w * 0.5) + ' ' + y + 'C' + (x + w * 0.56) + ' ' + (y + h * 0.5) + ' ' + (x + w * 0.52) + ' ' + (y + h) + ' ' + (x + w * 0.46) + ' ' + (y + h) + 'L' + (x - w * 0.46) + ' ' + (y + h) + 'C' + (x - w * 0.52) + ' ' + (y + h) + ' ' + (x - w * 0.56) + ' ' + (y + h * 0.5) + ' ' + (x - w * 0.5) + ' ' + y + 'Z';
    cel(c, D, '#C8602E', { sh: '#8A2F18', w: 3, dx: 9, dy: 3 });
    const M = 'M' + (x - w * 0.24) + ' ' + (y + h) + 'L' + (x - w * 0.24) + ' ' + (y + h * 0.55) + 'C' + (x - w * 0.2) + ' ' + (y + h * 0.22) + ' ' + (x + w * 0.2) + ' ' + (y + h * 0.22) + ' ' + (x + w * 0.24) + ' ' + (y + h * 0.55) + 'L' + (x + w * 0.24) + ' ' + (y + h) + 'Z';
    cel(c, M, '#4A0F18', { flat: true, w: 2.4 }); inside(c, M, function () { flat(c, 'M' + (x - w * 0.22) + ' ' + (y + h) + 'C' + (x - w * 0.2) + ' ' + (y + h * 0.6) + ' ' + (x - w * 0.1) + ' ' + (y + h * 0.72) + ' ' + (x - w * 0.06) + ' ' + (y + h * 0.46) + 'C' + (x + w * 0.02) + ' ' + (y + h * 0.7) + ' ' + (x + w * 0.1) + ' ' + (y + h * 0.42) + ' ' + (x + w * 0.12) + ' ' + (y + h * 0.7) + 'C' + (x + w * 0.2) + ' ' + (y + h * 0.66) + ' ' + (x + w * 0.22) + ' ' + (y + h * 0.8) + ' ' + (x + w * 0.22) + ' ' + (y + h) + 'Z', '#FF6A14'); oval(c, x, y + h, w * 0.13, h * 0.26, '#FFD23A'); });
    [-1, 1].forEach(function (d) { for (let i = 0; i < 3; i++) dot(c, x + d * (w * 0.37), y + h * (0.28 + i * 0.24), 2.6, '#FFE3B8'); });
  }
  def('st_chai', 150, 150, function (c) {
    stove(c, 72, 104, 92, 42);
    line(c, 'M34 58C34 -2 112 -2 112 58', 9, INK); line(c, 'M34 58C34 -2 112 -2 112 58', 4.6, '#6D7F95');
    cel(c, 'M112 70C126 66 130 50 140 40L148 46C142 62 138 88 114 96Z', '#D5E0EA', { sh: '#8C9DB8', w: 3, dx: 3, dy: 3 });
    const B = 'M24 102C8 74 30 42 72 42C116 42 138 74 120 102C100 112 44 112 24 102Z'; cel(c, B, '#D5E0EA', { sh: '#8C9DB8', w: 3.2, dx: 11, dy: 6 });
    inside(c, B, function () { flat(c, 'M10 96C40 106 104 106 134 94L134 120L10 120Z', '#5D4A66'); brush(c, [30, 84, 28, 66, 40, 54, 56, 50], 6, '#FFFFFF', 0.2); brush(c, [18, 82, 50, 90, 94, 90, 126, 80], 2.6, '#8C9DB8', 0.4); });
    cel(c, ovalD(72, 44, 30, 9), '#EAF1F7', { sh: '#8C9DB8', w: 2.8, dx: 2, dy: 3 }); cel(c, ovalD(72, 33, 7.5, 7), C.sindoor, { w: 2.6, dx: 2, dy: 2 });
  });
  def('st_roll', 150, 130, function (c) {
    stove(c, 72, 78, 100, 46); cel(c, 'M118 60L146 46C151 48 151 55 148 57L122 74Z', C.wood, { w: 3, dx: 2, dy: 3 });
    cel(c, 'M6 62C10 84 40 94 72 94C104 94 134 84 138 62Z', '#3A2340', { flat: true, w: 3 }); cel(c, ovalD(72, 60, 66, 24), '#4C3356', { sh: '#2B1730', w: 3, dx: 0, dy: -4 }); oval(c, 72, 60, 54, 17.5, '#5D4169'); brush(c, [24, 56, 34, 46, 54, 43, 72, 43], 4, '#8A6C98', 0.2);
  });
  def('paratha', 110, 50, function (c) { cel(c, ovalD(54, 24, 49, 18), '#F6CC7A', { sh: '#C98A35', w: 2.8, dx: 3, dy: 5 }); [[34, 20, 7], [58, 30, 6], [72, 18, 6], [48, 13, 4], [82, 27, 4.4], [22, 28, 4]].forEach(function (q) { oval(c, q[0], q[1], q[2], q[2] * 0.55, '#B0671F'); }); });
  def('st_puchka', 150, 140, function (c) {
    // 뒤쪽: 타마린드 물 항아리와 국자
    cel(c, 'M100 66C92 84 94 122 104 132L138 132C148 122 150 84 142 66Z', '#C8602E', { sh: '#8A2F18', w: 3, dx: 7, dy: 3 }); cel(c, ovalD(121, 64, 24, 8), '#E98A50', { w: 2.8, dx: 0, dy: 2 }); oval(c, 121, 65, 18.5, 5.4, '#7A5A1C'); oval(c, 114, 64, 4, 1.8, '#3E9A3A'); oval(c, 127, 66, 4, 1.8, '#3E9A3A'); brush(c, [101, 92, 112, 97, 130, 97, 142, 91], 3, '#FFE3B8', 0.6); [106, 116, 126, 136].forEach(function (x) { dot(c, x, 103, 2.4, '#FFE3B8'); });
    line(c, 'M124 62L140 26', 7.5, INK); line(c, 'M124 62L140 26', 3.6, '#E8EEF5');
    [[24, 60], [46, 54], [68, 54], [88, 62], [34, 44], [57, 38], [78, 45], [46, 28], [66, 27]].forEach(function (q) { ball(c, q[0], q[1], 14); });
    const B = 'M4 66C30 78 82 78 108 66L98 124C80 134 32 134 14 124Z'; cel(c, B, '#D9962F', { sh: '#94540F', w: 3.2, dx: 9, dy: 3 });
    inside(c, B, function () { c.lineWidth = 2.6; c.strokeStyle = '#94540F'; for (let y = 0; y < 5; y++) { c.beginPath(); for (let x = 0; x <= 112; x += 14) { const o = (y % 2) * 7; c.moveTo(x + o, 78 + y * 11); c.quadraticCurveTo(x + o + 5, 84 + y * 11, x + o + 10, 78 + y * 11); } c.stroke(); } });
    cel(c, 'M2 64C28 78 84 78 110 64C112 72 110 78 106 82L98 96L88 84L78 100L66 86L56 102L44 86L34 100L24 84L12 94L6 80C2 76 0 70 2 64Z', C.sindoor, { sh: '#960E28', w: 2.8, dx: 3, dy: 4 }); brush(c, [8, 70, 34, 82, 78, 82, 104, 70], 2.6, C.haldi, 0.6);
  });

  /* -------------------------------- 표시·장식 -------------------------------- */
  def('coin', 60, 60, function (c) { cel(c, ovalD(28, 28, 25, 25), C.haldi, { sh: '#D97F00', w: 3, dx: 4, dy: 4 }); c.strokeStyle = '#D97F00'; c.lineWidth = 2.4; c.beginPath(); c.arc(27, 27, 18.5, 0, TAU); c.stroke(); flat(c, 'M14 28C20 17 34 18 39 27C35 37 21 38 14 28Z', '#B85C00'); flat(c, 'M37 27L45 20L44 35Z', '#B85C00'); dot(c, 20.5, 26, 2.2, '#FFF0B8'); brush(c, [26, 21, 30, 25, 30, 30, 26, 35], 2.2, '#FFF0B8', 0.4); });
  def('heart', 60, 60, function (c) { const D = 'M29 52C6 36 4 16 16 9C23 5 28 9 29 16C31 8 37 5 43 9C55 16 52 37 29 52Z'; cel(c, D, '#F02B4B', { sh: '#A10B3A', w: 3, dx: 4, dy: 3 }); brush(c, [12, 24, 11, 17, 15, 13, 20, 13], 5, '#FF9DB0', 0.3); });
  const STAR = 'M40 5L50 27L74 30L56 46L61 70L40 58L19 70L24 46L6 30L30 27Z';
  def('star', 82, 78, function (c) { cel(c, STAR, C.haldi, { sh: '#F07A00', w: 4, dx: 5, dy: 4 }); brush(c, [22, 33, 30, 31, 34, 28, 38, 18], 5, '#FFF0A8', 0.2); });
  def('star0', 82, 78, function (c) { cel(c, STAR, '#8E3A74', { sh: '#6E2459', w: 4, dx: 4, dy: 3 }); });
  function genda(c, x, y, r, a, b) { for (let k = 0; k < 2; k++) { const n = k ? 8 : 11, R = r * (k ? 0.42 : 0.72), q = r * (k ? 0.34 : 0.36); for (let i = 0; i < n; i++) { const t = i * TAU / n + k; cel(c, ovalD(x + Math.cos(t) * R, y + Math.sin(t) * R, q, q), k ? b : a, { w: k ? 0 : 1.6, dx: 1.4, dy: 1.4 }); } } dot(c, x, y, r * 0.24, dark(a, 0.25)); }
  def('genda', 44, 44, function (c) { genda(c, 21, 21, 18, C.genda, '#FFA51F'); });
  def('gendaY', 44, 44, function (c) { genda(c, 21, 21, 18, '#FFC21F', '#FFE27A'); });
  def('genda0', 44, 44, function (c) { cel(c, ovalD(21, 21, 11, 11), '#3F9A48', { w: 2, dx: 3, dy: 3 }); brush(c, [14, 18, 18, 24, 24, 24, 28, 18], 2, '#1F6A34', 0.4); });
  def('petal', 26, 20, function (c) { cel(c, 'M2 10C6 1 20 1 24 9C19 18 7 18 2 10Z', C.genda, { w: 1.2, dx: 2, dy: 2 }); });
  def('leafy', 40, 30, function (c) { cel(c, 'M2 15C10 2 28 2 38 14C28 28 10 28 2 15Z', C.tota, { w: 2, dx: 3, dy: 3 }); brush(c, [4, 15, 14, 14, 26, 14, 35, 14], 2.2, '#1F6A34', 0.3); });

  /* --------------------------------- 과자상자 --------------------------------- */
  const plate = function (c) { cel(c, ovalD(50, 74, 42, 14), '#FFFFFF', { sh: '#D3C8E2', w: 3, dx: 0, dy: 3 }); oval(c, 50, 73, 32, 9, '#E6DDF0'); };
  def('mishti1', 100, 100, function (c) { plate(c); c.save(); c.translate(50, 52); line(c, 'M-26 6C-30 -20 26 -28 28 0C28 22 -16 22 -16 2C-16 -12 14 -14 14 0C14 10 -4 10 -4 1', 13, INK); line(c, 'M-26 6C-30 -20 26 -28 28 0C28 22 -16 22 -16 2C-16 -12 14 -14 14 0C14 10 -4 10 -4 1', 8, '#FF8A12'); line(c, 'M-27 3C-28 -18 22 -26 26 -3', 2.6, '#FFD27A'); c.restore(); });
  def('mishti2', 100, 100, function (c) { cel(c, 'M10 50C12 78 30 90 50 90C70 90 88 78 90 50Z', C.neel, { w: 3, dx: 7, dy: 3 }); cel(c, ovalD(50, 50, 40, 13), '#FFE9BE', { w: 3, dx: 0, dy: 2 }); [[33, 42], [66, 43], [50, 32], [50, 50]].forEach(function (q) { cel(c, ovalD(q[0], q[1], 16, 15), '#FFFFFF', { sh: '#D9CFE8', w: 2.8, dx: 4, dy: 4 }); }); });
  def('mishti3', 100, 100, function (c) { plate(c); cel(c, 'M50 18C64 24 82 38 80 54C70 72 30 72 20 54C18 38 36 24 50 18Z', '#F9C9A0', { w: 3, dx: 6, dy: 4 }); [0, 1, 2, 3, 4].forEach(function (i) { const a = Math.PI * (1.15 + i * 0.175); brush(c, [50, 60, 50 + Math.cos(a) * 14, 60 + Math.sin(a) * 14, 50 + Math.cos(a) * 22, 58 + Math.sin(a) * 22, 50 + Math.cos(a) * 30, 60 + Math.sin(a) * 34], 2.8, '#C97F4A', 0.3); }); dot(c, 50, 44, 5, '#D9860A'); });
  def('mishti4', 100, 100, function (c) { plate(c); [[34, 58, -0.2], [64, 58, 0.2], [49, 42, 0]].forEach(function (q) { at(c, q[0], q[1], 1, 1, q[2], function () { cel(c, ovalD(0, 0, 18, 12.5), '#A8431A', { sh: '#6E1E0C', w: 2.8, dx: 4, dy: 3 }); brush(c, [-10, -4, -6, -9, 0, -10, 6, -8], 3.4, '#E08A58', 0.2); }); }); });
  def('mishti5', 100, 100, function (c) { cel(c, 'M18 34L82 34C82 62 76 82 68 90L32 90C24 82 18 62 18 34Z', C.clay, { w: 3, dx: 9, dy: 2 }); cel(c, ovalD(50, 34, 33, 11), '#EE9A62', { w: 3, dx: 0, dy: 2 }); oval(c, 50, 35, 27, 7.6, '#F3C58E'); brush(c, [30, 35, 40, 40, 58, 40, 70, 34], 3, '#D9975A', 0.3); [[42, 34], [56, 36]].forEach(function (q) { oval(c, q[0], q[1], 3.4, 1.8, '#7A9A2A'); }); brush(c, [20, 56, 38, 64, 62, 64, 80, 55], 3, '#A84A1E', 0.5); });
  def('mishti6', 100, 100, function (c) { plate(c); [[30, 56], [70, 56], [50, 40]].forEach(function (q, i) { at(c, q[0], q[1], 1, 1, 0, function () { cel(c, 'M-16 6C-18 -10 -4 -18 0 -18C4 -18 18 -10 16 6C10 14 -10 14 -16 6Z', ['#9BD770', '#FF9DB0', '#FFE27A'][i], { w: 2.8, dx: 4, dy: 3 }); dot(c, 0, -4, 4, '#8A3B12'); brush(c, [-11, 4, -6, -2, -4, -8, -2, -13], 2.2, 'rgba(90,20,60,.4)', 0.3); brush(c, [11, 4, 6, -2, 4, -8, 2, -13], 2.2, 'rgba(90,20,60,.4)', 0.3); }); }); });
  function giftBox(c) { cel(c, 'M12 42L88 42L82 90L18 90Z', C.rani, { sh: '#A00A52', w: 3.4, dx: 8, dy: 2 }); [28, 50, 72].forEach(function (x, i) { at(c, x, 68, 0.72, null, 0, function () { cel(c, 'M0 -14C8 -8 14 -2 14 5C8 12 -8 12 -14 5C-14 -2 -8 -8 0 -14Z', C.haldi, { w: 0, flat: true }); }); }); cel(c, 'M6 28L94 28L92 46L8 46Z', C.haldi, { sh: '#E88A00', w: 3.2, dx: 5, dy: 3 }); line(c, 'M50 28L50 46', 9, INK); line(c, 'M50 28L50 46', 5, '#FFFFFF'); cel(c, 'M50 28C36 8 20 10 24 22C27 30 40 30 50 28Z', '#FFFFFF', { sh: '#D9CFE8', w: 2.8, dx: 2, dy: 2 }); cel(c, 'M50 28C64 8 80 10 76 22C73 30 60 30 50 28Z', '#FFFFFF', { sh: '#D9CFE8', w: 2.8, dx: 2, dy: 2 }); }
  def('mishti7', 100, 100, giftBox); def('ic_gift', 100, 100, giftBox);

  /* ---------------------------------- 아이콘 ---------------------------------- */
  def('ic_khata', 100, 100, function (c) { // 붉은 천 장부(খেরোর খাতা)
    at(c, 50, 52, 1, 1, -0.1, function () { cel(c, 'M-32 -38L34 -38L34 40L-32 40Z', '#FFF3DC', { sh: '#D9C3B8', w: 3.4, dx: 4, dy: 4 }); cel(c, 'M-38 -42L26 -42C31 -42 32 -38 32 -34L32 30C32 35 29 37 25 37L-38 37Z', '#D4182A', { sh: '#8E0B2C', w: 3.4, dx: 7, dy: 4 }); c.setLineDash([5, 5]); line(c, 'M-28 -34L24 -34L24 29L-28 29Z', 2.4, '#FFE27A'); c.setLineDash([]); at(c, -2, -4, 1, null, 0, function () { cel(c, 'M-15 4C-13 -8 -6 -14 0 -14C6 -14 13 -8 15 4C9 14 -9 14 -15 4Z', C.haldi, { w: 2, dx: 3, dy: 3 }); brush(c, [-8, 0, -4, 7, 1, 8, 9, -8], 4.6, '#8E0B2C', 0.5, 0.35); }); line(c, 'M32 -10C46 -8 44 12 32 10', 6, INK); line(c, 'M32 -10C46 -8 44 12 32 10', 2.8, '#FFE27A'); });
  });
  def('ic_brush', 100, 100, function (c) {
    cel(c, 'M14 44L62 44L58 90C46 96 30 96 18 90Z', '#D5E0EA', { sh: '#8C9DB8', w: 3.4, dx: 7, dy: 2 }); flat(c, 'M17 58L60 58L59 78L19 78Z', C.rani); cel(c, ovalD(38, 44, 24, 8), '#EAF1F7', { w: 3, dx: 0, dy: 2 }); oval(c, 38, 45, 18, 5, C.rani); cel(c, 'M50 46C54 52 54 62 50 66C46 62 45 52 48 46Z', C.rani, { w: 0, flat: true }); line(c, 'M14 46C10 14 66 14 62 46', 3.4, INK);
    at(c, 68, 34, 1, 1, 0.55, function () { cel(c, 'M-5 -34L5 -34L6 8L-6 8Z', C.haldi, { w: 3, dx: 3, dy: 0 }); cel(c, 'M-9 6L9 6L9 18L-9 18Z', '#D5E0EA', { sh: '#8C9DB8', w: 2.8, dx: 3, dy: 0 }); cel(c, 'M-9 18L9 18C10 28 6 34 0 42C-6 34 -10 28 -9 18Z', C.neel, { w: 2.8, dx: 3, dy: 2 }); });
  });
  def('ic_ad', 100, 100, function (c) { // 옛날 텔레비전 = 광고 보고 코인
    line(c, 'M34 24L20 4M58 24L74 6', 5, INK); cel(c, 'M8 28C8 22 12 20 18 20L80 20C88 20 92 24 92 30L92 78C92 86 88 88 82 88L18 88C12 88 8 84 8 78Z', C.genda, { sh: '#C24A06', w: 3.4, dx: 6, dy: 4 }); cel(c, 'M18 32C34 27 56 27 70 32C74 46 74 62 70 76C56 80 34 80 18 76C14 62 14 46 18 32Z', '#C9F2F5', { sh: '#7CC9D9', w: 3, dx: 4, dy: 3 }); cel(c, 'M36 40L60 54L36 68Z', C.sindoor, { w: 2.8, dx: 2, dy: 2 }); dot(c, 82, 40, 5, INK); dot(c, 82, 56, 5, INK); [26, 74].forEach(function (x) { line(c, 'M' + x + ' 90L' + (x + (x < 50 ? -5 : 5)) + ' 97', 5, INK); });
  });
  def('ic_duel', 100, 100, function (c) {            // 잔 부딪치기 = 아따 대결
    [[-62, 14], [-90, 18], [-118, 14]].forEach(function (q) { const a = q[0] * Math.PI / 180; c.lineCap = 'round'; [[9, INK], [4.6, '#FFC21F']].forEach(function (w) { c.beginPath(); c.moveTo(50 + Math.cos(a) * 14, 34 + Math.sin(a) * 14); c.lineTo(50 + Math.cos(a) * (14 + q[1]), 34 + Math.sin(a) * (14 + q[1])); c.lineWidth = w[0]; c.strokeStyle = w[1]; c.stroke(); }); });
    at(c, 28, 62, 0.62, null, 0.24, function () { c.translate(-50, -50); T.chai0.draw(c); }); at(c, 72, 62, 0.62, null, -0.24, function () { c.translate(-50, -50); T.chai2.draw(c); });
  });
  def('ic_book', 100, 100, function (c) {            // 단골 수첩: 사진이 붙은 앨범과 하트
    at(c, 48, 50, 1, null, -0.08, function () {
      cel(c, 'M-37 -39L30 -41C36 -41 39 -37 39 -32L39 35C39 40 35 42 30 42L-37 40Z', '#1F9C7E', { sh: '#0C6B5B', w: 3, dx: 4, dy: 4 }); flat(c, 'M-37 -39L-27 -39L-27 40L-37 40Z', '#0C6B5B'); [-28, -10, 8, 26].forEach(function (y) { dot(c, -32, y, 2.2, '#FFE27A'); });
      cel(c, 'M-19 -30L30 -31L31 24L-18 25Z', '#FFF6E4', { w: 2.2, flat: true }); flat(c, 'M-15 -26L26 -27L27 12L-14 13Z', '#FF9CBF');
      flat(c, 'M-10 13C-8 2 18 2 21 12Z', '#FFFFFF'); dot(c, 5.6, -5.4, 12.4, INK); dot(c, 5, -6, 10.6, '#C98445'); flat(c, 'M-7 -8C-7 -21 18 -21 17 -8C11 -14 0 -14 -7 -8Z', INK); dot(c, 1, -5.5, 1.7, INK); dot(c, 9, -5.5, 1.7, INK); brush(c, [0, -1, 3, 2, 7, 2, 10, -1], 2.2, INK, 0.4);
    });
    at(c, 77, 77, 40 / T.heart.w, null, 0.12, function () { c.translate(-T.heart.w / 2, -T.heart.h / 2); T.heart.draw(c); });
  });
  def('thala', 100, 100, function (c) {              // 큰 쟁반: 한꺼번에 내기
    oval(c, 52, 73, 48, 21, INK); oval(c, 50, 70, 46, 19.5, '#8FA0B8'); oval(c, 50, 67, 46, 19.5, '#DCE5F0'); oval(c, 50, 67, 36, 13.6, '#B7C6D8'); brush(c, [12, 60, 20, 52, 34, 49, 46, 49], 3, '#FFFFFF', 0.2);
    [['chai0', 23, 44, 0.44], ['roll0', 78, 42, 0.5], ['puchka0', 50, 58, 0.52]].forEach(function (q) { at(c, q[1], q[2], q[3], null, 0, function () { c.translate(-T[q[0]].w / 2, -T[q[0]].h / 2); T[q[0]].draw(c); }); });
  });
  def('ic_rain', 100, 100, function (c) {
    cel(c, 'M24 56C6 56 6 34 24 34C26 14 54 10 62 26C80 20 94 34 88 46C98 54 88 60 80 58Z', '#CFE0F2', { sh: '#8FA9CC', w: 3, dx: 3, dy: 5 }); [[28, 68], [50, 74], [72, 68]].forEach(function (q) { cel(c, 'M' + q[0] + ' ' + q[1] + 'C' + (q[0] + 9) + ' ' + (q[1] + 12) + ' ' + (q[0] + 6) + ' ' + (q[1] + 21) + ' ' + q[0] + ' ' + (q[1] + 21) + 'C' + (q[0] - 6) + ' ' + (q[1] + 21) + ' ' + (q[0] - 9) + ' ' + (q[1] + 12) + ' ' + q[0] + ' ' + q[1] + 'Z', '#3FA0F0', { sh: '#1250B0', w: 2, dx: 2, dy: 2 }); });
  });
  def('ic_storm', 100, 100, function (c) {           // 폭풍(কালবৈশাখী): 비와 번개
    cel(c, 'M56 50L36 74L48 74L38 96L68 66L54 66L64 50Z', '#FFD62E', { sh: '#F08A12', w: 2.8, dx: 3, dy: 2 });
    cel(c, 'M24 56C6 56 6 34 24 34C26 14 54 10 62 26C80 20 94 34 88 46C98 54 88 60 80 58Z', '#8D8BC2', { sh: '#58508F', w: 3, dx: 3, dy: 5 }); brush(c, [26, 42, 36, 30, 50, 26, 58, 34], 3.4, '#B9B8E2', 0.2);
    [[22, 67], [78, 68]].forEach(function (q) { cel(c, 'M' + q[0] + ' ' + q[1] + 'C' + (q[0] + 9) + ' ' + (q[1] + 12) + ' ' + (q[0] + 6) + ' ' + (q[1] + 21) + ' ' + q[0] + ' ' + (q[1] + 21) + 'C' + (q[0] - 6) + ' ' + (q[1] + 21) + ' ' + (q[0] - 9) + ' ' + (q[1] + 12) + ' ' + q[0] + ' ' + q[1] + 'Z', '#3FA0F0', { sh: '#1250B0', w: 2, dx: 2, dy: 2 }); });
  });
  def('ic_moon', 100, 100, function (c) {            // 야시장: 초승달과 노점 전구 줄
    cel(c, 'M66 8C38 8 18 28 18 52C18 74 38 90 60 88C70 87 78 82 83 75C62 78 44 66 44 46C44 28 54 16 66 8Z', '#FFE27A', { sh: '#F0A526', w: 3, dx: 4, dy: 3 });
    line(c, 'M50 40C62 52 78 54 95 44', 3); [[60, 51, '#FF5A7E'], [75, 55, '#5AE0C0'], [90, 51, '#FFFFFF']].forEach(function (q) { dot(c, q[0] + 0.8, q[1] + 1, 7, INK); dot(c, q[0], q[1], 5, q[2]); });
    at(c, 82, 20, 1, null, 0.2, function () { cel(c, 'M0 -12L3.4 -3.8L12 -3L5.4 2.8L7.4 11.2L0 6.6L-7.4 11.2L-5.4 2.8L-12 -3L-3.4 -3.8Z', '#FFFFFF', { sh: '#D8CCE4', w: 2, dx: 1.5, dy: 1.5 }); });
  });
  def('ic_ball', 100, 100, function (c) {            // 축구공 (클럽 이름·문장 없음)
    dot(c, 52, 53, 41, INK); dot(c, 50, 50, 38, '#C9BFD6'); c.save(); c.beginPath(); c.arc(50, 50, 38, 0, TAU); c.clip(); dot(c, 46, 46, 38, '#FFFFFF'); const pent = function (x, y, r, a) { c.beginPath(); for (let i = 0; i < 5; i++) { const t = a + i * TAU / 5; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * r, y + Math.sin(t) * r); } c.closePath(); c.fillStyle = INK; c.fill(); };
    pent(50, 50, 13, -Math.PI / 2); for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + i * TAU / 5; line(c, 'M' + (50 + Math.cos(t) * 13) + ' ' + (50 + Math.sin(t) * 13) + 'L' + (50 + Math.cos(t) * 28) + ' ' + (50 + Math.sin(t) * 28), 3); pent(50 + Math.cos(t) * 38, 50 + Math.sin(t) * 38, 13, t + Math.PI); } c.restore();
  });
  def('ic_dark', 100, 100, function (c) {            // 정전(লোডশেডিং)의 상징, 호롱등
    line(c, 'M28 40C18 12 82 12 72 40', 4); cel(c, 'M36 28L64 28L60 38L40 38Z', '#D9432E', { sh: '#8E1B2C', w: 2.6, dx: 3, dy: 2 }); cel(c, 'M40 38L60 38C74 50 74 60 62 72L38 72C26 60 26 50 40 38Z', '#FFF1B8', { sh: '#FFD04A', w: 2.8, dx: 4, dy: 3 });
    cel(c, 'M50 44C60 54 58 66 50 68C42 66 40 54 50 44Z', '#FF9A1F', { sh: '#E3560E', w: 1.8, dx: 2, dy: 2 }); line(c, 'M31 40L31 72M69 40L69 72', 3); cel(c, 'M30 72L70 72L76 90L24 90Z', '#D9432E', { sh: '#8E1B2C', w: 2.8, dx: 4, dy: 3 }); dot(c, 76, 78, 4.4, INK); dot(c, 76, 78, 2.6, '#FFC21F');
  });
  def('ic_share', 100, 100, function (c) {
    line(c, 'M28 52L70 28M28 52L70 76', 11); line(c, 'M28 52L70 28M28 52L70 76', 5.4, '#FFFFFF'); [[28, 52], [72, 27], [72, 77]].forEach(function (q) { dot(c, q[0] + 1, q[1] + 1.4, 16.5, INK); dot(c, q[0], q[1], 13, '#FFC21F'); });
  });
  def('chhata', 220, 128, function (c) {             // 콜카타의 검은 우산
    line(c, 'M110 8L110 126', 5); const D = 'M6 104C10 34 66 8 110 8C154 8 210 34 214 104C202 92 186 92 176 104C164 92 146 92 134 104C124 92 96 92 86 104C74 92 56 92 44 104C34 92 18 92 6 104Z';
    cel(c, D, '#4A4468', { sh: '#2B2545', w: 3.2, dx: 5, dy: 6 }); inside(c, D, function () { [[44, 40], [86, 88], [134, 132], [176, 180]].forEach(function (q) { brush(c, [110, 8, 110 + (q[0] - 110) * 0.4, 30, q[0], 60, q[0], 104], 3, '#2B2545', 0.3); }); brush(c, [34, 62, 46, 40, 66, 28, 88, 20], 5, '#7A73A0', 0.2); }); dot(c, 110, 6, 4, INK);
  });
  def('crown', 100, 76, function (c) {
    cel(c, 'M14 62L6 20L31 38L50 8L69 38L94 20L86 62C62 68 38 68 14 62Z', '#FFC21F', { sh: '#E08A00', w: 3, dx: 0, dy: 5 }); [[6, 18, 5.4], [50, 8, 6.4], [94, 18, 5.4]].forEach(function (q) { dot(c, q[0], q[1], q[2] + 2, INK); dot(c, q[0], q[1], q[2], '#E5176F'); }); [[30, 54], [50, 56], [70, 54]].forEach(function (q) { dot(c, q[0], q[1], 4.2, '#E3262E'); });
  });
  def('ic_tram', 100, 100, function (c) {            // 트램 = 노선(일차 선택)
    line(c, 'M50 20L38 6L62 2', 4, INK); cel(c, 'M18 28C18 16 82 16 82 28L86 84L14 84Z', C.tarp, { sh: '#1250B0', w: 3.4, dx: 6, dy: 3 }); cel(c, 'M17 48L83 48L85 66L15 66Z', '#FFFFFF', { sh: '#CBD3EE', w: 2.4, dx: 5, dy: 0 }); [22, 41, 60].forEach(function (x) { cel(c, 'M' + x + ' 28L' + (x + 17) + ' 28L' + (x + 17) + ' 45L' + x + ' 45Z', '#FFE98A', { sh: '#FFB52E', w: 2.2, dx: 3, dy: 3 }); });
    cel(c, ovalD(50, 75, 7, 7), '#FFF6C9', { w: 2.6, dx: 2, dy: 2 }); cel(c, 'M8 84L92 84L90 95L10 95Z', '#5A2A6A', { w: 3, dx: 3, dy: 2 });
  });
  def('ic_gear', 80, 80, function (c) { let d = ''; for (let i = 0; i < 16; i++) { const a = i * TAU / 16 - 0.1, r = i % 2 ? 25 : 34, a2 = a + TAU / 16 * 0.62; d += (i ? 'L' : 'M') + (39 + Math.cos(a) * r).toFixed(1) + ' ' + (39 + Math.sin(a) * r).toFixed(1) + 'L' + (39 + Math.cos(a2) * r).toFixed(1) + ' ' + (39 + Math.sin(a2) * r).toFixed(1); } cel(c, d + 'Z', '#FFFFFF', { sh: '#CFC0DE', w: 3.6, dx: 5, dy: 4 }); cel(c, ovalD(39, 39, 11, 11), C.rani, { w: 3, flat: true }); });
  def('ic_home', 80, 80, function (c) { cel(c, 'M14 40L66 40L62 72L18 72Z', '#FFFFFF', { sh: '#CFC0DE', w: 3.6, dx: 5, dy: 3 }); cel(c, 'M34 50L48 50L48 72L34 72Z', C.wood, { w: 2.6, dx: 2, dy: 1 }); cel(c, 'M4 42C8 26 20 12 40 6C60 12 72 26 76 42C66 34 60 34 54 41C48 34 40 34 36 41C30 34 20 34 4 42Z', C.tarp, { w: 3.6, dx: 4, dy: 4 }); });
  def('ic_retry', 80, 80, function (c) { line(c, 'M62 26C52 10 26 10 16 28C6 48 22 70 42 68C54 67 62 60 65 50', 17, INK); line(c, 'M62 26C52 10 26 10 16 28C6 48 22 70 42 68C54 67 62 60 65 50', 9.6, '#FFFFFF'); cel(c, 'M72 8L70 38L44 30Z', '#FFFFFF', { w: 3.6, dx: 2, dy: 2, sh: '#CFC0DE' }); });
  def('ic_pause', 80, 80, function (c) { cel(c, 'M20 12L34 12L34 66L20 66Z', '#FFFFFF', { sh: '#CFC0DE', w: 4, dx: 4, dy: 3 }); cel(c, 'M46 12L60 12L60 66L46 66Z', '#FFFFFF', { sh: '#CFC0DE', w: 4, dx: 4, dy: 3 }); });
  def('ic_sound', 80, 80, function (c) { cel(c, 'M8 28L24 28L44 12L44 68L24 52L8 52Z', '#FFFFFF', { sh: '#CFC0DE', w: 3.6, dx: 4, dy: 3 }); line(c, 'M54 28C60 34 60 46 54 52M63 18C76 30 76 50 63 62', 10, INK); line(c, 'M54 28C60 34 60 46 54 52M63 18C76 30 76 50 63 62', 5, '#FFFFFF'); });
  def('ic_mute', 80, 80, function (c) { cel(c, 'M8 28L24 28L44 12L44 68L24 52L8 52Z', '#FFFFFF', { sh: '#CFC0DE', w: 3.6, dx: 4, dy: 3 }); line(c, 'M54 30L72 50M72 30L54 50', 11, INK); line(c, 'M54 30L72 50M72 30L54 50', 5.6, '#FF5A6E'); });
  def('ic_music', 80, 80, function (c) { cel(c, 'M28 14L66 6L66 50L58 50L58 22L36 27L36 60L28 60Z', '#FFFFFF', { sh: '#CFC0DE', w: 3.6, dx: 3, dy: 2 }); cel(c, ovalD(26, 60, 13, 10), '#FFFFFF', { sh: '#CFC0DE', w: 3.6, dx: 3, dy: 3 }); cel(c, ovalD(56, 52, 13, 10), '#FFFFFF', { sh: '#CFC0DE', w: 3.6, dx: 3, dy: 3 }); });
  def('ic_x', 60, 60, function (c) { line(c, 'M15 15L43 43M43 15L15 43', 17, INK); line(c, 'M15 15L43 43M43 15L15 43', 10, '#FFFFFF'); });
  def('ic_check', 60, 60, function (c) { line(c, 'M12 30L24 43L47 14', 17, INK); line(c, 'M12 30L24 43L47 14', 10, '#B9F24A'); });
  def('ic_lock', 60, 60, function (c) { line(c, 'M18 28C18 4 40 4 40 28', 11, INK); line(c, 'M18 28C18 4 40 4 40 28', 5.6, '#EAF1F7'); cel(c, 'M10 26L48 26L46 52L12 52Z', C.haldi, { sh: '#D97F00', w: 3.2, dx: 4, dy: 3 }); dot(c, 29, 36, 4, INK); line(c, 'M29 38L29 45', 4, INK); });
  def('hand', 90, 100, function (c) { cel(c, 'M34 44L32 14C32 4 46 4 47 14L50 38C58 32 66 36 67 42C74 40 80 46 80 52C84 60 82 78 72 92L40 92C30 82 16 66 12 56C10 48 20 44 26 52L34 60Z', '#E2AE7E', { w: 3.6, dx: 6, dy: 4 }); brush(c, [50, 40, 51, 48, 51, 52, 51, 58], 3, INK, 0.4); brush(c, [67, 44, 67, 50, 67, 54, 66, 60], 3, INK, 0.4); flat(c, 'M36 12C36 8 43 8 43.5 13L44 19L36.5 20Z', '#FFD9C2'); cel(c, 'M36 86L76 86L78 98L34 98Z', C.sindoor, { w: 3, dx: 3, dy: 1 }); });

  /* ---------------------------------- 거리 ---------------------------------- */
  def('taxi', 240, 112, function (c) {
    const B = 'M8 78C4 60 14 54 40 50C52 48 58 46 64 38C76 20 92 12 126 12C160 12 176 20 188 38C194 46 206 47 220 51C236 56 236 66 233 82L228 88L14 88Z';
    cel(c, B, '#FFC21F', { sh: '#E08600', w: 3.4, dx: 6, dy: 5 }); inside(c, B, function () { flat(c, 'M0 66L240 66L240 74L0 74Z', C.neel); });
    cel(c, 'M72 44C80 28 94 22 120 21L120 46L72 47Z', '#BFEFF5', { sh: '#6FBBD0', w: 2.8, dx: 3, dy: 3 }); cel(c, 'M128 21C156 22 168 28 178 44L178 47L128 46Z', '#BFEFF5', { sh: '#6FBBD0', w: 2.8, dx: 3, dy: 3 });
    at(c, 98, 36, 0.16, null, 0, function () { c.translate(-100, -100); c.beginPath(); KA.people.head(c, 'taxi', 'idle'); });
    line(c, 'M124 50L124 84M176 50C180 60 178 72 172 84', 2.6, '#A85A00'); line(c, 'M134 56L146 56', 4, INK); cel(c, 'M112 2L142 2L144 12L110 12Z', '#FFFFFF', { sh: '#CFC0DE', w: 2.6, dx: 3, dy: 1 });
    [[56, 88], [186, 88]].forEach(function (q) { cel(c, 'M' + (q[0] - 25) + ' 88C' + (q[0] - 23) + ' 58 ' + (q[0] + 23) + ' 58 ' + (q[0] + 25) + ' 88Z', '#5A0B45', { flat: true, w: 0 }); cel(c, ovalD(q[0], q[1], 18, 18), '#2B1730', { w: 2.6, flat: true }); cel(c, ovalD(q[0], q[1], 9, 9), '#EAF1F7', { sh: '#8C9DB8', w: 2, dx: 2, dy: 2 }); });
    cel(c, 'M0 78L20 76L20 86L2 86Z', '#EAF1F7', { sh: '#8C9DB8', w: 2.6, dx: 2, dy: 2 }); cel(c, 'M220 76L240 78L238 86L220 86Z', '#EAF1F7', { sh: '#8C9DB8', w: 2.6, dx: 2, dy: 2 }); cel(c, ovalD(14, 62, 7, 8), '#FFF6C9', { w: 2.6, dx: 2, dy: 2 }); cel(c, 'M226 58L234 60L234 70L226 70Z', C.sindoor, { w: 2.2, dx: 1, dy: 1 });
  });
  function dogArt(c, awake) {
    line(c, 'M96 46C112 40 112 22 100 22', 12, INK); line(c, 'M96 46C112 40 112 22 100 22', 7, '#C9793A');
    cel(c, 'M30 66C24 46 44 34 68 34C94 34 108 46 104 66C96 72 40 72 30 66Z', '#C9793A', { w: 3, dx: 6, dy: 5 }); flat(c, 'M52 66C54 56 80 56 86 66Z', '#FFE9CF');
    cel(c, 'M34 64L20 64C14 64 14 71 20 71L42 71Z', '#C9793A', { w: 2.6, dx: 3, dy: 2 });
    const y = awake ? -14 : 0; at(c, 0, y, 1, 1, 0, function () { cel(c, 'M12 50C8 34 22 24 38 26C54 28 60 42 54 56C48 66 20 66 12 50Z', '#C9793A', { w: 3, dx: 4, dy: 4 }); flat(c, 'M10 52C12 44 26 44 30 52C28 62 16 62 10 52Z', '#FFE9CF'); cel(c, ovalD(12, 49, 5, 4), INK, { w: 0, flat: true }); cel(c, awake ? 'M40 30L46 8L56 34Z' : 'M44 30C56 26 62 34 58 50C52 50 46 42 44 30Z', '#8A4416', { w: 2.8, dx: 2, dy: 2 });
      if (awake) { dot(c, 30, 40, 5, '#FFFFFF'); dot(c, 29, 40.5, 3.6, INK); dot(c, 28, 39, 1.2, '#FFFFFF'); brush(c, [16, 56, 20, 62, 26, 62, 30, 57], 3, INK, 0.3); flat(c, 'M20 60C20 68 28 68 27 59Z', '#F4647C'); } else { brush(c, [25, 41, 28, 45, 33, 45, 36, 41], 3, INK, 0.3); brush(c, [18, 57, 21, 59, 25, 59, 28, 56], 2.4, INK, 0.3); } });
  }
  def('dog0', 120, 78, function (c) { dogArt(c, false); }); def('dog1', 120, 78, function (c) { dogArt(c, true); });
  /* 집까마귀(কাক): 콜카타 까마귀는 목이 잿빛이다. crow 앉은 모습, crow2 나는 모습. 둘 다 왼쪽을 본다 */
  function crowHead(c) { cel(c, 'M22 34C20 18 34 8 48 12C60 15 64 28 58 40C48 50 28 48 22 34Z', '#4A3A66', { sh: '#2B1B40', w: 2.6, dx: 3, dy: 3 }); cel(c, 'M25 24L-4 31C-2 37 10 40 26 38Z', '#6E6378', { sh: '#3E3450', w: 2.4, dx: 1, dy: 2 }); line(c, 'M2 33L24 32', 1.8); dot(c, 37, 25, 6.2, '#FFFFFF'); dot(c, 35.4, 25.4, 3.6, INK); dot(c, 34.4, 24.2, 1.3, '#FFFFFF'); }
  def('crow', 110, 92, function (c) {
    line(c, 'M56 72L52 88M66 72L68 88', 4.4); line(c, 'M44 89L58 89M61 89L75 89', 4);
    cel(c, 'M88 56L112 78L98 80L78 70Z', '#3A2B54', { sh: '#22152F', w: 2.6, dx: 2, dy: 2 }); cel(c, 'M34 34C50 24 78 34 92 56C96 72 78 80 60 78C40 76 28 62 30 46Z', '#4A3A66', { sh: '#2B1B40', w: 2.6, dx: 5, dy: 4 });
    inside(c, 'M34 34C50 24 78 34 92 56C96 72 78 80 60 78C40 76 28 62 30 46Z', function () { flat(c, 'M20 40C36 30 52 34 58 46C52 58 38 64 24 62Z', '#A79FBC'); }); cel(c, 'M54 48C70 42 88 52 98 72C80 74 62 70 54 58Z', '#3A2B54', { sh: '#22152F', w: 2.2, dx: 3, dy: 3 }); brush(c, [62, 54, 72, 56, 82, 62, 90, 68], 2.6, '#7A66A0', 0.2);
    crowHead(c);
  });
  def('crow2', 124, 100, function (c) {
    cel(c, 'M96 56L122 60L112 72L92 68Z', '#3A2B54', { sh: '#22152F', w: 2.6, dx: 2, dy: 2 }); cel(c, 'M58 44C62 18 82 2 106 0C108 20 98 44 78 54Z', '#3A2B54', { sh: '#22152F', w: 2.6, dx: 3, dy: 3 }); brush(c, [70, 40, 78, 26, 88, 16, 100, 10], 3, '#7A66A0', 0.2);
    cel(c, 'M34 38C52 32 82 40 100 58C96 72 78 74 58 70C40 66 30 54 34 38Z', '#4A3A66', { sh: '#2B1B40', w: 2.6, dx: 5, dy: 3 }); inside(c, 'M34 38C52 32 82 40 100 58C96 72 78 74 58 70C40 66 30 54 34 38Z', function () { flat(c, 'M24 40C38 32 52 36 56 46C50 58 38 62 24 60Z', '#A79FBC'); });
    cel(c, 'M54 54C58 74 48 92 28 100C22 84 28 66 42 54Z', '#4A3A66', { sh: '#2B1B40', w: 2.6, dx: 4, dy: 2 }); brush(c, [46, 62, 44, 74, 38, 84, 32, 92], 3, '#7A66A0', 0.2);
    crowHead(c);
  });
  const kite = function (a, b, moon) { return function (c) { cel(c, 'M30 3L56 32L30 62L4 32Z', a, { w: 2.6, dx: 3, dy: 3 }); flat(c, 'M30 5L30 60L6 32Z', b); if (moon) dot(c, 30, 32, 9, '#FFFFFF'); line(c, 'M30 4L30 61M5 32C16 20 44 20 55 32', 1.8, INK); cel(c, 'M30 61L22 74L38 74Z', a, { w: 2, dx: 1, dy: 1 }); }; };
  def('kite1', 60, 78, kite(C.rani, '#FFE27A', true)); def('kite2', 60, 78, kite('#2FA84F', '#FFFFFF', false)); def('kite3', 60, 78, kite(C.genda, '#5A2FB0', false));

  /* ------------------------------ 노점 주인 봄볼다 (ভোম্বলদা) ------------------------------ */
  const DSK = '#C27E48';
  function bossBody(c) {
    flat(c, 'M112 176L150 176L154 212L108 212Z', dark(DSK, 0.28));
    const V = 'M38 300C30 244 52 210 92 200C112 216 150 216 170 200C210 210 232 244 224 300Z'; cel(c, V, DSK, { w: 3.2, dx: 10, dy: 3 });
    const G = 'M64 302C52 262 58 226 84 204L104 206C112 232 150 232 158 206L178 204C204 226 210 262 198 302Z'; cel(c, G, '#FFFFFF', { sh: '#CBD3EE', w: 3, dx: 11, dy: 3 }); brush(c, [92, 262, 112, 272, 150, 272, 172, 260], 2.6, '#A9B4DC', 0.2); [[92, 236, 5], [170, 250, 4]].forEach(function (q) { oval(c, q[0], q[1], q[2], q[2] * 0.7, '#E9C98F'); });
    const S = 'M150 196C172 192 192 204 200 220L206 296L174 300C176 262 170 226 144 206Z'; cel(c, S, C.sindoor, { w: 3, dx: 5, dy: 3 }); inside(c, S, function () { c.strokeStyle = '#FFFFFF'; c.lineWidth = 2.2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(136, 200 + i * 10); c.lineTo(214, 192 + i * 10); c.stroke(); } for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(150 + i * 10, 190); c.lineTo(160 + i * 9, 304); c.stroke(); } });
  }
  function bossHead(c, m) {
    at(c, 131, 118, 1.12, null, 0, function () {
      c.translate(-100, -108); const sk = DSK, Q = KA.people;
      [-1, 1].forEach(function (d) { cel(c, ovalD(100 + d * 62, 112, 13, 15), sk, { dx: 2, dy: 2 }); }); Q.skull(c, Q.HEAD.wide, sk, m === 'angry' ? m : '');
      cel(c, 'M36 104C30 58 60 34 100 34C140 34 170 58 164 104C158 80 144 66 124 58C112 54 104 52 100 46C96 52 88 54 76 58C56 66 42 80 36 104Z', Q.HAIR, { sh: '#1B0418', w: 2.2 }); brush(c, [92, 42, 70, 46, 54, 60, 48, 80], 3.4, Q.HAIR2, 0.2); brush(c, [108, 42, 130, 46, 146, 60, 152, 80], 3.4, Q.HAIR2, 0.2); line(c, 'M100 47C96 56 88 58 90 66C92 72 100 70 98 64', 5.4, Q.HAIR);
      Q.face(c, m, { skin: sk, es: 1.02, gap: 25, ey: 103, my: 145, tash: Q.tash(132, 48, 17, 20), bignose: true, bw: 8.4 }); dot(c, 142, 140, 3, '#5A2A12');
    });
  }
  const fist = function (c, x, y, r) { at(c, x, y, 1, 1, r || 0, function () { cel(c, 'M-15 -10C-12 -18 12 -18 16 -8C20 6 14 16 0 16C-14 16 -20 4 -15 -10Z', DSK, { w: 3, dx: 4, dy: 3 }); [-6, 1, 8].forEach(function (i) { brush(c, [i, -14, i + 1, -8, i + 1, -5, i, 0], 2.6, INK, 0.4); }); }); };
  const kettleHi = function (c, x, y, z, r) { at(c, x, y, z, null, r, function () { c.translate(-72, -76); line(c, 'M34 58C34 -2 112 -2 112 58', 13, INK); line(c, 'M34 58C34 -2 112 -2 112 58', 7, '#6D7F95'); cel(c, 'M112 70C126 66 130 50 140 40L148 46C142 62 138 88 114 96Z', '#D5E0EA', { sh: '#8C9DB8', w: 4.4, dx: 3, dy: 3 }); cel(c, 'M24 102C8 74 30 42 72 42C116 42 138 74 120 102C100 112 44 112 24 102Z', '#D5E0EA', { sh: '#8C9DB8', w: 4.4, dx: 11, dy: 6 }); inside(c, 'M24 102C8 74 30 42 72 42C116 42 138 74 120 102C100 112 44 112 24 102Z', function () { flat(c, 'M10 96C40 106 104 106 134 94L134 120L10 120Z', '#5D4A66'); }); brush(c, [30, 84, 28, 66, 40, 54, 56, 50], 7, '#FFFFFF', 0.2); cel(c, ovalD(72, 44, 30, 9), '#EAF1F7', { sh: '#8C9DB8', w: 4, dx: 2, dy: 3 }); }); };
  // 몸통은 가로 340 상자의 가운데(170)에 두고, 든 팔은 몸 뒤에서 나온다. 찻물 줄기는 게임에서 움직이게 그린다: (99,96) → (99,246)
  const mid = function (c, fn) { c.save(); c.translate(38, 20); fn(); c.restore(); };
  ['idle', 'blink', 'happy'].forEach(function (m) { def('boss_' + m, 340, 320, function (c) {
    limb(c, 'M106 250C58 246 30 206 34 160C36 128 44 104 54 74', 30, DSK); kettleHi(c, 60, 72, 0.6, 0.72); fist(c, 46, 44, 0.5);
    mid(c, function () { bossBody(c); bossHead(c, m); }); limb(c, 'M246 262C262 300 214 306 140 282', 29, DSK); at(c, 99, 266, 0.66, null, 0, function () { c.translate(-50, -54); T.chai0.draw(c); }); fist(c, 124, 280, 1.45); }); });
  def('boss_cheer', 340, 320, function (c) { limb(c, 'M108 254C52 244 26 196 34 132', 30, DSK); limb(c, 'M232 254C288 244 314 196 306 132', 30, DSK); mid(c, function () { bossBody(c); bossHead(c, 'happy'); }); fist(c, 33, 110, -0.15); fist(c, 307, 110, 0.15); });
  def('boss_sad', 340, 320, function (c) { mid(c, function () { bossBody(c); bossHead(c, 'worry'); }); limb(c, 'M92 268C40 268 44 218 92 184', 29, DSK); limb(c, 'M248 268C300 268 296 218 248 184', 29, DSK); fist(c, 98, 170, 0.7); fist(c, 242, 170, -0.7); });

  KA.things = T; KA.pal = C; KA.draw2 = { line: line, limb: limb, genda: genda, ball: ball };
})(window.KA = window.KA || {});
