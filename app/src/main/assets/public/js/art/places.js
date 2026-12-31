/* places.js — 동네 배경 4곳(360x780), 노점, 간판·좌석 단계, 화면 틀.
 * 배경은 외곽선 없이 면으로만 칠해 뒤로 물러나 보이고, 노점과 사람은 붓선을 둘러 앞으로 나온다. 글자는 하나도 그리지 않는다. */
(function (KA) {
  'use strict';
  const K = KA.ink, INK = K.INK, cel = K.cel, flat = K.flat, brush = K.brush, dot = K.dot, oval = K.oval, ovalD = K.ovalD, inside = K.inside, at = K.at, dark = K.dark, lite = K.lite, mix = K.mix, TAU = K.TAU, T = KA.things, C = KA.pal, line = KA.draw2.line, genda = KA.draw2.genda;
  const R = function (x, y, w, h) { return 'M' + x + ' ' + y + 'L' + (x + w) + ' ' + y + 'L' + (x + w) + ' ' + (y + h) + 'L' + x + ' ' + (y + h) + 'Z'; };
  const arch = function (x, y, w, h) { const r = w / 2; return 'M' + x + ' ' + (y + h) + 'L' + x + ' ' + (y + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r) + 'L' + (x + w) + ' ' + (y + h) + 'Z'; };
  const W = 360, GY = 520;                              // GY: 땅이 시작되는 높이

  /* ------------------------------ 건물 조각 ------------------------------ */
  function win(c, x, y, w, h, sh, open) {               // 초록 덧창(খড়খড়ি) 달린 아치창
    flat(c, arch(x - 3.5, y - 3.5, w + 7, h + 5), '#FFF6E4'); flat(c, arch(x, y, w, h), '#5E1F4C');
    const lw = open ? w * 0.3 : w * 0.5 - 0.8; [0, 1].forEach(function (i) { const sx = i ? x + w - lw : x; inside(c, arch(x, y, w, h), function () { flat(c, R(sx, y, lw, h), i ? dark(sh, 0.18) : sh); c.fillStyle = dark(sh, 0.4); for (let yy = y + 6; yy < y + h - 3; yy += 5) c.fillRect(sx + 1.5, yy, lw - 3, 1.5); }); });
    flat(c, R(x - 6, y + h, w + 12, 4), '#FFF6E4'); flat(c, R(x - 6, y + h + 4, w + 12, 2), 'rgba(90,11,69,.3)');
  }
  function rail(c, x, y, w, h, col) {                   // 철제 난간
    c.fillStyle = col; c.fillRect(x, y, w, 2.6); c.fillRect(x, y + h - 2, w, 2.6); c.strokeStyle = col; c.lineWidth = 1.7;
    for (let i = x + 4; i < x + w - 2; i += 9) { c.beginPath(); c.moveTo(i, y); c.lineTo(i, y + h); c.stroke(); c.beginPath(); c.arc(i + 4.5, y + h * 0.36, 3, 0, TAU); c.stroke(); c.beginPath(); c.arc(i + 4.5, y + h * 0.72, 3, Math.PI, 0); c.stroke(); }
  }
  function house(c, x, y, w, col, o) {
    const h = GY - y; flat(c, R(x, y, w, h), col); flat(c, R(x + (o.lit < 0 ? 0 : w * 0.8), y, w * 0.2, h), dark(col, 0.16));
    flat(c, R(x - 5, y - 9, w + 10, 9), '#FFF6E4'); flat(c, R(x - 2, y, w + 4, 3), dark(col, 0.3)); c.fillStyle = '#FFF6E4'; for (let i = x + 2; i < x + w - 3; i += 9) c.fillRect(i, y + 3, 4, 5);
    if (o.parapet) { for (let i = x + 2; i < x + w - 6; i += 12) { flat(c, arch(i, y - 24, 7, 15), dark(col, 0.12)); } flat(c, R(x - 3, y - 27, w + 6, 4), '#FFF6E4'); }
    const fh = o.fh || 92, n = Math.floor((h - 10) / fh);
    for (let f = 0; f < n; f++) {
      const fy = y + 14 + f * fh; if (f) { flat(c, R(x, fy - 8, w, 4), '#FFF6E4'); flat(c, R(x, fy - 4, w, 2), dark(col, 0.3)); }
      const k = o.cols, gw = w / k, ww = Math.min(26, gw * 0.56);
      for (let i = 0; i < k; i++) win(c, x + gw * i + (gw - ww) / 2, fy + 10, ww, fh * 0.56, o.shut, (f + i + (o.seed || 0)) % 3 === 0);
      if (o.balcony && o.balcony.indexOf(f) >= 0) { flat(c, R(x - 7, fy + fh * 0.72, w + 14, 6), '#FFF6E4'); flat(c, R(x - 7, fy + fh * 0.72 + 6, w + 14, 3), dark(col, 0.36)); rail(c, x - 6, fy + fh * 0.44, w + 12, fh * 0.28, '#6B1F52'); }
    }
    (o.scars || []).forEach(function (q) { flat(c, 'M' + (x + q[0]) + ' ' + (y + q[1]) + 'l14 -5l12 6l8 12l-10 10l-18 2l-10 -10Z', lite(col, 0.4)); c.fillStyle = '#D9603F'; [[6, 2], [15, 2], [2, 8], [11, 8], [20, 8], [7, 14]].forEach(function (b) { c.fillRect(x + q[0] + b[0] - 2, y + q[1] + b[1], 7.4, 4.4); }); });
    if (o.pipe) { c.fillStyle = dark(col, 0.34); c.fillRect(x + w - 8, y + 6, 4, h); for (let i = y + 40; i < GY; i += 70) c.fillRect(x + w - 10, i, 8, 3); }
  }
  function cloud(c, x, y, s, col) { at(c, x, y, s, null, 0, function () { flat(c, 'M0 20C-14 20 -14 4 0 4C4 -10 26 -12 32 0C40 -8 58 -4 58 8C70 8 70 20 58 20Z', col); }); }
  function wires(c, ys, col) { c.strokeStyle = col; c.lineWidth = 1.5; ys.forEach(function (q) { c.beginPath(); c.moveTo(-5, q[0]); c.quadraticCurveTo(W * 0.5, q[1], W + 5, q[2]); c.stroke(); }); }
  function saris(c, x, y, w) { c.strokeStyle = '#6B1F52'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y + 8, x + w, y); c.stroke(); [[0.08, '#E5176F', 20, 34], [0.34, '#FFFFFF', 15, 20], [0.56, '#1F7BE0', 14, 18], [0.76, '#FFC21F', 18, 30]].forEach(function (q) { const X = x + w * q[0], Y = y + 5; flat(c, 'M' + X + ' ' + Y + 'L' + (X + q[2]) + ' ' + (Y + 1) + 'L' + (X + q[2] - 2) + ' ' + (Y + q[3]) + 'L' + (X + q[2] * 0.5) + ' ' + (Y + q[3] - 4) + 'L' + (X + 1) + ' ' + (Y + q[3] + 1) + 'Z', q[1]); flat(c, R(X + q[2] * 0.62, Y + 1, q[2] * 0.2, q[3] - 4), 'rgba(90,11,69,.18)'); }); }
  function street(c, pave, road, mark) {                // 보도 + 찻길
    flat(c, R(0, GY, W, 34), pave); c.fillStyle = dark(pave, 0.16); for (let r = 0; r < 2; r++) for (let i = -1; i < 10; i++) c.fillRect(i * 44 + r * 22, GY + 16 * r + 15, 40, 1.8); for (let i = 0; i < 9; i++) { c.fillRect(20 + i * 44, GY, 1.8, 16); c.fillRect(i * 44, GY + 16, 1.8, 16); }
    flat(c, R(0, GY + 32, W, 8), '#FFF6E4'); c.fillStyle = dark(pave, 0.45); for (let i = 0; i < 10; i++) c.fillRect(i * 40, GY + 32, 20, 8); flat(c, R(0, GY + 40, W, 240), road); flat(c, R(0, GY + 40, W, 7), dark(road, 0.3));
    c.fillStyle = mark; for (let i = 0; i < 5; i++) { flat(c, 'M' + (i * 84 - 20) + ' ' + (GY + 130) + 'l44 0l-4 8l-44 0Z', mark); } [[40, 70, 60], [220, 88, 84], [120, 170, 90], [280, 190, 60]].forEach(function (q) { oval(c, q[0], GY + q[1], q[2] / 2, 5, dark(road, 0.12)); });
  }
  const blob = function (c, x, y, r, col, seed) { dot(c, x, y, r * 0.86, col); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + seed, q = r * (0.72 + 0.16 * Math.sin(i * 2.4 + seed)); dot(c, x + Math.cos(a) * q, y + Math.sin(a) * q * 0.82, r * (0.26 + 0.08 * Math.sin(i * 1.7 + seed)), col); } const l = lite(col, 0.22); for (let i = 0; i < 9; i++) { const a = i * 2.4 + seed, q = r * (0.2 + 0.07 * i); brush(c, [x + Math.cos(a) * q - 7, y + Math.sin(a) * q * 0.7 - 5, x + Math.cos(a) * q - 3, y + Math.sin(a) * q * 0.7 - 9, x + Math.cos(a) * q + 3, y + Math.sin(a) * q * 0.7 - 9, x + Math.cos(a) * q + 7, y + Math.sin(a) * q * 0.7 - 5], 3.6, l, 0.3); } };

  /* ------------------------------ 동네 4곳 ------------------------------ */
  const B = {
    /* 1. 샴바자르 골목, 아침 */
    para1: function (c) {
      flat(c, R(0, 0, W, 780), '#7FD8DC'); dot(c, 176, 236, 92, '#A9E7DF'); dot(c, 176, 236, 62, '#FFEB8F'); cloud(c, 40, 60, 1.1, '#C4F0EA'); cloud(c, 238, 36, 0.9, '#C4F0EA'); cloud(c, 150, 118, 0.7, '#C4F0EA');
      [[96, 330, 44, '#F2A2B8'], [136, 300, 40, '#E88BA8'], [172, 342, 38, '#F2A2B8'], [206, 312, 46, '#E88BA8']].forEach(function (q, i) { flat(c, R(q[0], q[1], q[2], GY - q[1]), q[3]); flat(c, R(q[0] - 2, q[1] - 5, q[2] + 4, 5), '#FBD3DA'); c.fillStyle = '#C96A92'; for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) c.fillRect(q[0] + 7 + k * 17, q[1] + 14 + r * 36, 9, 17); if (i % 2) { flat(c, R(q[0] + 8, q[1] - 20, 16, 15), '#7A5AA8'); } });
      house(c, -14, 168, 128, '#FFB52E', { cols: 3, shut: '#1F9C6A', parapet: true, balcony: [1], scars: [[14, 98]], pipe: true, seed: 1 }); house(c, 246, 206, 132, '#FF7E6B', { cols: 3, shut: '#2378C9', balcony: [0], scars: [[84, 200]], pipe: true, lit: -1, seed: 2, fh: 98 });
      saris(c, 2, 344, 104); flat(c, R(22, 142, 34, 10), '#D9861A'); flat(c, 'M24 104L54 104L58 142L20 142Z', '#4A3A8A'); flat(c, R(44, 104, 10, 38), '#38286E');
      wires(c, [[96, 150, 110], [118, 176, 126], [150, 196, 178]], '#6B2A62'); street(c, '#F2B8A0', '#8A5A86', '#FFE27A');
    },
    /* 2. 칼리지 스트리트: 헌책 노점과 트램 */
    para2: function (c) {
      flat(c, R(0, 0, W, 780), '#FFD05A'); dot(c, 182, 210, 104, '#FFDF86'); cloud(c, 210, 40, 1, '#FFE7A6'); cloud(c, 60, 92, 0.8, '#FFE7A6');
      flat(c, R(84, 190, 192, 330), '#E2603F'); flat(c, R(78, 180, 204, 12), '#FFE9C4'); flat(c, 'M130 180L180 146L230 180Z', '#FFE9C4'); flat(c, 'M146 177L180 154L214 177Z', '#E2603F'); for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { flat(c, arch(94 + k * 37, 206 + r * 88, 25, 62), '#FFE9C4'); flat(c, arch(98 + k * 37, 211 + r * 88, 17, 57), '#7A1F4E'); } for (let r = 1; r < 4; r++) flat(c, R(84, 192 + r * 88 - 8, 192, 5), '#FFE9C4');
      // 트램 (앞모습)
      flat(c, 'M136 362C136 344 224 344 224 362L228 506L132 506Z', '#2C6FD1'); flat(c, 'M136 400L224 400L226 446L134 446Z', '#FFF6E4'); [[141, 366], [170, 366], [199, 366]].forEach(function (q) { flat(c, R(q[0], q[1], 20, 28), '#5E1F4C'); flat(c, 'M' + q[0] + ' ' + (q[1] + 28) + 'l12 -28l8 0l0 6l-10 22Z', '#8E5A9A'); }); dot(c, 180, 464, 10, '#FFF3B0'); dot(c, 180, 464, 6, '#FFC21F'); flat(c, R(150, 346, 60, 10), '#FFC21F'); flat(c, R(126, 500, 108, 14), '#5E1F4C'); c.strokeStyle = '#6B2A62'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(180, 348); c.lineTo(168, 318); c.lineTo(192, 296); c.stroke();
      // 책 노점 양쪽
      const cols = ['#E5176F', '#1F7BE0', '#FFC21F', '#2FA84F', '#7A3FC9', '#FFFFFF', '#FF7A1A', '#0FA3A8']; [[-12, 128], [242, 130]].forEach(function (q, s) { flat(c, R(q[0], 330, q[1], 190), '#8A3F1E'); for (let r = 0; r < 4; r++) { flat(c, R(q[0] + 6, 340 + r * 45, q[1] - 12, 39), '#5E1F2E'); let x = q[0] + 9, i = r * 3 + s * 5; while (x < q[0] + q[1] - 14) { const w = 6 + (i * 7) % 6, h = 24 + (i * 11) % 12; flat(c, R(x, 340 + r * 45 + 39 - h, w, h), cols[i % 8]); flat(c, R(x, 340 + r * 45 + 45 - h, w, 3), 'rgba(90,11,69,.35)'); x += w + 0.8; i++; } } flat(c, 'M' + (q[0] - 8) + ' 330L' + (q[0] + 4) + ' 296L' + (q[0] + q[1] - 4) + ' 296L' + (q[0] + q[1] + 8) + ' 330Z', s ? '#2FA84F' : '#1F7BE0'); for (let i = 0; i < 4; i++) flat(c, 'M' + (q[0] + 10 + i * 32) + ' 296l14 0l5 34l-16 0Z', s ? '#259043' : '#1A66BF'); });
      [[6, 230, 58], [58, 196, 50], [-10, 180, 50], [36, 150, 46]].forEach(function (q, i) { blob(c, q[0], q[1], q[2], i % 2 ? '#2F9E5A' : '#23824C', i); }); flat(c, 'M20 250L36 250L40 340L14 340Z', '#7A3F22'); [[350, 224, 60], [306, 186, 48], [366, 170, 50]].forEach(function (q, i) { blob(c, q[0], q[1], q[2], i % 2 ? '#2F9E5A' : '#23824C', i + 4); }); flat(c, 'M322 250L336 250L342 330L316 330Z', '#7A3F22');
      wires(c, [[270, 300, 264], [286, 314, 282]], '#6B2A62'); street(c, '#F0A86C', '#9A5A6E', '#FFF0B0'); c.strokeStyle = '#D9C3D8'; c.lineWidth = 3; [GY + 66, GY + 84].forEach(function (y) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); });
    },
    /* 3. 강가(গঙ্গার ঘাট): 하우라 다리와 노을 */
    para3: function (c) {
      ['#FF6F7F', '#FF8A6E', '#FFA85E', '#FFC45C', '#FFDA74'].forEach(function (q, i) { flat(c, 'M0 ' + (i * 74 - 10) + 'C90 ' + (i * 74 - 24) + ' 250 ' + (i * 74 + 12) + ' 360 ' + (i * 74 - 6) + 'L360 780L0 780Z', q); });
      dot(c, 190, 336, 64, '#FFF0A0'); cloud(c, 30, 70, 1.2, '#FF8FA0'); cloud(c, 230, 112, 1.1, '#FFB08A'); cloud(c, 120, 30, 0.8, '#FF8FA0');
      // 다리: 두 탑과 캔틸레버 트러스
      const b = '#8E2F78', y0 = 372; c.strokeStyle = b; c.lineJoin = 'round'; const top = function (x) { const L = 96, Rr = 264; if (x < L) return y0 - 12 - (x + 60) / (L + 60) * 132; if (x > Rr) return y0 - 12 - (420 - x) / (420 - Rr) * 132; const u = (x - L) / (Rr - L); return y0 - 144 + Math.sin(u * Math.PI) * 88; };
      c.lineWidth = 6; c.beginPath(); for (let x = -10; x <= 370; x += 4) c[x === -10 ? 'moveTo' : 'lineTo'](x, top(x)); c.stroke(); c.lineWidth = 2.2; c.beginPath(); for (let x = -10, i = 0; x <= 370; x += 15, i++) { c.moveTo(x, top(x)); c.lineTo(x, y0); if (i % 2) { c.moveTo(x - 15, top(x - 15)); c.lineTo(x, y0); c.lineTo(x + 15, top(x + 15)); } } c.stroke(); flat(c, R(-5, y0 - 3, 370, 9), b); [96, 264].forEach(function (x) { flat(c, 'M' + (x - 8) + ' ' + (y0 + 34) + 'L' + (x - 5) + ' ' + (y0 - 154) + 'L' + (x + 5) + ' ' + (y0 - 154) + 'L' + (x + 8) + ' ' + (y0 + 34) + 'Z', '#76235F'); flat(c, R(x - 15, y0 + 22, 30, 22), '#76235F'); });
      flat(c, R(0, y0 + 30, W, 140), '#E8596B'); [[190, 416, 74], [186, 430, 58], [194, 444, 66], [188, 460, 42], [192, 476, 50]].forEach(function (q) { oval(c, q[0], q[1], q[2], 3.6, '#FFDA74'); }); [[40, 424, 40], [320, 434, 34], [70, 470, 44], [310, 484, 40], [20, 498, 30]].forEach(function (q) { oval(c, q[0], q[1], q[2], 2.6, '#FF8A7E'); });
      [[52, 446, 1], [300, 462, -0.9]].forEach(function (q) { at(c, q[0], q[1], q[2], Math.abs(q[2]), 0, function () { flat(c, 'M-34 0C-20 14 26 14 44 -8C30 -2 -20 -2 -34 0Z', '#5E1F4C'); flat(c, 'M-12 0C-12 -16 12 -16 14 -2Z', '#8A3F1E'); c.strokeStyle = '#5E1F4C'; c.lineWidth = 2; c.beginPath(); c.moveTo(28, -4); c.lineTo(34, -34); c.stroke(); dot(c, 26, -20, 3.4, '#5E1F4C'); flat(c, 'M22 -17L30 -17L31 -4L22 -4Z', '#5E1F4C'); }); });
      for (let i = 0; i < 4; i++) { flat(c, R(0, 494 + i * 9, W, 9), ['#F2C08A', '#DE9A68'][i % 2]); } flat(c, 'M-4 300L30 300L30 500L-4 500Z', '#FFD9A0'); flat(c, R(-8, 288, 44, 14), '#FFF0CC'); flat(c, arch(4, 330, 18, 60), '#C96A52'); flat(c, 'M334 316L364 316L364 500L334 500Z', '#FFD9A0'); flat(c, R(328, 304, 44, 14), '#FFF0CC');
      street(c, '#F2C08A', '#A34F6A', '#FFE27A'); brush(c, [120, 96, 128, 88, 134, 90, 138, 98], 2.6, '#8E2F78', 0.3); brush(c, [138, 98, 144, 90, 150, 90, 158, 97], 2.6, '#8E2F78', 0.3); brush(c, [220, 150, 226, 143, 232, 145, 235, 152], 2.2, '#8E2F78', 0.3); brush(c, [235, 152, 240, 145, 246, 145, 252, 151], 2.2, '#8E2F78', 0.3);
    },
    /* 4. 푸조의 밤: 조명 아치와 가설 장식문 (신상은 그리지 않는다) */
    para4: function (c) {
      flat(c, R(0, 0, W, 780), '#2B1F78'); flat(c, 'M0 300C80 250 280 250 360 300L360 780L0 780Z', '#4A2A96'); for (let i = 0; i < 46; i++) dot(c, (i * 97) % 360, (i * 53) % 230, 0.9 + (i % 3) * 0.5, i % 4 ? '#B9A9F5' : '#FFE27A');
      at(c, 58, 286, 1, null, 0, function () { c.strokeStyle = '#8E4AD9'; c.lineWidth = 3.4; c.beginPath(); c.arc(0, 0, 54, 0, TAU); c.stroke(); c.lineWidth = 1.8; for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + 0.15; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 54, Math.sin(a) * 54); c.stroke(); dot(c, Math.cos(a) * 54, Math.sin(a) * 54, 5.4, ['#FFC21F', '#FF5A8A', '#5AE0C0'][i % 3]); } flat(c, 'M-4 0L4 0L26 234L-26 234Z', '#6A35B0'); });
      const eave = function (x, y, w, h, a, b) { flat(c, 'M' + (x - w / 2) + ' ' + y + 'C' + (x - w * 0.3) + ' ' + (y - h) + ' ' + (x + w * 0.3) + ' ' + (y - h) + ' ' + (x + w / 2) + ' ' + y + 'C' + (x + w * 0.3) + ' ' + (y - h * 0.42) + ' ' + (x - w * 0.3) + ' ' + (y - h * 0.42) + ' ' + (x - w / 2) + ' ' + y + 'Z', a); for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t, px = u * u * u * (x - w / 2) + 3 * u * u * t * (x - w * 0.3) + 3 * u * t * t * (x + w * 0.3) + t * t * t * (x + w / 2), py = u * u * u * y + 3 * u * u * t * (y - h * 0.42) + 3 * u * t * t * (y - h * 0.42) + t * t * t * y; dot(c, px, py + 3, 3, i % 2 ? b : '#FFFFFF'); } };
      const gx = 214; flat(c, R(gx - 34, 176, 68, 70), '#E5176F'); eave(gx, 190, 116, 62, '#FFC21F', '#FF7AA8'); dot(c, gx, 140, 5, '#FFFFFF'); flat(c, 'M' + gx + ' 116L' + (gx + 16) + ' 122L' + gx + ' 128Z', '#5AE0C0'); flat(c, R(gx - 1, 114, 2, 26), '#FFFFFF'); for (let i = 0; i < 3; i++) flat(c, arch(gx - 27 + i * 20, 206, 14, 34), '#FFE27A');
      flat(c, 'M' + (gx - 78) + ' 520L' + (gx - 72) + ' 262L' + (gx + 72) + ' 262L' + (gx + 78) + ' 520Z', '#E3262E'); eave(gx, 276, 208, 78, '#FF7A1A', '#FFE27A'); flat(c, arch(gx - 45, 316, 90, 204), '#FFE9A8'); flat(c, arch(gx - 35, 328, 70, 192), '#FF9A2E'); flat(c, arch(gx - 23, 346, 46, 174), '#FFD35A');
      for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) / 9 * Math.PI; at(c, gx + Math.cos(a) * 57, 362 + Math.sin(a) * 57, 1, null, a + Math.PI / 2, function () { flat(c, 'M0 -10C6 -5 6 5 0 8C-6 5 -6 -5 0 -10Z', '#FFFFFF'); }); } [gx - 62, gx + 62].forEach(function (x) { for (let i = 0; i < 5; i++) flat(c, 'M' + x + ' ' + (326 + i * 38) + 'l9 13l-9 13l-9 -13Z', i % 2 ? '#FFC21F' : '#FFFFFF'); });
      [[-10, 380, 50], [34, 412, 46], [72, 396, 40], [300, 390, 40], [332, 414, 44]].forEach(function (q, i) { flat(c, R(q[0], q[1], q[2], GY - q[1]), i % 2 ? '#3A2488' : '#32207A'); for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) flat(c, R(q[0] + 8 + k * 17, q[1] + 12 + r * 30, 9, 13), (r + k + i) % 3 ? '#FFD35A' : '#6A4AC0'); });
      [[0, 210, 128], [284, 206, 80]].forEach(function (q) { for (let i = 0; i <= 14; i++) { const t = i / 14; dot(c, q[0] + q[2] * t, q[1] + Math.sin(t * Math.PI) * 26, 2.6, ['#FFE27A', '#FF7AA8', '#7AF0C8'][i % 3]); } });
      for (let i = 0; i < 22; i++) { const x = (i * 41 + 7) % 372 - 6, y = 500 + (i * 13) % 16, s = 0.9 + (i % 3) * 0.12; at(c, x, y, s, null, 0, function () { dot(c, 0, -13, 6, '#1E1458'); flat(c, 'M-10 14C-10 -2 -6 -6 0 -6C6 -6 10 -2 10 14Z', '#1E1458'); }); } [[30, 452, '#FF5A8A'], [40, 444, '#FFC21F'], [312, 448, '#5AE0C0'], [322, 456, '#FF7A1A']].forEach(function (q) { c.strokeStyle = '#B9A9F5'; c.lineWidth = 1; c.beginPath(); c.moveTo(q[0], q[1] + 10); c.lineTo(q[0] + 4, 490); c.stroke(); oval(c, q[0], q[1], 8, 10, q[2]); });
      street(c, '#7A3F9A', '#3A2070', '#FFC21F');
    }
  };

  /* ------------------------------ 노점 (340x300) ------------------------------ */
  const jar = function (c, x, y, col, lid) { cel(c, 'M' + (x - 12) + ' ' + (y - 26) + 'L' + (x + 12) + ' ' + (y - 26) + 'C' + (x + 15) + ' ' + (y - 20) + ' ' + (x + 14) + ' ' + y + ' ' + (x + 12) + ' ' + y + 'L' + (x - 12) + ' ' + y + 'C' + (x - 14) + ' ' + y + ' ' + (x - 15) + ' ' + (y - 20) + ' ' + (x - 12) + ' ' + (y - 26) + 'Z', '#D6F3F7', { sh: '#9FCBD9', w: 2.2, dx: 3, dy: 0 }); inside(c, R(x - 12, y - 19, 24, 18), function () { for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) oval(c, x - 9 + i * 6 + (r % 2) * 3, y - 4 - r * 5.4, 3.8, 3, i % 2 ? col : dark(col, 0.2)); }); cel(c, R(x - 13, y - 34, 26, 8), lid, { w: 2.2, dx: 3, dy: 2 }); };
  const S = {};
  const def = function (n, w, h, fn) { S[n] = { w: w, h: h, draw: fn }; };
  def('stall_back', 360, 300, function (c) {
    flat(c, R(44, 64, 268, 160), '#6E1450'); flat(c, R(44, 64, 268, 34), '#520C3E'); [[44, 136, 98], [230, 136, 82]].forEach(function (q) { flat(c, R(q[0], q[1], q[2], 7), '#A8562A'); flat(c, R(q[0], q[1] + 7, q[2], 3), '#3B0F2E'); });
    jar(c, 64, 136, '#E8A13A', C.sindoor); jar(c, 94, 136, '#FFF0D0', C.neel); jar(c, 122, 136, '#C2521E', C.sindoor); jar(c, 250, 136, '#FFD35A', C.sindoor); jar(c, 280, 136, '#8A3B12', C.neel);
    [[60, '#2FA84F'], [76, '#E5176F'], [286, '#1F7BE0'], [300, '#FF7A1A']].forEach(function (q, s) { for (let i = 0; i < 5; i++) { cel(c, R(q[0], 146 + i * 14, 12, 13), i % 2 ? q[1] : lite(q[1], 0.35), { w: 1.4, dx: 2, dy: 1 }); } });
    [[26, 306], [330, 302]].forEach(function (q) { cel(c, 'M' + (q[0] - 5) + ' 44L' + (q[0] + 5) + ' 44L' + (q[0] + 6) + ' 292L' + (q[0] - 6) + ' 292Z', '#E9B84A', { w: 2.6, dx: 3, dy: 0 }); [90, 140, 190, 240].forEach(function (y) { brush(c, [q[0] - 7, y, q[0] - 3, y + 4, q[0] + 3, y + 4, q[0] + 7, y], 3, '#A06A12', 0.6); }); });
  });
  /* 천막 색: 기본(파랑)과 줄무늬 3종, 무늬 3종(칸타 자수·알포나·축제 꽃줄). 줄무늬는 색 조합일 뿐 클럽 이름이나 문장은 쓰지 않는다 */
  const SKIN = { '': [C.tarp, '#1250B0', '#7FC0FF', null, null], _gm: ['#1F9A55', '#0E6A3A', '#7BE0A2', '#8E1B3A', '#5E0C24'], _rg: ['#E3262E', '#A30F2E', '#FF8A7A', '#FFC21F', '#D98A00'], _tx: ['#FFC21F', '#D98A00', '#FFF0A8', '#3B2A3E', '#1E1222'], _kn: ['#FFF1DC', '#E0BE8C', '#FFFFFF', null, null, kantha], _al: ['#C8381F', '#8A1E14', '#F07A58', null, null, alpona], _pj: ['#6A2BB0', '#431678', '#A66BE6', null, null, garlands] };
  // 무늬: y0 위쪽 가장자리, y1 물결 바로 위, n 물결 개수, x0·w 물결 한 칸
  function kantha(c, y0, y1, n, x0, w) {                // 칸타 자수: 붉고 푸른 바늘땀과 꽃
    c.save(); c.lineCap = 'round'; c.lineWidth = 2.6; for (let r = 0; r < 4; r++) { const y = y0 + (y1 - y0) * (r + 0.3) / 3.4; c.setLineDash([7, 6]); c.lineDashOffset = r * 6; c.strokeStyle = r % 2 ? '#1E4FC2' : '#D4213D'; c.beginPath(); c.moveTo(-10, y); c.lineTo(370, y); c.stroke(); } c.setLineDash([]); c.restore();
    for (let i = 0; i < n; i++) { const x = x0 + w * (i + 0.5), y = (y0 + y1) / 2 + 2; dot(c, x, y, 10.5, '#FFF1DC'); for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 1.57; oval(c, x + Math.cos(a) * 5.4, y + Math.sin(a) * 5.4, 4.2, 3.2, i % 2 ? '#D4213D' : '#1E4FC2', a); } dot(c, x, y, 2.8, '#FFC21F'); }
  }
  function alpona(c, y0, y1, n, x0, w) {                // 알포나: 쌀가루로 그리는 흰 무늬
    const col = '#FFF6E8'; for (let i = 0; i < n; i++) { const x = x0 + w * (i + 0.5), y = y0 + (y1 - y0) * 0.62; for (let k = -2; k <= 2; k++) { c.save(); c.translate(x, y); c.rotate(k * 0.52); oval(c, 0, -9.5, 3.4, 8.6, col, 0); c.restore(); } oval(c, x, y + 2.4, 9.5, 2.6, col, 0); dot(c, x, y + 9, 1.9, col); if (i) { const q = x - w / 2; dot(c, q, y - 6, 2, col); dot(c, q, y + 1, 1.6, col); } }
    c.lineWidth = 2.4; c.strokeStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const x = x0 + w * i; c.moveTo(x + 3, y1 + 3); c.quadraticCurveTo(x + w / 2, y1 + 17, x + w - 3, y1 + 3); } c.stroke(); flat(c, R(-10, y0 - 1, 380, 2.4), col);
  }
  function garlands(c, y0, y1, n, x0, w) {              // 축제 꽃줄: 늘어진 금잔화와 금색 단
    flat(c, R(-10, y1 - 5, 380, 4), '#FFC21F'); for (let i = 0; i < n; i++) { const a = x0 + w * i, m = 8; for (let k = 0; k <= m; k++) { const t = k / m, x = a + w * t, y = y0 + 4 + Math.sin(t * Math.PI) * (y1 - y0) * 0.52; dot(c, x + 0.7, y + 1, 4.3, '#3B0F2E'); dot(c, x, y, 3.5, k % 2 ? '#FF7A1A' : '#FFC21F'); } }
    for (let i = 0; i < n; i++) { const x = x0 + w * (i + 0.5); dot(c, x, y1 + 8, 4.2, '#FFC21F'); dot(c, x, y1 + 8, 2, '#E3262E'); }
  }
  const roofD = 'M2 56L36 14C120 4 240 2 322 10L358 54C352 66 346 70 340 62C330 78 318 78 310 66C298 84 282 84 272 70C258 88 242 88 230 72C216 90 200 90 188 74C174 90 158 90 146 74C132 90 116 90 104 72C92 86 76 86 64 70C52 82 38 80 30 66C20 74 8 70 2 56Z';
  Object.keys(SKIN).forEach(function (k) {
    const q0 = SKIN[k];
    def('stall_roof' + k, 360, 110, function (c) {      // 방수포 지붕
      line(c, 'M4 60L-6 104M356 58L366 102', 2.4, '#8A5A12'); cel(c, roofD, q0[0], { sh: q0[1], w: 3.2, dx: 3, dy: 13 });
      inside(c, roofD, function () {
        const L = [[-10, -20], [60, 40], [118, 104], [180, 180], [242, 256], [300, 330], [370, 390]];
        if (q0[3]) for (let i = 1; i < 6; i += 2) { const a = L[i], b = L[i + 1]; flat(c, 'M' + a[0] + ' 0L' + b[0] + ' 0L' + b[1] + ' 96L' + a[1] + ' 96Z', q0[4]); flat(c, 'M' + a[0] + ' 0L' + b[0] + ' 0L' + (b[1] - (b[1] - b[0]) * 0.18) + ' 60C' + (b[1] - 10) + ' 72 ' + (a[1] + 10) + ' 72 ' + (a[1] - (a[1] - a[0]) * 0.18) + ' 60Z', q0[3]); }
        [[60, 40], [118, 104], [180, 180], [242, 256], [300, 330]].forEach(function (q) { brush(c, [q[0], 6, q[0] - 2 + (q[1] - q[0]) * 0.3, 30, q[1] - 6, 50, q[1] - 4, 74], 3.4, q0[3] ? INK : q0[1], 0.2); }); brush(c, [44, 22, 90, 14, 130, 14, 170, 13], 5, q0[2], 0.2);
        if (q0[5]) q0[5](c, 15, 58, 8, 0, 45); else if (!q0[3]) at(c, 268, 40, 1, 1, -0.14, function () { flat(c, R(-20, -14, 40, 28), '#FFB52E'); c.setLineDash([4, 3]); c.strokeStyle = '#8A3F0E'; c.lineWidth = 2; c.strokeRect(-17, -11, 34, 22); c.setLineDash([]); });
      });
    });
    def('awning' + k, 360, 112, function (c) {          // 노점 안에서 본 천막 끝자락
      let d = 'M-10 -10L370 -10L370 78'; for (let i = 0; i < 9; i++) { const x = 370 - i * 42.2; d += 'C' + (x - 8) + ' ' + (100 + (i % 2) * 4) + ' ' + (x - 34) + ' ' + (100 + (i % 2) * 4) + ' ' + (x - 42.2) + ' 78'; } d += 'Z';
      cel(c, d, q0[0], { sh: q0[1], w: 3.2, dx: 2, dy: 9 });
      inside(c, d, function () {
        if (q0[3]) for (let i = 0; i < 9; i += 2) { const x = 370 - i * 42.2; flat(c, R(x - 42.2, -10, 42.2, 124), q0[4]); flat(c, 'M' + (x - 42.2) + ' -10L' + x + ' -10L' + x + ' 69C' + (x - 8) + ' 91 ' + (x - 34) + ' 91 ' + (x - 42.2) + ' 69Z', q0[3]); }
        for (let i = 0; i < 9; i++) { const x = 370 - i * 42.2; brush(c, [x - 1, -6, x + 3, 24, x - 3, 50, x, 78], 3.4, q0[3] ? INK : q0[1], 0.25); } flat(c, R(0, 66, 360, 3), q0[2]);
        if (q0[5]) q0[5](c, 8, 66, 9, 370 - 42.2 * 9, 42.2); else if (!q0[3]) at(c, 304, 58, 1, 1, 0.1, function () { flat(c, R(-13, -9, 26, 18), '#FFB52E'); c.setLineDash([3, 3]); c.strokeStyle = '#8A3F0E'; c.lineWidth = 1.6; c.strokeRect(-10.5, -6.5, 21, 13); c.setLineDash([]); });
      });
    });
  });
  def('stall_front', 360, 130, function (c) {
    const F = 'M14 32L346 32L338 122L22 122Z'; cel(c, F, C.rani, { sh: '#A00A52', w: 3.2, dx: 9, dy: 3 });
    inside(c, F, function () { flat(c, R(0, 32, 360, 9), '#FFFFFF'); for (let i = 0; i < 30; i++) flat(c, 'M' + (6 + i * 12) + ' 32l12 0l-6 9Z', C.neel); flat(c, R(0, 108, 360, 14), C.haldi); for (let i = 0; i < 24; i++) flat(c, 'M' + (4 + i * 15.4) + ' 122a7.6 7.6 0 0 1 15.2 0Z', C.sindoor); });
    [74, 286].forEach(function (x) { at(c, x, 82, 1, null, 0, function () { [[-0.95, C.haldi], [0.95, C.haldi], [-0.48, '#FFFFFF'], [0.48, '#FFFFFF'], [0, C.haldi]].forEach(function (q) { at(c, 0, 14, 1, null, q[0], function () { cel(c, 'M0 0C-11 -12 -8 -28 0 -34C8 -28 11 -12 0 0Z', q[1], { w: 1.8, dx: 3, dy: 2 }); }); }); brush(c, [-30, 16, -14, 22, 14, 22, 30, 16], 5, C.tota, 0.2); }); });
    cel(c, 'M6 18L354 18L352 34L8 34Z', '#C9732A', { w: 3, dx: 0, dy: 5 }); [[40, 92], [150, 230], [280, 330]].forEach(function (q) { brush(c, [q[0], 25, q[0] + 16, 23, q[1] - 16, 27, q[1], 25], 2.2, '#8A3F0E', 0.3); });
  });
  def('cups', 86, 66, function (c) { const cup = function (x, y) { at(c, x, y, 0.27, null, 0, function () { c.translate(-50, -96); T.chai0.draw(c); }); }; [14, 34, 54, 74].forEach(function (x) { cup(x, 64); }); [24, 44, 64].forEach(function (x) { cup(x, 45); }); [34, 54].forEach(function (x) { cup(x, 26); }); });
  def('stand', 100, 116, function (c) { // 등나무 받침(মোড়া) 위 푸치카 바구니
    const M = 'M22 72L80 72L64 92L84 114L18 114L38 92Z'; cel(c, M, '#D9962F', { sh: '#94540F', w: 2.8, dx: 5, dy: 2 }); inside(c, M, function () { c.strokeStyle = '#94540F'; c.lineWidth = 2; for (let i = -4; i < 14; i++) { c.beginPath(); c.moveTo(i * 9, 72); c.lineTo(i * 9 + 40, 114); c.moveTo(i * 9 + 40, 72); c.lineTo(i * 9, 114); c.stroke(); } }); at(c, -2, -8, 0.64, null, 0, function () { T.st_puchka.draw(c); });
  });

  /* ------------------------------ 간판 0~3단계 (글자 자리는 비워 둔다) ------------------------------ */
  def('sign0', 300, 90, function (c) { line(c, 'M96 20L90 90M206 16L212 90', 5, INK); line(c, 'M96 20L90 90M206 16L212 90', 2, '#8A5A12'); at(c, 150, 48, 1, 1, -0.035, function () { cel(c, 'M-86 -24L84 -28L88 22L-84 26Z', '#D9A25A', { sh: '#A8702A', w: 3, dx: 5, dy: 4 }); brush(c, [-80, -6, -30, -10, 30, -2, 80, -8], 2.4, '#A8702A', 0.3); brush(c, [-80, 12, -30, 8, 40, 14, 82, 10], 2.4, '#A8702A', 0.3); [[-76, -16], [76, -20], [80, 14], [-76, 18]].forEach(function (q) { dot(c, q[0], q[1], 2.6, INK); }); }); });
  def('sign1', 300, 90, function (c) { line(c, 'M84 20L80 90M216 20L220 90', 6, INK); line(c, 'M84 20L80 90M216 20L220 90', 2.6, '#8A5A12'); cel(c, 'M42 12L258 10L260 70L40 72Z', C.sindoor, { sh: '#9A0B30', w: 3.2, dx: 5, dy: 4 }); line(c, 'M50 19L250 17L252 63L48 65Z', 3, C.haldi); });
  def('sign2', 300, 90, function (c) { line(c, 'M70 40L66 90M230 40L234 90', 7, INK); line(c, 'M70 40L66 90M230 40L234 90', 3, C.haldi); cel(c, 'M26 26C26 14 40 12 52 12L248 12C260 12 274 14 274 26L280 44L274 62C274 72 260 76 248 76L52 76C40 76 26 72 26 62L20 44Z', C.sindoor, { sh: '#9A0B30', w: 3.4, dx: 5, dy: 4 }); cel(c, 'M46 20L254 20L260 44L254 68L46 68L40 44Z', C.haldi, { sh: '#E88A00', w: 2, dx: 4, dy: 3 }); [[34, 44], [266, 44]].forEach(function (q) { genda(c, q[0], q[1], 13, '#FFFFFF', '#FFC9DC'); }); });
  def('sign3', 300, 104, function (c) {
    line(c, 'M60 50L56 104M240 50L244 104', 8, INK); line(c, 'M60 50L56 104M240 50L244 104', 3.6, C.haldi); for (let i = -3; i <= 3; i++) at(c, 150 + i * 22, 30 + Math.abs(i) * 3.6, 1, null, i * 0.2, function () { cel(c, 'M0 8C-13 -4 -9 -22 0 -28C9 -22 13 -4 0 8Z', i % 2 ? '#0FA3A8' : '#2FA84F', { w: 2.4, dx: 3, dy: 2 }); dot(c, 0, -13, 5, C.haldi); dot(c, 0, -13, 2.6, C.neel); });
    cel(c, 'M14 42C14 26 30 26 44 26L256 26C270 26 286 26 286 42L294 58L286 76C286 90 270 92 256 92L44 92C30 92 14 90 14 76L6 58Z', C.begun, { sh: '#4A1F96', w: 3.6, dx: 5, dy: 4 }); cel(c, 'M40 34L260 34L268 58L260 84L40 84L32 58Z', C.haldi, { sh: '#E88A00', w: 2.2, dx: 4, dy: 3 }); [[22, 58], [278, 58]].forEach(function (q) { genda(c, q[0], q[1], 14, C.genda, '#FFE27A'); });
  });

  /* ------------------------------ 좌석 ------------------------------ */
  def('stool', 50, 44, function (c) { line(c, 'M12 16L8 42M38 16L42 42M25 16L25 40', 6, INK); line(c, 'M12 16L8 42M38 16L42 42', 2.4, C.wood); cel(c, 'M4 8L46 8L44 18L6 18Z', '#C9732A', { w: 2.6, dx: 2, dy: 3 }); });
  def('bench', 130, 46, function (c) { [18, 108].forEach(function (x) { cel(c, 'M' + (x - 5) + ' 14L' + (x + 5) + ' 14L' + (x + 8) + ' 44L' + (x - 6) + ' 44Z', '#8A4416', { w: 2.4, dx: 2, dy: 0 }); }); cel(c, 'M2 4L128 4L126 17L4 17Z', '#C9732A', { w: 2.8, dx: 2, dy: 5 }); brush(c, [12, 10, 40, 8, 80, 12, 118, 9], 2, '#8A3F0E', 0.3); });
  def('umbrella', 130, 170, function (c) { line(c, 'M64 30L68 168', 8, INK); line(c, 'M64 30L68 168', 3.6, '#E8EEF5'); const D = 'M2 62C8 22 40 6 64 6C92 6 122 24 128 60C118 52 106 52 98 62C88 52 74 52 66 62C56 52 42 52 34 62C24 52 12 54 2 62Z'; cel(c, D, C.genda, { w: 3, dx: 6, dy: 4 }); inside(c, D, function () { flat(c, 'M64 0C44 20 36 44 34 70L66 70C66 40 66 20 64 0Z', '#FFFFFF'); flat(c, 'M64 0C88 20 98 44 98 70L132 70L128 30Z', '#FFFFFF'); }); cel(c, ovalD(64, 6, 4, 5), C.haldi, { w: 2, dx: 1, dy: 1 }); });
  def('carrom', 96, 60, function (c) { line(c, 'M20 26L14 58M76 26L82 58', 6, INK); line(c, 'M20 26L14 58M76 26L82 58', 2.4, C.wood); cel(c, 'M16 6L80 6L94 28L2 28Z', '#8A3F1E', { w: 2.8, dx: 0, dy: 4 }); flat(c, 'M22 10L74 10L84 24L12 24Z', '#F6CC7A'); [[40, 14, C.sindoor], [48, 18, INK], [56, 15, '#FFFFFF'], [34, 20, '#FFFFFF'], [62, 20, INK], [47, 13, '#FFFFFF']].forEach(function (q) { oval(c, q[0], q[1], 3.6, 2.2, INK); oval(c, q[0], q[1] - 0.8, 3, 1.8, q[2]); }); });
  def('lantern', 44, 70, function (c) { line(c, 'M21 0L21 16', 2.4, INK); cel(c, 'M12 16L30 16L38 36L30 56L12 56L4 36Z', '#FF5A6E', { sh: '#C21A4A', w: 2.6, dx: 5, dy: 3 }); inside(c, 'M12 16L30 16L38 36L30 56L12 56L4 36Z', function () { flat(c, 'M14 16L18 16L14 36L18 56L14 56L8 36Z', C.haldi); flat(c, 'M25 16L28 16L33 36L28 56L24 56L29 36Z', C.haldi); }); [14, 21, 28].forEach(function (x) { line(c, 'M' + x + ' 57L' + x + ' 67', 2, C.haldi); }); });
  def('bulb', 24, 34, function (c) { cel(c, R(7, 2, 9, 8), '#4A3A66', { w: 1.8, flat: true }); cel(c, ovalD(11.5, 19, 9, 10), '#FFE98A', { sh: '#FFB52E', w: 2.2, dx: 2, dy: 3 }); brush(c, [7, 18, 7, 14, 9, 12, 12, 12], 2.4, '#FFFFFF', 0.3); });

  /* ------------------------------ 조리대 · 셔터 ------------------------------ */
  def('tray0', 128, 58, function (c) { tray(c, C.haldi, C.sindoor); }); def('tray1', 128, 58, function (c) { tray(c, '#5AE0C0', C.neel); }); def('tray2', 128, 58, function (c) { tray(c, '#FFFFFF', C.rani); });
  function tray(c, a, b) { cel(c, ovalD(63, 29, 60, 24), b, { w: 3, dx: 0, dy: 5 }); oval(c, 63, 27, 50, 18.5, a); for (let i = 0; i < 16; i++) { const t = i * TAU / 16; oval(c, 63 + Math.cos(t) * 54, 28 + Math.sin(t) * 20.6, 3.6, 2.4, '#FFFFFF'); } }
  def('shutter', 360, 780, function (c) {              // 말아 내리는 철문. 물결골 + 손그림 찻잔 광고
    flat(c, R(0, 0, 360, 780), '#0F8F7E'); for (let y = 0; y < 780; y += 26) { flat(c, R(0, y, 360, 5), '#0A6B62'); flat(c, R(0, y + 5, 360, 4), '#3FBFA6'); }
    at(c, 180, 560, 1, null, 0, function () { c.globalAlpha = 0.95; for (let i = 0; i < 20; i++) at(c, 0, 0, 1, null, i * TAU / 20, function () { flat(c, 'M-10 -86L10 -86L22 -190L-22 -190Z', i % 2 ? '#FFC21F' : '#FF7A1A'); }); dot(c, 0, 0, 92, '#E3262E'); dot(c, 0, 0, 82, '#FFF6E4'); at(c, 0, 4, 1.24, null, 0, function () { c.translate(-50, -54); T.chai0.draw(c); }); for (let i = 0; i < 26; i++) { const a = i * TAU / 26; dot(c, Math.cos(a) * 87, Math.sin(a) * 87, 2.8, '#FFE27A'); } c.globalAlpha = 1; });
    for (let y = 0; y < 780; y += 26) { c.fillStyle = 'rgba(59,15,46,.2)'; c.fillRect(0, y, 360, 3.4); } [[30, 90], [300, 220], [60, 340], [280, 700]].forEach(function (q) { flat(c, 'M' + q[0] + ' ' + q[1] + 'l10 0l2 26l-6 20l-5 -16Z', 'rgba(168,74,30,.5)'); });
    cel(c, R(-4, 758, 368, 20), '#6D7F95', { w: 3, dx: 0, dy: 6 }); cel(c, R(150, 750, 60, 14), '#EAF1F7', { sh: '#8C9DB8', w: 2.8, dx: 2, dy: 3 });
  });

  def('counter', 360, 212, function (c) {              // 조리대: 나무 턱, 붉은 시멘트 상판, 알포나 무늬 앞단
    flat(c, R(-10, 10, 380, 210), '#B5383C'); flat(c, R(-10, 10, 380, 22), '#8E2438'); [[20, 60, 70], [150, 90, 90], [260, 54, 80], [60, 130, 110], [230, 138, 90]].forEach(function (q) { brush(c, [q[0], q[1], q[0] + q[2] * 0.3, q[1] - 4, q[0] + q[2] * 0.7, q[1] + 3, q[0] + q[2], q[1]], 5, '#C74B48', 0.2); });
    [120, 240].forEach(function (x) { for (let i = 0; i < 9; i++) { oval(c, x, 40 + i * 14, 2.6, 4.4, '#F3C9BC'); } });
    cel(c, 'M-10 2L370 2L370 18L-10 18Z', '#D9843A', { w: 3, dx: 0, dy: 6 }); [[10, 90], [120, 220], [250, 340]].forEach(function (q) { brush(c, [q[0], 9, q[0] + 20, 7, q[1] - 20, 11, q[1], 9], 2.2, '#9A4A12', 0.3); });
    cel(c, 'M-10 166L370 166L370 222L-10 222Z', '#7A1B4F', { w: 3, flat: true }); c.lineCap = 'round'; for (let i = 0; i < 13; i++) { const x = 8 + i * 29; c.strokeStyle = '#FFE9F2'; c.lineWidth = 2.2; c.beginPath(); c.arc(x, 206, 10, Math.PI, 0); c.stroke(); dot(c, x, 204, 2.4, '#FFE9F2'); dot(c, x + 14.5, 199, 1.8, '#FFE9F2'); } flat(c, R(-10, 168, 380, 2.4), '#E5176F');
  });
  [['tag0', C.haldi, '#E88A00'], ['tag1', '#5AE0C0', '#1FA08A'], ['tag2', '#FFFFFF', '#CFC0DE']].forEach(function (q, i) { def(q[0], 112, 34, function (c) { cel(c, ['M8 5C40 2 76 6 104 4C108 12 107 22 105 29C72 32 40 27 7 30C3 22 4 12 8 5Z', 'M7 6C40 3 74 3 105 6C108 14 107 22 104 29C74 31 40 29 8 29C4 22 4 13 7 6Z', 'M8 4C38 6 76 2 104 5C107 12 108 22 105 30C74 28 40 32 7 29C4 21 4 12 8 4Z'][i], q[1], { sh: q[2], w: 2.6, dx: 0, dy: 4 }); dot(c, 13, 16, 2, INK); dot(c, 98, 16, 2, INK); }); });

  /* ------------------------------ 화면 틀(9분할) ------------------------------ */
  function slab(c, w, h, col, lip) {                     // 도톰한 손그림 버튼
    const D = 'M16 5C40 3 ' + (w - 40) + ' 6 ' + (w - 17) + ' 5C' + (w - 7) + ' 5 ' + (w - 5) + ' 13 ' + (w - 5) + ' 20C' + (w - 6) + ' ' + (h * 0.5) + ' ' + (w - 4) + ' ' + (h - 34) + ' ' + (w - 6) + ' ' + (h - 21) + 'C' + (w - 7) + ' ' + (h - 10) + ' ' + (w - 14) + ' ' + (h - 8) + ' ' + (w - 24) + ' ' + (h - 8) + 'C' + (w - 60) + ' ' + (h - 6) + ' 50 ' + (h - 9) + ' 22 ' + (h - 8) + 'C10 ' + (h - 8) + ' 6 ' + (h - 14) + ' 6 ' + (h - 24) + 'C4 ' + (h * 0.5) + ' 6 30 5 18C5 10 8 5 16 5Z';
    cel(c, D, lip, { w: 3.2, flat: true }); inside(c, D, function () { c.save(); c.translate(0, -9); c.fillStyle = col; c.fill(K.P(D)); c.restore(); flat(c, D, 'rgba(0,0,0,0)'); brush(c, [16, 13, w * 0.3, 10, w * 0.5, 10, w * 0.8, 12], 4, lite(col, 0.62), 0.2); });
  }
  [['btn_red', C.sindoor, '#8E0B2C'], ['btn_yellow', C.haldi, '#D97400'], ['btn_green', '#2FB457', '#14703A'], ['btn_white', '#FFFFFF', '#BFB0D6'], ['btn_pink', C.rani, '#8E0A4C'], ['btn_blue', C.tarp, '#1250B0'], ['btn_grey', '#B9A9C6', '#8A7A9C']].forEach(function (q) { def(q[0], 120, 84, function (c) { slab(c, 120, 84, q[1], q[2]); }); });
  // 로비의 큰 "시작" 버튼: 콜카타 트럭·버스 뒤판 그림처럼 물결 테두리와 연꽃을 그려 넣은 판
  def('btn_play', 264, 96, function (c) {
    const D = 'M20 6C90 3 176 7 244 5C254 6 259 13 258 24C260 40 257 56 259 70C258 82 252 88 242 88C170 91 92 86 22 89C10 88 5 82 6 70C3 54 7 38 5 24C5 13 9 7 20 6Z';
    cel(c, D, '#8E0B2C', { w: 3.6, flat: true });
    inside(c, D, function () {
      c.save(); c.translate(0, -10); flat(c, D, C.haldi); c.restore();
      for (let i = 0; i < 17; i++) { const x = 6 + i * 15.8; dot(c, x, 3, 8.6, C.tarp); dot(c, x, 81, 8.6, C.tarp); dot(c, x, 3, 4.2, '#FFFFFF'); dot(c, x, 81, 4.2, '#FFFFFF'); }   // 물결 테두리
      flat(c, 'M34 15C100 12 170 15 230 14C240 15 244 22 243 31C245 41 243 51 244 58C243 67 238 71 229 71C164 73 98 69 35 72C24 71 20 66 21 57C19 48 21 40 20 30C20 20 25 15 34 15Z', INK);
      flat(c, 'M36 18C100 15 170 18 228 17C237 18 240 23 240 31C241 41 240 51 240 57C239 65 235 68 227 68C164 70 98 66 37 69C28 68 24 64 24 56C23 48 24 40 24 31C24 22 28 18 36 18Z', C.sindoor);
      brush(c, [48, 24, 90, 21, 160, 21, 214, 23], 4, '#FF7A6A', 0.2);
    });
    [[24, 43, 1], [240, 43, -1]].forEach(function (q) { at(c, q[0], q[1], q[2] * 1, 1, 0, function () { [[-58, '#FFFFFF'], [58, '#FFFFFF'], [-30, '#FFD9E8'], [30, '#FFD9E8'], [0, '#FFFFFF']].forEach(function (r) { c.save(); c.rotate(r[0] * Math.PI / 180 + Math.PI / 2); cel(c, 'M0 4C-9 -4 -8 -16 0 -25C8 -16 9 -4 0 4Z', r[1], { sh: '#F58BB4', w: 1.8, dx: 1.6, dy: 1.4 }); c.restore(); }); genda(c, 0, 0, 9, C.genda, '#FFE27A'); }); });   // 양 끝 연꽃
  });
  function label(c, a, b, d) {                           // 인도 성냥갑 라벨풍 판
    const D = 'M18 6C80 3 160 8 222 6C232 7 235 12 234 20C237 80 232 160 234 220C234 230 229 235 220 234C160 237 80 231 20 234C10 234 6 229 6 220C3 160 8 80 6 18C7 10 10 6 18 6Z';
    cel(c, D, a, { w: 3.6, flat: true }); inside(c, D, function () { c.fillStyle = b; for (let i = 0; i < 12; i++) { const p = 20 + i * 18.2; [[p, 15], [p, 225], [15, p], [225, p]].forEach(function (q) { dot(c, q[0], q[1], 6.2, b); }); } flat(c, 'M22 22L218 22L218 218L22 218Z', d); c.strokeStyle = b; c.lineWidth = 2.4; c.strokeRect(27, 27, 186, 186); });
    [[22, 22], [218, 22], [22, 218], [218, 218]].forEach(function (q) { genda(c, q[0], q[1], 13, C.genda, '#FFE27A'); });
  }
  def('panel', 240, 240, function (c) { label(c, C.sindoor, C.haldi, '#FFD84A'); }); def('panel_pink', 240, 240, function (c) { label(c, C.neel, '#FFFFFF', '#FF8FB4'); });
  def('plate', 96, 60, function (c) { const D = 'M22 5C40 3 60 6 74 5C88 6 92 16 91 30C92 44 86 54 74 54C56 56 40 53 22 54C8 53 4 42 5 30C4 14 10 6 22 5Z'; cel(c, D, '#4A1240', { w: 2.6, ink: '#2B0820', flat: true }); line(c, 'M22 10C40 8 60 11 73 10C84 11 86 20 86 30C86 41 82 49 73 49C56 51 40 48 23 49C12 48 10 40 10 30C10 18 13 11 22 10Z', 2.2, '#FFB52E'); });
  def('ticket', 240, 130, function (c) {                 // 전차표
    let d = 'M8 8L232 8'; for (let i = 0; i < 8; i++) d += 'A7 7 0 0 0 232 ' + (22 + i * 14); d += 'L8 122'; for (let i = 0; i < 8; i++) d += 'A7 7 0 0 0 8 ' + (106 - i * 14); d += 'Z'; cel(c, d, '#FFFFFF', { sh: '#D9CFE8', w: 3, dx: 0, dy: 5 }); line(c, 'M22 18L218 18L218 110L22 110Z', 2, '#E5176F');
  });
  def('ribbon', 200, 60, function (c) { cel(c, 'M4 16L36 14L36 52L4 56L16 36Z', '#9A0B30', { w: 3, dx: 3, dy: 2 }); cel(c, 'M196 16L164 14L164 52L196 56L184 36Z', '#9A0B30', { w: 3, dx: 3, dy: 2 }); cel(c, 'M22 8C70 2 130 2 178 8L178 44C130 38 70 38 22 44Z', C.sindoor, { w: 3.2, dx: 4, dy: 4 }); });

  KA.places = { bg: B, parts: S, W: W, H: 780, GY: GY };
})(window.KA = window.KA || {});
