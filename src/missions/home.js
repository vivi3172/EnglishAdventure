// My Home 任務：Good Morning!／Put Away the Groceries／My Day (時態)
import { defineMission, pick } from './engine.js';
import { el } from '../engine/ui.js';
import { productMesh } from '../interiors/market.js';
import * as THREE from 'three';

const ROOM = { bedroom: -12, bathroom: -4, kitchen: 4, living: 13 };

defineMission({
  id: 'good_morning', scene: 'home', order: 1, level: 'A1', icon: '🌅',
  title: { en: 'Good Morning!', zh: '早安！準備出門' },
  goal: { en: 'Get ready for the day.', zh: '完成早晨的準備，然後出門。' },
  skills: ['listening', 'daily'], domainSkills: ['daily'],
  reward: { xp: 30, coins: 15 }, card: { icon: '🌅', en: 'Daily Life', zh: '生活收藏卡' }, achievement: 'first_adventure',
  async run(c) {
    const I = c.I;
    I.setClock(7, 0); I.focusRoom(ROOM.bedroom);
    await c.buddy("Good morning! Let's get ready for the day.", '早安！我們來準備今天的一天吧。', 'happy');
    await c.buddy("I'll say what to do. Listen, then tap the right thing in your room.", '我會用英文說要做什麼。仔細聽，然後點房間裡正確的東西。');
    await c.listenDo({ en: 'Your alarm clock is ringing. Turn it off!', zh: '鬧鐘在響，把它關掉！', targets: 'alarm_clock', item: 'alarm_clock' });
    await c.listenDo({ en: 'Now wake up and get out of bed.', zh: '起床，離開床鋪。', targets: 'bed', item: 'wake_up' });
    await c.listenDo({ en: "It's dark in here. Open the curtains.", zh: '房間好暗，打開窗簾。', targets: 'curtains', item: 'curtains' });
    await c.say('buddy', 'Wow, what a sunny morning! ☀️', '哇，好晴朗的早晨！', { mood: 'wow' });
    I.focusRoom(ROOM.bathroom);
    await c.listenDo({ en: 'Go to the bathroom and brush your teeth.', zh: '去浴室刷牙。', targets: ['toothbrush', 'toothpaste'], item: 'brush_teeth' });
    I.focusRoom(ROOM.kitchen);
    await c.listenDo({ en: "Let's make breakfast. Fry an egg in the frying pan.", zh: '來做早餐，用平底鍋煎一顆蛋。', targets: 'frying_pan', item: 'make_breakfast' });
    await c.listenDo({ en: 'Make some toast, too. Use the toaster.', zh: '也烤片吐司，用烤麵包機。', targets: 'toaster', item: 'toaster' });
    await c.listenDo({ en: 'Time for coffee! Turn on the coffee maker.', zh: '咖啡時間！打開咖啡機。', targets: 'coffee_maker', item: 'coffee_maker' });
    I.mugFill();
    await c.listenDo({ en: 'Your coffee is ready. Drink some coffee from your mug.', zh: '咖啡好了，用馬克杯喝點咖啡。', targets: 'mug', item: 'mug' });
    await c.buddy('Mmm, it smells great. Can you say it? "I drink coffee every morning."', '好香！你可以說說看嗎？', 'happy');
    await c.shadow('I drink coffee every morning.', '我每天早上都喝咖啡。');
    I.focusRoom(ROOM.living);
    await c.listenDo({ en: "What's on today? Check your schedule on the calendar.", zh: '今天有什麼事？看看月曆上的行程。', targets: 'calendar', item: 'check_schedule' });
    // 閱讀行程表，回答問題
    await c.sheet((b, done) => {
      b.append(el('h2', {}, '📅 Today\'s Schedule'), el('p', { class: 'sub' }, '今天的行程（閱讀後回答問題）'),
        el('div', { class: 'doc' },
          el('div', {}, el('b', {}, '9:00  '), 'Buy a coffee at Morning Bean Café ☕'),
          el('div', {}, el('b', {}, '11:00 '), 'Shop for breakfast food at FreshMart 🛒'),
          el('div', {}, el('b', {}, '6:30  '), 'Dinner at Sunny Table 🍽️'),
          el('div', { style: 'margin-top:8px;color:#8a7356' }, 'Note: We ran out of coffee beans!')),
        el('div', { class: 'center-actions' }, el('button', { class: 'btn', onclick: () => done(true) }, 'Got it ✓')));
    }, { closable: false });
    await c.choose('buddy', "So, what's the first thing on your schedule?", '行程上的第一件事是什麼？', [
      { en: 'Buy a coffee at the café.', zh: '去咖啡廳買咖啡', ok: true },
      { en: 'Shop for breakfast food.', zh: '買早餐食材', why: 'That\'s at 11:00. What\'s at 9:00?', whyZh: '那是 11 點的事喔，9 點要做什麼？' },
      { en: 'Have dinner.', zh: '吃晚餐', why: 'Dinner is in the evening. Look at 9:00.', whyZh: '晚餐在晚上，看看 9 點。' },
    ], { skills: ['reading'], item: 'schedule' });
    await c.listenDo({ en: "Don't forget your keys! Take your keys.", zh: '別忘了鑰匙！把鑰匙帶走。', targets: 'keys', item: 'keys' });
    await c.listenDo({ en: 'OK, all set. Leave the house — open the door.', zh: '都準備好了，打開門出門吧。', targets: 'door', item: 'leave_house' });
    await c.ask('buddy', 'Before we go — what time do you usually wake up?', '出門前問一下，你通常幾點起床？', {
      answers: ['I usually wake up at seven.', 'I wake up at seven.', 'I usually get up at seven.', 'I get up at seven.'],
      need: [['wake', 'get'], ['7', 'seven', 'six', 'eight', '6', '8', '9', 'nine', 'clock']],
      options: [{ en: 'I usually wake up at seven.', ok: true }, { en: 'I usually waking up at seven.' , ok: false, why: 'For habits, use the simple verb: I wake up.', whyZh: '描述習慣用現在簡單式：I wake up。' }, { en: 'I am wake up seven.', ok: false, why: 'Say "I wake up at seven." No "am".', whyZh: '不用 am，要說 I wake up at seven.' }],
      rules: [{ test: /\bi am wake\b/, kind: 'grammar', tip: 'Say "I wake up" — no "am" before the verb.', tipZh: '一般動詞前不加 am：I wake up。' }],
      item: 'present_simple', words: ['clock'], prompt: { en: 'Tell Buddy what time you wake up.', zh: '告訴 Buddy 你幾點起床。' },
    });
    await c.buddy("Great job! You're ready for your first day in English Town. 🎉", '做得好！你已經準備好在英語小鎮的第一天了。', 'clap');
    I.closeDoor();
  },
});

// ---------------- 收拾採買的東西：介系詞＋聽指令 ----------------
const GROCERY = [
  { id: 'milk', dest: 'fridge', en: 'Put the milk in the fridge.', zh: '把牛奶放進冰箱。', where: "It's in the fridge." },
  { id: 'eggs', dest: 'fridge', en: 'Put the eggs in the fridge, too.', zh: '蛋也放進冰箱。', where: "They're in the fridge." },
  { id: 'cheese', dest: 'fridge', en: 'The cheese goes in the fridge.', zh: '起司放冰箱。', where: "It's in the fridge." },
  { id: 'apple', dest: 'fruit_bowl', en: 'Put the apples in the fruit bowl.', zh: '把蘋果放進水果盤。', where: "They're in the fruit bowl." },
  { id: 'banana', dest: 'fruit_bowl', en: 'Put the bananas next to the apples.', zh: '把香蕉放在蘋果旁邊。', where: "They're in the fruit bowl." },
  { id: 'bread', dest: 'bread_box', en: 'Put the bread in the bread box.', zh: '把麵包放進麵包盒。', where: "It's in the bread box." },
];
defineMission({
  id: 'put_away', scene: 'home', order: 2, level: 'A2', icon: '🧺',
  title: { en: 'Put Away the Groceries', zh: '把買回來的東西收好' },
  goal: { en: 'Listen and put everything in the right place.', zh: '聽指令，把食物放到正確的位置。' },
  skills: ['listening', 'grammar', 'daily'], domainSkills: ['daily'],
  reward: { xp: 30, coins: 15 }, card: { icon: '🧺', en: 'Kitchen Helper', zh: '廚房小幫手卡' },
  async run(c) {
    const I = c.I;
    I.focusRoom(ROOM.kitchen);
    const objs = {};
    const list = [...GROCERY].sort(() => Math.random() - 0.5).slice(0, 4);
    list.forEach((g, i) => {
      const m = productMesh(g.id); m.scale.setScalar(0.55);
      m.position.copy(I.tableSpot(i)); I.root.add(m);
      I.hot(m, 'g_' + g.id, { word: g.id });
      objs[g.id] = m;
    });
    await c.buddy("The groceries are on the table. Let's put away the groceries!", '買回來的東西放在餐桌上。我們來把它們收好吧！', 'happy');
    await c.buddy('First tap the food, then tap where it goes.', '先點食物，再點它要放的地方。');
    let shelf = 0;
    for (const g of list) {
      await c.listenDo({ en: g.en, zh: g.zh, targets: 'g_' + g.id, item: g.id, onRight: { text: 'Got it! Now where does it go?' } });
      await c.listenDo({ en: g.en, zh: g.zh, targets: g.dest, item: g.dest === 'fridge' ? 'fridge' : g.dest === 'bread_box' ? 'bread' : 'bowl', onRight: { text: 'Perfect!' } });
      if (g.dest === 'fridge' && !I.fridgeOpen) await I.toggleFridge(true);
      const m = objs[g.id];
      const to = g.dest === 'fridge' ? I.fridgeShelf(shelf++) : g.dest === 'bread_box' ? new THREE.Vector3(3.4, I.FLOOR + 2.3, -4.6) : new THREE.Vector3(7.6 + (Math.random() - 0.5) * 0.4, I.FLOOR + 2.15, -4.0);
      const p0 = m.position.clone();
      await I.tween(0.6, (t, k) => { m.position.lerpVectors(p0, to, t); m.position.y += Math.sin(k * Math.PI) * 1.0; });
      if (g.dest !== 'fridge') m.scale.setScalar(0.4);
      I.hots.delete('g_' + g.id);
      m.traverse((o) => { if (o.isMesh) o.userData.hot = g.dest; });
    }
    if (I.fridgeOpen) await I.toggleFridge(false);
    const q = list.find((g) => g.dest === 'fridge') || list[0];
    const name = { milk: 'the milk', eggs: 'the eggs', cheese: 'the cheese', apple: 'the apples', banana: 'the bananas', bread: 'the bread' }[q.id];
    const plural = ['eggs', 'apple', 'banana'].includes(q.id);
    const place = { fridge: 'in the fridge', fruit_bowl: 'in the fruit bowl', bread_box: 'in the bread box' }[q.dest];
    await c.ask('buddy', `Quick question: where ${plural ? 'are' : 'is'} ${name}?`, `考考你：${name} 在哪裡？`, {
      answers: [`${plural ? "They're" : "It's"} ${place}.`, `${plural ? 'They are' : 'It is'} ${place}.`, `${name[0].toUpperCase() + name.slice(1)} ${plural ? 'are' : 'is'} ${place}.`],
      need: [[q.dest === 'fridge' ? 'fridge' : q.dest === 'bread_box' ? 'box' : 'bowl'], ['in']],
      options: [
        { en: `${plural ? "They're" : "It's"} ${place}.`, ok: true },
        { en: `${plural ? "They're" : "It's"} on the table.`, ok: false, why: 'We moved it! Where did you put it?', whyZh: '我們剛剛把它移走了，你放到哪裡了？' },
        { en: `${plural ? "They're" : "It's"} under the bed.`, ok: false, why: 'Hmm, not under the bed!', whyZh: '不是在床底下喔！' },
      ],
      wrongMeaning: [{ has: ['table'], tip: 'We moved it from the table. Where is it now?', tipZh: '它已經不在桌上了，現在在哪裡？' }],
      item: 'its_in',
    });
    await c.buddy("Oh no! I just checked: we've run out of coffee beans. Let's buy some at FreshMart.", '糟糕！我剛剛看了，我們的咖啡豆用完了。去 FreshMart 買一些吧。', 'think');
    c.learn('run_out_of');
    await c.shadow("We've run out of coffee beans.", '我們的咖啡豆用完了。');
    for (const g of list) { const m = objs[g.id]; I.root.remove(m); }
    [...I.hots.keys()].filter((k) => k.startsWith('g_')).forEach((k) => I.hots.delete(k));
  },
});

// ---------------- My Day：現在式／進行式／過去式（拼句＋自由表達） ----------------
defineMission({
  id: 'my_routine', scene: 'home', order: 3, level: 'A2', icon: '🕖',
  title: { en: 'My Day', zh: '我的一天（時態練習）' },
  goal: { en: 'Talk about your day: usually, now, yesterday.', zh: '用英文說你的一天：平常、現在、昨天。' },
  skills: ['grammar', 'speaking', 'daily'], domainSkills: ['daily'],
  reward: { xp: 35, coins: 15 }, card: { icon: '🕖', en: 'Time Traveler', zh: '時態旅人卡' },
  async run(c) {
    const I = c.I;
    const P = I.player;
    I.focusRoom(ROOM.living);
    I.setClock(7, 0);
    await c.buddy("Let's talk about your day. Look at the clock. It's seven o'clock.", '我們來聊聊你的一天。看看時鐘，現在七點。');
    await c.ask('buddy', 'What do you usually do at seven?', '你平常七點做什麼？', {
      answers: ['I usually wake up at seven.', 'I wake up at seven.', 'I usually get up at seven.'],
      build: 'I usually wake up at seven.', extraTiles: ['woke', 'am'],
      need: [['wake', 'get'], ['7', 'seven']],
      options: [{ en: 'I usually wake up at seven.', ok: true }, { en: 'I usually woke up at seven.', ok: false, why: '"Usually" talks about habits — use "wake", not "woke".', whyZh: 'usually 表示習慣，用現在式 wake。' }, { en: 'I am usually wake up at seven.', ok: false, why: 'No "am" here: I usually wake up.', whyZh: '這裡不需要 am。' }],
      rules: [{ test: /\busually woke\b/, kind: 'grammar', tip: 'With "usually", use the present: I usually wake up.', tipZh: 'usually 搭配現在式。' }],
      item: 'present_simple', prompt: { en: 'Habit → present simple', zh: '習慣 → 現在簡單式' },
    });
    // 角色在廚房煎蛋
    I.focusRoom(ROOM.kitchen);
    P.visible = true; P.position.set(4.8, I.FLOOR, -2.6);
    c.use('frying_pan');
    await c.buddy('Look! What are you doing right now?', '你看！你現在正在做什麼？', 'wow');
    await c.respondHere({
      answers: ["I'm making breakfast.", 'I am making breakfast.', "I'm cooking breakfast.", "I'm frying an egg.", "I'm cooking an egg."],
      build: 'I am making breakfast.', extraTiles: ['make', 'made'],
      need: [['making', 'cooking', 'frying'], ['breakfast', 'egg', 'eggs']],
      options: [{ en: "I'm making breakfast.", ok: true }, { en: 'I make breakfast now.', ok: 'meh', why: 'For actions happening now, use am + -ing: I\'m making breakfast.', whyZh: '正在發生的動作，用 am + V-ing。' }, { en: 'I made breakfast.', ok: false, why: 'That\'s the past. It\'s happening now!', whyZh: '那是過去式，但現在正在發生喔！' }],
      rules: [{ test: /\bi (make|cook) (breakfast|an egg)( now)?$/, kind: 'grammar', tip: 'Happening now → "I\'m making breakfast."', tipZh: '正在進行 → I\'m making breakfast.' }],
      item: 'present_cont', prompt: { en: 'Now → am + verb-ing', zh: '現在正在 → am + V-ing' },
    });
    P.visible = false;
    // 昨天：圖片提示
    I.focusRoom(ROOM.living);
    const yesterday = pick([
      { emo: '🎬', en: 'I watched a movie yesterday.', verb: 'watched', base: 'watch', key: [['watched', 'saw'], ['movie', 'film']] },
      { emo: '🍳', en: 'I cooked dinner yesterday.', verb: 'cooked', base: 'cook', key: [['cooked', 'made'], ['dinner']] },
      { emo: '📞', en: 'I called my friend yesterday.', verb: 'called', base: 'call', key: [['called', 'phoned'], ['friend']] },
    ]);
    await c.buddy(`This is a photo from yesterday evening: ${yesterday.emo}`, `這是昨天晚上的照片：${yesterday.emo}`);
    await c.ask('buddy', 'What did you do yesterday?', '你昨天做了什麼？', {
      answers: [yesterday.en, yesterday.en.replace(' yesterday', ' last night'), 'Yesterday ' + yesterday.en.charAt(0).toLowerCase() + yesterday.en.slice(1).replace(' yesterday', '')],
      build: yesterday.en, extraTiles: [yesterday.base],
      need: yesterday.key,
      options: [{ en: yesterday.en, ok: true }, { en: yesterday.en.replace(yesterday.verb, yesterday.base), ok: 'meh', why: `Yesterday is in the past → "${yesterday.verb}".`, whyZh: `昨天是過去 → 用過去式 ${yesterday.verb}。` }, { en: yesterday.en.replace(yesterday.verb, 'am ' + yesterday.base + 'ing'), ok: false, why: 'That means now. Yesterday → past simple.', whyZh: '那是「正在」，昨天要用過去式。' }],
      rules: [{ test: new RegExp('\\bi ' + yesterday.base + '\\b'), kind: 'grammar', tip: `Yesterday → past simple: "${yesterday.verb}".`, tipZh: `昨天的事用過去式：${yesterday.verb}。` }],
      item: 'past_simple', prompt: { en: 'Finished, in the past → verb-ed', zh: '過去完成的事 → 動詞過去式' },
    });
    await c.buddy('Now tell me in your own words: what do you usually do in the morning?', '現在用你自己的話告訴我：你早上通常做什麼？', 'think');
    const r = await c.respondHere({
      free: true, minWords: 4,
      answers: ['I usually drink coffee in the morning.', 'I usually brush my teeth and make breakfast.', 'I wake up at seven and drink some coffee.'],
      options: [{ en: 'I usually drink coffee and read the news.', ok: true }, { en: 'I usually go for a walk in the morning.', ok: true }, { en: 'I usually take a shower and make breakfast.', ok: true }],
      modes: ['type', 'speak', 'choose'],
      skills: ['writing', 'grammar'], item: 'present_simple',
      prompt: { en: 'Any true answer is OK! Start with "I usually…"', zh: '任何真實的回答都可以！用 I usually… 開頭' },
    });
    await c.buddy(r.level === 'meaning' ? 'I understand you! I saved a small grammar tip for the end.' : 'That sounds like a nice morning! 😊', r.level === 'meaning' ? '我懂你的意思！有一個小文法建議，最後再整理給你。' : '聽起來是很棒的早晨！', 'clap');
  },
});
