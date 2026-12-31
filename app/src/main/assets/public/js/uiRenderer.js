/* =============================================================================
 * uiRenderer.js — DOM 화면: 로비, 모달(꾸미기·오늘·아따·노선·단골·설정·일시정지·이어하기·선물 고르기·정산), 알림
 * 게임 규칙과 저장은 바꾸지 않는다. 누른 것은 KA.ui.on('이름', fn) 으로 main.js 에 알린다.
 * HUD와 주문 말풍선은 흔들림·확대 연출과 함께 움직여야 해서 scene.js 의 캔버스에 있다.
 * ========================================================================== */
(function (KA) {
  'use strict';
  const T = function (k, v) { return KA.i18n.t(k, v); }, N = function (n) { return KA.i18n.num(n); }, $ = function (id) { return document.getElementById(id); }, A = KA.assets;
  const hs = {}, fire = function (n, a) { if (hs[n]) hs[n](a); };
  let modal = null, tab = 'stall', res = null, toastT = 0, tok = 0, timers = [];
  const spr = function (n, c) { return '<canvas class="' + (c || 'ic') + '" data-sprite="' + n + '" aria-hidden="true"></canvas>'; };
  const save = function () { return KA.state.save; };
  const paint = function (root) { A.paintDom(root || $('stage')); };
  const haptic = function (p) { if (save().haptic && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* 지원하지 않는 기기 */ } } };

  function countTo(el, a, b, ms, fn) { const t = ++tok, t0 = performance.now(); (function f(now) { if (t !== tok) return; const u = Math.min(1, (now - t0) / ms); el.textContent = N(Math.round(a + (b - a) * (1 - Math.pow(1 - u, 3)))); if (u < 1) requestAnimationFrame(f); else if (fn) fn(); })(t0); }
  function dotOn(el, v, txt) { const d = el.querySelector('.dot'); d.hidden = !v; if (v && txt != null) d.textContent = txt; }
  // prog 가 있으면 못 딴 목표 옆에 실제로 얼마나 했는지 막대로 보여 준다
  const goalsHtml = function (goals, done, all, prog) { return goals.map(function (g, i) { const miss = all && !done[i], need = g.t === 'open' ? KA.config.roundSeconds : g.n, bar = miss && prog && g.t !== 'calm' ? '<i class="mini"><b style="width:' + Math.round(Math.min(1, prog[i] / need) * 100) + '%"></b></i><em>' + N(prog[i]) + '/' + N(need) + '</em>' : ''; return '<li class="' + (miss ? 'no' : '') + '">' + spr(done[i] ? 'star' : 'star0') + '<span>' + KA.scene.goalText(g) + '</span>' + bar + '</li>'; }).join(''); };
  /* 공정한 아쉬움: 실제 기록으로 계산한 "얼마나 모자랐는지". 가깝지 않으면 요령을 알려 준다 */
  function noteText(r) {
    if (r.night) return [T('nightNote', { n: r.today }), false];
    if (!r.ok) return r.left <= 12 ? [T('nearSec', { n: Math.max(1, Math.ceil(r.left)) }), true] : [KA.i18n.list('tips')[r.tip % KA.i18n.list('tips').length], false];
    let best = null; for (let i = 1; i < 3; i++) { const g = r.goals[i]; if (r.goalDone[i]) continue; if (g.t === 'calm') { if (r.prog[i] === 1 && !best) best = [0.8, T('nearCalm')]; } else { const q = r.prog[i] / g.n; if ((q >= 0.7 || g.n - r.prog[i] === 1) && (!best || q > best[0])) best = [q, T('nearN', { n: g.n - r.prog[i] })]; } }
    if (best) return [best[1], true];
    const cup = KA.config.smash.need - save().bhar; if (cup <= 18) return [T('smashLeft', { n: cup }), false];             // 다음 찻잔 깨기가 가까우면 먼저 알려 준다
    const e = r.isLatest ? KA.engine.eventOf(r.day + 1) : '', q = KA.storage.nextStory(save());                       // 아쉬움이 없으면 다음에 기다리는 것을 한 줄로: 내일의 사건 → 곧 열릴 단골 이야기 → 별 보너스
    return [e ? T('tmr_' + e) : q && q.left <= 10 ? T('nextStory', { name: KA.i18n.list('reg_' + q.look)[0], n: q.left }) : r.starCoins ? T('starBonus', { n: r.starCoins }) : '', false];
  }
  /* 보이는 다음 목표: 가장 싼 다음 업그레이드 */
  function nextBuy() {
    const s = save(), C = KA.config; let b = null; const put = function (cost, icon, name) { if (cost && (!b || cost < b.cost)) b = { cost: cost, icon: icon, name: name }; };
    ['sign', 'light', 'seat'].forEach(function (k) { put(C.upgrades[k].costs[s.up[k]], ART[k][Math.min(s.up[k] + 1, 3)], T('up_' + k)); }); for (const k in s.menu) { const v = C.variants[k][s.menu[k] + 1]; if (v) put(v.cost, v.key, T('m_' + v.key)); }
    if (!b) { C.cups.forEach(function (k) { if (s.cups.indexOf(k.id) < 0) put(k.cost, 'cup_' + k.id, T('cup_' + k.id)); }); C.skins.forEach(function (k) { if (s.skins.indexOf(k.id) < 0) put(k.cost, 'stall_roof_' + k.id, T('skin_' + k.id)); }); } return b;   // 다 사고 나면 찻잔 무늬와 천막이 다음 목표
  }

  /* 살 수 있는 업그레이드 개수 (배지) */
  // 배지는 가게를 키우는 것만 센다. 꾸미기는 다 키운 뒤에만 센다
  function affordable() { const s = save(), C = KA.config; let n = 0, left = 0; for (const k in s.up) { const c = C.upgrades[k].costs[s.up[k]]; if (c) left++; if (c && s.coins >= c) n++; } for (const k in s.menu) { const v = C.variants[k][s.menu[k] + 1]; if (v) left++; if (v && s.coins >= v.cost) n++; } if (!left) ['cups', 'skins'].forEach(function (q) { C[q].forEach(function (k) { if (s[q].indexOf(k.id) < 0 && s.coins >= k.cost) n++; }); }); return n; }

  const evIcon = { rain: 'ic_rain', match: 'ic_ball', dark: 'ic_dark', storm: 'ic_storm' }, pkIcon = { kettle: 'st_chai', tawa: 'st_roll', hands: 'hand', plate: 'puchka0', sweet: 'mishti2', heart: 'heart', mala: 'genda', tips: 'coin', calm: 'kite1', purse: 'ic_gift' }, itIcon = { mishti: 'mishti2', thala: 'thala' };

  /* ------------------------------- 로비 -------------------------------
     노점, 오늘 표, 시작만 보인다. 새로 받을 것이 있으면 단추 위의 숫자로만 알린다 */
  const readyRegs = function () { const s = save(); return KA.config.regulars.looks.filter(function (k) { return KA.storage.regInfo(s, k).ready; }).length; };
  const nightNew = function () { const n = KA.storage.nightInfo(save()); return n.open && n.first; };       // 야시장이 열렸는데 아직 안 가 봤다
  const readyToday = function () { const s = save(); return KA.storage.missions(s).filter(function (m) { return m.ready; }).length + (KA.storage.giftReady(s) ? 1 : 0); };
  function renderLobby(day) {
    const s = save(), info = KA.engine.dayInfo(day), first = s.rounds === 0, ev = info.event, nA = affordable(), nT = readyToday(), nR = readyRegs() + (nightNew() ? 1 : 0), ee = $('lbEvent');
    $('lbCoins').textContent = N(s.coins); $('lbDay').textContent = T('day', { n: day }); $('lbPlace').textContent = ev ? T('ev_' + ev) : KA.i18n.list('places')[info.placeIndex]; ee.hidden = !ev; if (ev) ee.dataset.sprite = evIcon[ev];
    dotOn($('btnShop'), !first && nA > 0, N(nA)); dotOn($('btnToday'), !first && nT > 0, N(nT)); dotOn($('btnAdda'), !first && nR > 0, N(nR));      // 첫 방문에는 숫자 표시 없이 '시작'만 가리킨다
    $('btnLang').hidden = !first; $('btnPlay').classList.toggle('first', first);   // 언어 단추는 첫 방문에만. 그 뒤로는 설정에 있다
    document.querySelectorAll('#btnLang b').forEach(function (b) { b.classList.toggle('on', b.dataset.l === KA.i18n.lang); });
    $('lobby').hidden = false; paint($('lobby'));
  }
  const hideLobby = function () { $('lobby').hidden = true; };

  /* ------------------------------- 모달 공통 ------------------------------- */
  function open(id) { if (modal) $(modal).hidden = true; modal = id; const m = $(id); m.hidden = false; paint(m); if (id !== 'mResults') KA.audio.play('open'); }
  function close(quiet) {                                      // quiet: 화면을 바꾸면서 닫기. 광고를 부르는 동안에는 '오늘' 창을 닫지 않는다 (닫고 판을 시작하면 광고가 판 중에 뜬다)
    if (!modal || (!quiet && modal === 'mToday' && KA.state.busy)) return; $(modal).hidden = true; const was = modal; modal = null; if (!quiet) { KA.audio.play('back'); fire('closed', was); } }

  /* ------------------------------- 꾸미기 ------------------------------- */
  const ART = { sign: ['sign0', 'sign1', 'sign2', 'sign3'], light: ['bulb', 'bulb', 'lantern', 'lantern'], seat: ['stool', 'bench', 'umbrella', 'carrom'] };
  const priceBtn = function (kind, id, cost, lock) { const ok = save().coins >= cost && !lock; return '<button class="btn ' + (ok ? 'red' : '') + '" data-kind="' + kind + '" data-id="' + id + '"' + (lock ? ' disabled' : ok ? '' : ' data-poor="1" style="--art:var(--btn-grey)"') + '>' + spr(lock ? 'ic_lock' : 'coin') + N(cost) + '</button>'; };
  function renderShop() {
    const s = save(), C = KA.config; let h = '';
    if (tab === 'stall') ['sign', 'light', 'seat'].forEach(function (id) { const l = s.up[id], cs = C.upgrades[id].costs, mx = l >= cs.length; h += '<div class="row">' + spr(ART[id][Math.min(l + 1, 3)], 'shop-art') + '<div class="info"><b>' + T('up_' + id) + '</b><small>' + T('up_' + id + '_d') + '</small><div class="pips">' + cs.map(function (_, i) { return '<i class="' + (i < l ? 'on' : '') + '"></i>'; }).join('') + '</div></div>' + (mx ? '<span class="own">' + T('max') + '</span>' : priceBtn('up', id, cs[l])) + '</div>'; });
    else if (tab === 'extra') {
      ['mishti', 'thala'].forEach(function (id) { const n = s.items[id], full = n >= C.items.max; h += '<div class="row"><span class="it">' + spr(itIcon[id], 'shop-art sq') + '<em>' + N(n) + '</em></span><div class="info"><b>' + T('it_' + id) + '</b><small>' + T('it_' + id + '_d') + '</small></div>' + (full ? '<span class="own">' + T('itemFull') + '</span>' : priceBtn('item', id, C.items[id].cost)) + '</div>'; });
      // 꾸미기: 찻잔 무늬와 천막. 산 것은 눌러서 바꿔 단다
      const deco = function (key, on, def, art) {
        const row = function (id, right) { h += '<div class="row colour">' + art(id) + '<div class="info"><b>' + T(id ? on + '_' + id : on) + '</b></div>' + right + '</div>'; }, wear = function (id) { return s[on] === id ? '<span class="own">' + T('using') + '</span>' : '<button class="btn use" data-kind="' + on + '-wear" data-id="' + id + '">' + T('use') + '</button>'; };
        h += '<h3 class="sec">' + T(def) + '</h3>'; if (s[key].length) row('', wear('')); C[key].forEach(function (k) { row(k.id, s[key].indexOf(k.id) >= 0 ? wear(k.id) : priceBtn(on, k.id, k.cost)); });
      };
      deco('cups', 'cup', 'cups', function (id) { return '<canvas class="shop-art sq" data-sprite="chai0" data-over="' + (id ? 'cup_' + id : '') + '" aria-hidden="true"></canvas>'; }); deco('skins', 'skin', 'awnings', function (id) { return spr(id ? 'stall_roof_' + id : 'stall_roof', 'shop-art'); });
    } else C.stations.forEach(function (st) { const own = s.menu[st.id]; C.variants[st.id].forEach(function (v, i) { if (i) h += '<div class="row">' + spr(v.key, 'shop-art sq') + '<div class="info"><b>' + T('m_' + v.key) + '</b><small>' + T('st_' + st.id) + ' · ' + T('paysX', { n: '×' + v.mult }) + '</small></div>' + (i <= own ? '<span class="own">' + T('owned') + '</span>' : priceBtn('menu', st.id, v.cost, i !== own + 1)) + '</div>'; }); });
    $('shopList').innerHTML = h; $('shopCoins').textContent = N(s.coins); document.querySelectorAll('.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === tab); }); paint($('mShop'));
  }

  /* ------------------------------- 오늘(과자상자 · 미션 · 광고 보상) · 아따 ------------------------------- */
  function renderToday() {
    const s = save(), C = KA.config, i = KA.storage.giftIndex(s), ready = KA.storage.giftReady(s), at = ready ? i : (i === 0 ? 7 : i), busy = KA.state.busy, f = KA.state.fest; $('festNote').hidden = !f; if (f) $('festNote').textContent = T('fest_' + f.id) + ' · ' + T('festCoins', { n: f.coins }) + (f.taste ? ' · ' + T('festTaste') : '');
    $('giftGrid').innerHTML = C.gifts.map(function (c, k) { return '<div class="' + (k < at ? 'got' : k === at && ready ? 'now' : '') + '">' + spr('mishti' + (k + 1), '') + '<b>' + N(c) + '</b></div>'; }).join('');
    const g = $('btnTakeGift'); g.disabled = !ready; g.querySelector('span').textContent = ready ? N(C.gifts[i]) : T('tomorrow'); g.querySelector('canvas').hidden = !ready;
    $('missionList').innerHTML = KA.storage.missions(s).map(function (m, i) { return '<div class="row mis"><div class="info"><b>' + T('ms_' + m.id, { n: m.n }) + '</b><div class="bar2"><i style="width:' + Math.round(m.p / m.n * 100) + '%"></i></div></div>' + (m.done ? '<span class="own">' + T('claimed') + '</span>' : '<button class="btn ' + (m.ready ? 'red' : '') + '" data-mission="' + i + '"' + (m.ready ? '' : ' disabled') + '>' + spr('coin') + N(m.coins) + '</button>') + '</div>'; }).join('');
    const l = KA.storage.freeLeft(s), a = $('btnFreeYes'), t = $('btnFreeItem'); $('freeBox').hidden = KA.ads.state.provider === 'off'; $('freeLeft').textContent = l > 0 ? T('freeLeft', { n: l }) : T('tomorrow');
    t.hidden = !s.helped; t.parentNode.classList.toggle('one', !s.helped); a.disabled = l <= 0 || !!busy; t.disabled = l <= 0 || !!busy || s.items.thala >= C.items.max; a.querySelector('span').textContent = busy === 'free_coins' ? T('adLoading') : '+' + N(KA.state.freeAmount()); t.querySelector('span').textContent = busy === 'free_item' ? T('adLoading') : '+' + N(1); paint($('mToday'));
  }
  function renderAdda() { const n = readyRegs(), b = $('btnRegs'), g = KA.storage.nightInfo(save()), h = $('btnNight'); h.disabled = !g.open; $('nightSub').textContent = !g.open ? T('nightLock', { n: KA.config.night.fromDay }) : g.best ? T('nightBest', { n: g.best }) : T('nightSub'); dotOn(h, nightNew(), '!'); $('addaRegs').textContent = n ? T('regsNew', { n: n }) : T('regsNote'); dotOn(b, n > 0, N(n)); paint($('mAdda')); }
  /* 단골 수첩: 위에는 고른 손님의 하트와 이야기, 아래에는 9명의 얼굴 */
  let reg = null;
  function renderRegs(pickLook) {
    const s = save(), L = KA.config.regulars.looks, I = L.map(function (k) { return KA.storage.regInfo(s, k); }); if (pickLook) reg = pickLook; if (!reg) reg = (I.filter(function (i) { return i.ready; })[0] || I[0]).look;
    const q = I[L.indexOf(reg)], t = KA.i18n.list('reg_' + reg), hearts = function (n) { return [0, 1, 2].map(function (i) { return spr('heart', i < n ? '' : 'no'); }).join(''); };
    $('rgFace').dataset.sprite = 'p_' + reg + '_' + (q.lv > 1 ? 'happy' : 'idle'); $('rgFace').style.filter = q.n ? '' : 'brightness(0) opacity(.3)'; $('rgName').textContent = q.n ? t[0] : '?'; $('rgRole').textContent = q.n ? t[1] : ''; $('rgHearts').innerHTML = hearts(q.lv); $('rgBar').style.width = Math.round(100 * (q.lv > 2 ? 1 : (q.n - q.from) / (q.to - q.from))) + '%'; $('rgNext').textContent = q.lv > 2 ? T('regAll') : T('regNext', { n: q.next });
    $('rgStory').innerHTML = [0, 1, 2].map(function (i) { return '<li class="' + (i < q.lv ? '' : 'lock') + '">' + (i < q.lv ? t[i + 2] : T('regLock')) + '</li>'; }).join('');
    const b = $('btnReg'); b.hidden = !q.ready; if (q.ready) b.querySelector('span').textContent = N(KA.config.regulars.coins[q.got]);
    $('rgGrid').innerHTML = I.map(function (i) { return '<button data-look="' + i.look + '" class="' + (i.look === reg ? 'on ' : '') + (i.n ? '' : 'new') + '" aria-label="' + (i.n ? KA.i18n.list('reg_' + i.look)[0] : '?') + '">' + spr('p_' + i.look + '_idle', '') + '<small>' + hearts(i.lv) + '</small>' + (i.ready ? '<i class="dot">!</i>' : '') + '</button>'; }).join(''); paint($('mRegs'));
  }
  let lap = null;                                              // 노선: 20일(동네 4곳)이 한 바퀴. 지난 바퀴도 넘겨 볼 수 있다
  function renderMap(cur, turn) {
    const s = save(), D = KA.config.days, len = D.perPlace * D.places.length, top = Math.floor((s.day - 1) / len); if (turn == null) lap = Math.floor((cur - 1) / len); else lap = Math.max(0, Math.min(top, lap + turn)); let tot = 0; for (const k in s.stars) tot += s.stars[k]; $('mapStars').textContent = N(tot); const nm = KA.i18n.list('places'), file = ['bg_stall', 'bg_college', 'bg_ghat', 'bg_puja'];
    $('mapList').innerHTML = (top ? '<div class="laps"><button data-lap="-1"' + (lap ? '' : ' disabled') + ' aria-label="−">◀</button><b>' + T('lap', { n: lap + 1 }) + '</b><button data-lap="1"' + (lap < top ? '' : ' disabled') + ' aria-label="+">▶</button></div>' : '') + D.places.map(function (p, k) { let st = ''; const from = lap * len + k * D.perPlace + 1; for (let j = 0; j < D.perPlace; j++) { const d = from + j, ok = d <= s.day, g = s.stars[d] || 0, ev = KA.engine.eventOf(d); st += '<button class="stop ' + (d === cur ? 'now' : '') + '" data-day="' + d + '"' + (ok ? '' : ' disabled') + ' aria-label="' + T('day', { n: d }) + '">' + (ev ? spr(evIcon[ev], 'evi') : '') + N(d) + '<small>' + [0, 1, 2].map(function (q) { return spr(q < g ? 'star' : 'star0', ''); }).join('') + '</small></button>'; } return '<div class="place" style="background-image:linear-gradient(rgba(59,15,46,.32),rgba(59,15,46,.32)),url(./assets/' + file[k] + '.png)"><h3>' + nm[k] + '</h3><div class="stops">' + st + '</div></div>'; }).join(''); paint($('mMap'));
  }
  function renderSettings() { const s = save(); document.querySelectorAll('[data-set]').forEach(function (b) { const on = s[b.dataset.set] !== false; b.setAttribute('aria-checked', on); b.classList.toggle('off', !on); const c = b.querySelector('canvas'); if (c && b.dataset.set === 'sound') { c.dataset.sprite = on ? 'ic_sound' : 'ic_mute'; } }); document.querySelectorAll('.seg button').forEach(function (b) { b.classList.toggle('on', b.dataset.lang === KA.i18n.lang); }); $('btnPriv').hidden = !KA.app.privacyUrl; $('btnAdPriv').hidden = !KA.ads.needsPrivacy(); { const q = s.stat.log[KA.storage.today()] || [0]; $('playLine').textContent = T('playLine', { a: Math.round(q[0] / 60), b: Math.round(s.stat.all / 60) }); $('btnPlayLog').hidden = !KA.native.canShare(); } $('appVer').textContent = 'v' + (KA.app.version || KA.config.version); paint(); }

  /* ------------------------------- 정산 ------------------------------- */
  function fillResults() {
    const r = res; if (!r) return; $('resTitle').textContent = r.night ? T('nightDone', { n: r.n }) : r.ok ? T('okTitle', { n: r.day }) : T('noTitle'); $('resGoals').innerHTML = goalsHtml(r.goals, r.goalDone, true, r.prog); $('resBadge').hidden = !r.badge; if (r.badge) $('resBadge').textContent = T(r.badge);
    const nr = noteText(r); $('resNote').textContent = nr[0]; $('resNote').classList.toggle('near', nr[1]); $('resNote').hidden = !nr[0];
    const b = $('btnReward'); b.hidden = r.coins <= 0 || KA.ads.state.provider === 'off'; b.disabled = !!r.doubled || !!r.busy; b.querySelector('span').textContent = T(r.doubled ? 'doubled' : r.busy ? 'adLoading' : 'watchAd2x'); const tg = $('rewardTag'), ne = r.ok && r.isLatest ? KA.engine.eventOf(r.day + 1) : ''; tg.hidden = !!r.doubled || !!r.busy; tg.textContent = '+' + N(r.coins); tg.classList.toggle('hot', !!r.big); $('nextEv').hidden = !ne; if (ne) $('nextEv').dataset.sprite = evIcon[ne];
    $('btnShare').hidden = !KA.native.canShare() || (!r.ok && !r.night); $('btnNext').querySelector('span').textContent = T(r.night ? 'replay' : !r.ok ? 'retry' : r.isLatest ? 'next' : 'replay'); const nA = affordable(); dotOn($('btnResShop'), nA > 0, N(nA)); $('btnAgain').disabled = !r.ok || !!r.night;
    const nb = nextBuy(), c = save().coins; $('upIcon').dataset.sprite = nb ? nb.icon : 'ic_brush'; $('upText').textContent = !nb ? T('shop') : c >= nb.cost ? T('canBuy', { name: nb.name }) : T('nextUp', { name: nb.name, n: nb.cost - c }); $('upBar').style.width = nb ? Math.min(100, c / nb.cost * 100) + '%' : '100%'; paint($('mResults'));
  }
  function showResults(r) {
    res = r; timers.forEach(clearTimeout); timers = []; const m = $('mResults'); m.querySelector('.boss').dataset.sprite = r.ok || r.night ? 'boss_cheer' : 'boss_sad'; const st = $('resStars').children; for (let i = 0; i < 3; i++) { st[i].dataset.sprite = 'star0'; st[i].classList.remove('slam'); }
    fillResults(); $('resCoins').textContent = N(0); open('mResults'); m.classList.add('guard'); timers.push(setTimeout(function () { m.classList.remove('guard'); }, 480));   // 연타하던 손가락이 버튼을 잘못 누르지 않게
    KA.audio.play(r.ok || r.night ? 'win' : 'lose'); const list = [0, 1, 2].filter(function (i) { return r.ok && r.goalDone[i]; });
    list.forEach(function (_, i) { timers.push(setTimeout(function () { if (modal !== 'mResults') return; st[i].dataset.sprite = 'star'; paint(m); st[i].classList.remove('slam'); void st[i].offsetWidth; st[i].classList.add('slam'); KA.audio.play('star', i); haptic(18); const b = st[i].getBoundingClientRect(), q = KA.scene.toLogical(b.left + b.width / 2, b.top + b.height / 2); KA.scene.burst(q[0], q[1]); }, 360 + i * 260)); });
    timers.push(setTimeout(function () { if (modal === 'mResults') countTo($('resCoins'), 0, r.coins, 700); }, 360 + list.length * 260)); if (r.ok) timers.push(setTimeout(KA.scene.celebrate, 420));
  }
  const reviveBusy = function (on) { $('btnRvYes').disabled = on; $('btnRvNo').disabled = on; $('btnRvYes').querySelector('span').textContent = T(on ? 'adLoading' : 'rvYes'); };
  const rewardBusy = function (on) { if (res) { res.busy = on; fillResults(); } };
  const rewardDone = function (tot) { if (!res) return; res.busy = false; res.doubled = true; fillResults(); countTo($('resCoins'), res.coins, tot, 800); res.coins = tot; KA.scene.celebrate(); };

  /* ------------------------------- 야시장 선물 고르기 ------------------------------- */
  function showPick(G) {
    $('pickList').innerHTML = G.offers.map(function (k) { return '<button class="row card" data-perk="' + k + '">' + spr(pkIcon[k]) + '<span class="info"><b>' + T('pk_' + k) + '</b><small>' + T('pkd_' + k, { n: KA.config.night.purse }) + '</small></span></button>'; }).join('');
    $('pickNote').textContent = T('pickNext', { n: G.next - KA.engine.served }); $('pickHave').innerHTML = G.perks.map(function (k) { return spr(pkIcon[k]); }).join('');
    const m = $('mPick'); if (modal !== 'mPick') { open('mPick'); m.classList.add('guard'); setTimeout(function () { m.classList.remove('guard'); }, 520); } else paint(m);   // 연타하던 손가락이 선물을 잘못 고르지 않게
  }

  /* ------------------------------- 아따 대결 ------------------------------- */
  const face = function (i, m) { return 'p_' + KA.config.duel.looks[i] + '_' + (m || 'idle'); }, pname = function (i) { return T('player', { n: i + 1 }); };
  function renderDuel() { $('duelText').textContent = T('duelText', { n: KA.config.duel.seconds }); $('duelPicks').innerHTML = KA.config.duel.players.map(function (n) { let h = ''; for (let i = 0; i < n; i++) h += spr(face(i), ''); return '<button class="btn ' + ['yellow', 'pink', 'green'][n - 2] + '" data-n="' + n + '"><b>' + N(n) + '</b><span>' + h + '</span></button>'; }).join(''); paint($('mDuel')); }
  const ranked = function (d) { return d.scores.map(function (v, i) { return { v: v, i: i }; }).sort(function (a, b) { return b.v - a.v; }); };
  const rankHtml = function (d, end) { const L = ranked(d); return L.map(function (q, k) { const last = end && k === L.length - 1 && L[0].v !== q.v; return '<li class="' + (k === 0 ? 'top' : '') + '"><i>' + N(k + 1) + '</i>' + spr(face(q.i, end ? (last ? 'worry' : 'happy') : 'idle'), 'hd') + '<b>' + pname(q.i) + '</b>' + (last ? spr('chai0', 'tea') : '') + '<em>' + spr('coin') + N(q.v) + '</em></li>'; }).join(''); };
  let duelNow = null;
  function showPass(d) { duelNow = d; const best = Math.max.apply(null, [0].concat(d.scores)); $('paT').textContent = T(d.turn ? 'pass' : 'duelTitle'); $('passFace').dataset.sprite = face(d.turn); $('passName').textContent = pname(d.turn); $('passBeat').textContent = d.turn ? T('beat', { n: best }) : T('firstUp'); $('passList').innerHTML = rankHtml(d); $('passList').hidden = !d.scores.length; open('mPass'); }
  function showDuelEnd(d, bonus) {
    duelNow = d; d.bonus = bonus; const L = ranked(d), tie = L[0].v === L[1].v; $('winFace').dataset.sprite = face(L[0].i, 'happy'); $('duelWin').textContent = tie ? T('duelTie') : T('duelWin', { n: pname(L[0].i) }); $('duelRank').innerHTML = rankHtml(d, true); $('duelPays').textContent = L[0].v === L[L.length - 1].v ? '' : T('loserPays'); $('duelBonus').textContent = T('duelBonus', { n: bonus }); $('btnShareDuel').hidden = !KA.native.canShare() || tie; d.winner = { name: pname(L[0].i), n: L[0].v }; const m = $('mDuelEnd');
    if (modal !== 'mDuelEnd') { open('mDuelEnd'); m.classList.add('guard'); setTimeout(function () { m.classList.remove('guard'); }, 480); KA.audio.play('win'); haptic([20, 40, 30]); KA.scene.celebrate(); } else paint(m);
  }

  function toast(msg, at) { const el = $('toast'); el.textContent = msg; el.classList.toggle('low', at === 'low'); el.classList.toggle('high', at === 'high'); el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 2200); }
  function layout() { const m = KA.scene.M, st = $('stage'), b = st.getBoundingClientRect(); st.style.setProperty('--u', Math.min(b.width / 360, b.height / 470).toFixed(3)); st.classList.toggle('short', m.H < 590); st.classList.toggle('snug', m.H >= 590 && m.H < 660); st.classList.toggle('tiny', m.H < 520); paint(); }
  function refresh() { if (modal === 'mShop') renderShop(); else if (modal === 'mToday') renderToday(); else if (modal === 'mAdda') renderAdda(); else if (modal === 'mResults') { fillResults(); $('resCoins').textContent = N(res.coins); } else if (modal === 'mMap') renderMap(KA.state.day, 0); else if (modal === 'mRegs') renderRegs(); else if (modal === 'mDuel') renderDuel(); else if (modal === 'mPass') showPass(duelNow); else if (modal === 'mDuelEnd') showDuelEnd(duelNow, duelNow.bonus); else if (modal === 'mPick' && KA.engine.night) showPick(KA.engine.night); renderSettings(); if (!$('lobby').hidden) renderLobby(KA.state.day); paint(); }

  function init() {
    const click = function (id, n) { $(id).addEventListener('click', function () { fire(n); }); };
    [['btnPlay', 'play'], ['btnShop', 'shop'], ['btnToday', 'today'], ['btnAdda', 'adda'], ['btnMap', 'map'], ['btnSettings', 'settings'], ['btnLang', 'lang'], ['btnTakeGift', 'takeGift'], ['btnFreeYes', 'freeYes'], ['btnFreeItem', 'freeItem'], ['btnResume', 'resume'], ['btnRestart', 'restart'], ['btnQuit', 'quit'], ['btnRvYes', 'reviveYes'], ['btnRvNo', 'reviveNo'], ['btnReward', 'double'], ['btnNext', 'next'], ['btnResLobby', 'toLobby'], ['btnResShop', 'resShop'], ['btnAgain', 'again'], ['btnDuel', 'duel'], ['btnNight', 'night'], ['btnPlayLog', 'playLog'], ['btnReady', 'duelReady'], ['btnRematch', 'rematch'], ['btnDuelHome', 'duelHome'], ['btnRegs', 'regs'], ['btnReg', 'claimReg'], ['btnShare', 'share'], ['btnShareDuel', 'shareDuel'], ['btnPriv', 'privacy'], ['btnAdPriv', 'adPrivacy']].forEach(function (q) { click(q[0], q[1]); });
    document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { close(); }); });
    document.querySelectorAll('.modal').forEach(function (m) { m.addEventListener('click', function (e) { if (e.target === m && m.querySelector('[data-close]')) close(); }); });   // 바깥을 눌러 닫기
    document.querySelectorAll('.tabs button').forEach(function (b) { b.addEventListener('click', function () { tab = b.dataset.tab; KA.audio.play('ui'); renderShop(); }); });
    $('shopList').addEventListener('click', function (e) { const b = e.target.closest('.btn'); if (b && !b.disabled) fire('buy', { kind: b.dataset.kind, id: b.dataset.id }); });
    $('missionList').addEventListener('click', function (e) { const b = e.target.closest('[data-mission]'); if (b && !b.disabled) fire('claim', +b.dataset.mission); });
    $('pickList').addEventListener('click', function (e) { const b = e.target.closest('[data-perk]'); if (b) fire('perk', b.dataset.perk); });
    $('duelPicks').addEventListener('click', function (e) { const b = e.target.closest('[data-n]'); if (b) fire('duelStart', +b.dataset.n); });
    $('rgGrid').addEventListener('click', function (e) { const b = e.target.closest('[data-look]'); if (b) { KA.audio.play('ui'); renderRegs(b.dataset.look); } });
    $('mapList').addEventListener('click', function (e) { const l = e.target.closest('[data-lap]'); if (l && !l.disabled) { KA.audio.play('ui'); renderMap(KA.state.day, +l.dataset.lap); return; } const b = e.target.closest('.stop'); if (b && !b.disabled) fire('goDay', +b.dataset.day); });
    document.querySelectorAll('[data-set]').forEach(function (b) { b.addEventListener('click', function () { fire('set', b.dataset.set); }); }); document.querySelectorAll('.seg button').forEach(function (b) { b.addEventListener('click', function () { fire('setLang', b.dataset.lang); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal && $(modal).querySelector('[data-close]')) close(); });
    if (window.ResizeObserver) new ResizeObserver(layout).observe($('stage')); else window.addEventListener('resize', layout); layout();
    KA.i18n.onChange(refresh);
  }

  KA.ui = {
    init: init, on: function (n, f) { hs[n] = f; }, renderLobby: renderLobby, hideLobby: hideLobby, open: open, close: close, current: function () { return modal; }, toast: toast, haptic: haptic, repaint: function () { paint(); }, refresh: refresh,
    renderShop: renderShop, renderRegs: renderRegs, regPick: function () { return reg; }, regReset: function () { reg = null; }, tab: function (t) { tab = t; }, renderToday: renderToday, renderAdda: renderAdda, renderMap: renderMap, renderSettings: renderSettings, renderDuel: renderDuel, showPick: showPick, showPass: showPass, showDuelEnd: showDuelEnd, showResults: showResults, results: function () { return res; }, reviveBusy: reviveBusy, rewardBusy: rewardBusy, rewardDone: rewardDone,
    loading: function (p) { const e = document.querySelector('#loading em'); if (e) e.style.width = Math.max(8, p * 100) + '%'; }, ready: function () { $('loading').hidden = true; }
  };
})(window.KA = window.KA || {});
