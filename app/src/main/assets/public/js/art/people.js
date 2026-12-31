/* people.js — 손님 10명. 200x240 상자 안에 몸(body)과 머리(head, 표정 5종)를 따로 그린다.
 * 눈은 칼리가트 그림의 '포톨 첼라'(পটলচেরা, 갸름한 아몬드 눈), 나머지는 만화처럼 단순하게. */
(function (KA) {
  'use strict';
  const K = KA.ink, INK = K.INK, cel = K.cel, flat = K.flat, brush = K.brush, dot = K.dot, oval = K.oval, inside = K.inside, at = K.at, mix = K.mix, dark = K.dark;
  const HAIR = '#2B0B26', HAIR2 = '#6B3358', WHITE = '#FFFAF2', GOLD = '#FFC21F', RED = '#E3262E';
  const HEAD = {
    egg:   'M100 44C134 44 151 70 150 100C149 133 126 157 100 157C74 157 51 133 50 100C49 70 66 44 100 44Z',
    round: 'M100 48C141 48 159 76 158 106C157 139 132 158 100 158C68 158 43 139 42 106C41 76 59 48 100 48Z',
    long:  'M100 40C131 40 147 64 147 97C147 134 126 162 100 162C74 162 53 134 53 97C53 64 69 40 100 40Z',
    wide:  'M100 50C142 48 160 76 164 108C168 144 138 166 100 166C62 166 32 144 36 108C40 76 58 48 100 50Z',
    jaw:   'M100 44C136 44 152 66 152 98C152 124 148 160 100 162C52 160 48 124 48 98C48 66 64 44 100 44Z'
  };

  function eye(c, cx, cy, dir, m, o) {
    const s = o.es || 1;
    at(c, cx, cy, dir * s, s, 0, function () {
      if (m === 'happy') { brush(c, [-14, 5, -7, -11, 8, -12, 17, 3], 6.4, INK, 0.3, 0.55); if (o.lash) brush(c, [14, -1, 18, -2, 21, -5, 23, -8], 3, INK, 0.2); return; }
      if (m === 'blink') { brush(c, [-14, 0, -6, 8, 8, 7, 18, -1], 5, INK, 0.25); if (o.lash) brush(c, [15, 1, 19, 1, 22, -1, 24, -4], 3, INK, 0.2); return; }
      const wide = m === 'worry', W = wide ? 'M-14 2C-8 -16 10 -17 18 -3C12 13 -6 14 -14 2Z' : 'M-15 3C-9 -16 9 -18 18 -3C11 12 -6 13 -15 3Z';
      flat(c, W, '#FFFFFF');
      inside(c, W, function () {
        oval(c, 2, -13, 20, 7, '#D9C9DC');                                  // 눈꺼풀 그늘
        const px = (o.look || 0) * dir + 1.5, r = wide ? 5.2 : 8; dot(c, px, -1.5, r, INK); dot(c, px - 2 * dir, -4.4, wide ? 1.6 : 2.3, '#FFFFFF');
        if (m === 'angry') flat(c, 'M-18 -18L22 -18L22 -9L-18 0Z', o.skin);
      });
      if (m === 'angry') brush(c, [-16, 1, -4, -3, 9, -7, 23, -9], 6, INK, 0.35, 0.5);
      else brush(c, wide ? [-15, 3, -9, -18, 11, -19, 22, -5] : [-16, 4, -10, -18, 10, -20, 23, -3], 5.6, INK, 0.2, 0.55);
      brush(c, wide ? [-13, 5, -5, 15, 11, 14, 19, -1] : [-13, 5, -5, 14, 10, 13, 18, -1], 1.9, INK, 0.3);
      if (o.lash) { brush(c, [17, -7, 21, -9, 24, -13, 25, -16], 3, INK, 0.25); }
    });
  }

  function mouth(c, x, y, m, o) {
    at(c, x, y, o.ms || 1, null, 0, function () {
      if (m === 'happy') {
        const D = 'M-20 -4C-10 1 10 1 20 -4C21 12 11 21 0 21C-11 21 -21 12 -20 -4Z';
        cel(c, D, '#7D0F24', { w: 1.9, flat: true });
        inside(c, D, function () { oval(c, 0, 19, 12, 8, '#F4647C'); flat(c, 'M-22 -8L22 -8L18 4C8 7 -8 7 -18 4Z', '#FFFFFF'); if (o.gap2) flat(c, 'M1 -2L9 -2L8 7L2 7Z', '#7D0F24'); });
      } else if (m === 'worry') { brush(c, [-11, 7, -5, -3, 5, -3, 11, 7], 4.6, INK, 0.3); }
      else if (m === 'angry') {
        const D = 'M-18 9C-16 -7 16 -7 18 9C12 15 -12 15 -18 9Z';
        cel(c, D, '#FFFFFF', { w: 1.9, flat: true });
        inside(c, D, function () { c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-20, 4); c.lineTo(20, 4); for (let i = -12; i <= 12; i += 6) { c.moveTo(i, -8); c.lineTo(i, 16); } c.stroke(); });
      } else if (o.lip) {
        flat(c, 'M-14 -4C-8 -5 -4 -5 0 -2C4 -5 8 -5 14 -4C9 9 -9 9 -14 -4Z', o.lip); brush(c, [-16, -5, -7, 5, 7, 5, 16, -5], 2.8, INK, 0.25);
      } else { brush(c, [-15, -2, -8, 9, 8, 9, 16, -3], 4.4, INK, 0.25); brush(c, [-5, 11, -2, 13, 2, 13, 5, 11], 2, dark(o.skin, 0.4), 0.3); }
    });
  }

  function face(c, m, o) {
    const g = o.gap || 23, ey = o.ey || 101, sk = o.skin, my = o.my || 134;
    if (m !== 'worry') { oval(c, 100 - g - 12, ey + 21, 10, 6.5, mix(sk, '#FF2F4F', 0.42), -0.15); oval(c, 100 + g + 12, ey + 21, 10, 6.5, mix(sk, '#FF2F4F', 0.42), 0.15); }
    [-1, 1].forEach(function (d) {
      eye(c, 100 + d * g, ey, d, m, o);
      const by = ey - 20 * (o.es || 1) - (o.bdy || 0), w = o.bw || 6, col = o.brow || HAIR;
      at(c, 100 + d * g, by, d, 1, 0, function () {
        if (m === 'angry') brush(c, [-14, 11, -4, 4, 8, -3, 19, -5], w * 1.35, col, 0.4, 0.35);
        else if (m === 'worry') brush(c, [-13, -7, -4, -8, 8, -2, 17, 6], w, col, 0.3, 0.4);
        else if (m === 'happy') brush(c, [-13, -1, -5, -10, 9, -10, 18, 0], w, col, 0.25, 0.4);
        else brush(c, [-13, 0, -5, -9, 9, -9, 18, 1], w, col, 0.25, 0.4);
      });
    });
    at(c, 100, ey, 1, 1, 0, function () {
      if (o.nose === 'f') { brush(c, [-2, 6, -7, 15, -3, 19, 5, 16], 3, INK, 0.25, 0.6); if (o.pin) { dot(c, 7.5, 14, 2.6, INK); dot(c, 7, 13.4, 2, GOLD); } }
      else { const D = o.bignose ? 'M-8 2C-15 13 -11 24 0 24C11 24 15 13 8 2Z' : 'M-6 4C-11 13 -8 21 0 21C8 21 11 13 6 4Z'; flat(c, D, mix(sk, '#FF4A4A', 0.2)); brush(c, o.bignose ? [-12, 14, -9, 27, 9, 27, 12, 14] : [-9, 13, -7, 23, 7, 23, 9, 13], 3.4, INK, 0.2); }
    });
    if (o.tash) o.tash(c, m);
    mouth(c, 100, my + (m === 'happy' ? 1 : 0), m, o);
    if (m === 'worry') { cel(c, 'M150 62C158 74 158 82 150 83C142 82 142 74 150 62Z', '#8FE0FF', { w: 1.6, dx: 2, dy: 2 }); }
  }
  // 콧수염: 가운데가 굵고 끝이 말리는 붓 두 획
  const tash = function (y, len, w, curl, col) { return function (c, m) { const dy = m === 'happy' ? -3 : 0; [-1, 1].forEach(function (d) { at(c, 100, y + dy, d, 1, 0, function () { brush(c, [0, 0, len * 0.35, -7, len * 0.7, 9, len, -curl], w, col || HAIR, 0.12, 0.36); }); }); }; };
  function ears(c, sk, x, y, r) { [-1, 1].forEach(function (d) { cel(c, K.ovalD(100 + d * x, y, r, r * 1.15), sk, { dx: 2, dy: 2 }); at(c, 100 + d * x, y, d, 1, 0, function () { brush(c, [r * 0.4, -r * 0.5, -r * 0.4, -r * 0.4, -r * 0.4, r * 0.5, r * 0.3, r * 0.4], 2.2, dark(sk, 0.45), 0.3); }); }); }
  function skull(c, d, sk, m) { cel(c, d, sk, { dx: 7, dy: 4 }); if (m === 'angry') inside(c, d, function () { c.globalAlpha = 0.42; flat(c, 'M20 20L180 20L180 104C150 120 50 120 20 104Z', '#F01A2A'); c.globalAlpha = 1; }); }
  function neck(c, sk, w) { flat(c, 'M' + (100 - w) + ' 142L' + (100 + w) + ' 142L' + (100 + w + 3) + ' 178L' + (100 - w - 3) + ' 178Z', dark(sk, 0.28)); }
  const TORSO = 'M16 244C14 200 34 174 70 166C84 178 116 178 130 166C166 174 186 200 184 244Z', TORSOW = 'M4 244C2 198 26 172 68 164C84 178 116 178 132 164C174 172 198 198 196 244Z';

  const WHO = {
    /* 1. 사무실 바부: 옆가르마, 뿔테 안경, 볼펜, 서류가방 끈 */
    babu: { skin: '#C98A57',
      body: function (c, sk) {
        neck(c, sk, 15); cel(c, TORSO, '#FFFFFF', { sh: '#C9D3EE', dx: 9, dy: 2 });
        inside(c, TORSO, function () { c.strokeStyle = '#9DB7E8'; c.lineWidth = 1.6; for (let x = 24; x < 190; x += 13) { c.beginPath(); c.moveTo(x, 160); c.lineTo(x + (x - 100) * 0.1, 244); c.stroke(); } cel(c, 'M128 160L148 168L70 250L44 250Z', '#8A4B22', { w: 2 }); });
        cel(c, 'M74 164L100 186L86 198L64 172Z', '#FFFFFF', { sh: '#C9D3EE', w: 2, dx: 2, dy: 2 }); cel(c, 'M126 164L100 186L114 198L136 172Z', '#FFFFFF', { sh: '#C9D3EE', w: 2, dx: 2, dy: 2 });
        brush(c, [100, 190, 101, 206, 101, 226, 100, 244], 2.4, '#7E8FB8', 0.4); cel(c, 'M132 206L158 204L160 236L134 238Z', '#FFFFFF', { sh: '#C9D3EE', w: 1.6, dx: 3, dy: 2 });
        flat(c, 'M138 194L142 194L142 212L138 212Z', '#1747C9'); flat(c, 'M147 196L151 196L151 212L147 212Z', RED);
      },
      head: function (c, m, sk) {
        ears(c, sk, 48, 108, 11); skull(c, HEAD.long, sk, m);
        cel(c, 'M51 96C42 54 66 28 104 28C142 28 158 58 149 98C146 82 141 72 130 64C110 74 88 72 74 58C62 66 54 80 51 96Z', HAIR, { sh: '#1B0418', w: 2 });
        brush(c, [78, 52, 92, 38, 116, 36, 136, 50], 3.5, HAIR2, 0.2); brush(c, [74, 50, 82, 40, 90, 37, 98, 35], 2.4, HAIR2, 0.2);
        face(c, m, { skin: sk, es: 0.86, gap: 22, ey: 100, my: 139, tash: tash(130, 21, 8, 1), bdy: 5 });
        [-1, 1].forEach(function (d) { c.save(); c.translate(100 + d * 23, 100); c.lineWidth = 5; c.strokeStyle = '#1B0A1C'; c.stroke(K.P('M-19 -13C-8 -17 8 -17 19 -13C21 2 16 15 0 15C-16 15 -21 2 -19 -13Z')); c.globalAlpha = 0.28; flat(c, 'M-19 -13C-8 -17 8 -17 19 -13C21 2 16 15 0 15C-16 15 -21 2 -19 -13Z', '#BFF1FF'); c.globalAlpha = 0.9; brush(c, [-11, 6, -7, -2, -4, -6, 0, -10], 3, '#FFFFFF', 0.4); c.restore(); });
        brush(c, [-4 + 98, 92, 98, 89, 102, 89, 106, 92], 5, '#1B0A1C', 0.8);
      } },

    /* 2. 타쿠마(할머니): 붉은 테 흰 사리를 머리에 쓰고, 금테 안경, 판(paan) 물든 입술 */
    thakuma: { skin: '#E2AE7E',
      back: function (c) { cel(c, 'M22 246C10 160 22 26 100 22C178 26 190 160 178 246Z', '#FFFFFF', { sh: '#E3D3E6', dx: 10, dy: 2 }); flat(c, 'M46 190C32 122 44 50 100 48C156 50 168 122 154 190Z', '#8C5B86'); },
      body: function (c, sk) {
        neck(c, sk, 15); cel(c, TORSO, '#FFFFFF', { sh: '#E3D3E6', dx: 9, dy: 2 });
        inside(c, TORSO, function () { cel(c, 'M58 156C80 190 128 214 196 220L196 238C120 234 66 206 40 168Z', RED, { w: 1.8, dx: 2, dy: 3 }); brush(c, [54, 168, 84, 204, 130, 222, 194, 228], 2.4, GOLD, 0.7); brush(c, [30, 200, 60, 226, 90, 238, 130, 246], 2.4, '#C9B3CF', 0.3); });
      },
      head: function (c, m, sk) {
        skull(c, HEAD.round, sk, m);
        cel(c, 'M42 104C36 66 62 46 100 46C138 46 164 66 158 104C154 82 138 68 102 62C64 68 48 82 42 104Z', '#E9E4F0', { sh: '#B3A7C4', w: 1.8, dx: 3, dy: 2 });
        brush(c, [100, 48, 100, 53, 100, 58, 100, 64], 3, '#8F80A6', 0.5); brush(c, [62, 72, 72, 60, 84, 56, 94, 54], 2, '#B3A7C4', 0.2); brush(c, [138, 72, 128, 60, 116, 56, 106, 54], 2, '#B3A7C4', 0.2);
        face(c, m, { skin: sk, es: 0.84, gap: 23, ey: 106, my: 138, nose: 'f', lip: '#C2182E', brow: '#9C8FAE', bw: 4 });
        brush(c, [70, 126, 72, 134, 74, 138, 79, 142], 2.2, dark(sk, 0.4), 0.2); brush(c, [130, 126, 128, 134, 126, 138, 121, 142], 2.2, dark(sk, 0.4), 0.2);
        dot(c, 100, 80, 5.4, INK); dot(c, 99.5, 79.4, 4.4, RED);
        c.strokeStyle = '#7A4A06'; c.lineWidth = 4.4; [-1, 1].forEach(function (d) { c.beginPath(); c.arc(100 + d * 23.5, 107, 17, 0, K.TAU); c.stroke(); }); c.strokeStyle = GOLD; c.lineWidth = 2.4; [-1, 1].forEach(function (d) { c.beginPath(); c.arc(100 + d * 23.5, 107, 17, 0, K.TAU); c.stroke(); }); brush(c, [93, 104, 97, 101, 103, 101, 107, 104], 3.4, '#C98A10', 0.8);
        c.lineCap = 'butt'; c.strokeStyle = INK; c.lineWidth = 12.5; const e = K.P('M46 192C30 130 38 45 100 43C162 45 170 130 154 192'); c.stroke(e); c.strokeStyle = RED; c.lineWidth = 8.6; c.stroke(e); c.strokeStyle = GOLD; c.lineWidth = 1.6; c.stroke(e);
      } },

    /* 3. 디디: 땋은 머리에 꽃, 줌카 귀걸이, 졸라 가방 */
    didi: { skin: '#D99D68',
      back: function (c) { cel(c, 'M44 100C34 40 70 26 100 26C130 26 166 40 156 100C160 130 150 160 140 172L60 172C50 160 40 130 44 100Z', HAIR, { sh: '#1B0418', w: 2 }); },
      body: function (c, sk) {
        neck(c, sk, 13); cel(c, TORSO, '#0FA3A8', { dx: 9, dy: 2 });
        cel(c, 'M80 166C84 196 116 196 120 166L128 166C126 206 74 206 72 166Z', GOLD, { w: 1.8, dx: 2, dy: 2 }); for (let i = 0; i < 5; i++) dot(c, 82 + i * 9, [190, 196, 198, 196, 190][i], 2, RED);
        cel(c, 'M126 162C156 170 176 188 180 246L150 246C150 210 142 186 118 172Z', '#FF7A1A', { w: 2 }); for (let i = 0; i < 4; i++) dot(c, 152 + i * 4, 192 + i * 14, 2.6, '#FFE27A');
      },
      head: function (c, m, sk) {
        skull(c, HEAD.egg, sk, m);
        cel(c, 'M48 112C36 60 64 32 100 32C136 32 164 60 152 112C150 84 134 66 100 58C66 66 50 84 48 112Z', HAIR, { sh: '#1B0418', w: 2 });
        brush(c, [98, 36, 78, 42, 62, 58, 56, 80], 3, HAIR2, 0.2); brush(c, [102, 36, 122, 42, 138, 58, 144, 80], 3, HAIR2, 0.2);
        face(c, m, { skin: sk, es: 0.98, gap: 23, ey: 104, my: 136, nose: 'f', lip: '#E0214A', lash: true, bw: 4.6, pin: true });
        dot(c, 100, 80, 3.6, RED);
        [-1, 1].forEach(function (d) { at(c, 100 + d * 52, 128, 1, 1, 0, function () { dot(c, 0, -8, 3.4, INK); dot(c, -0.4, -8.4, 2.4, GOLD); cel(c, 'M-8 6C-8 -4 8 -4 8 6Z', GOLD, { w: 1.6, dx: 2, dy: 1 }); [-5, 0, 5].forEach(function (x) { dot(c, x, 9, 2, '#E0214A'); }); }); });
        [[152, 150, 11], [156, 168, 10], [158, 185, 9], [158, 200, 8]].forEach(function (b, i) { cel(c, K.ovalD(b[0], b[1], b[2] * 1.15, b[2]), HAIR, { sh: '#1B0418', w: 1.8, dx: 2, dy: 2 }); brush(c, [b[0] - 7, b[1] - 3, b[0] - 2, b[1] + 4, b[0] + 3, b[1] + 4, b[0] + 7, b[1] - 3], 2, HAIR2, 0.3); });
        cel(c, 'M150 208L166 208L168 224L158 218L148 224Z', '#E5176F', { w: 1.6, dx: 2, dy: 1 });
        at(c, 146, 62, 1, 1, 0.2, function () { for (let i = 0; i < 6; i++) { const a = i * K.TAU / 6; cel(c, K.ovalD(Math.cos(a) * 8, Math.sin(a) * 8, 6, 6), '#FF7A1A', { w: 1.4, dx: 1, dy: 1 }); } dot(c, 0, 0, 5, GOLD); });
      } },

    /* 4. 몽키캡 카쿠: 콜카타 겨울의 상징, 원숭이 모자와 목도리 */
    kaku: { skin: '#BE7F4C',
      body: function (c) {
        cel(c, TORSO, '#1F8A4C', { dx: 9, dy: 2 });
        inside(c, TORSO, function () { for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const x = 16 + i * 28 + (r % 2) * 14, y = 196 + r * 22; flat(c, 'M' + x + ' ' + (y - 13) + 'L' + (x + 9) + ' ' + y + 'L' + x + ' ' + (y + 13) + 'L' + (x - 9) + ' ' + y + 'Z', r % 2 ? '#FFD04A' : '#F2EBDD'); } });
      },
      head: function (c, m, sk) {
        const cap = 'M100 26C150 26 170 62 168 108C167 150 146 178 100 180C54 178 33 150 32 108C30 62 50 26 100 26Z';
        cel(c, cap, '#A3174A', { dx: 9, dy: 5 });
        inside(c, cap, function () { c.strokeStyle = '#C93A6B'; c.lineWidth = 2.2; for (let y = 34; y < 180; y += 11) for (let x = 34 + (y % 2) * 6; x < 170; x += 12) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y + 5); c.lineTo(x + 6, y); c.stroke(); } flat(c, 'M20 52C60 38 140 38 180 52L180 64C140 50 60 50 20 64Z', GOLD); flat(c, 'M20 68C60 54 140 54 180 68L180 73C140 59 60 59 20 73Z', '#FFFFFF'); });
        cel(c, K.ovalD(100, 113, 51, 45), '#7D0F38', { flat: true, w: 1.8 }); const hole = K.ovalD(100, 113, 44, 38);
        flat(c, hole, sk); inside(c, hole, function () { flat(c, 'M56 70L144 70L144 82C120 78 80 78 56 82Z', dark(sk, 0.35)); if (m === 'angry') { c.globalAlpha = 0.42; flat(c, hole, '#F01A2A'); c.globalAlpha = 1; } });
        inside(c, m === 'happy' ? cap : hole, function () { face(c, m, { skin: sk, es: 0.84, gap: 21, ey: 104, my: 141, ms: 0.72, tash: tash(131, 30, 13, 2), bignose: true, bw: 7.5, bdy: -2 }); });
        at(c, 100, 22, 1, 1, 0, function () { cel(c, 'M-14 0C-18 -8 -10 -16 -4 -13C0 -19 10 -17 10 -11C18 -10 18 2 12 4C10 12 -2 14 -5 9C-12 11 -17 6 -14 0Z', GOLD, { dx: 3, dy: 3 }); });
        cel(c, 'M46 164C70 182 130 182 154 164C162 172 160 186 152 192C122 204 78 204 48 192C40 186 38 172 46 164Z', '#1E4FC2', { dx: 4, dy: 5 }); cel(c, 'M120 190L146 186L152 240L128 242Z', '#1E4FC2', { dx: 4, dy: 3 }); [200, 212, 224].forEach(function (y) { flat(c, 'M127 ' + y + 'L148 ' + (y - 2) + 'L149 ' + (y + 3) + 'L128 ' + (y + 5) + 'Z', '#FFFFFF'); });
      } },

    /* 5. 택시 기사: 카키 셔츠, 붉은 체크 가므차, 큼직한 콧수염 */
    taxi: { skin: '#B87749',
      body: function (c, sk) {
        neck(c, sk, 17); cel(c, TORSOW, '#D9A441', { dx: 9, dy: 2 }); cel(c, 'M36 206L66 202L68 232L38 236Z', '#D9A441', { w: 1.8, dx: 3, dy: 2 }); dot(c, 52, 210, 2.6, INK); brush(c, [100, 196, 101, 210, 101, 230, 100, 246], 2.4, '#8C5A10', 0.4);
        cel(c, 'M56 160C76 182 124 182 144 160C156 168 156 182 146 190C120 206 80 206 54 190C44 182 44 168 56 160Z', RED, { w: 2.2, dx: 4, dy: 4 }); inside(c, 'M56 160C76 182 124 182 144 160C156 168 156 182 146 190C120 206 80 206 54 190C44 182 44 168 56 160Z', function () { c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.8; for (let x = 44; x < 160; x += 9) { c.beginPath(); c.moveTo(x, 156); c.lineTo(x + (x - 100) * -0.12, 206); c.stroke(); } for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(44, 166 + i * 8); c.quadraticCurveTo(100, 188 + i * 8, 156, 166 + i * 8); c.stroke(); } });
        cel(c, 'M138 186L160 184L166 244L140 244Z', RED, { w: 2.2 }); inside(c, 'M138 186L160 184L166 244L140 244Z', function () { c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.8; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(136, 192 + i * 9); c.lineTo(168, 190 + i * 9); c.stroke(); } for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(142 + i * 7, 180); c.lineTo(144 + i * 7, 246); c.stroke(); } });
      },
      head: function (c, m, sk) {
        ears(c, sk, 54, 108, 12); skull(c, HEAD.jaw, sk, m);
        inside(c, HEAD.jaw, function () { c.globalAlpha = 0.17; flat(c, 'M44 122C62 128 74 122 100 122C126 122 138 128 156 122L156 170L44 170Z', HAIR); c.globalAlpha = 1; });
        cel(c, 'M46 92C36 84 40 66 50 64C48 48 64 40 72 46C78 32 98 30 104 40C114 30 132 34 134 46C148 42 160 56 153 68C164 74 162 88 154 94C150 84 144 78 132 76C112 80 88 80 68 76C56 78 50 84 46 92Z', HAIR, { sh: '#1B0418', w: 2 });
        [[62, 58], [84, 48], [112, 48], [136, 60]].forEach(function (q) { brush(c, [q[0] - 7, q[1] + 5, q[0] - 6, q[1] - 5, q[0] + 5, q[1] - 5, q[0] + 6, q[1] + 3], 2.6, HAIR2, 0.3); });
        face(c, m, { skin: sk, es: 0.88, gap: 24, ey: 102, my: 146, ms: 0.9, tash: tash(130, 46, 16, 15), bignose: true, bw: 9, bdy: -2 });
      } },

    /* 6. 축구 소년: 삐죽 머리, 반창고, 빠진 앞니 */
    khoka: { skin: '#D0905A',
      body: function (c, sk) {
        neck(c, sk, 12); const T = 'M34 246C32 204 48 180 76 170C88 180 112 180 124 170C152 180 168 204 166 246Z'; cel(c, T, '#1E4FC2', { dx: 7, dy: 2 });
        inside(c, T, function () { for (let i = 0; i < 5; i++) flat(c, 'M' + (46 + i * 26) + ' 160L' + (58 + i * 26) + ' 160L' + (58 + i * 26) + ' 250L' + (46 + i * 26) + ' 250Z', i % 2 ? '#FF7A1A' : '#FF7A1A'); }); cel(c, 'M76 168C86 186 114 186 124 168L130 172C120 196 80 196 70 172Z', '#FFFFFF', { w: 1.8, dx: 2, dy: 2 });
        at(c, 150, 222, 1, 1, 0, function () { cel(c, K.ovalD(0, 0, 25, 25), '#FFFFFF', { sh: '#CFC3DA', dx: 5, dy: 5 }); flat(c, 'M-7 -8L7 -8L11 4L0 12L-11 4Z', INK); [[-20, -10], [20, -8], [-14, 18], [15, 18]].forEach(function (q) { dot(c, q[0], q[1], 5, INK); }); });
      },
      head: function (c, m, sk) {
        ears(c, sk, 58, 108, 15); skull(c, HEAD.round, sk, m);
        cel(c, 'M44 100C36 84 38 70 48 60L38 50L58 50L56 34L74 44L82 24L96 40L112 22L118 42L138 32L136 50L158 50L148 62C160 72 162 86 156 100C150 84 140 76 128 78L118 70L108 80L96 68L86 80L74 70C58 76 48 86 44 100Z', HAIR, { sh: '#1B0418', w: 2 });
        face(c, m, { skin: sk, es: 1.02, gap: 24, ey: 107, my: 139, bw: 5.5, gap2: true });
        at(c, 142, 128, 1, 1, -0.5, function () { cel(c, 'M-12 -5L12 -5L12 5L-12 5Z', '#FFE3B8', { w: 1.5, dx: 2, dy: 1 }); flat(c, 'M-4 -5L4 -5L4 5L-4 5Z', '#F0C98A'); });
      } },

    /* 7. 마시마: 꽃무늬 나이티, 정수리 올림머리, 생선 꼬리가 삐져나온 장바구니 */
    mashima: { skin: '#C98652',
      body: function (c, sk) {
        neck(c, sk, 17); cel(c, TORSOW, '#FF8FB4', { dx: 9, dy: 2 });
        inside(c, TORSOW, function () { [[30, 210], [58, 194], [84, 214], [50, 234], [112, 232], [134, 204], [160, 226], [176, 200], [92, 240]].forEach(function (q, i) { at(c, q[0], q[1], 1, 1, i, function () { for (let k = 0; k < 5; k++) { const a = k * K.TAU / 5; oval(c, Math.cos(a) * 5, Math.sin(a) * 5, 4.2, 3.6, i % 2 ? '#7A3FC9' : '#E0214A', a); } dot(c, 0, 0, 3, GOLD); }); }); });
        cel(c, 'M52 164C40 176 34 200 36 246L66 246C62 212 68 188 84 176Z', '#2FA84F', { w: 2.2 }); [190, 206, 222, 238].forEach(function (y) { flat(c, 'M36 ' + y + 'L66 ' + (y - 2) + 'L66 ' + (y + 2) + 'L36 ' + (y + 4) + 'Z', '#FFE27A'); });
        at(c, 152, 214, 1, 1, 0.08, function () {
          cel(c, 'M2 -40C10 -58 26 -62 34 -72C36 -58 34 -50 24 -40C34 -40 44 -36 50 -28C36 -30 22 -28 12 -24Z', '#8FB4C9', { w: 2.2, dx: 3, dy: 2 }); [-1, 0, 1].forEach(function (i) { brush(c, [14 + i * 6, -44 + i * 5, 20 + i * 5, -50 + i * 5, 24 + i * 4, -54 + i * 6, 29 + i * 4, -60 + i * 9], 1.8, '#3E6E8C', 0.3); });
          cel(c, 'M-24 -26C-30 -44 -22 -56 -14 -60C-14 -46 -10 -36 -6 -26Z', '#3FA648', { w: 2 }); const B = 'M-32 -24L34 -26L30 36L-28 36Z'; cel(c, B, '#FFFFFF', { sh: '#D8CCE4', dx: 4, dy: 2 }); inside(c, B, function () { c.strokeStyle = '#1E4FC2'; c.lineWidth = 4; for (let i = -28; i < 36; i += 12) { c.beginPath(); c.moveTo(i, -30); c.lineTo(i, 40); c.stroke(); } c.strokeStyle = RED; for (let i = -18; i < 40; i += 12) { c.beginPath(); c.moveTo(-36, i); c.lineTo(38, i); c.stroke(); } }); });
      },
      head: function (c, m, sk) {
        cel(c, 'M76 40C70 18 90 8 104 12C124 10 132 28 124 42Z', HAIR, { sh: '#1B0418', w: 2 }); brush(c, [84, 34, 88, 20, 102, 18, 112, 22], 3, HAIR2, 0.3); skull(c, HEAD.wide, sk, m);
        cel(c, 'M38 108C30 62 60 38 100 38C140 38 170 62 162 108C156 84 140 68 100 62C60 68 44 84 38 108Z', HAIR, { sh: '#1B0418', w: 2 }); brush(c, [98, 42, 76, 46, 58, 60, 50, 80], 3, HAIR2, 0.2); brush(c, [102, 42, 124, 46, 142, 60, 150, 80], 3, HAIR2, 0.2); brush(c, [128, 40, 140, 32, 146, 26, 150, 18], 2.6, HAIR, 0.2);
        face(c, m, { skin: sk, es: 0.94, gap: 25, ey: 107, my: 142, nose: 'f', lip: '#D41F3E', lash: true, bw: 6.5, pin: true });
        dot(c, 100, 80, 8, INK); dot(c, 99.4, 79.4, 6.8, RED); brush(c, [84, 160, 92, 165, 108, 165, 116, 160], 2.4, dark(sk, 0.4), 0.2);
        [-1, 1].forEach(function (d) { dot(c, 100 + d * 64, 126, 6, INK); dot(c, 99.5 + d * 64, 125.5, 4.6, GOLD); });
      } },

    /* 8. 페툭다: 두 가지를 한꺼번에 시키는 먹보. 이중턱, 턱받이, 숟가락 */
    petuk: { skin: '#D6975F',
      body: function (c, sk) {
        cel(c, 'M-2 246C-4 196 24 170 66 160C84 176 116 176 134 160C176 170 204 196 202 246Z', '#7A3FC9', { dx: 9, dy: 2 });
        cel(c, 'M66 166C78 182 122 182 134 166L146 226C122 240 78 240 54 226Z', '#FFFFFF', { sh: '#DCCFE8', w: 2.2, dx: 5, dy: 3 }); at(c, 100, 208, 0.9, null, 0, function () { cel(c, 'M-20 0C-10 -12 12 -12 20 0C12 11 -10 11 -20 0Z', '#FF7A1A', { w: 1.8, dx: 3, dy: 3 }); cel(c, 'M18 0L32 -10L30 10Z', '#FF7A1A', { w: 1.8, dx: 1, dy: 1 }); dot(c, -11, -2, 2, INK); brush(c, [-4, -8, 0, -3, 0, 3, -4, 8], 2, INK, 0.3); });
        at(c, 26, 206, 1, 1, -0.25, function () { cel(c, 'M-3 0L3 0L4 44L-4 44Z', '#C9D6E2', { w: 1.8, dx: 1, dy: 0 }); cel(c, K.ovalD(0, -12, 10, 14), '#C9D6E2', { w: 2, dx: 3, dy: 3 }); cel(c, 'M-12 16C-14 8 12 6 13 16C15 28 -13 30 -12 16Z', sk, { dx: 3, dy: 2 }); brush(c, [-10, 15, -3, 13, 3, 13, 11, 15], 2, INK, 0.3); brush(c, [-10, 21, -3, 19, 3, 19, 11, 21], 2, INK, 0.3); });
      },
      head: function (c, m, sk) {
        cel(c, 'M44 150C52 188 148 188 156 150Z', sk, { dx: 5, dy: 5 }); ears(c, sk, 63, 112, 11); skull(c, HEAD.wide, sk, m);
        cel(c, 'M40 94C38 60 66 40 100 42C134 40 162 60 160 94C152 74 134 64 100 62C66 64 48 74 40 94Z', HAIR, { sh: '#1B0418', w: 2 }); brush(c, [100, 45, 100, 50, 100, 55, 100, 62], 3, '#D6975F', 0.4); brush(c, [92, 48, 76, 50, 62, 58, 54, 70], 2.6, HAIR2, 0.2); brush(c, [108, 48, 124, 50, 138, 58, 146, 70], 2.6, HAIR2, 0.2); brush(c, [98, 42, 92, 30, 98, 24, 106, 26], 3.4, HAIR, 0.2);
        face(c, m, { skin: sk, es: 0.86, gap: 24, ey: 104, my: 142, tash: tash(133, 15, 7, -1), bignose: true, bw: 6 });
      } },

    /* 9. 바울 가수: 주황 옷과 터번, 엑타라. 세 배로 내는 귀한 손님 */
    baul: { skin: '#B8763F',
      back: function (c) { cel(c, 'M38 96C24 150 34 190 48 204L152 204C166 190 176 150 162 96Z', HAIR, { sh: '#1B0418', w: 2 }); },
      body: function (c, sk) {
        neck(c, sk, 15); cel(c, TORSO, '#FF8A12', { dx: 9, dy: 2 }); inside(c, TORSO, function () { cel(c, 'M30 200L58 196L62 226L32 230Z', '#E5176F', { w: 1.6, dx: 2, dy: 2 }); cel(c, 'M78 214L104 212L106 240L80 242Z', '#0FA3A8', { w: 1.6, dx: 2, dy: 2 }); c.setLineDash([4, 4]); c.strokeStyle = '#FFE27A'; c.lineWidth = 2; c.strokeRect(27, 193, 38, 40); c.strokeRect(75, 208, 34, 36); c.setLineDash([]); });
        c.lineWidth = 5; for (let i = 0; i < 9; i++) { const t = i / 8, x = 70 + 60 * t, y = 170 + Math.sin(t * Math.PI) * 30; dot(c, x + 0.8, y + 1, 5, INK); dot(c, x, y, 4, i % 2 ? '#8A3B12' : GOLD); }
        at(c, 160, 206, 1, 1, 0.12, function () { brush(c, [-13, -8, -10, -44, -5, -70, 0, -92], 6, '#8A4B12', 0.7); brush(c, [13, -8, 10, -44, 5, -70, 0, -92], 6, '#8A4B12', 0.7); c.strokeStyle = '#FFF3C9'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -88); c.lineTo(0, 0); c.stroke(); cel(c, 'M-7 -98L7 -98L6 -84L-6 -84Z', RED, { w: 1.8, dx: 2, dy: 1 }); cel(c, 'M-20 -8C-26 26 26 26 20 -8Z', '#D9902B', { dx: 5, dy: 4 }); cel(c, K.ovalD(0, -8, 20, 6), '#FFE9BE', { w: 1.8, dx: 2, dy: 1 }); });
      },
      head: function (c, m, sk) {
        skull(c, HEAD.long, sk, m);
        cel(c, 'M54 112C56 160 74 186 100 188C126 186 144 160 146 112C140 128 130 130 120 126C108 120 92 120 80 126C70 130 60 128 54 112Z', HAIR, { sh: '#1B0418', w: 2 }); brush(c, [76, 150, 80, 164, 88, 174, 96, 180], 2.8, HAIR2, 0.2); brush(c, [124, 150, 120, 164, 112, 174, 106, 180], 2.8, HAIR2, 0.2);
        face(c, m, { skin: sk, es: 0.94, gap: 22, ey: 98, my: 141, ms: 0.86, tash: tash(130, 26, 11, -8), bw: 6.5, bdy: -1 });
        cel(c, 'M44 86C34 46 62 18 102 18C142 18 166 46 156 86C130 66 70 66 44 86Z', '#FF8A12', { dx: 5, dy: 5 }); brush(c, [48, 76, 66, 44, 104, 40, 150, 62], 4, '#C94F00', 0.2); brush(c, [54, 58, 80, 34, 116, 30, 144, 46], 4, '#C94F00', 0.2); cel(c, 'M126 26C140 10 156 14 158 26C160 38 146 44 136 38Z', '#FF8A12', { dx: 3, dy: 3 }); at(c, 100, 60, 1, null, 0, function () { cel(c, 'M0 -9L7 0L0 9L-7 0Z', RED, { w: 1.8, dx: 2, dy: 2 }); });
      } },

    /* 10. 여행자: 챙 넓은 밀짚모자, 꽃무늬 셔츠, 목에 건 카메라. 무엇을 시켜야 할지 몰라 아무거나 달라고 한다 */
    tourist: { skin: '#F0B98C',
      back: function (c) { cel(c, 'M52 92C40 128 40 156 54 172C74 184 126 184 146 172C160 156 160 128 148 92Z', '#A5562A', { sh: '#6E2F1C', w: 2, dx: 5, dy: 3 }); },
      body: function (c, sk) {
        neck(c, sk, 13); cel(c, TORSO, '#4FB9F2', { sh: '#2A7FC4', dx: 9, dy: 2 });
        inside(c, TORSO, function () { [[34, 206, 1], [58, 232, 1.05], [150, 198, 0.95], [172, 230, 1.05], [128, 238, 0.8], [44, 182, 0.7]].forEach(function (q, i) { at(c, q[0], q[1], q[2], null, i * 0.7, function () { [0, 1, 2, 3, 4].forEach(function (k) { const a = k * K.TAU / 5; oval(c, Math.cos(a) * 8, Math.sin(a) * 8, 6.6, 5, i % 2 ? '#FFFFFF' : '#FF5A7E', a); }); dot(c, 0, 0, 4, GOLD); }); }); [[92, 226], [20, 230], [186, 208]].forEach(function (q) { brush(c, [q[0] - 9, q[1] + 6, q[0] - 4, q[1] - 4, q[0] + 4, q[1] - 8, q[0] + 12, q[1] - 9], 5, '#2FA84F', 0.2); }); });
        cel(c, 'M78 164L100 188L84 198L66 172Z', '#8AD3FA', { sh: '#4FA6DE', w: 2, dx: 2, dy: 2 }); cel(c, 'M122 164L100 188L116 198L134 172Z', '#8AD3FA', { sh: '#4FA6DE', w: 2, dx: 2, dy: 2 });
        c.lineCap = 'round'; [[9, INK], [5, '#8A4B22']].forEach(function (q) { c.lineWidth = q[0]; c.strokeStyle = q[1]; c.stroke(K.P('M70 172C76 192 84 202 90 208M130 172C124 192 116 202 110 208')); });
        cel(c, 'M66 206L84 206L88 198L112 198L116 206L134 206L134 242L66 242Z', '#4A4458', { sh: '#2B2338', w: 2.6, dx: 4, dy: 3 }); flat(c, 'M68 216L132 216L132 230L68 230Z', '#7A7290'); cel(c, K.ovalD(100, 223, 16, 16), '#D9DCE8', { sh: '#9A9CB4', w: 2.4, dx: 3, dy: 3 }); dot(c, 100, 223, 10.5, INK); dot(c, 100, 223, 8.6, '#2F6FB4'); dot(c, 96.6, 219.6, 2.9, '#FFFFFF'); cel(c, 'M118 208L128 208L128 213L118 213Z', '#FFF1B8', { w: 1.4, dx: 1, dy: 1 }); dot(c, 76, 211, 3, RED);
      },
      head: function (c, m, sk) {
        skull(c, HEAD.egg, sk, m);
        cel(c, 'M50 106C44 78 58 60 100 60C142 60 156 78 150 106C146 90 136 80 122 76C108 88 76 90 50 106Z', '#A5562A', { sh: '#6E2F1C', w: 2, dx: 3, dy: 3 }); brush(c, [118, 74, 96, 82, 72, 88, 56, 98], 3, '#D98A4A', 0.2);
        face(c, m, { skin: sk, es: 0.98, gap: 23, ey: 107, my: 138, nose: 'f', lip: '#E2466A', lash: true, brow: '#7A3A1E', bw: 4.6 });
        [[86, 121], [79, 126], [90, 128], [114, 121], [121, 126], [110, 128]].forEach(function (q) { dot(c, q[0], q[1], 1.5, '#C9743E'); });
        const brim = 'M4 72C22 48 60 40 100 40C140 40 178 48 196 72C188 86 150 74 100 74C50 74 12 86 4 72Z', top = 'M58 60C52 26 72 8 100 8C128 8 148 26 142 60C122 70 78 70 58 60Z';
        cel(c, brim, '#F6D98A', { sh: '#D3A24A', w: 2.6, dx: 5, dy: 5 }); [54, 62, 69].forEach(function (y, i) { brush(c, [24 + i * 4, y + 9, 60, y - 4, 140, y - 4, 176 - i * 4, y + 9], 1.8, '#C9973E', 0.2); });
        cel(c, top, '#F6D98A', { sh: '#D3A24A', w: 2.6, dx: 6, dy: 4 }); inside(c, top, function () { [18, 26, 34].forEach(function (y) { brush(c, [60, y + 6, 80, y - 2, 120, y - 2, 140, y + 6], 1.8, '#C9973E', 0.2); }); flat(c, 'M40 44C76 56 124 56 160 44L160 58C124 72 76 72 40 58Z', '#E5176F'); flat(c, 'M40 46C76 58 124 58 160 46L160 49C124 61 76 61 40 49Z', '#FF7AA8'); });
        at(c, 138, 56, 1, null, 0.2, function () { [0, 1, 2, 3, 4].forEach(function (k) { const a = k * K.TAU / 5; cel(c, K.ovalD(Math.cos(a) * 8, Math.sin(a) * 8, 6, 6), '#FFFFFF', { sh: '#D8CCE4', w: 1.5, dx: 1, dy: 1 }); }); dot(c, 0, 0, 4.6, GOLD); });
      } }
  };

  const NAMES = Object.keys(WHO), MOODS = ['idle', 'blink', 'happy', 'worry', 'angry'];
  KA.people = { NAMES: NAMES, MOODS: MOODS, WHO: WHO, face: face, tash: tash, skull: skull, HEAD: HEAD, eye: eye, mouth: mouth, HAIR: HAIR, HAIR2: HAIR2,
    back: function (c, n) { const w = WHO[n]; if (w.back) w.back(c, w.skin); }, body: function (c, n) { const w = WHO[n]; w.body(c, w.skin); }, head: function (c, n, m) { const w = WHO[n]; w.head(c, m, w.skin); } };
})(window.KA = window.KA || {});
