/* =============================================================================
 * native.js — 안드로이드 앱(Capacitor) 안에서만 쓰는 기능. 웹에서는 조용히 아무것도 하지 않는다.
 *   KA.native.on                앱 안이면 true            KA.native.debug   디버그 빌드이면 true
 *   KA.native.onBack(fn)        뒤로가기 (fn이 false를 돌려주면 앱을 뒤로 보낸다)
 *   KA.native.onActive(fn)      앱이 앞으로 나오거나(true) 뒤로 갈 때(false)
 *   KA.native.canShare() / share({ title, text, url }) → Promise<'shared' | 'cancel' | 'copied' | 'failed'>  (공유 창을 못 열면 글을 복사해 준다)
 *   KA.native.shareCard(o, canvas)   그림 한 장과 글을 함께 공유. 그림을 못 보내면 글만 보낸다
 *   KA.native.openUrl(url)      개인정보처리방침 등 바깥 주소 열기
 * 앱에서는 app-config.js 가 window.KA_APP 에 버전·광고 ID·주소를 넣어 준다 (kolkata-adda.properties 한 파일에서 자동 생성).
 * ========================================================================== */
(function (KA) {
  'use strict';
  const C = window.Capacitor, on = !!(C && C.isNativePlatform && C.isNativePlatform()), P = function (n) { return (on && C.Plugins && C.Plugins[n]) || null; };
  const quiet = function (p) { if (p && p.catch) p.catch(function () { /* 앱 기능이 없어도 게임은 계속된다 */ }); return p; };
  const safe = function (fn) { try { return quiet(fn()); } catch (e) { return null; } };

  KA.app = window.KA_APP || {};
  KA.native = {
    on: on, debug: on && C.DEBUG === true, plugin: P,
    onBack: function (fn) { const A = P('App'); if (A) safe(function () { return A.addListener('backButton', function () { if (fn() === false) safe(function () { return A.minimizeApp({}); }); }); }); },
    onActive: function (fn) { const A = P('App'); if (A) safe(function () { return A.addListener('appStateChange', function (e) { fn(!!(e && e.isActive)); }); }); },
    canShare: function () { return !!P('Share') || (!on && typeof navigator.share === 'function'); },
    share: function (o) {
      const S = P('Share'), d = { title: o.title, text: o.text }; if (o.url) d.url = o.url;
      const copy = function (e) {
        if (e && (e.name === 'AbortError' || /cancel/i.test(e.message || ''))) return 'cancel';
        try { return navigator.clipboard.writeText(o.text + (o.url ? ' ' + o.url : '')).then(function () { return 'copied'; }, function () { return 'failed'; }); } catch (x) { return 'failed'; }
      };
      try { return Promise.resolve(S ? S.share(d) : navigator.share(d)).then(function () { return 'shared'; }, copy); } catch (e) { return Promise.resolve(copy(e)); }
    },
    shareCard: function (o, canvas) {                        // 앱: CardFile 플러그인이 임시 파일로 저장 → 공유 창. 웹: 파일 공유를 지원하는 브라우저만
      const me = KA.native, F = P('CardFile'), S = P('Share'), text = o.text + (o.url ? ' ' + o.url : ''), plain = function (e) { return e && (e.name === 'AbortError' || /cancel/i.test(e.message || '')) ? 'cancel' : me.share(o); };
      try {
        if (on) { if (!F || !S) return me.share(o); return Promise.resolve(F.save({ data: canvas.toDataURL('image/jpeg', 0.88).split(',')[1] })).then(function (r) { return S.share({ title: o.title, text: text, files: [r.uri] }); }).then(function () { return 'shared'; }, plain); }
        if (typeof navigator.canShare !== 'function' || !canvas.toBlob) return me.share(o);
        return new Promise(function (r) { canvas.toBlob(r, 'image/jpeg', 0.88); }).then(function (b) { const f = b && [new File([b], 'kolkata-adda.jpg', { type: 'image/jpeg' })]; if (!f || !navigator.canShare({ files: f })) return me.share(o); return navigator.share({ files: f, title: o.title, text: text }).then(function () { return 'shared'; }); }).catch(plain);
      } catch (e) { return me.share(o); }
    },
    openUrl: function (url) { if (!/^https:\/\//.test(url || '')) return; window.open(url, '_blank'); }   // Capacitor는 바깥 주소를 기본 브라우저로 연다
  };
})(window.KA = window.KA || {});
