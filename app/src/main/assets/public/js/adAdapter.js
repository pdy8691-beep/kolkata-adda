/* =============================================================================
 * adAdapter.js — 광고 어댑터. 게임 코드는 아래 함수만 호출하고, SDK 차이는 브리지가 감춘다.
 *
 *   AdAdapter.init({ provider, hooks:{pause,resume} })
 *   AdAdapter.showBanner() / hideBanner() / setPlaying(bool)   (플레이 중 배너 숨김)
 *   AdAdapter.showInterstitial(placement)  → Promise<{ shown, reason }>
 *   AdAdapter.passRound(n)                 광고 없이 n판을 센다
 *   AdAdapter.prepareRewarded(placement)   → Promise<boolean>   (보상형 광고 미리 준비)
 *   AdAdapter.showRewarded(placement)      → Promise<{ rewarded, reason }>
 *   (전역 이름은 window.AdAdapter, 내부 이름은 KA.ads 로 같은 객체다)
 *
 * 폴백 원칙 (광고 때문에 게임이 멈추지 않는다)
 *   - 모든 Promise는 reject 하지 않고, 정해진 시간 안에 반드시 끝난다 (run() 참고).
 *   - SDK 미로드·오프라인·광고 없음·오류 → { shown:false } / { rewarded:false } 로 즉시 돌아온다.
 *   - 브리지 안에서 난 예외는 모두 잡아서 "광고 없음"으로 처리한다.
 *
 * 브리지 3종 (config.js 의 provider 가 'auto' 면 환경에 맞춰 고른다: 앱 → AdMob, 웹 → Web 또는 Mock)
 *   Mock   : 테스트용 가짜 광고. SDK 없이 흐름과 콜백을 확인한다. 앱 안에서는 절대 쓰지 않는다.
 *   Web    : Google AdSense H5 Games Ads (Ad Placement API: adBreak / adConfig)   → [AD-CONNECT-WEB]
 *   AdMob  : Capacitor + @capacitor-community/admob 플러그인                      → [AD-CONNECT-ADMOB]
 * ========================================================================== */
(function (KA) {
  'use strict';

  const T = function (k, v) { return KA.i18n.t(k, v); };
  let cfg = null, active = null;
  let hooks = { pause: function () {}, resume: function () {} };
  const st = { provider: 'off', rounds: 0, sinceLast: 99, lastShownAt: 0, lastRewardAt: 0, rewardReady: false, rewardPrep: null, prepFor: '', last: null };

  function slots() { return [document.getElementById('adTop'), document.getElementById('adBottom')].filter(Boolean); }
  function note(kind, result) { st.last = { kind: kind, result: result, at: Date.now() }; if (KA.debugAds) console.log('[ads]', kind, result); return result; }

  /* run(): 광고 1회를 "반드시 끝나는" Promise로 감싼다.
     exec(ctl) 안에서 광고가 실제로 뜨기 시작하면 ctl.started(), 끝나면 ctl.finish(결과)를 부른다.
     ms 안에 시작하지 못하면 폴백 결과로 끝내고, 이후에 늦게 온 콜백은 무시한다. */
  function run(exec, fallback, ms) {
    return new Promise(function (resolve) {
      let settled = false, started = false, t2 = 0;
      const finish = function (v) { if (settled) return; settled = true; clearTimeout(t1); clearTimeout(t2); resolve(v); };
      const ctl = { started: function () { started = true; clearTimeout(t1); }, finish: finish, earned: false, settled: function () { return settled; }, drop: null };   // drop: 브리지가 걸어 둔 구독을 정리하는 함수
      const t1 = setTimeout(function () { if (!started) finish(fallback('timeout', ctl)); }, ms);
      const stuck = function () { if (document.hidden) { t2 = setTimeout(stuck, 5000); return; } if (ctl.drop) ctl.drop(); hooks.resume(); finish(fallback('stuck', ctl)); };   // 광고를 눌러 다른 앱에 가 있는 동안은 기다린다
      t2 = setTimeout(stuck, cfg.hardTimeoutMs);
      try { exec(ctl); } catch (e) { hooks.resume(); finish(fallback('error', ctl)); }
    });
  }

  /* ------------------------------ Off (광고 없음) ------------------------------ */
  const Off = {
    name: 'off',
    available: function () { return true; },
    init: function () {}, banner: function () {},
    interstitial: function (ctl) { ctl.finish({ shown: false, reason: 'off' }); },
    prepareRewarded: function (p, cb) { cb(false, 'off'); },
    rewarded: function (ctl) { ctl.finish({ rewarded: false, reason: 'off' }); }
  };

  /* ------------------------------ Mock (테스트) ------------------------------ */
  function mockFails() { return Math.random() < (cfg.mock.failRate || 0); }

  function mockOverlay(kind, seconds, done) {
    const host = document.getElementById('adOverlay'); if (!host) return done(false);
    const reward = kind === 'reward';
    host.innerHTML =
      '<div class="admock" role="dialog" aria-modal="true">' +
        '<p class="admock-tag">' + T('adLabel') + '</p>' +
        '<h3>' + T(reward ? 'mockReward' : 'mockInter') + '</h3>' +
        '<p class="admock-note">' + T('mockNote') + '</p>' +
        '<div class="admock-bar"><i></i></div>' +
        '<p class="admock-count"></p>' +
        '<button class="btn green" data-act="close" disabled>' + T('close') + '</button>' +
        (reward ? '<button class="btn white" data-act="skip">' + T('skipNoReward') + '</button>' : '') +
      '</div>';
    host.hidden = false;
    const bar = host.querySelector('.admock-bar i'), count = host.querySelector('.admock-count'), btnClose = host.querySelector('[data-act="close"]');
    const t0 = Date.now(); let finished = false;
    const end = function (earned) { if (finished) return; finished = true; clearInterval(iv); host.hidden = true; host.innerHTML = ''; done(earned); };
    const tick = function () {
      const left = seconds - (Date.now() - t0) / 1000;
      bar.style.width = Math.min(100, (1 - left / seconds) * 100) + '%';
      if (left <= 0) { clearInterval(iv); btnClose.disabled = false; count.textContent = reward ? T('rewardReady') : ''; btnClose.focus(); }
      else count.textContent = T(reward ? 'rewardIn' : 'closeIn', { n: Math.ceil(left) });
    };
    const iv = setInterval(tick, 100); tick();
    btnClose.addEventListener('click', function () { end(true); });
    const skip = host.querySelector('[data-act="skip"]'); if (skip) skip.addEventListener('click', function () { end(false); });
  }

  const Mock = {
    name: 'mock',
    available: function () { return true; },
    init: function () {},
    banner: function (show) {
      slots().forEach(function (el) {
        el.innerHTML = show ? '<div class="ad-mock"><b data-i18n="adLabel"></b><span data-i18n="bannerMock"></span><i>320×50</i></div>'
          : '<div class="ad-mock off"><span data-i18n="bannerPaused"></span></div>';
        KA.i18n.applyDom(el);
      });
    },
    interstitial: function (ctl) {
      if (mockFails()) return ctl.finish({ shown: false, reason: 'no_fill' });
      ctl.started(); hooks.pause();
      mockOverlay('inter', cfg.mock.interstitialSeconds, function () { hooks.resume(); ctl.finish({ shown: true, reason: 'viewed' }); });
    },
    prepareRewarded: function (p, cb) { if (mockFails()) cb(false, 'no_fill'); else cb(true); },
    rewarded: function (ctl) {
      ctl.started(); hooks.pause();
      mockOverlay('reward', cfg.mock.rewardedSeconds, function (earned) { hooks.resume(); ctl.finish({ rewarded: !!earned, reason: earned ? 'viewed' : 'dismissed' }); });
    }
  };

  /* =========================================================================
   * [AD-CONNECT-WEB] 웹 광고 브리지 — Google AdSense "H5 Games Ads" (Ad Placement API)
   *   준비 1) index.html <head> 의 [AD-CONNECT-WEB] 주석 블록을 해제하고 ca-pub ID를 넣는다.
   *           그 스니펫이 window.adBreak / window.adConfig 를 정의한다.
   *   준비 2) config.js 의 ads.provider 를 'web' 으로, ads.web.client 를 본인 ID로 바꾼다.
   *   준비 3) 개발 중에는 스크립트 태그에 data-adbreak-test="on" 을 붙여 테스트 광고로 확인한다.
   *   주의   ) Ad Placement API는 http(s) 서버에서만 동작한다 (file:// 로 열면 광고 없음 → 폴백).
   * 전면 광고는 type:'next', 보상형은 type:'reward' 로 요청한다.
   * adBreakDone 은 광고가 안 떠도 항상 호출되므로 그 시점에 Promise를 끝낸다.
   * ====================================================================== */
  function webSdkLoaded() { const a = window.adsbygoogle; return !!a && (a.loaded === true || !Array.isArray(a)); }
  let webReward = null;   // { show:fn|null, viewed:bool, done:result|null, finish:fn|null, started:fn|null }

  const Web = {
    name: 'web',
    available: function () { return typeof window.adBreak === 'function' && typeof window.adConfig === 'function'; },
    init: function () {
      window.adConfig({ preloadAdBreaks: 'on', sound: KA.audio.isSfx() ? 'on' : 'off' });
    },
    sound: function (on) { window.adConfig({ sound: on ? 'on' : 'off' }); },   // 게임 소리 설정을 광고에도 알려 준다
    /* 배너: 예약된 슬롯(#adTop, #adBottom) 안에 AdSense 디스플레이 광고 단위를 넣는다.
       config.js 의 ads.web.bannerSlotTop / bannerSlotBottom 에 광고 단위 ID를 넣으면 활성화된다.
       한 번 넣은 광고 단위를 CSS로 숨겼다 켜지 않는다 (show=false 는 무시). 게임 화면과의 거리 권고는 config.js 주석 참고. */
    banner: function (show) {
      if (!show) return;
      const ids = { adTop: cfg.web.bannerSlotTop, adBottom: cfg.web.bannerSlotBottom };
      slots().forEach(function (el) {
        const slot = ids[el.id]; if (!slot || el.firstChild) return;
        const ins = document.createElement('ins'); ins.className = 'adsbygoogle';
        ins.style.cssText = 'display:inline-block;width:320px;height:' + cfg.banner.height + 'px';
        ins.setAttribute('data-ad-client', cfg.web.client); ins.setAttribute('data-ad-slot', slot);
        el.appendChild(ins);
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      });
    },
    interstitial: function (ctl, placement) {
      if (!webSdkLoaded()) return ctl.finish({ shown: false, reason: 'sdk_not_loaded' });
      window.adBreak({
        type: 'next', name: placement,
        beforeAd: function () { ctl.started(); hooks.pause(); },          // 광고 직전: 게임 정지·음소거
        afterAd: function () { hooks.resume(); },                          // 광고 닫힘: 재개
        adBreakDone: function (info) { ctl.finish({ shown: !!info && info.breakStatus === 'viewed', reason: info ? info.breakStatus : 'unknown' }); }
      });
    },
    /* 보상형은 2단계: (1) 정산 화면이 열릴 때 adBreak 로 준비 → beforeReward 가 showAdFn 을 넘겨준다
                       (2) 플레이어가 "2x" 버튼을 누르면 그 showAdFn 을 호출한다 */
    prepareRewarded: function (placement, cb) {
      if (!webSdkLoaded()) return cb(false, 'sdk_not_loaded');
      const r = webReward = { show: null, viewed: false, done: null, finish: null, started: null };
      window.adBreak({
        type: 'reward', name: placement,
        beforeAd: function () { if (r.started) r.started(); hooks.pause(); },
        afterAd: function () { hooks.resume(); },
        beforeReward: function (showAdFn) { r.show = showAdFn; cb(true); },
        adDismissed: function () { r.viewed = false; },                    // 끝까지 안 봄 → 보상 없음
        adViewed: function () { r.viewed = true; },                        // 끝까지 봄 → 보상
        adBreakDone: function (info) {
          r.done = { rewarded: r.viewed, reason: info ? info.breakStatus : 'unknown' };
          if (!r.show) cb(false, r.done.reason);
          if (r.finish) r.finish(r.done);
        }
      });
    },
    rewarded: function (ctl) {
      const r = webReward;
      if (!r || !r.show) return ctl.finish({ rewarded: false, reason: 'not_ready' });
      if (r.done) return ctl.finish(r.done);
      r.finish = ctl.finish; r.started = ctl.started; webReward = null;
      r.show();
    }
  };

  /* =========================================================================
   * [AD-CONNECT-ADMOB] 앱 광고 브리지 — Capacitor 8 + @capacitor-community/admob 8.5
   *   광고 ID 4개(앱 ID·배너·전면·보상형)는 안드로이드 프로젝트의 kolkata-adda.properties 한 곳에서만 바꾼다.
   *   그 값이 AndroidManifest.xml 과 js/app-config.js(window.KA_APP.admob)에 자동으로 들어간다. 비어 있으면 아래 config.js 의 데모 ID를 쓴다.
   *   테스트 광고: 디버그 빌드이거나 ID가 Google 데모 ID이면 자동으로 테스트 모드다 (config.js 의 testMode:'auto').
   *   시작 순서: 동의 확인(UMP) → SDK 초기화 → 배너·전면 준비. 어느 단계가 실패해도 게임은 광고 없이 진행된다.
   *   네이티브 배너는 웹뷰 위에 겹쳐 뜨므로 예약해 둔 DOM 슬롯이 그 자리를 비워 준다. 플러그인은 배너를 한 번에 1개만 띄운다.
   *   다른 래퍼(Cordova, 순수 WebView)를 쓰면 이 객체의 메서드(init, banner, interstitial, prepareRewarded, rewarded)만 바꾸면 된다.
   * ====================================================================== */
  const DEMO = '3940256099942544', HOUR = 50 * 60 * 1000;     // 받아 둔 광고는 1시간이 지나면 못 쓰므로 50분까지만 쓴다
  function admobPlugin() { return KA.native && KA.native.plugin('AdMob'); }
  function ask(name, arg) { try { return Promise.resolve(admobPlugin()[name](arg)); } catch (e) { return Promise.reject(e); } }   // 플러그인 호출은 모두 이 문을 지난다: 어떤 실패도 Promise 거절로만 돌아온다
  function admobIds() { const a = (KA.app && KA.app.admob) || {}, d = cfg.admob.android; return { banner: a.banner || d.banner, interstitial: a.interstitial || d.interstitial, rewarded: a.rewarded || d.rewarded }; }   // iOS를 추가하면 여기서 분기
  function testing() { if (cfg.testMode !== 'auto') return !!cfg.testMode; const i = admobIds(); return !!(KA.native && KA.native.debug) || [i.banner, i.interstitial, i.rewarded].some(function (v) { return v.indexOf(DEMO) >= 0; }); }
  const am = { ready: null, up: false, banner: 0, want: false, interAt: 0, loading: 0, rewardAt: 0, rewardP: null, rewardT: 0, npa: false, privacy: false, full: null };   // full: 지금 뜨는 중이거나 떠 있는 전체 화면 광고 · banner: 0 없음 · 1 요청 중 · 2 있음
  const fresh = function (at) { return at > 0 && Date.now() - at < HOUR; };
  // 이벤트 구독을 한꺼번에 걸고, 끝나면 모두 해제하는 도우미. 하나라도 걸리지 않으면 나머지도 풀고 실패로 돌려준다
  function admobListen(map) {
    return Promise.all(Object.keys(map).map(function (n) { return Promise.resolve(admobPlugin().addListener(n, map[n])).catch(function () { return null; }); }))
      .then(function (l) { if (l.indexOf(null) >= 0) { admobUnlisten(l); throw new Error('listen'); } return l; });
  }
  function admobUnlisten(list) { list.forEach(function (h) { if (h && h.remove) h.remove(); }); }
  const quiet = function (p) { if (p && p.catch) p.catch(function () {}); };
  /* 전체 화면 광고(전면·보상형)는 한 번에 하나. 구독을 걸고 띄운 뒤, drop() 으로 구독을 풀고 자리를 비운다.
     느린 폰에서 전면 광고가 제한 시간 뒤에 늦게 떠도, 보상형은 그것이 닫힌 다음에 뜬다 (두 광고가 겹치지 않는다) */
  function admobStaged() { return !!am.full && Date.now() - am.full.at < cfg.hardTimeoutMs; }
  function admobPresent(ctl, method, map, fail) {
    let subs = [], end; const f = { at: Date.now(), over: false, gone: new Promise(function (r) { end = r; }) };
    f.drop = function () { if (f.over) return; f.over = true; if (am.full === f) am.full = null; admobUnlisten(subs); subs = []; end(); };
    if (am.full) am.full.drop(); am.full = f; ctl.drop = f.drop;
    admobListen(map).then(function (l) { if (f.over) return admobUnlisten(l); subs = l; return ask(method, {}); }).then(function (r) { if (f.shown) f.shown(r); }).catch(fail);
    return f;
  }
  const admobOpts = function (id) { const o = { adId: id, isTesting: testing() }; if (am.npa) o.npa = true; return o; };

  /* 동의(UMP): 유럽 등 동의가 필요한 지역에서만 창이 뜬다. 인도에서는 바로 지나간다.
     확인 자체가 실패하면(오프라인, AdMob 콘솔에 메시지 미작성) 맞춤 광고를 끈 채로만 진행한다. */
  function admobConsent() {
    const keep = function (i) { am.privacy = !!i && i.privacyOptionsRequirementStatus === 'REQUIRED'; return !i || i.canRequestAds !== false; };
    return Promise.resolve().then(function () { return ask('requestConsentInfo', {}); }).then(function (i) { return i.status === 'REQUIRED' && i.isConsentFormAvailable ? ask('showConsentForm') : i; }).then(keep).catch(function () { am.npa = true; return true; });
  }

  const AdMob = {
    name: 'admob',
    available: function () { return !!admobPlugin(); },
    init: function () {
      return (am.ready = admobConsent().then(function (can) {
        if (!can) return false;                             // 동의하지 않아 광고를 요청할 수 없는 상태
        return ask('initialize', { initializeForTesting: testing(), maxAdContentRating: cfg.admob.maxAdContentRating }).then(function () { am.up = true; AdMob.sound(!KA.audio || KA.audio.isSfx()); AdMob.preloadInterstitial(); if (am.want) quiet(AdMob.banner(true)); return true; });
      }).catch(function () { return false; }));
    },
    sound: function (on) { if (am.up) ask('setApplicationMuted', { muted: !on }).catch(function () {}); },
    banner: function (show) {
      am.want = show; if (!am.up || am.banner === 1) return null;   // 준비되면 마지막 요청대로 맞춘다
      if (am.banner === 2) return ask(show ? 'resumeBanner' : 'hideBanner');                 // 이미 만든 배너는 다시 요청하지 않고 숨겼다 보이기만 한다
      if (!show) return null;
      am.banner = 1; const o = admobOpts(admobIds().banner); o.adSize = cfg.admob.bannerSize; o.position = cfg.admob.bannerPosition; o.margin = 0;
      return ask('showBanner', o).then(function () { am.banner = 2; if (!am.want) return ask('hideBanner'); }, function () { am.banner = 0; });
    },
    preloadInterstitial: function () {                   // 판이 끝났을 때 기다리지 않도록 미리 받아 둔다
      if (!am.up || Date.now() - am.loading < 60000 || fresh(am.interAt)) return; am.loading = Date.now(); am.interAt = 0;   // 응답이 영영 없으면 1분 뒤 다시 요청한다
      ask('prepareInterstitial', admobOpts(admobIds().interstitial)).then(function () { am.interAt = Date.now(); am.loading = 0; }, function () { am.loading = 0; });
    },
    interstitial: function (ctl) {
      if (!am.up || !fresh(am.interAt)) { AdMob.preloadInterstitial(); return ctl.finish({ shown: false, reason: 'not_ready' }); }
      if (admobStaged()) return ctl.finish({ shown: false, reason: 'busy' });
      const done = function (shown, reason) { if (f.over) return; f.drop(); am.interAt = 0; hooks.resume(); AdMob.preloadInterstitial(); ctl.finish({ shown: shown, reason: reason }); };
      const f = admobPresent(ctl, 'showInterstitial', {
        interstitialAdShowed:       function () { ctl.started(); hooks.pause(); },   // 실제로 떴을 때만 대기 시간을 멈춘다
        interstitialAdDismissed:    function () { done(true, 'viewed'); },
        interstitialAdFailedToShow: function () { done(false, 'error'); }
      }, function () { done(false, 'error'); });
    },
    prepareRewarded: function (placement, cb) {
      am.ready.then(function (ok) {
        if (!ok) return cb(false, 'no_consent_or_sdk'); if (fresh(am.rewardAt)) return cb(true);   // 받아 둔 보상형은 어느 자리에서나 쓴다
        if (!am.rewardP || Date.now() - am.rewardT > 60000) {   // 이미 받는 중이면 새로 요청하지 않고 그 결과를 함께 기다린다
          am.rewardT = Date.now(); const p = am.rewardP = ask('prepareRewardVideoAd', admobOpts(admobIds().rewarded)).then(function () { am.rewardAt = Date.now(); if (am.rewardP === p) am.rewardP = null; return true; }, function () { if (am.rewardP === p) am.rewardP = null; return false; });
        }
        am.rewardP.then(function (got) { cb(got, got ? '' : 'load_failed'); });
      }).catch(function () { cb(false, 'error'); });
    },
    rewarded: function (ctl) {
      if (admobStaged()) { am.full.gone.then(function () { if (!ctl.settled()) AdMob.rewarded(ctl); }); return; }   // 앞 광고가 닫히면 이어서. 기다리다 제한 시간이 지나면 띄우지 않는다
      const done = function (reason) { if (f.over) return; f.drop(); am.rewardAt = 0; hooks.resume(); ctl.finish({ rewarded: ctl.earned, reason: reason || (ctl.earned ? 'viewed' : 'dismissed') }); };
      const f = admobPresent(ctl, 'showRewardVideoAd', {
        onRewardedVideoAdShowed:       function () { ctl.started(); hooks.pause(); },
        onRewardedVideoAdReward:       function () { ctl.earned = true; },          // 보상 조건 충족
        onRewardedVideoAdDismissed:    function () { setTimeout(done, 200); },      // 광고 닫힘 → 보상 알림이 조금 늦게 와도 놓치지 않게 잠깐 뒤 확정
        onRewardedVideoAdFailedToShow: function () { done('error'); }
      }, function () { if (!ctl.earned) done('error'); });
      f.shown = function (item) { if (item && item.amount !== undefined) ctl.earned = true; };
    },
    /* 설정 화면의 '광고 개인정보 설정' 단추: 동의가 필요한 지역에서만 보인다 */
    privacy: function () { return ask('showPrivacyOptionsForm', {}); }
  };

  const BRIDGES = { off: Off, mock: Mock, web: Web, admob: AdMob };

  /* ------------------------------ 공개 API ------------------------------ */
  function init(opts) {
    cfg = KA.config.ads; opts = opts || {};
    if (opts.hooks) hooks = opts.hooks;
    let want = opts.provider || cfg.provider; const app = !!(KA.native && KA.native.on);
    if (want === 'auto' || (app && want === 'mock')) want = app ? 'admob' : typeof window.adBreak === 'function' ? 'web' : 'mock';   // 실제 앱에 가짜 광고가 나가는 일은 없다
    const bridge = Object.prototype.hasOwnProperty.call(BRIDGES, want) ? BRIDGES[want] : null;
    if (!bridge) { active = Off; st.note = 'unknown provider: ' + want; }
    else if (!bridge.available()) { active = Off; st.note = want + ' SDK not found; running without ads'; if (window.console) console.warn('[ads] ' + st.note); }
    else active = bridge;
    st.provider = active.name;
    if (opts.failAll) cfg.mock.failRate = 1;

    // 배너 슬롯 높이를 첫 화면 전에 확정한다 → 광고가 늦게 떠도 레이아웃이 밀리지 않는다
    const top = document.getElementById('adTop'), bottom = document.getElementById('adBottom');
    document.documentElement.style.setProperty('--ad-h', cfg.banner.height + 'px');
    let showTop = cfg.banner.top, showBottom = cfg.banner.bottom;
    if (active === Off) showTop = showBottom = false;
    if (active === Web) { showTop = showTop && !!cfg.web.bannerSlotTop; showBottom = showBottom && !!cfg.web.bannerSlotBottom; }   // ID가 없으면 빈 띠를 남기지 않는다
    if (active === AdMob) { showTop = cfg.admob.bannerPosition === 'TOP_CENTER'; showBottom = !showTop; }
    if (top) top.hidden = !showTop;
    if (bottom) bottom.hidden = !showBottom;
    document.documentElement.classList.toggle('ad-below', showBottom);   // 로비의 '시작' 단추를 배너에서 떼어 놓는다 (css .ad-below, scene.js 의 바닥 높이)

    try { quiet(active.init()); } catch (e) { /* SDK 초기화 실패: 광고 없이 진행 */ }
  }

  function showBanner() { try { quiet(active.banner(true)); } catch (e) { /* noop */ } }
  function hideBanner() { try { quiet(active.banner(false)); } catch (e) { /* noop */ } }

  /* 플레이 시작/종료를 알려 준다. banner.duringPlay 가 false 면 플레이 중 배너만 숨긴다 (자리는 그대로라 화면이 밀리지 않는다). */
  function setPlaying(on) { if (cfg.banner.duringPlay) return; if (on) hideBanner(); else showBanner(); }
  function setSound(on) { try { if (active.sound) active.sound(on); } catch (e) { /* noop */ } }

  /* 전면 광고를 띄우지 않고 판만 센다: 찻잔을 깨는 판(즐거운 끝을 끊지 않는다), 그리고 한 판이 몇 판만큼 긴 야시장 */
  function passRound(n) { st.rounds += n; st.sinceLast += n; }

  /* 전면 광고: 판과 정산 화면 사이의 자연스러운 쉬는 지점에서만 부른다. 빈도 제한을 여기서 건다. */
  function showInterstitial(placement) {
    const c = cfg.interstitial, now = Date.now();
    st.rounds++; st.sinceLast++;
    const skip = function (reason) { return Promise.resolve(note('interstitial', { shown: false, reason: reason })); };
    if (active === Off) return skip('off');
    if (st.rounds <= c.skipFirstRounds) return skip('grace');                       // 첫 판은 광고 없이
    if (st.sinceLast < c.everyNRounds) return skip('cadence');                      // N판에 한 번
    if (now - st.lastShownAt < c.minGapSec * 1000) return skip('gap');              // 최소 간격
    if (now - st.lastRewardAt < (c.afterRewardSec || 0) * 1000) return skip('rewarded');   // 방금 스스로 광고를 본 사람은 쉬게 한다
    if (active !== Mock && navigator.onLine === false) return skip('offline');
    return run(function (ctl) { const go = ctl.started; ctl.started = function () { st.sinceLast = 0; st.lastShownAt = Date.now(); go(); }; active.interstitial(ctl, placement); }, function (reason) { return { shown: false, reason: reason }; }, cfg.interstitialTimeoutMs)   // 제한 시간 뒤에 늦게 뜬 광고도 간격에 센다
      .then(function (r) { if (r.shown) { st.sinceLast = 0; st.lastShownAt = Date.now(); } return note('interstitial', r); }).catch(function () { return { shown: false, reason: 'error' }; });
  }

  /* 보상형 준비: 로비·라운드 시작·정산 화면이 열릴 때 자리 이름으로 부른다. 준비 여부만 알려 주며 실패해도 게임에는 영향이 없다. */
  function prepareRewarded(placement) {
    st.rewardReady = false; st.prepFor = placement;
    st.rewardPrep = new Promise(function (resolve) {
      let done = false;
      const finish = function (ok) {
        if (done) { if (ok && st.prepFor === placement) { st.rewardReady = true; st.rewardPrep = Promise.resolve(true); } return; }   // 느린 통신망: 제한 시간 뒤에 도착해도 그때부터 쓴다
        done = true; clearTimeout(t); st.rewardReady = !!ok; resolve(!!ok);
      };
      const t = setTimeout(function () { finish(false); }, cfg.loadTimeoutMs);
      if (active !== Mock && active !== Off && navigator.onLine === false) return finish(false);
      try { active.prepareRewarded(placement, function (ok) { finish(ok); }); } catch (e) { finish(false); }
    });
    return st.rewardPrep;
  }

  /* 보상형 표시: 2배 코인·이어하기·무료 코인 버튼에서 부른다. rewarded:true 일 때만 보상을 지급한다. */
  function showRewarded(placement) {
    const prep = st.rewardPrep && st.prepFor === placement ? st.rewardPrep : prepareRewarded(placement);   // 다른 자리용으로 준비한 광고면 새로 준비
    let t = 0; const limit = new Promise(function (r) { t = setTimeout(function () { r(false); }, cfg.rewardTapMs); });      // 답이 없어도 누른 사람을 이보다 오래 붙잡지 않는다
    return Promise.race([prep.then(function (ready) { return ready || prepareRewarded(placement); }), limit]).then(function (ready) {   // 처음에 못 받았으면 누른 김에 한 번 더 요청한다
      clearTimeout(t); st.rewardPrep = null;
      if (!ready) return { rewarded: false, reason: 'no_fill' };
      return run(function (ctl) { active.rewarded(ctl, placement); }, function (reason, ctl) { return { rewarded: ctl.earned, reason: reason }; }, cfg.loadTimeoutMs);
    }).then(function (r) { st.rewardReady = false; if (r.rewarded) st.lastRewardAt = Date.now(); return note('rewarded', r); }).catch(function () { return { rewarded: false, reason: 'error' }; });
  }

  window.AdAdapter = KA.ads = {
    init: init, showBanner: showBanner, hideBanner: hideBanner, setPlaying: setPlaying, setSound: setSound,
    showInterstitial: showInterstitial, passRound: passRound, prepareRewarded: prepareRewarded, showRewarded: showRewarded,
    needsPrivacy: function () { return active === AdMob && am.privacy; }, showPrivacy: function () { try { quiet(AdMob.privacy()); } catch (e) { /* noop */ } },
    state: st
  };
})(window.KA = window.KA || {});
