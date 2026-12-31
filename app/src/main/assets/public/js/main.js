/* =============================================================================
 * main.js — 부팅과 배선. 모듈을 서로 연결하고 저장·보상·광고 흐름의 순서를 정한다.
 *   부팅: 저장 → 언어 → 광고 자리 → (폰트 + 그림) → 셔터가 올라가며 로비
 *   흐름: 로비 → 셔터 → 60초 → (이어하기) → 셔터 → (찻잔 깨기 | 전면 광고) → 정산 → 다음 날 / 다시 / 로비
 *   야시장: 아따 → 셔터 → 하트가 다할 때까지, 사이사이 선물 고르기 → 셔터 → 전면 광고 → 정산
 *   URL : ?lang=bn|en  ?ads=mock|web|admob|off  ?adfail=1  ?speed=4  ?debug=1  ?day=7  ?fest=boro|pithe|poila  ?event=rain|match|dark|storm
 * ========================================================================== */
(function (KA) {
  'use strict';
  const E = KA.engine, UI = KA.ui, SC = KA.scene, AU = KA.audio, AdAdapter = KA.ads, I18N = KA.i18n, ST = KA.storage, C = KA.config, NA = KA.native;
  const T = function (k, v) { return I18N.t(k, v); }, qs = new URLSearchParams(NA.on || !C.debugUrl ? '' : location.search), $ = function (id) { return document.getElementById(id); };
  const pick = function (k) { const L = I18N.list(k); return L[(Math.random() * L.length) | 0]; };

  const S = KA.state = { save: ST.load(), day: 1, busy: false, freeAmount: function () { return C.freeCoins.base + C.freeCoins.perPlace * E.dayInfo(save.day).placeIndex; } };
  const save = S.save, persist = function () { save.coins = Math.min(1e9, save.coins); ST.save(save); };
  const sing = function (m) { AU.music(m); AU.rain((m === 'play' || m === 'fever' || m === 'last') && E.wet()); };
  const tune = function () { sing(E.feverT > 0 ? 'fever' : E.last ? 'last' : 'play'); };                          // 판 중의 지금 상황에 맞는 음악   // 판 중의 배경음: 비 오는 날에는 빗소리도
  let switching = 0, duel = null;                              // switching: 셔터로 화면을 바꾸기 시작한 시각(0이면 아님) · duel: { n, turn, seed, scores } 아따 대결 진행 중

  /* 화면을 바꾸는 동안에는 다른 단추를 받지 않는다. 셔터가 멈췄는데도 전환이 끝나지 않은 채라면 스스로 풀려 게임이 멈춘 채로 남지 않는다 */
  const locked = function () { if (switching && !SC.moving() && Date.now() - switching > 900) { switching = 0; if (window.console) console.error('[flow] screen change did not finish'); } return switching > 0; };

  const atLobby = function () { return E.state === 'lobby' && !locked(); };   // 판이 시작된 뒤 늦게 온 광고 결과가 로비를 다시 띄우지 않게

  /* ------------------------------- 로비 ------------------------------- */
  function lobby() { S.today = ST.today(); duel = null; const f = ST.festival(qs.get('fest')); if (f !== S.fest) SC.invalidate(); S.fest = f; E.festMult = f ? f.coins : 1; E.taste = (f && f.taste) || 0; S.day = Math.min(S.day, save.day); SC.focus(false); SC.setInfo(E.dayInfo(S.day)); SC.show('lobby', E.dayInfo(S.day).place); UI.renderLobby(S.day); sing('lobby'); AdAdapter.setPlaying(false); if (ST.freeLeft(save) > 0) AdAdapter.prepareRewarded('free_coins'); }
  function newDay() { if (E.state === 'lobby' && S.today && S.today !== ST.today() && !locked() && !UI.current()) lobby(); }   // 켜 둔 채 자정을 넘긴 뒤 돌아오면 선물·미션·명절을 새로 읽는다
  function toLobby() {                                         // 정산·일시정지에서 로비로: 셔터가 닫혔다가 로비가 열린다
    if (locked()) return; switching = Date.now(); UI.close(true);
    const go = function () { E.toLobby(); SC.clear(); lobby(); SC.shutterTo(0, 0.45, function () { switching = 0; }); };
    if (SC.shutterAt() >= 1) go(); else { E.pause(); SC.shutterTo(1, 0.22, go); }
  }

  /* ------------------------------- 라운드 ------------------------------- */
  function startRound(day) {
    if (locked() || ((E.state === 'playing' || E.state === 'intro') && !E.paused)) return; switching = Date.now(); S.day = day; AU.unlock(); UI.close(true); UI.hideLobby(); const info = E.dayInfo(day), nextPlace = E.dayInfo(day + 1).place; KA.assets.preload(nextPlace);
    if (day >= C.items.fromDay && !save.helped) { save.helped = true; for (const k in save.items) save.items[k] = Math.min(C.items.max, save.items[k] + C.items.gift); persist(); S.itemHint = true; UI.toast(T('itemGift', { n: C.items.gift }), 'low'); AU.play('gift'); }   // 도우미가 처음 열리는 날의 선물
    const go = function () { switching = 0; if (!document.hidden) AU.duck(false); SC.clear(); SC.focus(false); SC.setInfo(info); SC.show('play', info.place); E.startRound(day, !save.tutorial); };
    if (SC.shutterAt() >= 1) go(); else SC.shutterTo(1, 0.24, go);
  }

  /* 야시장: 오늘 날짜로 정한 같은 손님이 모두에게 온다. 가게 단계와 상관없이 같은 조건이다 */
  function startNight() {
    const n = ST.nightInfo(save); if (!n.open || locked() || ((E.state === 'playing' || E.state === 'intro') && !E.paused)) return; switching = Date.now(); S.day = save.day; AU.unlock(); UI.close(true); UI.hideLobby(); KA.assets.preload('para4');
    const go = function () { switching = 0; if (!document.hidden) AU.duck(false); SC.clear(); SC.focus(false); SC.setInfo({ night: true }); SC.show('play', 'para4'); E.startRound(save.day, false, null, { seed: ST.nightSeed(), best: n.best, first: n.first }); };
    if (SC.shutterAt() >= 1) go(); else SC.shutterTo(1, 0.24, go);
  }
  // 긴 판이라 선물을 고를 때마다 그때까지 번 코인을 먼저 저장한다. 앱이 꺼져도 잃지 않는다
  function bankNight() { const G = E.night; if (!G) return; save.coins += E.coins - (G.banked || 0); G.banked = E.coins; persist(); }
  function onPick() { bankNight(); AU.play('gift'); UI.haptic([12, 40, 20]); setTimeout(function () { if (E.state === 'pick' && !UI.current()) UI.showPick(E.night); }, 460); }
  function onPerk(id) { if (E.takePerk(id)) { UI.close(true); AU.play('buy'); UI.haptic(16); tune(); } }
  function nightDone(sum) {
    const G = sum.night, r = ST.addNight(save, sum); save.coins += Math.max(0, sum.coins - (G.banked || 0)) + r.coins; save.rounds++; save.bestCombo = Math.max(save.bestCombo, sum.bestCombo); ST.addMissions(save, sum); ST.addTime(save, 0, 1); ST.addRegulars(save, sum.looks); persist(); sing(null);
    /* [AD-HOOK-INTERSTITIAL] 야시장도 라운드 종료와 같은 규칙으로 부른다. 60초를 한 판으로 센다 */
    AdAdapter.passRound(Math.max(0, Math.floor(sum.seconds / C.roundSeconds) - 1));
    (save.rounds <= C.ads.interstitial.newPlayerRounds ? Promise.resolve() : AdAdapter.showInterstitial('round_end')).then(function () {
      UI.showResults({ night: true, n: sum.served, today: r.best, ok: sum.ok, day: save.day, stars: sum.stars, goals: sum.goals, goalDone: sum.goalDone, prog: sum.prog, coins: sum.coins, starCoins: r.coins, badge: r.top ? 'nightTop' : r.today ? 'todayBest' : '', big: r.top || r.today, bestCombo: sum.bestCombo, isLatest: false, doubled: false, busy: false });
      AdAdapter.setPlaying(false); AdAdapter.prepareRewarded('double_coins');
    });
  }

  // 판이 끝났다: 코인·별을 먼저 저장하고(광고 중 앱이 닫혀도 잃지 않게) → 찻잔 깨기 또는 전면 광고 훅 → 정산 화면
  function onFinish(sum) {
    if (sum.duel) return duelTurnDone(sum); if (sum.night) return nightDone(sum);
    const old = save.stars[sum.day] || 0, latest = sum.day === save.day, isBest = sum.coins > save.best && save.rounds > 0, isCombo = sum.bestCombo > save.bestCombo && sum.bestCombo >= 15 && save.rounds > 2, isToday = ST.addDaily(save, sum); let starCoins = 0;
    const badge = isBest ? 'newBest' : isCombo ? 'newCombo' : isToday ? 'todayBest' : ''; save.bestCombo = Math.max(save.bestCombo, sum.bestCombo);   // 배지는 하나만: 최고 코인 → 최고 콤보 → 오늘의 최고
    save.coins += sum.coins; save.rounds++; if (sum.coins > save.best) save.best = sum.coins;
    if (sum.ok) { save.fails = 0; if (sum.stars > old) { starCoins = (sum.stars - old) * C.starCoins; save.stars[sum.day] = sum.stars; save.coins += starCoins; } save.goals = save.goals || {}; if (sum.stars >= old) { save.goals = {}; save.goals[sum.day] = sum.goalDone; } if (latest) save.day = sum.day + 1; }
    else if (latest) save.fails++;
    if (latest) save.ease = E.nextEase(save.ease, sum);        // 다음 판 난이도: 실패하면 쉬워지고 통과하면 조금씩 되돌아온다
    ST.addMissions(save, sum); ST.addTime(save, 0, 1); const newStory = ST.addRegulars(save, sum.looks)[0], X = C.smash; save.bhar = Math.min(X.need, save.bhar + sum.lanes[0]); const crack = save.bhar >= X.need, opened = latest && sum.ok && save.day === C.night.fromDay; persist(); sing(null);
    let smashed = 0;
    /* [AD-HOOK-INTERSTITIAL] 라운드 종료 전면 광고. 어댑터가 빈도 제한·타임아웃·폴백을 처리하며
       광고가 없거나 실패해도 Promise는 곧바로 끝나 정산 화면으로 넘어간다. */
    const rookie = save.rounds <= C.ads.interstitial.newPlayerRounds;   // 처음 온 사람은 몇 판 동안 전면 광고 없이
    (crack ? new Promise(smashTime) : rookie ? Promise.resolve() : AdAdapter.showInterstitial('round_end')).then(function () {   // 찻잔을 깨는 판에는 전면 광고를 부르지 않는다. 기분 좋게 끝나게
      UI.showResults({ ok: sum.ok, smashed: smashed, day: sum.day, stars: sum.stars, goals: sum.goals, goalDone: sum.goalDone, prog: sum.prog, coins: sum.coins, starCoins: starCoins, badge: badge, big: isBest || !!sum.event, event: sum.event, bestCombo: sum.bestCombo, isLatest: latest, left: C.roundSeconds - sum.seconds, tip: save.fails, doubled: false, busy: false });
      AdAdapter.setPlaying(false); AdAdapter.prepareRewarded('double_coins');
      const say = opened ? T('nightOpen') : smashed ? T('smashGot', { n: smashed }) : newStory ? T('regUp', { name: I18N.list('reg_' + newStory)[0] }) : ''; if (say) setTimeout(function () { if (UI.current() === 'mResults') UI.toast(say, 'high'); }, opened ? 1500 : 1000);
    });
    // 찻잔 깨기: 번 코인은 끝난 뒤 저장한다. 중간에 앱이 꺼지면 쌓인 잔이 그대로 남아 다음 판 뒤에 다시 나온다
    function smashTime(done) {
      const each = Math.max(X.min, Math.round(sum.coins * X.share)); AU.music('fever'); AdAdapter.passRound(1);
      SC.smash({ cups: X.need, seconds: X.seconds, each: each, gold: X.gold, goldAt: 5 + ((Math.random() * 14) | 0) }, function (coins, lucky) { save.bhar = 0; smashed = coins; save.coins += coins; if (lucky && save.helped) { const k = save.items.thala <= save.items.mishti ? 'thala' : 'mishti'; save.items[k] = Math.min(C.items.max, save.items[k] + 1); } persist(); sing(null); done(); });
    }
  }

  /* ------------------------------- 아따 대결 -------------------------------
     폰 하나를 돌려 가며 같은 손님을 같은 순서로 받는다. 서버도 로그인도 필요 없고, 대결 중에는 전면 광고를 부르지 않는다. */
  function startDuel(n) {
    if (locked()) return; switching = Date.now(); duel = { n: n, turn: 0, seed: (Math.random() * 4294967296) >>> 0, scores: [] }; UI.close(true); UI.hideLobby();
    const go = function () { switching = 0; E.toLobby(); SC.clear(); sing(null); UI.showPass(duel); }; if (SC.shutterAt() >= 1) go(); else SC.shutterTo(1, 0.24, go);
  }
  function duelTurn() {
    if (locked() || !duel) return; AU.unlock(); UI.close(true); const place = E.dayInfo(S.day).place, best = Math.max.apply(null, [0].concat(duel.scores));
    SC.clear(); SC.focus(false); SC.setInfo({ duel: { turn: duel.turn, best: best } }); SC.show('play', place); E.startRound(S.day, false, { seed: duel.seed, best: best, turn: duel.turn, n: duel.n });
  }
  function duelTurnDone(sum) {
    if (!duel) return; duel.scores.push(sum.coins); duel.turn++; sing(null); AdAdapter.setPlaying(false);
    if (duel.turn < duel.n) { UI.showPass(duel); return; }
    const bonus = C.duel.coinsPerPlayer * duel.n; save.coins += bonus; save.duels = (save.duels || 0) + 1; ST.addDuel(save); persist(); UI.showDuelEnd(duel, bonus);
  }

  /* [AD-HOOK-REWARDED] 보상형 광고 3곳. rewarded:true 일 때만 보상을 준다. */
  function rewarded(placement, give, after) { return AdAdapter.showRewarded(placement).then(function (r) { if (r.rewarded) give(); else UI.toast(T(r.reason === 'dismissed' ? 'adSkipped' : 'adFailed')); if (after) after(!!r.rewarded); }); }
  function onDouble() {
    const r = UI.results(); if (!r || r.doubled || r.busy || r.coins <= 0) return; const bonus = r.coins; UI.rewardBusy(true);
    rewarded('double_coins', function () { save.coins += bonus; persist(); UI.rewardDone(bonus * 2); AU.play('buy'); }, function (ok) { if (!ok) { UI.rewardBusy(false); AdAdapter.prepareRewarded('double_coins'); } });
  }
  function onFree(kind) {                                      // '오늘' 창: 코인(free_coins) 또는 큰 쟁반 하나(free_item)
    const item = kind === 'free_item'; if (S.busy || ST.freeLeft(save) <= 0 || (item && save.items.thala >= C.items.max)) return; const n = S.freeAmount(); S.busy = kind; UI.renderToday();
    rewarded('free_coins', function () { ST.useFree(save); if (item) save.items.thala++; else save.coins += n; persist(); AU.play('gift'); UI.toast(item ? '+' + I18N.num(1) + ' ' + T('it_thala') : '+' + I18N.num(n) + ' ' + T('coins')); SC.petals(24, 180, 200, 360); }, function () { S.busy = false; UI.renderToday(); if (atLobby()) { UI.renderLobby(S.day); if (ST.freeLeft(save) > 0) AdAdapter.prepareRewarded('free_coins'); } });
  }
  function onRevive(yes) {
    if (E.state !== 'revive' || S.busy) return; if (!yes) { UI.close(true); E.giveUp(); return; } S.busy = true; UI.reviveBusy(true);
    rewarded('revive', function () { UI.close(true); E.revive(); AU.play('go'); sing('play'); }, function (ok) { S.busy = false; UI.reviveBusy(false); if (!ok) { UI.close(true); E.giveUp(); } });
  }

  /* ------------------------------- 상점 · 오늘의 미션과 선물 ------------------------------- */
  const OWN = { skin: 'skins', cup: 'cups' }, dress = function () { const c = save.cup ? 'cup_' + save.cup : ''; KA.assets.over = c ? { chai0: c, chai2: c } : {}; SC.invalidate(); };   // 고른 찻잔 무늬를 모든 찻잔에 입힌다
  function onBuy(o) {
    const w = /^(skin|cup)-wear$/.exec(o.kind); if (w) { if (o.id && save[OWN[w[1]]].indexOf(o.id) < 0) return; save[w[1]] = o.id; persist(); dress(); UI.renderShop(); AU.play('open'); return; }
    if (o.kind === 'item' || OWN[o.kind]) {
      const it = o.kind === 'item', L = OWN[o.kind], c = it ? C.items[o.id].cost : C[L].filter(function (k) { return k.id === o.id; })[0].cost; if (it ? save.items[o.id] >= C.items.max : save[L].indexOf(o.id) >= 0) return;
      if (save.coins < c) { AU.play('notready'); UI.haptic(12); UI.toast(T('needCoins')); return; } save.coins -= c; if (it) save.items[o.id]++; else { save[L].push(o.id); save[o.kind] = o.id; } persist(); dress(); UI.renderShop(); UI.haptic([14, 30, 14]); AU.play(it ? 'gift' : 'buy'); if (!it) { UI.toast(pick('bought')); SC.petals(26, 180, SC.M.H * 0.24, 380); } if (!$('lobby').hidden) UI.renderLobby(S.day); return;
    }
    let cost = 0; if (o.kind === 'up') { cost = C.upgrades[o.id].costs[save.up[o.id]]; } else { const v = C.variants[o.id][save.menu[o.id] + 1]; cost = v && v.cost; }
    if (!cost) return; if (save.coins < cost) { AU.play('notready'); UI.haptic(12); UI.toast(T('needCoins')); return; }
    if (o.kind === 'up') save.up[o.id]++; else save.menu[o.id]++; save.coins -= cost; persist(); E.refresh(); SC.invalidate(); UI.renderShop(); UI.haptic([14, 30, 14]);
    AU.play('buy'); UI.toast(pick('bought')); SC.petals(26, 180, SC.M.H * 0.24, 380); SC.quip(); if (!$('lobby').hidden) UI.renderLobby(S.day);
  }
  function openShop() { SC.focus(true); UI.hideLobby(); UI.renderShop(); UI.open('mShop'); }
  function onClaim(i) { const m = ST.missions(save)[i]; if (!m || !m.ready) return; m.raw.done = true; save.coins += m.coins; persist(); AU.play('gift'); UI.haptic(16); UI.toast('+' + I18N.num(m.coins) + ' ' + T('coins')); UI.renderToday(); UI.renderLobby(S.day); }
  function onGift() { if (!ST.giftReady(save)) return; const n = ST.takeGift(save); persist(); AU.play('gift'); UI.haptic([12, 40, 20]); UI.toast('+' + I18N.num(n) + ' ' + T('coins')); SC.petals(30, 180, 220, 400); UI.renderToday(); UI.renderLobby(S.day); }

  function onClaimReg() {
    const k = UI.regPick(), i = k && ST.regInfo(save, k); if (!i || !i.ready) return; const n = C.regulars.coins[i.got]; save.regGot[k] = i.got + 1; save.coins += n; persist(); AU.play('gift'); UI.haptic([12, 40, 20]); UI.toast('+' + I18N.num(n) + ' ' + T('coins')); UI.renderRegs(); UI.renderLobby(S.day);
  }
  function useItem(id) {                                     // 판 중에 도우미 쓰기
    if (!E.itemsOn) return false; if (save.items[id] <= 0) { AU.play('notready'); return true; }
    if (E.useItem(id)) { save.items[id]--; S.itemHint = false; persist(); UI.haptic([16, 24, 30]); } return true;
  }
  /* 자랑하기: 결산 그림 한 장과 글로 폰의 공유 창을 연다. 점수와 (설정돼 있으면) 스토어 주소만 보내고 다른 정보는 보내지 않는다 */
  let sharing = false;
  function share(text, card) {
    if (sharing) return; sharing = true; AU.play('ui'); const o = { title: T('title'), text: text, url: C.share.url || KA.app.storeUrl || '' }; let pic = null; if (card) try { pic = KA.card(card); } catch (e) { pic = null; }
    (pic ? NA.shareCard(o, pic) : NA.share(o)).then(function (r) { sharing = false; if (r === 'copied') UI.toast(T('copied'), 'high'); else if (r === 'failed') UI.toast(T('shareFail'), 'high'); }, function () { sharing = false; });
  }

  /* ------------------------------- 입력 ------------------------------- */
  function catchCrow() { const p = E.catchCrow(save.helped && save.items.mishti < C.items.max); if (!p) return; S.crowHint = false; save.crow = true; if (p.kind === 'item') save.items.mishti++; persist(); UI.haptic([10, 30, 20]); }
  function pauseGame() { if (locked()) return; if (E.pause()) { $('btnRestart').hidden = !!E.duel; AU.play('ui'); sing(null); UI.renderSettings(); UI.open('mPause'); } }
  function onPointer(ev) {
    ev.preventDefault(); AU.unlock(); const p = SC.toLogical(ev.clientX, ev.clientY); if (SC.smashing()) { SC.tapSmash(p[0], p[1]); return; } if (E.state === 'pick') { if (!UI.current()) UI.showPick(E.night); return; }
    if (E.state === 'lobby') { if (!UI.current() && !locked()) { if (SC.tapLobby(p[0], p[1]) === 'shop') openShop(); } return; }
    if (E.paused && !UI.current()) return pauseGame();         // 멈춰 있는데 창이 없으면 일시정지 창을 다시 연다
    if (E.state !== 'playing' || E.paused) return; const b = SC.M.pause; if (b && p[0] <= b.x + b.w && p[1] <= b.y + b.h) return pauseGame();
    if (SC.crowHit(p[0], p[1])) return catchCrow(); const it = SC.itemAt(p[0], p[1]); if (it && useItem(it)) return; const lane = E.hitLane(p[0], p[1]); if (lane >= 0) E.tapLane(lane);
  }
  function onKey(ev) { const k = ev.key.toLowerCase(); if (E.state === 'playing' && !E.paused) { const l = { '1': 0, '2': 1, '3': 2, a: 0, s: 1, d: 2, arrowleft: 0, arrowdown: 1, arrowright: 2 }[k]; if (l !== undefined) { ev.preventDefault(); if (!ev.repeat) E.tapLane(l); } else if (k === 'escape' || k === 'p') pauseGame(); else if (k === 'q') useItem('mishti'); else if (k === 'e') useItem('thala'); } }
  /* 안드로이드 뒤로가기: 창 닫기 → 일시정지 → 로비 → (로비에서는) 앱을 뒤로 보낸다. false 를 돌려주면 앱이 뒤로 간다 */
  function onBack() {
    if (locked() || SC.smashing() || E.state === 'pick' || !$('adOverlay').hidden || !$('loading').hidden) return true; const m = UI.current(), r = UI.results();
    if (m === 'mPause') { UI.close(true); E.resume(); tune(); } else if (m === 'mResults') { if (!r || !r.busy) { S.day = save.day; toLobby(); } } else if (m === 'mPass' || m === 'mDuelEnd') toLobby(); else if (m === 'mRevive') return true; else if (m) UI.close();
    else if (E.state === 'playing' || E.state === 'intro') pauseGame(); else if (E.state === 'lobby') return false; return true;
  }

  /* 플레이 시간: 화면이 보이는 동안만 잰다. 폰 안에만 적고 어디로도 보내지 않는다 (설정에서 직접 보낼 수 있다) */
  let seenAt = 0, part = 0; function countTime() { const now = Date.now(), d = (now - seenAt) / 1000; if (seenAt && d > 0) { part += Math.min(20, d); const n = Math.floor(part); part -= n; if (n) { ST.addTime(save, n); persist(); } } seenAt = document.hidden ? 0 : now; }

  /* ------------------------------- 배선 ------------------------------- */
  function wire() {
    E.resting = function () { return (E.state === 'lobby' || E.state === 'results' || E.paused) && SC.resting(); };
    E.regLevel = function (look) { return ST.regInfo(save, look).lv; };
    E.canRevive = function () { return AdAdapter.state.provider !== 'off' && AdAdapter.state.rewardReady; };
    E.on('roundstart', function () { AU.pitch(0); AdAdapter.setPlaying(true); sing('play'); if (!E.duel) AdAdapter.prepareRewarded('revive'); })
     .on('go', function () { AU.play('go'); })
     .on('tap', function (e) { AU.play(e.id === 'chai' ? 'pour' : e.id === 'roll' ? (e.step === 1 ? 'sizzle' : 'flip') : 'crunch', e.step); UI.haptic(8); })
     .on('serve', function (e) { AU.pitch(e.combo); if (!e.nth) AU.play(e.judge === 'quick' ? 'quick' : e.judge === 'late' ? 'late' : 'serve', e.combo % 15); })
     .on('arrive', function (e) { if (e.cust.kind === 'any' && !S.metAny) { S.metAny = true; UI.toast(T('w_any'), 'high'); } })
     .on('multi', function (e) { UI.haptic(e.n > 2 ? [14, 20, 14, 20, 26] : [12, 20, 16]); }).on('last', function () { AU.play('cheer'); UI.haptic([20, 30, 40]); tune(); })
     .on('crow', function () { S.crowHint = !save.crow; }).on('crowgone', function () { S.crowHint = false; }).on('pick', onPick).on('perk', function (e) { if (e.id === 'purse') bankNight(); })
     .on('wrong', function () { AU.pitch(0); AU.play('wrong'); UI.haptic([20, 30, 20]); }).on('nudge', function () { AU.play('notready'); }).on('notready', function () { AU.play('notready'); }).on('blocked', function () { AU.play('notready'); }).on('wasted', function () { AU.play('late'); })
     .on('miss', function () { AU.pitch(0); AU.play('miss'); UI.haptic(45); }).on('combo', function () { AU.play('combo'); UI.haptic([14, 24, 14]); }).on('goal', function () { AU.play('goal'); }).on('chaiready', function () { if (E.waitingFor(0)) AU.play('ready'); }).on('cooked', function () { AU.play('ready'); })
     .on('fever', function () { AU.play('fever'); sing('fever'); UI.haptic([20, 30, 20, 30, 50]); }).on('feverend', function () { AU.play('feverend'); tune(); })
     .on('rushend', function () { AU.play('feverend'); }).on('item', function () { AU.play('dish'); }).on('goalwave', function () { AU.play('cheer'); UI.haptic([20, 30, 40]); }).on('lightoff', function () { AU.play('zap'); UI.haptic(40); }).on('lighton', function () { AU.play('lamp'); })
     .on('tick', function () { AU.play('tick'); }).on('tutorialdone', function () { save.tutorial = true; persist(); AU.play('goal'); })
     .on('revive', function () { sing(null); AU.play('whistle'); UI.open('mRevive'); }).on('roundend', function (e) { sing(null); AU.play(e.reason === 'fail' ? 'miss' : 'whistle'); UI.haptic(30); }).on('finish', onFinish);

    UI.on('play', function () { AU.play('go'); UI.haptic(16); startRound(S.day); }); UI.on('next', function () { const r = UI.results(); if (r.busy) return; AU.play('ui'); if (r.night) startNight(); else startRound(r.ok && r.isLatest ? r.day + 1 : r.day); }); UI.on('toLobby', function () { const r = UI.results(); if (r && r.busy) return; S.day = save.day; toLobby(); });
    UI.on('resShop', function () { const r = UI.results(); if (r && r.busy) return; if (locked()) return; switching = Date.now(); UI.close(true); E.toLobby(); SC.clear(); S.day = save.day; lobby(); SC.shutterTo(0, 0.45, function () { switching = 0; openShop(); }); });
    UI.on('again', function () { const r = UI.results(); if (r.busy) return; AU.play('ui'); startRound(r.day); });
    UI.on('night', function () { AU.play('go'); UI.haptic(16); startNight(); }); UI.on('perk', onPerk);
    UI.on('playLog', function () { countTime(); const L = save.stat.log; share([T('playLog') + ' v' + (KA.app.version || C.version)].concat(Object.keys(L).sort().map(function (k) { return T('playRow', { d: k, m: Math.round(L[k][0] / 6) / 10, s: L[k][1], r: L[k][2] }); })).join('\n')); });
    UI.on('duel', function () { UI.renderDuel(); UI.open('mDuel'); }); UI.on('duelStart', function (n) { AU.unlock(); AU.play('go'); startDuel(n); }); UI.on('duelReady', duelTurn); UI.on('rematch', function () { AU.play('ui'); startDuel(duel.n); }); UI.on('duelHome', toLobby);
    UI.on('shop', openShop); UI.on('buy', onBuy); UI.on('today', function () { UI.renderToday(); UI.open('mToday'); }); UI.on('adda', function () { UI.renderAdda(); UI.open('mAdda'); }); UI.on('claim', onClaim); UI.on('takeGift', onGift);
    UI.on('map', function () { UI.renderMap(S.day); UI.open('mMap'); }); UI.on('goDay', function (d) { if (!atLobby()) return; S.day = d; UI.close(true); AU.play('open'); lobby(); }); UI.on('freeYes', function () { onFree('free_coins'); }); UI.on('freeItem', function () { onFree('free_item'); }); UI.on('double', onDouble);
    UI.on('regs', function () { UI.regReset(); UI.renderRegs(); UI.open('mRegs'); }); UI.on('claimReg', onClaimReg); UI.on('share', function () { const r = UI.results(); if (r.night) return share(T('shareNight', { n: r.n }), { type: 'night', n: r.n, stars: r.stars, combo: r.bestCombo, date: ST.today() }); share(T('shareDay', { n: r.coins, d: r.day }), { type: 'day', day: r.day, place: E.dayInfo(r.day).placeIndex, coins: r.coins, stars: r.stars, combo: r.bestCombo, event: r.event }); }); UI.on('shareDuel', function () { if (duel && duel.winner) share(T('shareDuel', duel.winner), { type: 'duel', scores: duel.scores }); });
    UI.on('privacy', function () { NA.openUrl(KA.app.privacyUrl); }); UI.on('adPrivacy', function () { AdAdapter.showPrivacy(); });
    UI.on('reviveYes', function () { onRevive(true); }); UI.on('reviveNo', function () { onRevive(false); });
    UI.on('settings', function () { UI.renderSettings(); UI.open('mSettings'); }); UI.on('resume', function () { UI.close(true); E.resume(); AU.play('ui'); tune(); }); UI.on('restart', function () { if (E.night) startNight(); else startRound(S.day); });
    UI.on('quit', function () { if (E.night && E.state === 'playing' && E.served > 0 && !locked()) { UI.close(true); E.giveUp(); } else toLobby(); });   // 야시장은 그만둬도 거기까지의 기록이 남는다
    UI.on('closed', function (m) { if (m === 'mShop') { SC.focus(false); UI.renderLobby(S.day); } newDay(); });
    const lang = function (l) { I18N.setLang(l); save.lang = l; persist(); AU.play('ui'); }; UI.on('lang', function () { lang(I18N.lang === 'en' ? 'bn' : 'en'); }); UI.on('setLang', lang);
    UI.on('set', function (k) { save[k] = save[k] === false; persist(); if (k === 'sound') { AU.setSfx(save.sound); AdAdapter.setSound(save.sound); } if (k === 'music') AU.setMusic(save.music); if (k === 'haptic') UI.haptic(20); AU.play('ui'); UI.renderSettings(); });

    const cv = $('game'); cv.addEventListener('pointerdown', onPointer); cv.addEventListener('contextmenu', function (e) { e.preventDefault(); }); window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', function () { AU.unlock(); }, { capture: true });
    document.addEventListener('visibilitychange', function () { countTime(); if (document.hidden) { persist(); pauseGame(); } else newDay(); AU.duck(document.hidden); });   // 앱을 벗어나면 일시정지 + 소리 끔
    NA.onBack(onBack); NA.onActive(function (on) { if (!on) pauseGame(); else newDay(); AU.duck(!on); });
  }

  function fonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.race([Promise.all(['700 20px "Alkatra"', '700 20px "Baloo Da 2"', '800 20px "Baloo Da 2"'].map(function (f) { return document.fonts.load(f, 'চা Chai 123'); })).catch(function () {}), new Promise(function (r) { setTimeout(r, 3000); })]);
  }
  function boot() {
    I18N.setLang(qs.get('lang') || save.lang || (/^bn/i.test(navigator.language || '') ? 'bn' : 'en'), true); AU.setSfx(save.sound); AU.setMusic(save.music);
    if (qs.get('speed')) C.timeScale = Math.max(0.1, Number(qs.get('speed')) || 1); if (qs.get('day')) { save.day = Math.max(save.day, Math.min(9999, Math.floor(Number(qs.get('day'))) || 1)); save.tutorial = true; } if (/^(rain|match|dark|storm)$/.test(qs.get('event') || '')) { C.events.cycle = [qs.get('event')]; C.events.fromDay = 1; }
    S.day = save.day;
    AdAdapter.init({ provider: qs.get('ads') || C.ads.provider, failAll: qs.get('adfail') === '1',
      hooks: { pause: function () { AU.duck(true); if (E.pause()) UI.open('mPause'); }, resume: function () { AU.duck(false); } } });   // 광고가 뜨면 소리를 끄고, 혹시 플레이 중이면 게임도 멈춘다
    E.init(save); const place = E.dayInfo(S.day).place;
    Promise.all([fonts(), KA.assets.load(place, UI.loading)]).then(function () {
      SC.init($('game')); dress(); UI.init(); wire(); countTime(); setInterval(countTime, 10000); AdAdapter.showBanner(); lobby(); UI.ready();
      E.startLoop(SC.render, qs.get('debug') ? function (s) { KA.stats = s; SC.setDebug(Math.round(s.fps) + ' fps · max ' + s.worstMs.toFixed(1) + ' · js ' + s.workMs.toFixed(1) + ' ms'); } : null);
      setTimeout(function () { SC.shutterTo(0, 0.6, function () { if (ST.giftReady(save) && save.rounds > 0) { UI.renderToday(); UI.open('mToday'); } }); }, 260);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { SC.freeWords(); });
    });
  }
  boot();
})(window.KA = window.KA || {});
