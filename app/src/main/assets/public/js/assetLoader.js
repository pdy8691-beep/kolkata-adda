/* =============================================================================
 * assetLoader.js — 그림 파일 프리로드 + 누락 시 코드 그림(js/art/*)으로 폴백
 *   ./assets/items_sheet.png   음식·조리도구·아이콘      ./assets/people_sheet.png  손님 9명 (몸 + 표정 5종)
 *   ./assets/stall_sheet.png   노점·간판·주인·탈것       ./assets/bg_stall.png 외 3장  동네 배경 (720x1560)
 *   ./assets/skins_sheet.png   천막 6종 (쓰는 사람만 내려받는다)
 *   ./assets/shutter.png       셔터                      ./assets/icon_1024.png     앱 아이콘 (선택)
 *   ./assets/ui/*.png          버튼·판 9분할 틀 (CSS border-image)
 * 칸 위치는 js/atlas.js. 파일이 없거나 늦으면 같은 그림을 코드로 그려 쓰므로 게임은 멈추지 않는다.
 *
 *   KA.assets.load(place) → Promise (항상 resolve)      put(ctx, 이름, x, y, 배율)   mid(ctx, 이름, cx, cy, 폭, 회전)
 * ========================================================================== */
(function (KA) {
  'use strict';
  const BG = { para1: 'bg_stall', para2: 'bg_college', para3: 'bg_ghat', para4: 'bg_puja', shutter: 'shutter' }, UI = ['btn_red', 'btn_yellow', 'btn_green', 'btn_white', 'btn_pink', 'btn_blue', 'btn_grey', 'btn_play', 'panel', 'panel_pink', 'plate', 'ticket', 'ribbon'];
  const img = {}, status = {}, wait = {}, look = {}, cache = {}, bgFall = {};
  for (const sh in KA.atlas) for (const n in KA.atlas[sh].frames) look[n] = { sheet: sh, f: KA.atlas[sh].frames[n] };

  function loadImage(name, url) {
    if (wait[name]) return wait[name];
    return (wait[name] = new Promise(function (resolve) {
      const im = new Image(); let done = false;
      const fin = function (ok) { if (done) return; done = true; clearTimeout(t); status[name] = ok ? 'loaded' : 'missing'; if (ok) img[name] = im; resolve(ok); };
      const t = setTimeout(function () { fin(false); }, KA.config.assets.timeoutMs);
      im.onload = function () { fin(im.naturalWidth > 0); if (!img[name] && im.naturalWidth > 0) { img[name] = im; status[name] = 'loaded'; late(name); } };   // 시간 초과 뒤 늦게 와도 그때부터 쓴다
      im.onerror = function () { fin(false); };
      if (KA.config.assets.tryExternal) im.src = url; else fin(false);
    }));
  }
  let onLate = function () {}; function late(name) { for (const k in cache) delete cache[k]; clearCuts(); onLate(name); }
  const bgUrl = function (n) { return './assets/' + BG[n] + '.png'; };

  function load(place, onProgress) {
    const L = [['items', KA.atlas.items.src], ['stall', KA.atlas.stall.src], ['people', KA.atlas.people.src], ['shutter', bgUrl('shutter')], [place, bgUrl(place)]]; let n = 0;
    loadImage('icon', './assets/icon_1024.png').then(function (ok) { if (ok) { const l = document.createElement('link'); l.rel = 'icon'; l.href = './assets/icon_1024.png'; document.head.appendChild(l); } });
    loadImage('ui', './assets/ui/panel.png').then(function (ok) { if (!ok) uiFallback(); });
    return Promise.all(L.map(function (q) { return loadImage(q[0], q[1]).then(function () { n++; if (onProgress) onProgress(n / L.length); }); }));
  }

  /* ---- 코드 그림 폴백 ---- */
  function painter(name) {
    if (KA.things[name]) return KA.things[name].draw; if (KA.places.parts[name]) return KA.places.parts[name].draw;
    const m = /^p_([a-z]+)_([a-z]+)$/.exec(name); if (!m) return null; const Q = KA.people;
    return m[2] === 'body' ? function (c) { c.save(); c.beginPath(); c.rect(-7, -7, 214, 250); c.clip(); Q.back(c, m[1]); Q.body(c, m[1]); c.restore(); } : function (c) { Q.head(c, m[1], m[2]); };
  }
  function vec(name) {
    let s = cache[name]; if (s) return s; const f = look[name].f, z = f[6], c = document.createElement('canvas'); c.width = Math.ceil((f[7] + 14) * z); c.height = Math.ceil((f[8] + 14) * z);
    const x = c.getContext('2d'); x.scale(z, z); x.translate(7, 7); const p = painter(name); if (p) p(x); return (cache[name] = c);
  }
  // 원본 위치: [그림, sx, sy, sw, sh, 왼쪽 여백, 위 여백, 폭, 높이(그림 단위)]
  function srcOf(name, q) {
    const f = q.f, im = img[q.sheet]; if (!im && !wait[q.sheet]) loadImage(q.sheet, KA.atlas[q.sheet].src).then(function (ok) { if (ok) late(q.sheet); });   // 노점 색처럼 가끔 쓰는 시트는 필요할 때 부른다
    if (im) return q.s || (q.s = [im, f[0], f[1], f[2], f[3], f[4], f[5], f[2] / f[6], f[3] / f[6]]);
    const v = vec(name); return [v, 0, 0, v.width, v.height, -7, -7, v.width / f[6], v.height / f[6]];
  }
  /* 게임 화면용 빠른 길: 시트에서 매 프레임 줄여 그리면 저가폰에서 느리다.
     같은 크기로 계속 쓰는 그림은 기기 픽셀 크기로 한 번만 줄여 두고(cut) 그대로 복사한다. 크기가 계속 변하는 연출은 몇 단계 크기 중 가까운 것을 쓴다. */
  const cut = new Map(), seen = new Map(); let cutPx = 0;
  function clearCuts() { cut.clear(); seen.clear(); cutPx = 0; }
  function makeCut(id, r, ds) {
    const w = Math.max(1, Math.round(r[7] * ds)), h = Math.max(1, Math.round(r[8] * ds)); if (cutPx + w * h > 1.2e7) clearCuts();
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(r[0], r[1], r[2], r[3], r[4], 0, 0, w, h); cut.set(id, c); cutPx += w * h; return c;
  }
  // 찻잔 무늬처럼 같은 자리에 덧그리는 그림: over = { chai0: 'cup_al', ... }
  function put(ctx, name, x, y, s) { put1(ctx, name, x, y, s); const o = API.over[name]; if (o) put1(ctx, o, x, y, s); }
  function put1(ctx, name, x, y, s) {
    const q = look[name]; if (!q) return; const r = srcOf(name, q);
    if (ctx !== API.main) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(r[0], r[1], r[2], r[3], r[4], x + r[5] * s, y + r[6] * s, r[7] * s, r[8] * s); return; }   // 한 번만 그리는 층·DOM 아이콘
    const m = ctx.getTransform(), flat = m.b === 0 && m.c === 0 && m.a === m.d && m.a > 0, ds = (flat ? m.a : Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d))) / API.zoom * s; if (!(ds > 0.01)) return;
    const kd = ds.toPrecision(4), id = name + '|' + kd; let e = cut.get(id);
    if (!e && flat) {                                          // 같은 크기로 연속 3프레임 이상 쓰일 때만 딱 맞는 크기로 만든다 (출렁이는 크기마다 만들면 오히려 느리다)
      const v = seen.get(id); if (!v || v[1] < API.frame - 1) { if (seen.size > 600) seen.clear(); seen.set(id, [1, API.frame]); } else if (v[1] !== API.frame) { v[1] = API.frame; if (++v[0] > 2) { e = makeCut(id, r, +kd); seen.delete(id); } }
    }
    if (e && flat && API.zoom === 1) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(e, Math.round(m.e + (x + r[5] * s) * m.a), Math.round(m.f + (y + r[6] * s) * m.d)); ctx.setTransform(m); return; }
    if (!e) { const st = Math.pow(2, Math.ceil(Math.log2(ds) * 3) / 3), i2 = name + '|~' + st.toFixed(3); e = cut.get(i2) || makeCut(i2, r, st); }
    ctx.drawImage(e, x + r[5] * s, y + r[6] * s, r[7] * s, r[8] * s);
  }
  function mid(ctx, name, cx, cy, w, rot) {
    const q = look[name]; if (!q) return; const f = q.f, s = w / f[7];
    if (rot) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); put(ctx, name, -w / 2, -f[8] * s / 2, s); ctx.restore(); } else put(ctx, name, cx - w / 2, cy - f[8] * s / 2, s);
  }
  // 배경 그림: 아직 없으면 불러오기를 시작하고 그동안 코드 그림을 준다
  function bg(name) {
    if (img[name]) return img[name];
    if (!wait[name]) loadImage(name, bgUrl(name)).then(function (ok) { if (ok) onLate(name); });
    if (!bgFall[name]) { const c = document.createElement('canvas'); c.width = 720; c.height = 1560; const x = c.getContext('2d'); x.scale(2, 2); if (name === 'shutter') KA.places.parts.shutter.draw(x); else KA.places.bg[name](x); bgFall[name] = c; }
    return bgFall[name];
  }
  function uiFallback() {                                      // 버튼·판 그림이 없으면 코드로 그려 CSS 변수에 넣는다
    UI.forEach(function (n) { const P = KA.places.parts[n], z = n === 'ticket' || n === 'ribbon' || n === 'btn_play' ? 2 : 1.5, c = document.createElement('canvas'); c.width = Math.round((P.w + 14) * z); c.height = Math.round((P.h + 14) * z); const x = c.getContext('2d'); x.scale(z, z); x.translate(7, 7); P.draw(x); document.documentElement.style.setProperty('--' + n.replace('_', '-'), 'url(' + c.toDataURL('image/png') + ')'); });
  }
  function paintDom(root) {                                    // <canvas data-sprite="coin"> 채우기
    root.querySelectorAll('canvas[data-sprite]').forEach(function (el) {
      const n = el.dataset.sprite, q = look[n]; if (!q) return; const w = el.clientWidth || 32, h = el.clientHeight || w, d = Math.min(window.devicePixelRatio || 1, 2), ov = el.dataset.over == null ? API.over[n] || '' : el.dataset.over, key = n + ov + w + 'x' + h + (img[q.sheet] ? 1 : 0); if (el._k === key) return; el._k = key;
      el.width = Math.round(w * d); el.height = Math.round(h * d); const c = el.getContext('2d'); c.scale(d, d); const s = Math.min(w / (q.f[7] + 6), h / (q.f[8] + 6)); [n, ov].forEach(function (m) { if (m) put1(c, m, (w - q.f[7] * s) / 2, (h - q.f[8] * s) / 2, s); });
    });
  }

  const API = KA.assets = { over: {}, main: null, zoom: 1, frame: 0, clearCuts: clearCuts, load: load, status: status, put: put, mid: mid, bg: bg, paintDom: paintDom, box: function (n) { return look[n] && [look[n].f[7], look[n].f[8]]; }, onLate: function (f) { onLate = f; }, preload: function (n) { if (BG[n]) loadImage(n, bgUrl(n)); }, img: function (n) { return img[n]; } };
})(window.KA = window.KA || {});
