/* ink.js — 붓선과 구아슈 채색 도구. 모든 그림이 이 도구만 쓴다.
 * cel()  : 면 채색. 오른쪽 아래로 갈수록 굵어지는 외곽선 + 한 단계 어두운 그늘 (평면 2톤, 그라데이션 없음)
 * brush(): 양 끝이 가늘고 가운데가 굵은 붓선 (칼리가트 민화의 선) */
(function (KA) {
  'use strict';
  const INK = '#3B0F2E', TAU = Math.PI * 2, pc = new Map();
  const P = function (d) { if (typeof d !== 'string') return d; let p = pc.get(d); if (!p) { p = new Path2D(d); pc.set(d, p); } return p; };
  const hx = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  const mix = function (a, b, t) { const A = hx(a), B = hx(b); return '#' + A.map(function (v, i) { return Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0'); }).join(''); };
  const dark = function (c, t) { return mix(c, '#5A0B45', t == null ? 0.3 : t); };
  const lite = function (c, t) { return mix(c, '#FFF3C9', t == null ? 0.4 : t); };

  function cel(c, d, fill, o) {
    o = o || {}; const p = P(d), w = o.w == null ? 2.4 : o.w, ink = o.ink || INK;
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (w) {
      c.strokeStyle = ink; c.lineWidth = w * 1.7; c.stroke(p);
      c.save(); c.translate(w * 0.62, w * 0.85); c.lineWidth = w * 1.9; c.stroke(p); c.restore();
    }
    if (o.flat) { c.fillStyle = fill; c.fill(p); return; }
    c.fillStyle = o.sh || dark(fill); c.fill(p);
    c.save(); c.clip(p); c.translate(-(o.dx == null ? 5 : o.dx), -(o.dy == null ? 4 : o.dy)); c.fillStyle = fill; c.fill(p); c.restore();
  }
  const flat = function (c, d, fill) { c.fillStyle = fill; c.fill(P(d)); };
  function inside(c, d, fn) { c.save(); c.clip(P(d)); fn(); c.restore(); }
  function dot(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); }
  function oval(c, x, y, rx, ry, col, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fillStyle = col; c.fill(); }
  const ovalD = function (x, y, rx, ry) { return 'M' + (x - rx) + ' ' + y + 'A' + rx + ' ' + ry + ' 0 1 1 ' + (x + rx) + ' ' + y + 'A' + rx + ' ' + ry + ' 0 1 1 ' + (x - rx) + ' ' + y + 'Z'; };

  // 붓선: 3차 베지어를 따라 폭이 변하는 다각형. tip = 끝 굵기 비율, bias = 가장 굵은 위치(0~1)
  function brush(c, q, w, col, tip, bias) {
    const n = 18, L = [], R = []; tip = tip == null ? 0.18 : tip; bias = bias || 0.5; const pw = Math.log(0.5) / Math.log(bias);
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const x = u * u * u * q[0] + 3 * u * u * t * q[2] + 3 * u * t * t * q[4] + t * t * t * q[6], y = u * u * u * q[1] + 3 * u * u * t * q[3] + 3 * u * t * t * q[5] + t * t * t * q[7];
      let dx = 3 * u * u * (q[2] - q[0]) + 6 * u * t * (q[4] - q[2]) + 3 * t * t * (q[6] - q[4]), dy = 3 * u * u * (q[3] - q[1]) + 6 * u * t * (q[5] - q[3]) + 3 * t * t * (q[7] - q[5]);
      const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const h = w / 2 * (tip + (1 - tip) * Math.pow(Math.sin(Math.PI * Math.pow(t, pw)), 0.75));
      L.push([x - dy * h, y + dx * h]); R.push([x + dy * h, y - dx * h]);
    }
    c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (let i = 1; i <= n; i++) c.lineTo(L[i][0], L[i][1]); for (let i = n; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath();
    c.fillStyle = col || INK; c.fill();
  }
  function at(c, x, y, sx, sy, rot, fn) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(sx, sy == null ? sx : sy); fn(); c.restore(); }

  KA.ink = { INK: INK, P: P, mix: mix, dark: dark, lite: lite, cel: cel, flat: flat, inside: inside, dot: dot, oval: oval, ovalD: ovalD, brush: brush, at: at, TAU: TAU };
})(window.KA = window.KA || {});
