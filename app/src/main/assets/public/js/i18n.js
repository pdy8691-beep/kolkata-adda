/* =============================================================================
 * i18n.js — 영어(en) / 벵골어(bn) 사전과 실시간 전환
 *   KA.i18n.t('key', {n: 3})   문구 ({n} 자리에 값)      KA.i18n.num(1234)   숫자 (bn이면 ১,২৩৪)
 *   KA.i18n.list('words')      배열 문구                  KA.i18n.setLang('bn') 전환 → DOM·캔버스 즉시 갱신
 * 화면의 모든 글자는 이 사전의 문자열을 웹폰트로 직접 그린다. 그림 파일에는 글자가 없다.
 * ========================================================================== */
(function (KA) {
  'use strict';

  const dict = {
    en: {
      title: 'Kolkata Adda: Chai & Roll', logo1: 'Kolkata', logo2: 'Adda', signMain: 'Chai & Roll',
      play: 'Play', day: 'Day {n}', next: 'Next day', retry: 'Try again', replay: 'Play again', lobby: 'Back to the para', resume: 'Keep going', restart: 'Start over', close: 'Close', loading: 'Heating the kettle…',
      places: ['Shyambazar', 'College Street', 'Ganga Ghat', 'Puja Night'],
      st_chai: 'Chai', st_roll: 'Roll', st_puchka: 'Puchka',
      g_open: 'Keep the stall open', g_serve: 'Serve {n} orders', g_combo: 'Reach combo {n}', g_chai: 'Serve {n} chai', g_roll: 'Serve {n} rolls', g_puchka: 'Serve {n} puchka', g_calm: 'No angry customers', g_fever: 'Adda Fever × {n}', g_quick: '{n} quick serves', g_multi: 'Pour for 2 or more × {n}',
      w_multi: ['Jora!', 'Tin-e tin!', 'Char-e char!'], multi: 'Together', w_quick: ['Darun!', 'Jhotpot!', 'Khasa!'], w_combo: ['Jompesh!', 'Fatafati!', 'Oshadharon!'], w_late: 'Late…', w_wrong: 'Nobody asked!', w_boil: 'Still boiling', w_angry: 'Dhuttor!', w_bless: 'Bless you!', w_cold: 'Too late!',
      quick: 'Quick', home: 'Home', fever: 'Adda Fever!', feverSub: 'One tap, double coins', combo: 'Combo', coins: 'coins', timeUp: "Time's up!", shut: 'Stall closed!', go: 'Go!', letsgo: 'Doors open!', goalDone: 'Goal done!',
      tut1: 'Tap the kettle to pour chai', tut2: 'Tap to toast, tap again to roll', tut3: 'Tap three times to fill the leaf', tutDone: 'You are ready!',
      okTitle: 'Day {n} done!', noTitle: 'Stall closed!', tips: ['Tip: serve the red ring first', 'Tip: a wrong tap breaks the combo', 'Tip: fill the marigolds for Adda Fever', 'Tip: better lights, more patient customers', 'Tip: let the kettle fill, then pour for three at once'], served: 'Orders', newBest: 'New record!', starBonus: 'Star bonus +{n}',
      watchAd2x: 'Watch Ad for 2x Coins', adLoading: 'Loading ad…', doubled: 'Coins doubled!', adFailed: 'No ad right now. Your coins are safe.', adSkipped: 'Ad closed early, no bonus this time.',
      rvTitle: 'Dada, wait!', rvText: 'The last customer is walking off. Watch an ad and win everyone back.', rvYes: 'Watch Ad & keep going', rvNo: 'Close the stall',
      shop: 'Upgrade', shopTitle: 'Dress up the stall', stallTab: 'Stall', menuTab: 'Menu',
      up_sign: 'Signboard', up_sign_d: '+10% coins per level', up_light: 'Lights', up_light_d: 'Customers wait longer', up_seat: 'Adda corner', up_seat_d: 'More customers. Level 3 adds a heart',
      m_chai1: 'Lemon tea', m_chai2: 'Masala chai', m_roll1: 'Egg roll', m_roll2: 'Chicken roll', m_puchka1: 'Doi puchka', m_puchka2: 'Churmur',
      paysX: 'Pays {n}', max: 'Max', owned: 'On the menu', needCoins: 'Not enough coins', bought: ['Looking good!', 'The para will talk!', 'Darun!'],
      claim: 'Collect', claimed: 'Done',
      ms_serve: 'Serve {n} orders', ms_chai: 'Pour {n} chai', ms_roll: 'Roll {n} rolls', ms_puchka: 'Fill {n} puchka plates', ms_fever: 'Start {n} Adda Fevers', ms_combo: 'Reach combo {n}', ms_stars: 'Win {n} stars', ms_rounds: 'Play {n} rounds', ms_multi: 'Pour for 2 or more, {n} times', ms_night: 'Serve {n} at the Night Haat',
      gift: 'Sweets', giftTitle: 'Mishti box', sweets: ['Jilipi', 'Rosogolla', 'Sandesh', 'Pantua', 'Mishti doi', 'Norom sandesh', 'Grand box'],
      freeLeft: '{n} left today', freeYes: 'Watch Ad',
      map: 'Route', mapTitle: 'Where to today?',
      duel: 'Duel', duelTitle: 'Who serves best?', duelText: 'One phone, the same customers for everyone. {n} seconds each.', duelPick: 'How many players?', duelStart: 'Start', pass: 'Pass the phone!', player: 'Player {n}', beat: 'Beat {n}', firstUp: 'Set the score to beat', ready: "I'm ready",
      duelWin: '{n} wins!', duelTie: "It's a tie!", loserPays: 'Last place buys the chai!', rematch: 'Rematch', overtake: 'In the lead!', duelBonus: '+{n} coins for the stall', ms_duel: 'Play {n} Adda duel',
      nearN: 'Just {n} more for a star!', nearSec: 'Only {n} seconds short!', nearCalm: 'Just one angry customer!', nextUp: '{name}: {n} to go', canBuy: '{name}: ready!',
      fest_boro: 'Boro Din week', fest_pithe: 'Poush Parbon', fest_poila: 'Poila Boishakh', fest_puja: 'Durga Puja', festCoins: 'coins ×{n}', festTaste: 'new dishes',
      ev_rain: 'Rainy day', ev_match: 'Match day', ev_dark: 'Power cut', ev_storm: 'Kalboishakhi', evd_storm: 'Storm and power cuts. Chai pays ×{n}', evd_rain: 'Everyone wants chai. It pays ×{n}', evd_match: 'Every goal brings a crowd. Rolls pay ×{n}', evd_dark: 'Orders in the dark pay ×{n}', w_goal: 'GOAL!', w_off: 'Current gone!', w_on: 'Current is back!',
      extrasTab: 'Extras', it_mishti: 'Mishti plate', it_mishti_d: 'Refills everyone\'s patience', it_thala: 'Big tray', it_thala_d: 'Serves every order at once', itemFull: 'Full', itemGift: 'A gift: {n} mishti plates and {n} big trays!', itemHint: 'In a rush? Tap a helper',
      skin: 'Blue tarp', skin_gm: 'Green and maroon', skin_rg: 'Red and gold', skin_tx: 'Taxi yellow', skin_kn: 'Kantha stitch', skin_al: 'Alpona', skin_pj: 'Festive garland', awnings: 'Awnings', cups: 'Tea cups', cup: 'Plain clay', cup_al: 'Alpona cup', cup_lp: 'Lal-paar cup', cup_bl: 'Blue cup', use: 'Use', using: 'In use',
      regs: 'Regulars', regsTitle: 'Faces of the para', regsNote: 'Serve them to hear their stories', regNext: '{n} more to the next story', regAll: 'You know all the stories', regUp: 'New story: {name}', regLock: 'Not told yet',
      reg_didi: ['Rinku-di', 'College Street reader', 'Buys one book and reads three more standing up.', 'Says the exam is easy. Her chai has gone cold.', 'Her first story is in print. The signed copy is for you.'],
      reg_babu: ['Sen-babu', 'Office clerk', 'Comes at five sharp. The office clock checks with him.', 'Carries an umbrella every day and lends it out when it rains.', 'Retired last week. Still here at five sharp.'],
      reg_kaku: ['Haru-kaku', 'Captain of the adda', 'Can fix the football team, the trams and your chai.', 'Said he was leaving. That was an hour ago.', 'Keeps the best seat on the bench for you.'],
      reg_taxi: ['Bishu-da', 'Taxi driver', 'Will not go to Howrah today. Will go for a roll.', 'His yellow taxi is older than he is.', 'Brought your supplies through the rain, free of charge.'],
      reg_mashima: ['Mashima', 'Everyone\'s aunt', 'Asks if you have eaten. Does not wait for the answer.', 'Her fish curry recipe is a secret. She tells everyone.', 'Told the whole para your chai beats hers.'],
      reg_khoka: ['Khoka', 'Kite champion', 'Cut six kites yesterday. Lost both slippers.', 'Pays in coins from three different pockets.', 'Painted your stall on his best kite.'],
      reg_thakuma: ['Thakuma', 'Grandmother of the para', 'Remembers chai at ten paisa. Pays the full price anyway.', 'Beats everyone at carrom and is not sorry.', 'Treats you like her own grandchild now.'],
      reg_baul: ['Gopal Baul', 'Wandering singer', 'Sings for his chai, then pays three times over.', 'Walked here from Shantiniketan, one song at a time.', 'His new song has your stall in it.'],
      reg_petuk: ['Laltu-da', 'Professional eater', 'On a diet. Only two plates today.', 'Knows your puchka water with his eyes closed.', 'Left a wedding feast to eat here.'],
      today: 'Today', adda: 'Adda', tomorrow: 'Tomorrow', duelName: 'Adda duel', duelSub: '2 to 4 players, one phone', regsNew: '{n} new stories', newCombo: 'Best combo!', todayBest: 'Best today!', rushSub: 'One tap serves anything!', tmr_rain: 'Tomorrow: rain, so chai pays more', tmr_match: 'Tomorrow: match day, expect a crowd', tmr_dark: 'Tomorrow: a power cut is coming', tmr_storm: 'Tomorrow: a Kalboishakhi storm', nextStory: '{name}: {n} more to a new story', cardBeat: 'Can you beat me?', cardOffline: 'Plays without internet', cardCombo: 'Combo {n}', cardEv_rain: 'Open in the rain', cardEv_match: 'Fed the match crowd', cardEv_dark: 'Open in a power cut', cardEv_storm: 'Open through the storm',
      last: 'Last {n}!', lastSub: 'Coins ×{n} and nobody gets angry', caw: 'Kaa kaa!', w_any: 'Anything you like!',
      smash: 'Smash the cups!', smashAll: 'All smashed!', smashGold: 'Lucky cup!', smashLeft: '{n} more cups of chai to the cup smash!', smashGot: 'Cup smash +{n}',
      night: 'Night Haat', nightRules: ['No clock. Look after your hearts', 'The more you serve, the more gifts', 'Same customers for everyone today'], nightSub: 'Endless. Same customers for everyone today', nightBest: 'Best today {n}', nightLock: 'Opens on Day {n}', nightOpen: 'Night Haat is open! Look in Adda', nightDone: '{n} served!', nightNote: 'Best today {n}. Same customers for everyone', nightTop: 'Your best ever!', shareNight: 'I served {n} at the Night Haat today in Kolkata Adda. Everyone gets the same customers. Can you beat me?',
      pickTitle: 'Pick a gift', pickNext: 'Next gift after {n} more',
      pk_kettle: 'Big kettle', pkd_kettle: 'Pours one more cup at once', pk_tawa: 'Wide griddle', pkd_tawa: 'Two rolls at once, and faster', pk_hands: 'Quick hands', pkd_hands: 'Puchka in two taps', pk_plate: 'Double plate', pkd_plate: 'Puchka for two at once', pk_sweet: 'Sweet talk', pkd_sweet: 'Everyone waits longer', pk_heart: 'Extra heart', pkd_heart: 'One more heart', pk_mala: 'Marigold luck', pkd_mala: 'Adda Fever fills faster', pk_tips: 'Good tips', pkd_tips: 'Coins +35%', pk_calm: 'Cool breeze', pkd_calm: 'The crowd slows down', pk_purse: 'Coin purse', pkd_purse: '+{n} coins right now',
      playTime: 'Play time', playLine: 'Today {a} min · {b} min in all', playSend: 'Send', playLog: 'Kolkata Adda play log', playRow: '{d}: {m} min, {s} visits, {r} rounds',
      share: 'Share', copied: 'Copied. Paste it to a friend!', shareFail: 'Sharing is not available here', shareDay: 'My chai stall made {n} coins on Day {d} in Kolkata Adda! Can you beat that?', shareDuel: '{name} won our Adda duel with {n} coins! Last place buys the chai.', lap: 'Round {n}', privacy: 'Privacy policy', adPrivacy: 'Ad privacy choices',
      settings: 'Settings', sfx: 'Sound effects', music: 'Music', haptic: 'Vibration', lang: 'Language', on: 'On', off: 'Off', paused: 'Tea break',
      quips: ['Aashun, aashun!', 'Hot chai, dada!', 'Cash today, credit tomorrow!', 'One more cup?', 'Squeeze in, there is room!'], bark: 'Bhou!', horn: 'Pnop pnop!',
      adLabel: 'Advertisement', bannerMock: 'Banner ad slot (mock)', bannerPaused: 'Banner hidden during play (mock)', mockInter: 'Test interstitial', mockReward: 'Test rewarded ad', mockNote: 'Mock mode. A real ad appears here once an ad SDK is connected.',
      closeIn: 'Close in {n}', rewardIn: 'Reward in {n}', skipNoReward: 'Skip (no reward)', rewardReady: 'Reward earned'
    },

    /* =========================================================================
     * [I18N-BN] 벵골어 번역 교체 위치
     *   - 서벵골(콜카타) 구어체 기준 초안이다. 원어민 검수 후 오른쪽 값만 바꾼다.
     *   - 키(왼쪽)는 바꾸지 않는다. 빠진 키는 자동으로 영어가 나온다. {n} 은 숫자 자리이므로 그대로 둔다.
     * ====================================================================== */
    bn: {
      title: 'কলকাতা আড্ডা: চা ও রোল', logo1: 'কলকাতা', logo2: 'আড্ডা', signMain: 'চা ও রোল',
      play: 'খেলুন', day: 'দিন {n}', next: 'পরের দিন', retry: 'আবার চেষ্টা', replay: 'আবার খেলুন', lobby: 'পাড়ায় ফিরুন', resume: 'চালিয়ে যান', restart: 'নতুন করে শুরু', close: 'বন্ধ', loading: 'কেটলি গরম হচ্ছে…',
      places: ['শ্যামবাজার', 'কলেজ স্ট্রিট', 'গঙ্গার ঘাট', 'পুজোর রাত'],
      st_chai: 'চা', st_roll: 'রোল', st_puchka: 'ফুচকা',
      g_open: 'দোকান খোলা রাখুন', g_serve: '{n}টা অর্ডার দিন', g_combo: 'কম্বো {n} করুন', g_chai: '{n} কাপ চা দিন', g_roll: '{n}টা রোল দিন', g_puchka: '{n} প্লেট ফুচকা দিন', g_calm: 'কেউ যেন না রাগে', g_fever: 'আড্ডা ফিভার {n} বার', g_quick: '{n} বার ঝটপট দিন', g_multi: '{n} বার একসঙ্গে ২ জনকে চা দিন',
      w_multi: ['জোড়া!', 'তিনে তিন!', 'চারে চার!'], multi: 'একসঙ্গে', w_quick: ['দারুণ!', 'ঝটপট!', 'খাসা!'], w_combo: ['জমপেশ!', 'ফাটাফাটি!', 'অসাধারণ!'], w_late: 'দেরি হল…', w_wrong: 'কেউ চায়নি তো!', w_boil: 'এখনও ফুটছে', w_angry: 'ধুত্তোর!', w_bless: 'বেঁচে থাকো!', w_cold: 'দেরি হয়ে গেল!',
      quick: 'ঝটপট', home: 'পাড়া', fever: 'আড্ডা জমে ক্ষীর!', feverSub: 'এক ট্যাপেই তৈরি, কয়েন দ্বিগুণ', combo: 'কম্বো', coins: 'কয়েন', timeUp: 'সময় শেষ!', shut: 'দোকান বন্ধ!', go: 'শুরু!', letsgo: 'দোকান খুলল!', goalDone: 'লক্ষ্য পূরণ!',
      tut1: 'কেটলিতে ট্যাপ করে চা ঢালুন', tut2: 'একবার ট্যাপে সেঁকুন, আর একবারে রোল', tut3: 'তিনবার ট্যাপ করে শালপাতা ভরুন', tutDone: 'এবার আপনি তৈরি!',
      okTitle: 'দিন {n} পার!', noTitle: 'দোকান বন্ধ!', tips: ['টিপস: লাল রিংয়ের খদ্দেরকে আগে দিন', 'টিপস: ভুল ট্যাপে কম্বো ভেঙে যায়', 'টিপস: গাঁদার মালা ভরলেই আড্ডা জমে', 'টিপস: আলো ভাল হলে খদ্দের বেশি দাঁড়ায়', 'টিপস: কেটলিতে চা জমিয়ে একসঙ্গে তিন জনকে দিন'], served: 'অর্ডার', newBest: 'নতুন রেকর্ড!', starBonus: 'তারার বোনাস +{n}',
      watchAd2x: 'বিজ্ঞাপন দেখে ২× কয়েন', adLoading: 'বিজ্ঞাপন আসছে…', doubled: 'কয়েন দ্বিগুণ হল!', adFailed: 'এখন বিজ্ঞাপন নেই। আপনার কয়েন ঠিকই আছে।', adSkipped: 'বিজ্ঞাপন আগে বন্ধ হয়েছে, এবার বোনাস নেই।',
      rvTitle: 'দাদা, একটু দাঁড়ান!', rvText: 'শেষ খদ্দেরও চলে যাচ্ছে। একটা বিজ্ঞাপন দেখে সবাইকে ফিরিয়ে আনুন।', rvYes: 'বিজ্ঞাপন দেখে চালিয়ে যান', rvNo: 'দোকান বন্ধ করি',
      shop: 'সাজান', shopTitle: 'দোকান সাজান', stallTab: 'দোকান', menuTab: 'মেনু',
      up_sign: 'সাইনবোর্ড', up_sign_d: 'প্রতি ধাপে ১০% বেশি কয়েন', up_light: 'আলো', up_light_d: 'খদ্দের বেশিক্ষণ অপেক্ষা করে', up_seat: 'আড্ডার জায়গা', up_seat_d: 'আরও খদ্দের আসে। ৩ ধাপে বাড়তি হার্ট',
      m_chai1: 'লেবু চা', m_chai2: 'মশলা চা', m_roll1: 'এগ রোল', m_roll2: 'চিকেন রোল', m_puchka1: 'দই ফুচকা', m_puchka2: 'চুরমুর',
      paysX: 'দাম {n}', max: 'সর্বোচ্চ', owned: 'মেনুতে আছে', needCoins: 'কয়েন কম আছে', bought: ['দারুণ দেখাচ্ছে!', 'পাড়ায় ধন্য ধন্য!', 'খাসা হয়েছে!'],
      claim: 'নিন', claimed: 'হয়ে গেছে',
      ms_serve: '{n}টা অর্ডার দিন', ms_chai: '{n} কাপ চা ঢালুন', ms_roll: '{n}টা রোল বানান', ms_puchka: '{n} প্লেট ফুচকা ভরুন', ms_fever: '{n} বার আড্ডা জমান', ms_combo: 'কম্বো {n} করুন', ms_stars: '{n}টা তারা জিতুন', ms_rounds: '{n} বার খেলুন', ms_multi: '{n} বার একসঙ্গে ২ জনকে চা দিন', ms_night: 'রাতের হাটে {n}টা অর্ডার দিন',
      gift: 'মিষ্টি', giftTitle: 'মিষ্টির বাক্স', sweets: ['জিলিপি', 'রসগোল্লা', 'সন্দেশ', 'পান্তুয়া', 'মিষ্টি দই', 'নরম সন্দেশ', 'বড় বাক্স'],
      freeLeft: 'আজ আর {n} বার', freeYes: 'বিজ্ঞাপন দেখুন',
      map: 'রুট', mapTitle: 'আজ কোথায়?',
      duel: 'লড়াই', duelTitle: 'কে সেরা দোকানি?', duelText: 'একটাই ফোন, সবার জন্য একই খদ্দের। প্রত্যেকের {n} সেকেন্ড।', duelPick: 'কজন খেলবেন?', duelStart: 'শুরু করুন', pass: 'ফোনটা এগিয়ে দিন!', player: 'খেলোয়াড় {n}', beat: '{n} টপকাতে হবে', firstUp: 'আপনিই প্রথম, ভাল স্কোর গড়ুন', ready: 'আমি তৈরি',
      duelWin: '{n} জিতলেন!', duelTie: 'সমান সমান!', loserPays: 'যিনি শেষে, চা খাওয়াবেন তিনি!', rematch: 'আর একবার', overtake: 'এগিয়ে গেলেন!', duelBonus: 'দোকানের জন্য +{n} কয়েন', ms_duel: '{n} বার আড্ডার লড়াই খেলুন',
      nearN: 'আর {n}টা হলেই একটা তারা!', nearSec: 'আর মাত্র {n} সেকেন্ড বাকি ছিল!', nearCalm: 'মাত্র একজন রেগে গেলেন!', nextUp: '{name}: আর {n}', canBuy: '{name}: কেনা যাবে!',
      fest_boro: 'বড়দিনের সপ্তাহ', fest_pithe: 'পৌষ পার্বণ', fest_poila: 'পয়লা বৈশাখ', fest_puja: 'দুর্গাপুজো', festCoins: 'কয়েন ×{n}', festTaste: 'নতুন পদ চেখে দেখুন',
      ev_rain: 'বৃষ্টির দিন', ev_match: 'ম্যাচের দিন', ev_dark: 'লোডশেডিং', ev_storm: 'কালবৈশাখী', evd_storm: 'ঝড় আর লোডশেডিং। চায়ের দাম ×{n}', evd_rain: 'সবাই চা চায়। চায়ের দাম ×{n}', evd_match: 'গোল হলেই ভিড়। রোলের দাম ×{n}', evd_dark: 'অন্ধকারে অর্ডার দিলে কয়েন ×{n}', w_goal: 'গোওওল!', w_off: 'কারেন্ট গেল!', w_on: 'কারেন্ট এসে গেছে!',
      extrasTab: 'বাড়তি', it_mishti: 'মিষ্টির প্লেট', it_mishti_d: 'সবাই আবার খুশিমনে দাঁড়ায়', it_thala: 'বড় থালা', it_thala_d: 'সব অর্ডার একসঙ্গে দেয়', itemFull: 'ভর্তি', itemGift: 'উপহার: {n}টা মিষ্টির প্লেট আর {n}টা বড় থালা!', itemHint: 'ভিড় বেশি? এখানে ট্যাপ করুন',
      skin: 'নীল ত্রিপল', skin_gm: 'সবুজ-মেরুন', skin_rg: 'লাল-হলুদ', skin_tx: 'ট্যাক্সি হলুদ', skin_kn: 'কাঁথার ফোঁড়', skin_al: 'আলপনা', skin_pj: 'উৎসবের মালা', awnings: 'ছাউনি', cups: 'চায়ের ভাঁড়', cup: 'সাদামাটা ভাঁড়', cup_al: 'আলপনা ভাঁড়', cup_lp: 'লাল পাড় ভাঁড়', cup_bl: 'নীল ভাঁড়', use: 'লাগান', using: 'লাগানো আছে',
      regs: 'চেনা মুখ', regsTitle: 'পাড়ার চেনা মুখ', regsNote: 'যত খাওয়াবেন, তত গল্প জানবেন', regNext: 'আর {n} বার দিলে পরের গল্প', regAll: 'সব গল্প জানা হয়ে গেছে', regUp: 'নতুন গল্প: {name}', regLock: 'এখনও বলেননি',
      reg_didi: ['রিঙ্কু দি', 'কলেজ স্ট্রিটের পাঠিকা', 'একটা বই কেনেন, দাঁড়িয়ে পড়েন আরও তিনটে।', 'বলেন পরীক্ষা সোজা। ওদিকে চা জুড়িয়ে জল।', 'প্রথম গল্প ছাপা হয়েছে। সই করা কপিটা আপনার।'],
      reg_babu: ['সেন বাবু', 'অফিসের কেরানি', 'ঠিক পাঁচটায় আসেন। অফিসের ঘড়ি ওঁকে দেখে মেলানো হয়।', 'রোজ ছাতা আনেন, বৃষ্টি হলে কাউকে ধার দেন।', 'গত সপ্তাহে রিটায়ার করেছেন। তবু পাঁচটায় হাজির।'],
      reg_kaku: ['হারু কাকু', 'আড্ডার ক্যাপ্টেন', 'ফুটবল টিম, ট্রাম, আপনার চা: সব সারানোর উপায় জানেন।', 'বলেছিলেন উঠছি। সে এক ঘণ্টা আগের কথা।', 'বেঞ্চের সেরা জায়গাটা আপনার জন্য রেখেছেন।'],
      reg_taxi: ['বিশু দা', 'ট্যাক্সি ড্রাইভার', 'আজ হাওড়া যাবেন না। রোল খেতে যাবেন।', 'হলুদ ট্যাক্সিটা ওঁর চেয়েও বয়সে বড়।', 'বৃষ্টির মধ্যে আপনার মালপত্র বিনা ভাড়ায় এনে দিয়েছেন।'],
      reg_mashima: ['মাসিমা', 'পাড়ার সবার মাসি', 'জিজ্ঞেস করেন খেয়েছেন কি না। উত্তরের অপেক্ষা করেন না।', 'ওঁর মাছের ঝোলের রেসিপি গোপন। সবাইকেই বলেন।', 'গোটা পাড়াকে বলেছেন, আপনার চা ওঁর চেয়েও ভাল।'],
      reg_khoka: ['খোকা', 'ঘুড়ির চ্যাম্পিয়ন', 'কাল ছটা ঘুড়ি কেটেছে। চটিজোড়া হারিয়েছে।', 'তিন পকেট হাতড়ে খুচরো পয়সা দেয়।', 'সেরা ঘুড়িটায় আপনার দোকান এঁকেছে।'],
      reg_thakuma: ['ঠাকুমা', 'পাড়ার ঠাকুমা', 'দশ পয়সার চায়ের কথা মনে আছে। তবু পুরো দামই দেন।', 'ক্যারামে সবাইকে হারান। একটুও দুঃখ নেই।', 'এখন আপনাকে নিজের নাতি-নাতনির মতোই দেখেন।'],
      reg_baul: ['গোপাল বাউল', 'পথের গায়ক', 'গান গেয়ে চা খান, তারপর তিন গুণ দাম দেন।', 'শান্তিনিকেতন থেকে হেঁটে এসেছেন, গান গাইতে গাইতে।', 'নতুন গানে আপনার দোকানের কথা আছে।'],
      reg_petuk: ['লাল্টু দা', 'পেশাদার খাইয়ে', 'ডায়েট চলছে। আজ মাত্র দু প্লেট।', 'চোখ বুজেও আপনার ফুচকার জল চিনতে পারেন।', 'বিয়েবাড়ির ভোজ ছেড়ে এখানে খেতে এসেছেন।'],
      today: 'আজ', adda: 'আড্ডা', tomorrow: 'কাল', duelName: 'আড্ডার লড়াই', duelSub: '২ থেকে ৪ জন, একটাই ফোন', regsNew: '{n}টা নতুন গল্প', newCombo: 'সেরা কম্বো!', todayBest: 'আজকের সেরা!', rushSub: 'এক ট্যাপেই সব তৈরি!', tmr_rain: 'কাল বৃষ্টি: চায়ের দাম বেশি', tmr_match: 'কাল ম্যাচ: ভিড় হবে', tmr_dark: 'কাল লোডশেডিং হতে পারে', tmr_storm: 'কাল কালবৈশাখী আসছে', nextStory: '{name}: আর {n} বারেই নতুন গল্প', cardBeat: 'আপনি পারবেন?', cardOffline: 'ইন্টারনেট ছাড়াই খেলা যায়', cardCombo: 'কম্বো {n}', cardEv_rain: 'বৃষ্টিতেও দোকান খোলা', cardEv_match: 'ম্যাচের ভিড় সামলেছি', cardEv_dark: 'লোডশেডিংয়েও দোকান খোলা', cardEv_storm: 'ঝড়েও দোকান খোলা',
      last: 'শেষ {n}!', lastSub: 'কয়েন ×{n}, কেউ রাগবে না', caw: 'কা কা!', w_any: 'যা খুশি দিন!',
      smash: 'ভাঁড় ভাঙুন!', smashAll: 'সব ভাঙা শেষ!', smashGold: 'সোনার ভাঁড়!', smashLeft: 'আর {n} কাপ চা দিলেই ভাঁড় ভাঙা!', smashGot: 'ভাঁড় ভেঙে +{n}',
      night: 'রাতের হাট', nightRules: ['ঘড়ি নেই। হার্ট বাঁচিয়ে চলুন', 'যত খাওয়াবেন, তত উপহার', 'আজ সবার জন্য একই খদ্দের'], nightSub: 'শেষ নেই। আজ সবার জন্য একই খদ্দের', nightBest: 'আজকের সেরা {n}', nightLock: 'দিন {n}-এ খুলবে', nightOpen: 'রাতের হাট খুলেছে! আড্ডায় দেখুন', nightDone: '{n}টা অর্ডার!', nightNote: 'আজকের সেরা {n}। সবার জন্য একই খদ্দের', nightTop: 'এযাবৎ সেরা!', shareNight: 'কলকাতা আড্ডার আজকের রাতের হাটে আমি {n}টা অর্ডার দিয়েছি। সবার জন্য একই খদ্দের। আপনি পারবেন?',
      pickTitle: 'একটা উপহার নিন', pickNext: 'আর {n}টা দিলে পরের উপহার',
      pk_kettle: 'বড় কেটলি', pkd_kettle: 'একবারে আরও এক কাপ', pk_tawa: 'চওড়া তাওয়া', pkd_tawa: 'একসঙ্গে দুটো রোল, আরও জলদি', pk_hands: 'চটপটে হাত', pkd_hands: 'দু ট্যাপেই ফুচকা', pk_plate: 'জোড়া প্লেট', pkd_plate: 'একসঙ্গে দুজনের ফুচকা', pk_sweet: 'মিষ্টি কথা', pkd_sweet: 'সবাই বেশিক্ষণ দাঁড়ায়', pk_heart: 'বাড়তি হার্ট', pkd_heart: 'আরও একটা হার্ট', pk_mala: 'গাঁদার মালা', pkd_mala: 'আড্ডা জমে আরও জলদি', pk_tips: 'ভাল বকশিশ', pkd_tips: 'কয়েন ৩৫% বেশি', pk_calm: 'ঠান্ডা হাওয়া', pkd_calm: 'ভিড় একটু কমে', pk_purse: 'কয়েনের থলি', pkd_purse: 'এখনই +{n} কয়েন',
      playTime: 'খেলার সময়', playLine: 'আজ {a} মিনিট · মোট {b} মিনিট', playSend: 'পাঠান', playLog: 'কলকাতা আড্ডা: খেলার হিসেব', playRow: '{d}: {m} মিনিট, {s} বার, {r} রাউন্ড',
      share: 'শেয়ার', copied: 'কপি হয়েছে। বন্ধুকে পাঠান!', shareFail: 'এখানে শেয়ার করা যাচ্ছে না', shareDay: 'কলকাতা আড্ডায় দিন {d}-এ আমার চায়ের দোকানে {n} কয়েন আয়! আপনি পারবেন?', shareDuel: 'আড্ডার লড়াইয়ে {name} জিতলেন, {n} কয়েন! যিনি শেষে, চা খাওয়াবেন তিনি।', lap: 'চক্কর {n}', privacy: 'গোপনীয়তা নীতি', adPrivacy: 'বিজ্ঞাপনের গোপনীয়তা',
      settings: 'সেটিংস', sfx: 'শব্দ', music: 'গান', haptic: 'ভাইব্রেশন', lang: 'ভাষা', on: 'চালু', off: 'বন্ধ', paused: 'চা-বিরতি',
      quips: ['আসুন, আসুন!', 'গরম চা, দাদা!', 'আজ নগদ, কাল ধার!', 'আর এক কাপ হবে?', 'চেপে বসুন, জায়গা আছে!'], bark: 'ভৌ!', horn: 'প্যাঁ পোঁ!',
      adLabel: 'বিজ্ঞাপন', bannerMock: 'ব্যানার বিজ্ঞাপনের জায়গা (মক)', bannerPaused: 'খেলার সময় ব্যানার বন্ধ (মক)', mockInter: 'টেস্ট বিজ্ঞাপন', mockReward: 'টেস্ট পুরস্কার-বিজ্ঞাপন', mockNote: 'মক মোড। বিজ্ঞাপন SDK যুক্ত হলে এখানে আসল বিজ্ঞাপন দেখাবে।',
      closeIn: '{n} সেকেন্ডে বন্ধ করা যাবে', rewardIn: '{n} সেকেন্ড পরে পুরস্কার', skipNoReward: 'বাদ দিন (পুরস্কার নেই)', rewardReady: 'পুরস্কার পেয়েছেন'
    }
  };

  const BN = '০১২৩৪৫৬৭৮৯', listeners = [];
  const get = function (key) { const v = dict[I.lang] && dict[I.lang][key]; return v == null ? dict.en[key] : v; };
  const I = {
    lang: 'en', dict: dict, useLocalDigits: true,             // false로 두면 벵골어 화면에서도 0-9
    t: function (key, vars) {
      let s = get(key); if (s == null) return key; if (Array.isArray(s)) s = s[0];
      if (vars) for (const k in vars) s = s.split('{' + k + '}').join(I.num(vars[k]));
      return s;
    },
    list: function (key) { return get(key) || []; },
    digits: function (s) { return I.lang === 'bn' && I.useLocalDigits ? s.replace(/\d/g, function (d) { return BN[d]; }) : s; },
    num: function (n) { if (typeof n !== 'number') return I.digits(String(n)); return I.digits(Number.isInteger(n) ? n.toLocaleString('en-IN') : String(Math.round(n * 10) / 10)); },   // 인도식 자릿수(1,23,456)
    setLang: function (lang, silent) { I.lang = Object.prototype.hasOwnProperty.call(dict, lang) ? lang : 'en'; document.documentElement.lang = I.lang; I.applyDom(document); if (!silent) listeners.forEach(function (f) { f(I.lang); }); },
    toggle: function () { I.setLang(I.lang === 'en' ? 'bn' : 'en'); },
    onChange: function (f) { listeners.push(f); },
    applyDom: function (root) {                                // data-i18n="key" 글자, data-i18n-aria="key" 접근성 이름
      root.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = I.t(el.getAttribute('data-i18n')); });
      root.querySelectorAll('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', I.t(el.getAttribute('data-i18n-aria'))); });
    }
  };
  KA.i18n = I;
})(window.KA = window.KA || {});
