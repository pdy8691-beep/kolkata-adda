/* =============================================================================
 * gameEngine.js — 게임 규칙만 담당 (그리기·소리·광고·DOM 없음)
 *   상태머신 : lobby → intro(셔터) → playing → [revive | pick] → ending(셔터) → results   (+ paused 플래그)
 *   루프     : startLoop(render) 가 매 프레임 update(dt) → render(dt). 진행은 전부 dt(초)에 비례한다.
 *   판정     : 터치 좌표 → 레인(hitLane), 서빙 속도 → quick / good / late (judge)
 *   이벤트   : KA.engine.on('serve', fn). 화면·소리는 이벤트를 듣고 반응한다.
 *
 * 스테이션
 *   chai   1탭. cooldown 초마다 한 잔씩 끓어 최대 cap 잔까지 찬다 (cups). 찬 만큼 한 번에 따른다.
 *   roll   2탭. 첫 탭 굽기, cook 초 뒤 두 번째 탭으로 말아서 낸다 (일찍 누르면 예약).
 *   puchka 3탭. 탭마다 한 알씩 채운다.
 *   같은 것을 기다리는 손님이 여럿이면 cap 명까지 한꺼번에 나가고, 함께 낸 만큼 값을 더 받는다 (config.multi). 바로 낼지 모아서 낼지가 고르는 재미다.
 *   주문한 손님이 없는 것을 만들면 낭비: 콤보가 끊기고 그 자리가 잠깐 멈춘다.
 * 마지막 10초 (config.last): 손님이 몰려오고 코인이 늘고 아무도 화내지 않는다. 판의 끝이 절정이 되게 한다.
 * 오늘의 사건 (config.events): 비 · 경기 날(골이 터지면 잠깐 무엇이든 1탭: quickT) · 정전 · 폭풍(비와 정전).  도우미 (config.items): 미슈티 = 모두의 인내심 회복, 큰 쟁반 = 기다리는 주문을 한꺼번에
 * 까마귀 (config.crow): 가끔 코인을 물고 내려앉는다. 날아가기 전에 누르면 선물. 놓쳐도 잃는 것은 없다.
 * 야시장 (config.night): 시간 제한이 없다. 날짜로 정한 같은 손님이 모두에게 오고, 손님이 쌓일 때마다 선물 하나를 고른다 (state 'pick').
 * 아따 피버
 *   잘 낼수록 게이지가 찬다. 가득 차면 몇 초 동안 무엇이든 1탭, 코인 2배, 손님은 화내지 않고 틀려도 벌이 없다.
 * ========================================================================== */
(function (KA) {
  'use strict';

  const cfg = function () { return KA.config; };
  const listeners = {};
  const emit = function (name, data) { const a = listeners[name]; if (a) for (let i = 0; i < a.length; i++) a[i](data || {}); };
  const LANE = { chai: 0, roll: 1, puchka: 2 };

  const E = {
    state: 'lobby', paused: false, day: 1, goals: [], goalDone: [false, false, false],
    time: 0, elapsed: 0, coins: 0, combo: 0, comboMult: 1, bestCombo: 0, served: 0, missed: 0, quick: 0, laneServed: [0, 0, 0],
    lives: 3, maxLives: 3, slotCount: 3, fever: 0, feverT: 0, feverCount: 0, introT: 0, endT: 0, holdT: 0, quickT: 0, tut: null, revived: false, last: false, multi: 0, crow: null, night: null, mod: null,
    customers: [], stations: [], layout: null, save: null, canRevive: function () { return false; }, regLevel: function () { return 0; }, resting: function () { return false; },
    on: function (name, fn) { (listeners[name] || (listeners[name] = [])).push(fn); return E; }
  };

  /* ---------------------------- 일차 정보 ---------------------------- */
  E.eventOf = function (day) { const V = cfg().events; let e = day < V.fromDay ? '' : V.cycle[(day - V.fromDay) % V.cycle.length]; if (e === 'dark' && day >= V.stormFrom && Math.floor((day - V.fromDay) / V.cycle.length) % 2) e = 'storm'; return e && Object.prototype.hasOwnProperty.call(V, e) && V[e] ? e : ''; };   // 정전 날은 두 번에 한 번 폭풍(비와 정전)이 된다
  E.wet = function () { return E.event === 'rain' || E.event === 'storm'; };
  E.dayInfo = function (day) {
    const D = cfg().days, n = D.places.length, stop = Math.floor((day - 1) / D.perPlace), pi = stop % n, G = cfg().goals, ev = E.eventOf(day), L = cfg().lateGoals;
    let two = G[day - 1]; if (!two) { const pre = { rain: 'chai', match: 'roll', dark: 'calm', storm: 'chai' }[ev], fit = pre ? L.filter(function (g) { return g[0].t === pre || g[1].t === pre; }) : L; two = fit[(day * 7) % fit.length]; }
    const Z = cfg().ease, ez = (E.save && Number(E.save.ease)) || 0, k = ez < 0 ? 1 - ez * Z.goalUp : 1 - ez * Z.goalDown; two = two.map(function (g) { return g.t === 'calm' || g.t === 'fever' || day < 3 ? g : { t: g.t, n: Math.max(1, Math.round(g.n * k)) }; });   // 목표도 실력을 따라간다
    return { day: day, event: ev, placeIndex: pi, place: D.places[pi], lap: Math.floor(stop / n), goals: [{ t: 'open', n: 1 }].concat(two) };
  };
  E.goalValue = function (g) {
    switch (g.t) {
      case 'serve': return E.served; case 'combo': return E.bestCombo; case 'fever': return E.feverCount; case 'quick': return E.quick; case 'multi': return E.multi;
      case 'chai': case 'roll': case 'puchka': return E.laneServed[LANE[g.t]];
      default: return 0;                                       // open, calm 은 끝날 때 판정
    }
  };
  function checkGoals() {
    if (E.duel) return;
    if (E.night) { for (let i = 0; i < 3; i++) if (!E.goalDone[i] && E.served >= E.goals[i].n) { E.goalDone[i] = true; emit('goal', { i: 1, goal: E.goals[i], mark: i }); } return; }
    for (let i = 1; i < 3; i++) { const g = E.goals[i]; if (!E.goalDone[i] && g.t !== 'calm' && E.goalValue(g) >= g.n) { E.goalDone[i] = true; emit('goal', { i: i, goal: g }); } }
  }

  /* ---------------------------- 준비 · 시작 · 종료 ---------------------------- */
  E.init = function (save) {
    E.save = save;
    E.stations = cfg().stations.map(function (s, i) { return { id: s.id, lane: i, taps: s.taps, progress: 0, ready: true, cups: 1, brewT: 0, cookT: 0, queued: false, stun: 0 }; });
    E.mod = mods(); E.refresh();
  };
  const mods = function () { return { cups: 0, roll: 0, puchka: 0, brew: 1, cook: 1, taps: 0, wait: 1, fever: 1, coin: 1, rush: 0 }; };   // 야시장 선물이 바꾸는 값
  const lvl = function (k) { return E.night ? cfg().night.up[k] : E.save.up[k]; };                                                 // 야시장에서는 가게 단계와 상관없이 누구나 같은 조건이다
  E.cap = function (lane) { return cfg().stations[lane].cap + (lane === 0 ? E.mod.cups : lane === 1 ? E.mod.roll : E.mod.puchka); };   // 한 번에 낼 수 있는 손님 수
  E.tapsOf = function (lane) { return cfg().stations[lane].taps - (lane === 2 ? E.mod.taps : 0); };
  E.refresh = function () {                                    // 업그레이드가 바뀌면 호출
    const c = cfg().upgrades, seat = lvl('seat');
    E.slotCount = c.seat.slots[seat]; E.maxLives = cfg().lives + (!E.night && seat >= c.seat.extraLifeAtLevel ? 1 : 0);
  };

  // duel: { seed, best } 이면 아따 대결 한 차례 (하트 없음, 같은 손님 순서)   night: { seed, best, first } 이면 야시장
  E.startRound = function (day, tutorial, duel, night) {
    const X = cfg().night; E.night = night ? { seed: night.seed >>> 0, best: night.best || 0, first: !!night.first, wave: 0, from: 0, next: X.every[0], perks: [], offers: [], rnd: rng(night.seed ^ 0x5bd1e995) } : null; E.mod = mods(); if (night) { duel = null; tutorial = false; }
    E.refresh();
    const info = E.dayInfo(day), D = cfg().days, U = cfg().duel;
    E.duel = duel || null; E.roundLen = night ? 1e6 : duel ? U.seconds : cfg().roundSeconds; if (duel || night) { E.cast = caster((duel || night).seed, night ? X.mix : U.mix); tutorial = false; }
    E.day = day; E.goals = duel ? [] : night ? X.marks.map(function (n) { return { t: 'serve', n: n }; }) : info.goals; E.goalDone = [false, false, false];
    E.rush = night ? 0 : duel ? U.rush : Math.max(0, Math.min(cfg().rush.max, (day - 1) * D.rushPerDay) - (E.save.ease || 0));
    E.state = 'intro'; E.paused = false; E.introLen = E.introT = cfg().introSeconds + (night ? (night.first ? 1.6 : 0) : !duel && !tutorial && info.event && E.seenDay !== day ? 1.1 : 0); E.seenDay = duel || night ? 0 : day;   // 사건이 있는 날과 첫 야시장은 처음 한 번만 읽을 시간을 더 준다
    E.elapsed = 0; E.time = E.roundLen; E.coins = 0; E.combo = 0; E.comboMult = 1; E.bestCombo = 0; E.last = false; E.multi = 0;
    E.served = 0; E.missed = 0; E.quick = 0; E.laneServed = [0, 0, 0]; E.lives = duel ? 99 : E.maxLives; E.fever = 0; E.feverT = 0; E.feverCount = 0; E.revived = false; E.holdT = 0;
    E.customers.length = 0; E.spawnT = cfg().spawn.firstDelay; E.endReason = null; E.lastLane = -1; E.sameRun = 0; E.lastTick = 99; E.nextId = 1;
    E.tut = tutorial ? { step: 0, wait: 0.3 } : null;
    E.event = duel || night || tutorial ? '' : info.event; E.eventN = 0; E.darkT = 0; E.quickT = 0; E.looks = {}; E.usedItems = 0; E.itemsOn = !duel && !night && !tutorial && day >= cfg().items.fromDay; E.itemLock = 0;
    const W = cfg().crow; E.crow = null; E.crowAt = !duel && !night && !tutorial && day >= W.fromDay && Math.random() < W.chance ? W.at[0] + Math.random() * (W.at[1] - W.at[0]) : 0;
    E.stations.forEach(function (s) { resetStation(s); s.taps = E.tapsOf(s.lane); });
    emit('roundstart', info);
  };
  function resetStation(s) { s.progress = 0; s.ready = true; s.cups = 1; s.brewT = 0; s.cookT = 0; s.queued = false; s.stun = 0; }
  const refill = function () { E.stations.forEach(function (s) { resetStation(s); s.cups = E.cap(0); }); };      // 피버·골 러시·마지막 10초: 주전자가 가득 찬 채로 시작한다

  function end(reason) {
    if (E.state !== 'playing' && E.state !== 'revive') return;
    E.state = 'ending'; E.endReason = reason; E.endT = cfg().endFreezeSeconds; E.feverT = 0; E.crow = null;
    if (reason === 'time' && !E.duel) { E.goalDone[0] = true; for (let i = 1; i < 3; i++) if (E.goals[i].t === 'calm' && E.missed === 0) E.goalDone[i] = true; }
    emit('roundend', { reason: reason });
  }
  E.summary = function () {
    const ok = E.night ? E.goalDone[0] : E.endReason === 'time', prog = E.goals.map(function (g, i) { return E.night ? Math.min(g.n, E.served) : i === 0 ? Math.min(E.roundLen, Math.floor(E.elapsed)) : g.t === 'calm' ? E.missed : Math.min(g.n, E.goalValue(g)); });
    return { duel: E.duel, prog: prog, reason: E.endReason, day: E.day, ok: ok, stars: ok ? E.goalDone.filter(Boolean).length : 0, goalDone: E.goalDone.slice(), goals: E.goals, coins: E.coins, served: E.served, missed: E.missed,
      quick: E.quick, multi: E.multi, night: E.night, event: E.event, looks: E.looks, bestCombo: E.bestCombo, fevers: E.feverCount, lanes: E.laneServed.slice(), seconds: E.elapsed };
  };
  /* 새 날을 한 판 치른 뒤의 난이도 보정값 (저장은 main.js) */
  E.nextEase = function (ease, sum) { const Z = cfg().ease; ease = Number(ease) || 0;
    if (!sum.ok) return Math.min(Z.max, ease + Z.failUp);
    return sum.stars === 3 ? Math.max(Z.min, ease - Z.starDown) : ease > 0 ? Math.max(0, ease - Z.passDown) : ease;
  };
  E.pause = function () { if (E.state === 'playing' || E.state === 'intro') { E.paused = true; return true; } return false; };
  E.resume = function () { E.paused = false; };
  E.toLobby = function () { E.state = 'lobby'; E.paused = false; E.night = null; E.mod = mods(); E.crow = null; E.last = false; E.customers.length = 0; E.combo = 0; E.fever = 0; E.feverT = 0; E.tut = null; E.refresh(); };
  E.hold = function (sec) { E.holdT = Math.max(E.holdT, sec); };                                  // 타격 순간의 짧은 멈춤(히트스톱)

  /* 이어하기: 하트 1개로 다시. 기다리던 손님은 새로 온 것처럼 되돌린다 */
  E.revive = function () { if (E.state !== 'revive') return; E.revived = true; E.lives = E.night ? 2 : 1; E.customers = E.customers.filter(function (c) { return c.state === 'wait' || c.state === 'in'; }); E.customers.forEach(function (c) { c.patience = c.maxPatience; }); E.state = 'playing'; emit('revived'); };
  E.giveUp = function () { E.paused = false; end('fail'); };

  /* ----------------------------- 60fps 루프 (델타타임) ----------------------------- */
  E.startLoop = function (render, onStats) {
    let last = 0, acc = 0, n = 0, worst = 0, work = 0, errs = 0;
    function frame(now) {
      requestAnimationFrame(frame);
      if (last && now - last < (E.resting() ? 28 : 9.5)) return;   // 발열 줄이기: 로비처럼 잔잔한 화면은 초당 30번, 120Hz·144Hz 화면도 60~72번만 그린다
      let dt = last ? (now - last) / 1000 : 0; last = now;
      if (dt > 0.1) dt = 0.1;                                  // 탭 전환·긴 프레임 뒤에 건너뛰지 않게 상한
      const t0 = onStats ? performance.now() : 0;
      try { E.update(dt * cfg().timeScale); render(dt); } catch (e) { if (errs++ < 3 && window.console) console.error(e); }   // 한 프레임이 잘못돼도 다음 프레임부터 계속한다
      if (onStats) { work += performance.now() - t0; acc += dt; n++; if (dt > worst) worst = dt; if (acc >= 0.5) { onStats({ fps: n / acc, worstMs: worst * 1000, workMs: work / n }); acc = n = worst = work = 0; } }
    }
    requestAnimationFrame(frame);
  };

  E.update = function (dt) {
    if (E.paused) return;
    if (E.holdT > 0) { E.holdT -= dt; return; }
    if (E.state === 'intro') { E.introT -= dt; if (E.introT <= 0) { E.introT = 0; E.state = 'playing'; emit('go', { tutorial: !!E.tut }); } }
    else if (E.state === 'playing') play(dt);
    else if (E.state === 'pick') stepCustomers(dt, true);
    else if (E.state === 'ending') { stepCustomers(dt, true); E.endT -= dt; if (E.endT <= 0) { E.state = 'results'; emit('finish', E.summary()); } }
  };

  function play(dt) {
    const C = cfg();
    for (let i = 0; i < E.stations.length; i++) {
      const s = E.stations[i];
      if (s.stun > 0) s.stun -= dt;
      if (s.id === 'chai') {                                   // 한 잔씩 끓어 cap 잔까지 찬다
        const cap = E.cap(0), had = s.cups; if (E.feverT > 0 || E.quickT > 0) { s.cups = Math.max(s.cups, cap); s.brewT = 0; }
        else if (s.cups < cap) { s.brewT += dt * (E.last ? C.last.brew : 1) / E.mod.brew; if (s.brewT >= C.stations[0].cooldown) { s.brewT -= C.stations[0].cooldown; s.cups++; if (s.cups >= cap) s.brewT = 0; } }
        s.ready = s.cups > 0; if (s.cups > had) emit(had ? 'cup' : 'chaiready', { n: s.cups });
      }
      if (s.id === 'roll' && s.progress === 1) { const b = s.cookT, k = C.stations[1].cook * E.mod.cook; s.cookT += dt; if (b < k && s.cookT >= k) emit('cooked'); if (s.queued && s.cookT >= k) complete(s); }
    }
    if (E.tut) { tutorial(dt); stepCustomers(dt, true); return; }  // 첫 판 안내 중에는 시간이 흐르지 않는다

    E.elapsed += dt; if (E.night) E.rush = nightRush(); else E.time = Math.max(0, E.roundLen - E.elapsed);
    if (!E.last && !E.night && E.time <= C.last.sec && E.time > 0) {      // 마지막 10초
      E.last = true; refill(); E.customers.forEach(function (c) { if (c.state === 'wait' || c.state === 'in') c.patience = Math.max(c.patience, c.maxPatience * C.last.lift); }); emit('last', { sec: C.last.sec, mult: C.last.mult });
    }
    const sec = Math.ceil(E.time); if (sec <= 5 && sec > 0 && sec < E.lastTick) { E.lastTick = sec; emit('tick', { sec: sec }); }
    if (E.feverT > 0) { E.feverT -= dt; if (E.feverT <= 0) { E.feverT = 0; E.fever = 0; emit('feverend'); } }
    if (E.itemLock > 0) E.itemLock -= dt;
    if (E.quickT > 0) { E.quickT -= dt; if (E.quickT <= 0) { E.quickT = 0; emit('rushend'); } }
    dayEvent(dt); crowStep(dt);
    if (E.time <= 0) { end('time'); return; }                  // 시간이 먼저다. 마지막 순간에 떠난 손님 때문에 0초를 남기고 가게가 닫히거나 이어하기 광고를 권하지 않게

    E.spawnT -= dt * (E.feverT > 0 ? 1 / C.fever.gap : 1) * (E.last ? 1 / C.last.gap : 1);
    let waiting = 0; for (let i = 0; i < E.customers.length; i++) { const st = E.customers[i].state; if (st === 'wait' || st === 'in') waiting++; }
    if (waiting === 0 && E.spawnT > C.spawn.idleGap) E.spawnT = C.spawn.idleGap;
    if (E.spawnT <= 0) E.spawnT = spawn() ? nextGap(waiting + 1) : 0.12;
    stepCustomers(dt, E.feverT > 0 || E.last, E.darkT > 0 ? C.events.dark.calm : 1);
  }

  /* ---------------------------- 오늘의 사건 ---------------------------- */
  function dayEvent(dt) {
    const V = cfg().events[E.event]; if (!V) return;
    if (E.event === 'match' && E.eventN < V.waves.length && E.elapsed >= V.waves[E.eventN]) {     // 골! 빈자리가 한꺼번에 찬다. 그 뒤에는 잠깐 숨 돌릴 틈을 준다
      E.eventN++; E.quickT = V.rush; refill(); emit('goalwave', { rush: V.rush }); let n = 0; while (n < E.slotCount && spawn()) n++; E.spawnT = V.rest * nextGap(Math.min(3, n));
    } else if (E.event === 'dark' || E.event === 'storm') {
      if (E.darkT > 0) { E.darkT -= dt; if (E.darkT <= 0) { E.darkT = 0; emit('lighton'); } }
      else if (E.eventN < V.at.length && E.elapsed >= V.at[E.eventN]) { E.eventN++; E.darkT = V.seconds[E.save.up.light]; emit('lightoff', { sec: E.darkT, storm: E.event === 'storm' }); }
    }
  }

  /* ---------------------------- 까마귀 ---------------------------- */
  function crowStep(dt) {
    if (E.crow) { E.crow.t -= dt; if (E.crow.t <= 0) { E.crow = null; emit('crowgone'); } }
    else if (E.crowAt && E.elapsed >= E.crowAt) { E.crowAt = 0; E.crow = { t: cfg().crow.stay, len: cfg().crow.stay, x: 0.2 + Math.random() * 0.6 }; emit('crow'); }
  }
  /* 까마귀를 눌렀다: 코인 · 피버 게이지 · 미슈티 가운데 하나. 미슈티를 저장에 더하는 일은 main.js 가 한다 */
  E.catchCrow = function (canItem) {
    if (!E.crow || E.state !== 'playing' || E.paused) return null; const at = E.crow.x; E.crow = null; const W = cfg().crow, k = Math.random(); let p = { x: at, kind: 'coins', n: Math.round(Math.min(W.coins[1], W.coins[0] + E.day * W.coins[2])) };
    if (k < W.item && canItem) p = { x: at, kind: 'item', id: 'mishti', n: 1 }; else if (k < W.item + W.fever && E.feverT <= 0) p = { x: at, kind: 'fever', n: 1 };
    if (p.kind === 'coins') E.coins += p.n; emit('crowhit', p); if (p.kind === 'fever') addFever(W.gauge); return p;
  };

  /* ---------------------------- 야시장: 손님이 쌓일 때마다 선물 고르기 ---------------------------- */
  function wave() {
    const G = E.night, X = cfg().night, left = Object.keys(X.perks).filter(function (k) { return G.perks.filter(function (p) { return p === k; }).length < X.perks[k].max; }), out = []; G.wave++; G.from = G.next; G.next += X.every[0] + X.every[1] * G.wave;
    while (out.length < 3 && left.length) out.push(left.splice(Math.floor(G.rnd() * left.length), 1)[0]);
    if (out.length < 3) out.push('purse');   // 선물을 거의 다 모은 사람에게는 동전 주머니
    G.offers = out; if (out.length < 2) { purse(); return; } E.state = 'pick'; emit('pick', { wave: G.wave, offers: out });
  }
  function purse() { const n = cfg().night.purse; E.coins += n; emit('perk', { id: 'purse', n: n }); }
  E.takePerk = function (id) {
    if (E.state !== 'pick' || !E.night || E.night.offers.indexOf(id) < 0) return false;
    E.customers.forEach(function (c) { if (c.state === 'wait' || c.state === 'in') c.patience = Math.max(c.patience, c.maxPatience * 0.8); }); E.state = 'playing'; if (id === 'purse') { purse(); return true; }
    const q = cfg().night.perks[id], m = E.mod;
    for (const k in q) { if (k === 'max') continue; if (k === 'lives') { E.lives += q[k]; E.maxLives = Math.max(E.maxLives, E.lives); } else if (/^(brew|cook|wait|fever|coin)$/.test(k)) m[k] *= q[k]; else m[k] += q[k]; }
    E.night.perks.push(id); E.stations.forEach(function (s) { s.taps = E.tapsOf(s.lane); if (s.progress >= s.taps) s.progress = s.taps - 1; }); E.stations[0].cups = E.cap(0);
    emit('perk', { id: id }); return true;
  };

  /* ---------------------------- 도우미 아이템 ----------------------------
     쓸 수 있으면 효과를 내고 true. 개수를 줄이고 저장하는 일은 main.js 가 한다 */
  E.useItem = function (id) {
    if (!E.itemsOn || E.state !== 'playing' || E.paused || E.itemLock > 0) return false;
    const who = E.customers.filter(function (c) { return c.state === 'wait' || c.state === 'in'; }); if (!who.length) return false;
    E.itemLock = 0.5; E.usedItems++; emit('item', { id: id, n: who.length });
    if (id === 'thala') who.forEach(function (c) { c.patience = Math.max(c.patience, c.maxPatience * 0.3); });   // 큰 쟁반으로 내면 늦은 주문으로 치지 않는다
    if (id === 'mishti') who.forEach(function (c) { c.patience = c.maxPatience; });
    else who.sort(function (a, b) { return a.patience - b.patience; }).forEach(function (c) { c.orders.forEach(function (o) { if (!o.done) serve(E.stations[o.lane < 0 ? 2 : o.lane], [c, o]); }); });
    return true;
  };

  /* ---------------------------- 첫 판 안내: 세 스테이션을 한 번씩 ---------------------------- */
  const TUT = [{ lane: 0, look: 'babu' }, { lane: 1, look: 'didi' }, { lane: 2, look: 'khoka' }];
  function tutorial(dt) {
    const t = E.tut; if (t.wait > 0) { t.wait -= dt; return; }
    if (E.customers.length) return;
    if (t.step >= TUT.length) { E.tut = null; E.combo = 0; E.bestCombo = 0; E.comboMult = 1; E.spawnT = 0.5; emit('tutorialdone'); return; }
    const d = TUT[t.step]; t.step++; t.lane = d.lane;
    add({ slot: 1, look: d.look, kind: 'normal', orders: [order(d.lane, 0)], max: 9, pay: 1 }); emit('tutorial', { step: t.step, lane: d.lane });
  }

  /* ----------------------------------- 손님 ----------------------------------- */
  const order = function (lane, variant) { const id = cfg().stations[lane].id; return { lane: lane, variant: variant, key: cfg().variants[id][variant].key, done: false }; };
  const ANY = function () { return { lane: -1, variant: 0, key: 'any', done: false }; };                     // '아무거나' 주문: 어느 자리에서 내도 된다
  function add(o) { if (E.mod.wait !== 1) o.max *= E.mod.wait; const c = { id: E.nextId++, slot: o.slot, look: o.look, kind: o.kind, orders: o.orders, patience: o.max, maxPatience: o.max, pay: o.pay, feverGift: o.fever || 0, heart: E.duel || E.tut ? 0 : E.regLevel(o.look), state: 'in', t: 0, age: 0, total: 0, judge: '', exitMood: 'idle' }; E.customers.push(c); emit('arrive', { cust: c }); return c; }

  const nightRush = function () { const L = cfg().night.climb, t = E.elapsed; let v = L[L.length - 1][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const a = L[i - 1], b = L[i]; v = a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); break; } return Math.max(0, v + E.mod.rush); };   // 야시장 난이도: 시간이 갈수록 오른다
  const prog = function () { return E.night ? Math.min(1, E.elapsed / cfg().night.warm) : Math.min(1, E.elapsed / E.roundLen); };   // 판의 진행(0~1): 뒤로 갈수록 바빠진다. 야시장은 warm 초에 걸쳐 바빠진다
  function nextGap(waiting) {
    const S = cfg().spawn, p = prog();
    let g = S.startGap + (S.endGap - S.startGap) * Math.pow(p, 0.8);     // 시간이 갈수록 빨라진다
    g *= cfg().upgrades.seat.gap[lvl('seat')];                         // 좌석이 좋을수록 손님이 자주 온다
    g *= 1 + S.crowdSlow * Math.max(0, waiting - 2);                      // 이미 밀려 있으면 잠시 뜸하게
    return g * Math.max(0.1, 1 - E.rush * cfg().rush.gapPerStep) * (0.85 + (E.duel || E.night ? 0.5 : Math.random()) * 0.3);
  }
  function pickLane(ban) {
    const st = cfg().stations, V = cfg().events[E.event], w = V && V.weight; let lane = 0, guard = 0;
    do { let r = Math.random(), acc = 0; lane = st.length - 1; for (let i = 0; i < st.length; i++) { acc += w ? w[i] : st[i].weight; if (r < acc) { lane = i; break; } } } while ((lane === ban || (lane === E.lastLane && E.sameRun >= 2)) && ++guard < 12);
    if (lane === E.lastLane) E.sameRun++; else { E.lastLane = lane; E.sameRun = 1; }
    return lane;
  }
  // 손님이 시킬 수 있는 메뉴 단계: 산 데까지 + 명절 맛보기(E.taste)
  E.menuOf = function (id) { return Math.min(cfg().variants[id].length - 1, (E.save.menu[id] || 0) + (E.taste || 0)); };
  function pickVariant(lane) {
    const own = E.menuOf(cfg().stations[lane].id), w = cfg().variantWeights; let total = 0; for (let i = 0; i <= own; i++) total += w[i];
    let r = Math.random() * total; for (let i = 0; i <= own; i++) { r -= w[i]; if (r < 0) return i; } return 0;
  }
  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // 씨앗 숫자 하나로 손님 순서를 끝없이 만든다. 같은 씨앗이면 누구에게나 같은 순서다 (아따 대결, 야시장). mix: 특별 손님이 나올 확률
  function caster(seed, mix) {
    const R = rng(seed), L = ['babu', 'didi', 'kaku', 'taxi', 'khoka', 'mashima', 'thakuma'], st = cfg().stations, vw = cfg().variantWeights; let last = -1, run = 0, i = 0;
    const lane = function (ban) { let l = 0, g = 0; do { const r = R(); let s = 0; l = 2; for (let i = 0; i < 3; i++) { s += st[i].weight; if (r < s) { l = i; break; } } } while ((l === ban || (l === last && run >= 2)) && ++g < 12); if (l === last) run++; else { last = l; run = 1; } return l; };
    const vr = function () { const r = R(); return r < vw[0] ? 0 : r < vw[0] + vw[1] ? 1 : 2; };
    return function () {
      let k = R(), kind = 'normal'; if (i++ > 3) for (const q in mix) { if (k < mix[q]) { kind = q; break; } k -= mix[q]; }
      const sp = cfg().specials.filter(function (s) { return s.kind === kind; })[0], l1 = lane(-1), lanes = [l1]; if (kind === 'foodie') { const l2 = lane(l1); if (l2 !== l1) lanes.push(l2); }
      return { look: sp ? sp.look : L[(R() * L.length) | 0], kind: kind, pay: sp ? sp.pay : 1, patience: sp ? sp.patience : 1, fever: (sp && sp.fever) || 0, lanes: kind === 'any' ? [-1] : lanes, vars: [vr(), vr()], r: (R() * 1000) | 0 };
    };
  }
  function spawn() {
    const used = [], looks = {}; let special = false;
    for (let i = 0; i < E.customers.length; i++) { const c = E.customers[i]; used[c.slot] = true; looks[c.look] = true; if (c.kind !== 'normal') special = true; }
    const free = []; for (let i = 0; i < E.slotCount; i++) if (!used[i]) free.push(i);
    if (!free.length) return false;
    if (E.duel || E.night) {                                   // 대결과 야시장: 미리 정한 순서대로 (모두에게 같은 손님)
      const q = E.cast(), C = cfg(), P = C.patience, p = prog(), L = ['babu', 'didi', 'kaku', 'taxi', 'khoka', 'mashima', 'thakuma']; let look = q.look; for (let i = 0; q.kind === 'normal' && looks[look] && i < L.length; i++) look = L[(L.indexOf(look) + 1) % L.length];
      add({ slot: free[q.r % free.length], look: look, kind: q.kind, orders: q.lanes.map(function (l, i) { return l < 0 ? ANY() : order(l, Math.min(q.vars[i], E.menuOf(C.stations[l].id))); }), pay: q.pay, fever: q.fever, max: (P.start + (P.end - P.start) * p + lvl('light') * P.perLight + lvl('seat') * P.perSeat) * Math.max(0.1, 1 - E.rush * C.rush.patiencePerStep) * q.patience }); return true;
    }
    const slot = free[(Math.random() * free.length) | 0], C = cfg(), sp = C.specials; let kind = null;
    if (!special) { let r = Math.random(); for (let i = 0; i < sp.length; i++) if (E.day >= sp[i].fromDay) { if (r < sp[i].chance) { kind = sp[i]; break; } r -= sp[i].chance; } }
    const pool = ['babu', 'didi', 'kaku', 'taxi', 'khoka', 'mashima'].concat(E.day < sp[1].fromDay ? ['thakuma'] : []).filter(function (n) { return !looks[n]; });
    const p = prog(), P = C.patience;
    const max = (P.start + (P.end - P.start) * p + E.save.up.light * P.perLight + E.save.up.seat * P.perSeat) * Math.max(0.1, 1 - E.rush * C.rush.patiencePerStep) * (kind ? kind.patience : 1);
    const l1 = kind && kind.kind === 'any' ? -1 : pickLane(-1), orders = [l1 < 0 ? ANY() : order(l1, pickVariant(l1))]; if (kind && kind.orders === 2) { const l2 = pickLane(l1); if (l2 !== l1) orders.push(order(l2, pickVariant(l2))); }
    add({ slot: slot, look: kind ? kind.look : pool[(Math.random() * pool.length) | 0] || 'babu', kind: kind ? kind.kind : 'normal', orders: orders, max: max, pay: kind ? kind.pay : 1, fever: kind ? kind.fever : 0 });
    return true;
  }

  // 손님 상태: in → wait → served → happy → out   /   wait → angry → out
  function stepCustomers(dt, frozen, rate) {
    for (let i = E.customers.length - 1; i >= 0; i--) {
      const c = E.customers[i]; c.t += dt; c.age += dt;
      if (c.state === 'in') { if (c.t >= 0.26) { c.state = 'wait'; c.t = 0; } }
      else if (c.state === 'wait') { if (!frozen) { c.patience -= dt * (rate || 1); if (c.patience <= 0) { c.patience = 0; c.state = 'angry'; c.t = 0; miss(c); } } }
      else if (c.state === 'served') { if (c.t >= 0.16) { c.state = 'happy'; c.t = 0; emit('paid', { cust: c }); } }
      else if (c.state === 'happy') { if (c.t >= 0.46) { c.state = 'out'; c.exitMood = 'happy'; c.t = 0; } }
      else if (c.state === 'angry') { if (c.t >= 0.6) { c.state = 'out'; c.exitMood = 'angry'; c.t = 0; } }
      else if (c.state === 'out') { if (c.t >= 0.26) E.customers.splice(i, 1); }
    }
  }
  function addFever(v) { if (E.feverT > 0 || E.tut) return; if (E.night && v > 0) v /= 1 + E.feverCount * cfg().night.feverMore;   // 야시장에서는 피버가 터질수록 다음 게이지가 천천히 찬다
    E.fever = Math.max(0, Math.min(1, E.fever + v)); emit('gauge', { v: E.fever, up: v > 0 }); if (E.fever >= 1) { E.feverT = cfg().fever.seconds; E.feverCount++; refill(); emit('fever'); checkGoals(); } }

  function miss(c) {
    if (E.state !== 'playing') return;                        // 같은 순간에 두 손님이 떠나 마지막 하트가 두 번 깎이거나 이어하기 창이 두 번 뜨지 않게
    E.missed++; E.combo = 0; E.comboMult = 1; if (E.duel) E.coins = Math.max(0, E.coins - cfg().duel.missCost); else E.lives--; addFever(cfg().fever.miss / Math.max(1, E.mod.fever));
    emit('miss', { cust: c, lives: E.lives });
    if (E.lives <= 0) { if (!E.revived && E.canRevive()) { E.state = 'revive'; emit('revive'); } else end('fail'); }
  }

  /* -------------------------------- 입력 · 판정 -------------------------------- */
  E.setLayout = function (M) { E.layout = M; };
  E.hitLane = function (x, y) { const M = E.layout; if (!M || y < M.counterY || x < 0 || x >= M.W) return -1; return Math.min(2, Math.floor(x / (M.W / 3))); };

  const wants = function (o, lane) { return !o.done && (o.lane === lane || o.lane < 0); };
  // 그 레인의 음식을 기다리는 주문을 급한 순서로 n개까지 → [[손님, 주문], …]. 아무거나 손님은 콕 집어 시킨 손님 다음 차례다
  function find(lane, n) {
    const L = []; for (let i = 0; i < E.customers.length; i++) { const c = E.customers[i]; if (c.state !== 'wait' && c.state !== 'in') continue; for (let k = 0; k < c.orders.length; k++) if (wants(c.orders[k], lane)) { L.push([c, c.orders[k]]); break; } }
    L.sort(function (a, b) { return (a[1].lane < 0 ? 1 : 0) - (b[1].lane < 0 ? 1 : 0) || a[0].patience - b[0].patience; }); if (L.length > n) L.length = n; return L;
  }
  E.waitingFor = function (lane) { let n = 0; for (let i = 0; i < E.customers.length; i++) { const c = E.customers[i]; if (c.state === 'wait' || c.state === 'in') for (let k = 0; k < c.orders.length; k++) if (wants(c.orders[k], lane)) n++; } return n; };
  E.canServe = function (lane) { return Math.min(E.waitingFor(lane), lane === 0 ? Math.min(E.stations[0].cups, E.cap(0)) : E.cap(lane)); };   // 지금 끝내면 한꺼번에 나갈 손님 수
  function comboMult(n) { const t = cfg().combo; let m = 1; for (let i = 0; i < t.length; i++) if (n >= t[i].at) m = t[i].mult; return m; }
  function judge(c) { if (E.feverT > 0 || E.tut) return 'quick'; const J = cfg().judge, r = c.patience / c.maxPatience; return r >= J.quick ? 'quick' : r >= J.late ? 'good' : 'late'; }

  const eventPay = function (lane) { const V = cfg().events[E.event]; return !V ? 1 : E.event === 'dark' ? (E.darkT > 0 ? V.pay : 1) : (V.lane === lane ? V.pay : 1) * (E.event === 'storm' && E.darkT > 0 ? V.darkPay : 1); };
  function serve(s, hit, n, nth) {                             // n: 함께 나간 손님 수, nth: 그중 몇 번째 (0부터)
    const C = cfg(), J = C.judge, c = hit[0], o = hit[1], j = judge(c), fev = E.feverT > 0, any = o.lane < 0; n = n || 1; nth = nth || 0;
    if (any) { o.lane = s.lane; o.variant = E.menuOf(s.id); o.key = C.variants[s.id][o.variant].key; }
    if (j !== 'late') { E.combo++; if (E.combo > E.bestCombo) E.bestCombo = E.combo; }
    const before = E.comboMult; E.comboMult = comboMult(E.combo);
    const base = C.stations[s.lane].price * C.variants[s.id][o.variant].mult * c.pay, tip = (1 + E.save.up.sign * C.upgrades.sign.tipPerLevel) * (1 + c.heart * C.regulars.tip);
    const coins = Math.max(1, Math.round(base * tip * E.comboMult * (j === 'quick' ? J.quickMult : j === 'late' ? J.lateMult : 1) * (fev ? C.fever.mult : 1) * (E.festMult || 1) * eventPay(s.lane) * C.multi.mult[Math.min(n, C.multi.mult.length - 1)] * (E.last ? C.last.mult : 1) * E.mod.coin * (E.night ? C.night.coin : 1)));
    if (!E.tut) { E.coins += coins; E.served++; E.laneServed[s.lane]++; if (j === 'quick' && !fev) E.quick++; }
    o.done = true; c.total += coins; c.judge = j; c.batch = n;
    const all = c.orders.every(function (q) { return q.done; });
    if (all) { c.state = 'served'; c.t = 0; if (!E.tut) E.looks[c.look] = (E.looks[c.look] || 0) + 1; } else c.patience = Math.min(c.maxPatience, c.patience + c.maxPatience * 0.3);
    emit('serve', { lane: s.lane, cust: c, order: o, judge: j, coins: coins, combo: E.combo, mult: E.comboMult, all: all, fever: fev, n: n, nth: nth, any: any });
    if (E.comboMult > before) emit('combo', { n: E.combo, mult: E.comboMult }); else if (E.combo > 20 && E.combo % 10 === 0) emit('combo', { n: E.combo, mult: E.comboMult });
    addFever((C.fever[j] + (all ? c.feverGift : 0)) * E.mod.fever);
    checkGoals(); return coins;
  }
  // 기다리는 손님들에게 한꺼번에
  function serveAll(s, L) {
    let sum = 0; const n = L.length; for (let i = 0; i < n; i++) sum += serve(s, L[i], n, i);
    if (n > 1 && !E.tut) { E.multi++; emit('multi', { lane: s.lane, n: n, coins: sum, custs: L.map(function (h) { return h[0]; }) }); checkGoals(); }
    if (E.night && E.state === 'playing' && E.served >= E.night.next) wave();
  }
  function waste(s) {
    s.progress = 0; s.cookT = 0; s.queued = false; s.stun = cfg().wrongTapStun;
    if (E.tut) { emit('nudge', { lane: s.lane }); return; }
    E.combo = 0; E.comboMult = 1; addFever(cfg().fever.wrong); emit('wrong', { lane: s.lane });
  }
  function complete(s) { const L = find(s.lane, E.cap(s.lane)); s.progress = 0; s.cookT = 0; s.queued = false; if (!L.length) { emit('wasted', { lane: s.lane }); return; } serveAll(s, L); }

  E.tapLane = function (lane) {
    if (E.state !== 'playing' || E.paused || lane < 0 || lane > 2) return;
    const s = E.stations[lane], C = cfg();
    if (E.feverT > 0 || E.quickT > 0) { const L = find(lane, E.cap(lane)); emit('tap', { lane: lane, id: s.id, step: s.taps, of: s.taps, fever: true, hit: L.length > 0 }); if (L.length) serveAll(s, L); return; }   // 피버와 골 러시: 무엇이든 1탭, 틀려도 벌이 없다
    if (s.stun > 0) { emit('blocked', { lane: lane }); return; }
    if (E.tut && lane !== E.tut.lane) { emit('nudge', { lane: lane }); return; }

    if (s.id === 'chai') {
      if (!s.ready) { emit('notready', { lane: lane }); return; }
      const L = find(lane, Math.min(s.cups, E.cap(0))); emit('tap', { lane: lane, id: s.id, step: 1, of: 1, hit: L.length > 0 });
      if (!L.length) { waste(s); return; }
      s.cups -= L.length; s.ready = s.cups > 0; serveAll(s, L);
    } else if (s.id === 'roll') {
      if (s.progress === 0) {
        const h = find(lane, 1).length > 0; emit('tap', { lane: lane, id: s.id, step: 1, of: 2, hit: h });
        if (!h) { waste(s); return; }
        s.progress = 1; s.cookT = 0; s.queued = false;
      } else if (s.cookT >= C.stations[1].cook * E.mod.cook) { emit('tap', { lane: lane, id: s.id, step: 2, of: 2, hit: true }); complete(s); }
      else { s.queued = true; emit('tap', { lane: lane, id: s.id, step: 2, of: 2, early: true, hit: true }); }
    } else {
      const h = s.progress > 0 || find(lane, 1).length > 0; emit('tap', { lane: lane, id: s.id, step: s.progress + 1, of: s.taps, hit: h });
      if (!h) { waste(s); return; }
      s.progress++; if (s.progress >= s.taps) complete(s);
    }
  };

  KA.engine = E;
})(window.KA = window.KA || {});
