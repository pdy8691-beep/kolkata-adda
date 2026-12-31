/* =============================================================================
 * storage.js — 오프라인 저장(localStorage)과 날짜 기반 진행(과자상자·미션·무료 코인)
 * 저장이 막힌 환경(시크릿 모드 등)에서도 게임은 그대로 진행된다. 1.x 버전의 코인·업그레이드는 자동으로 이어진다.
 * ========================================================================== */
(function (KA) {
  'use strict';
  const KEY = 'kolkataAdda.save.v2', OLD = 'kolkataAdda.save.v1';
  // 저장 파일은 손상되거나 조작될 수 있으므로 값마다 종류와 범위를 확인하고 읽는다
  const num = function (n) { return typeof n === 'number' || typeof n === 'string' ? Number(n) : NaN; };
  const int = function (n, lo, hi) { n = Math.floor(num(n)); return isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo; };
  const str = function (t) { return typeof t === 'string' ? t.slice(0, 16) : ''; };
  const today = function () { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  function defaults() {
    return { v: 2, coins: 0, best: 0, bestCombo: 0, rounds: 0, daily: { date: '', coins: 0, combo: 0, n: 0 }, day: 1, stars: {}, fails: 0, ease: 0, tutorial: false,
      up: { sign: 0, light: 0, seat: 0 }, menu: { chai: 0, roll: 0, puchka: 0 },
      duels: 0, items: { mishti: 0, thala: 0 }, helped: false, reg: {}, regGot: {}, skin: '', skins: [], cup: '', cups: [],
      bhar: KA.config.smash.start, crow: false, night: { date: '', best: 0, top: 0, n: 0, got: 0 }, stat: { all: 0, last: 0, log: {} },
      gift: { last: '', n: 0 }, mission: { date: '', list: [] }, free: { date: '', n: 0 },
      lang: null, sound: true, music: true, haptic: true };
  }
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }

  function load() { try { return parse(); } catch (e) { return defaults(); } }   // 어떤 파일이 들어 있어도 게임은 시작된다
  function parse() {
    const d = defaults(), s = read(KEY) || read(OLD); if (!s || typeof s !== 'object') return d;
    d.coins = int(s.coins, 0, 1e9); d.best = int(s.best, 0, 1e9); d.rounds = int(s.rounds, 0, 1e9);
    if (s.up) for (const k in d.up) d.up[k] = int(s.up[k], 0, 3);
    if (s.menu) for (const k in d.menu) d.menu[k] = int(s.menu[k], 0, 2);
    d.lang = s.lang === 'bn' || s.lang === 'en' ? s.lang : null; d.sound = s.sound !== false;
    if (s.v === 2) {
      d.day = int(s.day, 1, 9999); d.fails = int(s.fails, 0, 99); d.ease = isFinite(num(s.ease)) ? Math.max(-20, Math.min(40, num(s.ease))) : 0; d.tutorial = !!s.tutorial; d.music = s.music !== false; d.haptic = s.haptic !== false;
      if (s.stars && typeof s.stars === 'object') for (const k in s.stars) if (/^[1-9]\d{0,3}$/.test(k)) d.stars[k] = int(s.stars[k], 0, 3);
      if (s.goals && typeof s.goals === 'object') for (const k in s.goals) if (/^[1-9]\d{0,3}$/.test(k) && Array.isArray(s.goals[k])) { d.goals = {}; d.goals[k] = [0, 1, 2].map(function (i) { return s.goals[k][i] === true; }); }   // 마지막으로 깬 날의 별 3개 상태
      d.duels = int(s.duels, 0, 1e6); d.helped = !!s.helped; d.bestCombo = int(s.bestCombo, 0, 1e6);
      if (s.daily) d.daily = { date: str(s.daily.date), coins: int(s.daily.coins, 0, 1e9), combo: int(s.daily.combo, 0, 1e6), n: int(s.daily.n, 0, 1e6) };
      if (s.items) for (const k in d.items) d.items[k] = int(s.items[k], 0, KA.config.items.max);
      KA.config.regulars.looks.forEach(function (k) { if (s.reg && s.reg[k]) d.reg[k] = int(s.reg[k], 0, 1e6); if (s.regGot && s.regGot[k]) d.regGot[k] = int(s.regGot[k], 0, 3); });
      [['skins', 'skin'], ['cups', 'cup']].forEach(function (q) { const own = KA.config[q[0]].map(function (k) { return k.id; }).filter(function (k) { return Array.isArray(s[q[0]]) && s[q[0]].indexOf(k) >= 0; }); d[q[0]] = own; d[q[1]] = own.indexOf(s[q[1]]) >= 0 ? s[q[1]] : ''; });
      if (s.bhar != null) d.bhar = int(s.bhar, 0, KA.config.smash.need); d.crow = !!s.crow;
      if (s.night && typeof s.night === 'object') d.night = { date: str(s.night.date), best: int(s.night.best, 0, 1e6), top: int(s.night.top, 0, 1e6), n: int(s.night.n, 0, 1e6), got: int(s.night.got, 0, 3) };
      if (s.stat && typeof s.stat === 'object') { d.stat.all = int(s.stat.all, 0, 1e9); d.stat.last = int(s.stat.last, 0, 1e14); const g = s.stat.log; if (g && typeof g === 'object') Object.keys(g).filter(function (k) { return /^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(g[k]); }).sort().slice(-14).forEach(function (k) { d.stat.log[k] = [0, 1, 2].map(function (i) { return int(g[k][i], 0, 1e6); }); }); }
      if (s.gift) d.gift = { last: str(s.gift.last), n: int(s.gift.n, 0, 1e6) };
      if (s.free) d.free = { date: str(s.free.date), n: int(s.free.n, 0, 99) };
      if (s.mission && Array.isArray(s.mission.list)) d.mission = { date: str(s.mission.date), list: s.mission.list.filter(function (m) { return m && KA.config.missions.some(function (q) { return q.id === m.id; }); }).map(function (m) { return { id: m.id, p: int(m.p, 0, 1e6), done: !!m.done }; }) };
    }
    return d;
  }

  KA.storage = {
    KEY: KEY, defaults: defaults, load: load, today: today,
    save: function (d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } },

    /* 과자상자: 하루 한 번. 며칠 걸러도 처음으로 돌아가지 않고 다음 칸을 받는다 */
    giftReady: function (d) { return d.gift.last !== today(); },
    giftIndex: function (d) { return d.gift.n % KA.config.gifts.length; },
    takeGift: function (d) { const c = KA.config.gifts[this.giftIndex(d)]; d.gift.n++; d.gift.last = today(); d.coins += c; return c; },

    /* 미션: 날짜가 바뀌면 3개를 새로 뽑는다 */
    missions: function (d) {
      if (d.mission.date !== today() || d.mission.list.length !== 3) {
        const pool = KA.config.missions.filter(function (m) { return m.id !== 'night' || d.day >= KA.config.night.fromDay; }), out = []; let seed = 0; today().split('').forEach(function (c) { seed = (seed * 31 + c.charCodeAt(0)) >>> 0; });
        while (out.length < 3) { seed = (seed * 1103515245 + 12345) >>> 0; out.push({ id: pool.splice((seed >>> 8) % pool.length, 1)[0].id, p: 0, done: false }); }
        d.mission = { date: today(), list: out };
      }
      return d.mission.list.map(function (m) { const q = KA.config.missions.filter(function (x) { return x.id === m.id; })[0]; return { id: m.id, n: q.n, coins: q.coins, p: Math.min(m.p, q.n), done: m.done, ready: m.p >= q.n && !m.done, raw: m }; });
    },
    addMissions: function (d, s) {                             // 한 판의 결과를 미션에 더한다
      const v = { serve: s.served, chai: s.lanes[0], roll: s.lanes[1], puchka: s.lanes[2], fever: s.fevers, stars: s.night ? 0 : s.stars, rounds: 1, multi: s.multi || 0, night: s.night ? s.served : 0 };
      this.missions(d).forEach(function (m) { if (m.id === 'combo') m.raw.p = Math.max(m.raw.p, s.bestCombo); else m.raw.p += v[m.id] || 0; });
    },
    /* 단골: 낸 횟수 → 하트(0~3)와 다음 하트까지 남은 횟수 */
    regInfo: function (d, look) {
      const R = KA.config.regulars, need = R.rareLooks.indexOf(look) >= 0 ? R.rare : R.common, n = d.reg[look] || 0, got = d.regGot[look] || 0; let lv = 0; while (lv < 3 && n >= need[lv]) lv++;
      return { look: look, n: n, lv: lv, got: got, ready: lv > got, next: lv < 3 ? need[lv] - n : 0, from: lv ? need[lv - 1] : 0, to: lv < 3 ? need[lv] : need[2] };
    },
    addRegulars: function (d, looks) { const up = [], me = this; for (const k in looks) { if (KA.config.regulars.looks.indexOf(k) < 0) continue; const a = me.regInfo(d, k).lv; d.reg[k] = (d.reg[k] || 0) + looks[k]; if (me.regInfo(d, k).lv > a) up.push(k); } return up; },
    /* 곧 다음 이야기를 들려줄 단골: 남은 횟수가 가장 적은 사람 */
    nextStory: function (d) { const me = this; let b = null; KA.config.regulars.looks.forEach(function (k) { const i = me.regInfo(d, k); if (i.lv < 3 && i.n > 0 && (!b || i.next < b.left)) b = { look: k, left: i.next }; }); return b; },
    /* 오늘의 기록: 날짜가 바뀌면 새로 시작한다. 오늘 두 번째 판부터 최고 코인을 넘으면 true */
    addDaily: function (d, s) { if (d.daily.date !== today()) d.daily = { date: today(), coins: 0, combo: 0, n: 0 }; const q = d.daily, up = q.n > 0 && s.coins > q.coins; q.n++; q.coins = Math.max(q.coins, s.coins); q.combo = Math.max(q.combo, s.bestCombo); return up; },
    /* 야시장: 날짜가 바뀌면 손님도 기록도 새로 시작한다. seed 는 날짜로 만들어 모두에게 같다 */
    nightSeed: function () { let h = 2166136261; ('haat' + today()).split('').forEach(function (c) { h = Math.imul(h ^ c.charCodeAt(0), 16777619); }); return h >>> 0; },
    nightInfo: function (d) { const q = d.night; return { open: d.day >= KA.config.night.fromDay, best: q.date === today() ? q.best : 0, top: q.top, first: q.n === 0 }; },
    addNight: function (d, s) { const q = d.night; if (q.date !== today()) { q.date = today(); q.best = 0; q.got = 0; } const r = { top: q.top > 0 && s.served > q.top, today: q.best > 0 && s.served > q.best, stars: Math.max(0, s.stars - q.got) }; q.got = Math.max(q.got, s.stars); q.best = Math.max(q.best, s.served); q.top = Math.max(q.top, s.served); q.n++; r.coins = r.stars * KA.config.night.star; r.best = q.best; return r; },
    /* 플레이 시간: 가입도 서버도 없이 폰에만 적는다. log = { 날짜: [초, 방문 수, 판 수] } 최근 14일. 30분 넘게 쉬었다 오면 새 방문으로 센다 */
    addTime: function (d, sec, rounds) {
      const t = today(), q = d.stat, now = Date.now(), L = q.log[t] || (q.log[t] = [0, 0, 0]); if (!L[1] || now - q.last > 18e5 || now < q.last) L[1]++; q.last = now; L[0] += sec; L[2] += rounds || 0; q.all += sec; const K = Object.keys(q.log).sort(); while (K.length > 14) delete q.log[K.shift()];
    },
    addDuel: function (d) { this.missions(d).forEach(function (m) { if (m.id === 'duel') m.raw.p++; }); },
    /* 지금이 명절 주간이면 그 설정을, 아니면 null */
    festival: function (force) {
      const t = today(), md = t.slice(5), L = KA.config.festivals || [];
      return L.filter(function (f) { if (force) return f.id === force; if (f.from.length > 5) return t >= f.from && t <= f.to; return f.from <= f.to ? md >= f.from && md <= f.to : md >= f.from || md <= f.to; })[0] || null;
    },
    freeLeft: function (d) { return KA.config.freeCoins.perDay - (d.free.date === today() ? d.free.n : 0); },
    useFree: function (d) { if (d.free.date !== today()) d.free = { date: today(), n: 0 }; d.free.n++; }
  };
})(window.KA = window.KA || {});
