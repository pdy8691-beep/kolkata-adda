/* =============================================================================
 * config.js — 게임 수치(밸런스)와 광고 설정. 데이터만 두고 로직은 넣지 않는다.
 * ========================================================================== */
(function (KA) {
  'use strict';

  KA.config = {
    version: '2.4.0',
    debugUrl: true,            // 주소 뒤 시험 옵션(?speed, ?day, ?ads ...) 허용. 웹으로 정식 공개할 때는 false. 앱 안에서는 이 값과 상관없이 항상 막힌다

    /* ---- 라운드 ---- */
    roundSeconds: 60,          // 1판 길이
    introSeconds: 1.75,        // 셔터가 닫혀 있다가 열리는 시간 (목표를 보여 준다)
    shutterOpen: 0.42,         // 그중 셔터가 올라가는 시간
    endFreezeSeconds: 1.15,    // 종료 직후 입력을 막는 시간 (광고 오클릭 방지 + 셔터 내려오는 연출)
    lives: 3,
    timeScale: 1,              // 디버그용 배속 (?speed=4)
    maxDpr: 2,                 // 저사양 기기 60fps 유지를 위한 해상도 배율 상한

    /* ---- 3개 스테이션(레인). 왼쪽부터 0,1,2 ---- */
    stations: [
      { id: 'chai',   taps: 1, cap: 3, cooldown: 0.95, price: 5,  weight: 0.38 },  // 1탭. 한 잔씩 끓어 세 잔까지 차고, 찬 만큼 한 번에 따른다
      { id: 'roll',   taps: 2, cap: 1, cook: 0.42,     price: 10, weight: 0.32 },  // 2탭: 굽기 → 말기
      { id: 'puchka', taps: 3, cap: 1,                 price: 12, weight: 0.30 }   // 3탭: 한 접시 채우기
    ],

    /* 한꺼번에 내기: 함께 낸 손님 수(0,1,2,3,4,5)마다 코인 배수. 기다렸다 모아 내는 욕심과 식기 전에 내는 안전 사이에서 고르게 한다 */
    multi: { mult: [1, 1, 1.3, 1.6, 2, 2.5] },

    /* 마지막 10초: 코인 mult 배, 손님이 빨리 오고(gap) 아무도 화내지 않는다. 기다리던 손님은 인내심이 lift 까지 돌아온다. brew: 차 끓는 속도 */
    last: { sec: 10, mult: 2, gap: 0.62, lift: 0.65, brew: 2 },

    /* ---- 메뉴: 0번은 기본, cost는 해금 비용, mult는 판매가 배수 ---- */
    variants: {
      chai:   [{ key: 'chai0', mult: 1 },   { key: 'chai1', mult: 1.6, cost: 600 },    { key: 'chai2', mult: 2.4, cost: 7000 }],
      roll:   [{ key: 'roll0', mult: 1 },   { key: 'roll1', mult: 1.5, cost: 1300 },   { key: 'roll2', mult: 2.2, cost: 9000 }],
      puchka: [{ key: 'puchka0', mult: 1 }, { key: 'puchka1', mult: 1.5, cost: 2000 }, { key: 'puchka2', mult: 2.0, cost: 10500 }]
    },
    variantWeights: [0.5, 0.3, 0.2],

    /* ---- 손님 ---- */
    spawn:    { startGap: 1.45, endGap: 0.74, firstDelay: 0.25, idleGap: 0.28, crowdSlow: 0.3 },
    patience: { start: 6.6, end: 4.5, perLight: 0.6, perSeat: 0.5 },

    /* 특별 손님: fromDay 일차부터 chance 확률로, 한 번에 한 명만 */
    specials: [
      { kind: 'vip',    look: 'baul',    fromDay: 3, chance: 0.08, patience: 0.85, pay: 3 },              // 바울 가수: 세 배 값
      { kind: 'elder',  look: 'thakuma', fromDay: 5, chance: 0.09, patience: 1.5,  pay: 1, fever: 0.22 }, // 할머니: 느긋하고, 축복으로 피버 게이지
      { kind: 'foodie', look: 'petuk',   fromDay: 7, chance: 0.10, patience: 1.45, pay: 1.2, orders: 2 }, // 먹보: 두 가지를 한꺼번에
      { kind: 'any',    look: 'tourist', fromDay: 10, chance: 0.10, patience: 1.2,  pay: 1.3 }             // 여행자: 아무거나 주세요. 어느 자리에서 내도 되고, 비싼 것을 내면 더 받는다
    ],

    /* ---- 판정 · 콤보 · 피버 ---- */
    judge: { quick: 0.6, late: 0.25, quickMult: 1.3, lateMult: 0.5 },   // 남은 인내심 비율
    combo: [{ at: 0, mult: 1 }, { at: 5, mult: 1.2 }, { at: 10, mult: 1.5 }, { at: 20, mult: 2 }],
    wrongTapStun: 0.45,
    fever: { quick: 0.056, good: 0.038, late: 0.01, miss: -0.3, wrong: -0.12, seconds: 6.5, mult: 2, gap: 0.55 },   // 게이지가 1이 되면 시작

    /* ---- 일차(Day) ---- */
    days: { perPlace: 5, places: ['para1', 'para2', 'para3', 'para4'], rushPerDay: 1.05 },   // 20일을 마치면 첫 동네부터 다시 돈다
    rush: { max: 22, gapPerStep: 0.0235, patiencePerStep: 0.0215 },        // rush 1단계마다 손님이 빨라지고 덜 기다리는 정도

    /* 난이도 자동 조절: 새 날에 실패하면 failUp 만큼 쉬워지고, 통과하면 조금씩(passDown) 되돌아온다.
       하루에 rushPerDay(1.05) + passDown(0.5) 만큼 어려워지고 실패 한 번에 5만큼 쉬워지므로
       통과율은 5 / (5 + 1.55) = 약 76% 근처로 모인다. 별 3개를 계속 따는 고수에게만 0 아래(더 어렵게)로 내려간다.
       광고를 보게 하려고 일부러 못 깨게 만드는 규칙은 두지 않는다. */
    ease: { failUp: 5, passDown: 0.5, starDown: 1, min: -12, max: 22, goalUp: 0.06, goalDown: 0.015 },   // 별 목표의 숫자도 실력을 따라 움직인다: 고수에게는 한 단계마다 6% 높게, 막힌 사람에게는 1.5% 낮게

    /* 오늘의 사건: fromDay 부터 cycle 순서로 하루의 규칙이 조금 바뀐다 (빈칸은 보통 날). 로비의 날짜표와 셔터에서 미리 알려 준다.
       rain  비 오는 날   따뜻한 차를 찾는 손님이 늘고 차 값이 오른다
       match 축구 경기 날 골이 터질 때마다 손님이 한꺼번에 몰려오고, 그때 rush 초 동안은 무엇이든 한 번만 누르면 나간다. 롤 값이 오른다
       dark  정전         불이 꺼지는 동안 손님은 천천히 화내고, 어둠 속에서 낸 주문은 값을 더 받는다. 조명 업그레이드가 정전을 짧게 한다 */
    events: {
      fromDay: 4, cycle: ['rain', '', 'match', '', 'dark', '', ''],
      rain:  { weight: [0.54, 0.24, 0.22], lane: 0, pay: 1.5 },
      match: { weight: [0.31, 0.41, 0.28], lane: 1, pay: 1.5, waves: [13, 29, 45], rest: 1.5, rush: 3 },
      dark:  { at: [12, 34], seconds: [7, 6, 5, 4], calm: 0.55, pay: 1.5 },
      stormFrom: 15,           // 이날부터 정전 날은 두 번에 한 번 폭풍이 된다
      storm: { weight: [0.52, 0.25, 0.23], lane: 0, pay: 1.4, at: [10, 32], seconds: [6, 5, 4, 3], calm: 0.55, darkPay: 1.4 }
    },

    /* 까마귀: fromDay 부터 chance 확률로 한 판에 한 번, at 사이의 어느 순간에 stay 초 동안 앉는다. 누르면 코인·피버 게이지·미슈티 중 하나 */
    crow: { fromDay: 9, chance: 0.75, at: [12, 40], stay: 3.6, coins: [30, 160, 3], fever: 0.25, item: 0.15, gauge: 0.4 },

    /* 찻잔 깨기: 콜카타에서는 차를 마신 흙잔(ভাঁড়)을 길에 던져 깬다. 낸 차가 need 잔 쌓이면 판이 끝난 뒤 seconds 초 동안 깨는 보너스.
       start: 처음 온 사람에게 미리 채워 두는 잔. share: 잔 하나의 코인 = 그 판 코인 × share (min 이상). 금잔은 gold 배에 도우미 하나 */
    smash: { need: 40, start: 24, seconds: 6, share: 0.012, min: 4, gold: 6 },

    /* 야시장: 시간 제한 없이 하트가 다 닳을 때까지. 날짜로 정한 같은 손님이 모두에게 온다. 가게 단계(up)와 하트도 누구나 같다.
       warm: 이 초까지 손님이 점점 잦아진다. climb: [지난 초, 난이도]를 이은 꺾은선. feverMore: 피버가 한 번 터질 때마다 다음 게이지가 이만큼 더 필요하다. every: [첫 선물까지의 손님 수, 그 뒤로 매번 늘어나는 수]. marks: 별 3개의 손님 수. star: 오늘 처음 딴 별마다 주는 코인. coin: 코인 배수(오래 하는 판이라 낮춘다). purse: 고를 선물이 셋보다 적게 남으면 대신 나오는 동전 주머니의 코인 */
    night: {
      fromDay: 4, every: [12, 4], up: { light: 1, seat: 2 }, warm: 90, climb: [[0, 2], [90, 20], [240, 36], [360, 46]], feverMore: 0.3, coin: 0.9, marks: [40, 120, 250], star: 120, purse: 200,
      mix: { vip: 0.08, foodie: 0.09, any: 0.08, elder: 0.05 },
      perks: {                                                 // 셋 중 하나를 고른다. max: 한 판에 고를 수 있는 횟수
        kettle: { cups: 1, brew: 0.8, max: 1 }, tawa: { roll: 1, cook: 0.7, max: 1 }, hands: { taps: 1, max: 1 }, plate: { puchka: 1, max: 1 },
        sweet: { wait: 1.12, max: 2 }, heart: { lives: 1, max: 2 }, mala: { fever: 1.3, max: 2 }, tips: { coin: 1.35, max: 3 }, calm: { rush: -3, max: 2 }
      }
    },

    /* 도우미: 상점에서 코인으로 사서 판 중에 누른다. 5일차에 두 개씩 선물하고, 대결과 첫 판 안내에서는 쓰지 않는다.
       없어도 모든 목표를 깰 수 있게 맞춘 수치다. 코인을 계속 쓸 곳이 된다 */
    items: { fromDay: 5, gift: 2, max: 9, mishti: { cost: 250 }, thala: { cost: 450 } },

    /* 단골 수첩: 손님마다 낸 횟수가 쌓이면 하트가 오르고 이야기와 코인을 받는다. 하트가 있는 단골은 하트 하나마다 tip 만큼 더 얹어 낸다 */
    regulars: { looks: ['didi', 'babu', 'kaku', 'taxi', 'mashima', 'khoka', 'thakuma', 'baul', 'petuk'], common: [12, 45, 120], rare: [5, 20, 50], rareLooks: ['thakuma', 'baul', 'petuk'], coins: [120, 300, 800], tip: 0.06 },

    /* 꾸미기: 그림만 바뀌고 점수에는 영향이 없다. 천막 6종과 찻잔 3종. 줄무늬는 색 조합일 뿐 특정 구단의 이름·문장·로고는 쓰지 않는다 */
    skins: [{ id: 'gm', cost: 6000 }, { id: 'rg', cost: 6000 }, { id: 'tx', cost: 9000 }, { id: 'kn', cost: 12000 }, { id: 'al', cost: 15000 }, { id: 'pj', cost: 18000 }],
    cups: [{ id: 'al', cost: 3500 }, { id: 'lp', cost: 6500 }, { id: 'bl', cost: 10000 }],

    share: { url: '' },        // 출시 뒤 구글 플레이 주소를 넣으면 '자랑하기' 글에 함께 붙는다

    /* 아따 대결: 폰 하나를 돌려 가며 2~4명이 같은 손님을 같은 순서로 받는다 */
    duel: { seconds: 40, rush: 7, missCost: 15, players: [2, 3, 4], looks: ['babu', 'didi', 'taxi', 'mashima'], coinsPerPlayer: 40, mix: { vip: 0.09, foodie: 0.10 } },

    /* 별 목표: 첫 별은 항상 '60초 버티기'. 아래는 두 번째·세 번째 별 (1일차부터 순서대로)
       t: serve 주문 수 | combo 콤보 | chai/roll/puchka 메뉴별 | calm 화난 손님 0명 | fever 피버 횟수 | quick 빠른 서빙 */
    goals: [
      [{ t: 'serve', n: 25 }, { t: 'combo', n: 12 }], [{ t: 'chai', n: 14 }, { t: 'serve', n: 38 }], [{ t: 'fever', n: 1 }, { t: 'combo', n: 24 }],
      [{ t: 'roll', n: 13 },  { t: 'calm', n: 1 }],   [{ t: 'serve', n: 42 }, { t: 'fever', n: 2 }], [{ t: 'puchka', n: 13 }, { t: 'combo', n: 30 }],
      [{ t: 'quick', n: 20 }, { t: 'calm', n: 1 }],   [{ t: 'chai', n: 19 }, { t: 'fever', n: 2 }],  [{ t: 'serve', n: 48 }, { t: 'combo', n: 35 }],
      [{ t: 'roll', n: 16 },  { t: 'serve', n: 56 }], [{ t: 'fever', n: 1 }, { t: 'quick', n: 18 }], [{ t: 'puchka', n: 15 }, { t: 'calm', n: 1 }],
      [{ t: 'chai', n: 21 },  { t: 'combo', n: 38 }], [{ t: 'serve', n: 52 }, { t: 'fever', n: 2 }], [{ t: 'roll', n: 18 }, { t: 'quick', n: 17 }],
      [{ t: 'combo', n: 30 }, { t: 'serve', n: 60 }], [{ t: 'puchka', n: 16 }, { t: 'fever', n: 2 }], [{ t: 'quick', n: 14 }, { t: 'combo', n: 40 }],
      [{ t: 'chai', n: 23 },  { t: 'serve', n: 62 }], [{ t: 'fever', n: 2 }, { t: 'combo', n: 42 }]
    ],
    /* 21일차부터는 이 목록에서 날짜로 두 개를 골라 쓴다 (사건이 있는 날은 그 메뉴 목표가 먼저) */
    lateGoals: [
      [{ t: 'serve', n: 56 }, { t: 'combo', n: 38 }], [{ t: 'quick', n: 14 }, { t: 'calm', n: 1 }],   [{ t: 'chai', n: 21 }, { t: 'fever', n: 2 }],
      [{ t: 'roll', n: 17 },  { t: 'combo', n: 40 }], [{ t: 'puchka', n: 15 }, { t: 'serve', n: 58 }], [{ t: 'fever', n: 2 }, { t: 'calm', n: 1 }],
      [{ t: 'combo', n: 34 }, { t: 'serve', n: 62 }], [{ t: 'chai', n: 20 }, { t: 'quick', n: 15 }],   [{ t: 'roll', n: 16 }, { t: 'calm', n: 1 }]
    ],
    starCoins: 80,             // 처음 딴 별 하나마다 주는 코인

    /* ---- 가게 업그레이드 (0~3단계, 단계마다 그림이 바뀐다) ---- */
    upgrades: {
      sign:  { costs: [350, 4200, 14000], tipPerLevel: 0.10 },
      light: { costs: [300, 3200, 12000] },
      seat:  { costs: [800, 5600, 16500], slots: [3, 3, 4, 4], gap: [1, 0.93, 0.87, 0.8], extraLifeAtLevel: 3 }
    },

    /* ---- 다시 오게 하는 장치 ---- */
    gifts: [150, 200, 300, 400, 600, 800, 1500],                         // 과자상자 7칸. 하루 걸러도 처음으로 돌아가지 않는다
    missions: [                                                          // 매일 이 중 3개
      { id: 'serve', n: 100, coins: 320 }, { id: 'chai', n: 36, coins: 260 }, { id: 'roll', n: 28, coins: 280 }, { id: 'puchka', n: 26, coins: 280 },
      { id: 'fever', n: 3, coins: 340 },  { id: 'combo', n: 30, coins: 320 }, { id: 'stars', n: 5, coins: 380 }, { id: 'rounds', n: 3, coins: 240 },
      { id: 'multi', n: 10, coins: 300 }, { id: 'night', n: 40, coins: 400 }, { id: 'duel', n: 1, coins: 320 }
    ],
    freeCoins: { perDay: 5, base: 250, perPlace: 100 },                   // '오늘' 창의 광고 보상. 코인 대신 큰 쟁반 하나를 고를 수도 있다

    /* 명절 주간: 기간 동안 로비 장식이 바뀌고 코인이 늘어난다.
       arch: 로비와 자랑하기 그림에 찬단나가르식 조명 아치 · taste: 그 주에는 아직 안 산 메뉴도 이만큼 윗단계까지 맛보기로 나온다. 날짜는 'MM-DD'(매년) 또는 'YYYY-MM-DD'(그해만).
       두르가 푸자처럼 해마다 날짜가 바뀌는 행사는 그해 날짜를 확인해 한 줄씩 추가한다 (2027·2028년은 publicholidays.in 의 서벵골 공휴일 앞뒤로 며칠 넉넉히 잡았다) */
    festivals: [
      { id: 'boro',  from: '12-20', to: '01-03', coins: 1.2 },           // 바라딘(성탄)·새해
      { id: 'pithe', from: '01-12', to: '01-17', coins: 1.2 },           // 포우시 파르본
      { id: 'poila', from: '04-12', to: '04-18', coins: 1.2 },           // 포일라 바이샤크(벵골 새해)
      { id: 'puja', from: '2027-10-02', to: '2027-10-11', coins: 1.3, arch: true, taste: 1 },  // 두르가 푸자
      { id: 'puja', from: '2028-09-22', to: '2028-09-30', coins: 1.3, arch: true, taste: 1 }
    ],

    assets: { tryExternal: true, timeoutMs: 9000 },

    /* =========================================================================
     * [AD-CONNECT-1] 광고 설정 — 실제 연결 시 가장 먼저 바꾸는 곳
     *   provider: 'auto'  환경에 맞춰 자동 선택 (기본값): 안드로이드 앱 → admob, 웹 → H5 광고 SDK가 있으면 web, 없으면 mock
     *             'mock'  테스트용 가짜 광고 (SDK 불필요, 앱 안에서는 쓰이지 않는다)
     *             'web'   웹 광고: Google AdSense H5 Games Ads (Ad Placement API)
     *             'admob' 앱 광고: Capacitor + @capacitor-community/admob 플러그인
     *             'off'   광고 없음 (배너 영역도 접힘)
     *   URL로 임시 전환: ?ads=mock | web | admob | off
     *
     *   광고 자리(placement)
     *     전면 : 'round_end'     라운드가 끝나고 셔터가 내려온 뒤, 정산 화면 전
     *     보상 : 'double_coins'  정산 화면에서 코인 2배
     *            'revive'        가게가 닫히기 직전 한 번 이어하기
     *            'free_coins'    '오늘' 창에서 코인 또는 큰 쟁반 받기 (하루 횟수 제한)
     * ====================================================================== */
    ads: {
      provider: 'auto',
      testMode: 'auto',                     // 'auto': 디버그 빌드이거나 데모 ID면 테스트 광고, 출시 빌드 + 본인 ID면 실제 광고 | true | false
      /* 배너: 위·아래 자리를 height(px)만큼 항상 비워 두므로 광고가 뜨거나 사라져도 화면이 밀리지 않는다.
         duringPlay:false → 플레이 중에는 배너를 숨기고 로비·정산 화면에서만 보여 준다.
         AdMob 도움말은 계속 터치하는 게임 플레이 화면의 배너를 권장하지 않는다 (오클릭 → 계정 위험).
         https://support.google.com/admob/answer/6128877 */
      banner: { top: true, bottom: true, height: 50, duringPlay: false },
      interstitial: { newPlayerRounds: 3, skipFirstRounds: 1, everyNRounds: 3, minGapSec: 150, afterRewardSec: 120 },   // 처음 3판(평생)·접속 후 첫 판은 없음. 그 뒤 3판에 한 번, 150초 이상 간격. 방금 보상형 광고를 본 사람에게도 띄우지 않는다
      interstitialTimeoutMs: 6000,          // 전면 광고: 이미 받아 둔 광고가 이 시간 안에 뜨지 않으면 건너뛰고 정산 화면으로 (받아 둔 광고가 없으면 기다리지 않는다). 짧게 두면 느린 폰에서 광고가 다음 판 도중에 뒤늦게 뜬다
      loadTimeoutMs: 6000,                  // 보상형 광고: 한 번 요청하고 답을 기다리는 시간
      rewardTapMs: 8000,                    // 보상형 광고: 단추를 누른 뒤 기다리는 최대 시간. 지나면 '지금은 광고가 없다'고 알리고 놓아준다
      hardTimeoutMs: 120000,                // 광고가 닫히지 않는 비정상 상황의 최종 안전장치

      /* [AD-CONNECT-WEB] AdSense 게시자 ID로 교체. 배너 단위 ID를 비워 두면 그 배너 자리는 접힌다.
         AdSense 도움말은 콘텐츠 광고를 게임에서 150px 이상 떼거나 플레이 페이지에서 빼라고 권하므로 기본값은 비움.
         https://support.google.com/adsense/answer/2768340 */
      web: { client: 'ca-pub-0000000000000000', bannerSlotTop: '', bannerSlotBottom: '' },

      /* [AD-CONNECT-ADMOB] 아래 값은 Google이 공개한 Android 데모 광고 단위 ID.
         안드로이드 앱에서는 여기를 고치지 말고 프로젝트의 kolkata-adda.properties 에 본인 ID를 넣는다 (그 값이 우선한다). */
      admob: {
        maxAdContentRating: 'General',      // 전체이용가 광고만 요청: 'General' | 'ParentalGuidance' | 'Teen' | 'MatureAudience'
        bannerPosition: 'BOTTOM_CENTER',    // 'TOP_CENTER' | 'BOTTOM_CENTER' (플러그인은 배너 1개만 표시)
        bannerSize: 'BANNER',               // 320x50 고정. 예약 높이(50px)와 정확히 맞아 게임을 가리지 않는다
        android: {
          banner:       'ca-app-pub-3940256099942544/6300978111',
          interstitial: 'ca-app-pub-3940256099942544/1033173712',
          rewarded:     'ca-app-pub-3940256099942544/5224354917'
        }
      },

      /* Mock 모드 동작. failRate를 1로 두면 "광고 없음" 폴백을 시험할 수 있다 (?adfail=1 과 동일) */
      mock: { interstitialSeconds: 2, rewardedSeconds: 4, failRate: 0 }
    }
  };
})(window.KA = window.KA || {});
