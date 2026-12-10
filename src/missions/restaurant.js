// Sunny Table 任務：顧客模式／服務生模式／廚師模式
import { defineMission, pick, fmt, sayMoney } from './engine.js';
import { el } from '../engine/ui.js';
import { RESTAURANT_MENU, RESTAURANT_DRINKS } from '../interiors/restaurant.js';
import * as SRS from '../learn/srs.js';

export function restaurantMenuDOM(onPick) {
  const row = (m) => {
    const r = el('div', { class: 'mi' }, el('span', {}, m.en, m.desc ? el('div', { style: 'font-size:12px;font-weight:600;color:#cfd8cc' }, m.desc) : null), el('span', {}, m.price ? m.price.toFixed(2) : 'free'));
    if (onPick) r.addEventListener('click', () => onPick(m, r));
    return r;
  };
  return el('div', { class: 'menu-board' }, el('h4', {}, '🍽️ MAINS'), ...RESTAURANT_MENU.filter((m) => m.id !== 'dessert').map(row),
    el('h4', {}, '🥧 DESSERT'), row(RESTAURANT_MENU.find((m) => m.id === 'dessert')), el('h4', {}, '🥤 DRINKS'), ...RESTAURANT_DRINKS.map(row));
}

// ---------------- 1. 顧客：入座、看菜單、詢問、特殊需求、點餐、結帳 ----------------
defineMission({
  id: 'dinner_customer', scene: 'restaurant', order: 1, level: 'A2', icon: '🍽️',
  title: { en: 'Dinner at Sunny Table', zh: '在餐廳用餐（顧客）' },
  goal: { en: 'Get a table, order your meal and pay the check.', zh: '入座、看懂菜單點餐、提出特殊需求並結帳。' },
  skills: ['speaking', 'reading', 'daily'], domainSkills: ['daily'],
  reward: { xp: 40, coins: 20 }, card: { icon: '🍽️', en: 'Food Explorer', zh: '美食探險卡' }, achievement: 'food_explorer',
  async run(c) {
    const I = c.I;
    I.clearDishes();
    await c.ask('grace', pick(['Good evening! Welcome to Sunny Table. Do you have a reservation?', 'Hi, welcome! Do you have a reservation tonight?']), '晚安！歡迎光臨。請問有訂位嗎？', {
      answers: ["No, I don't. A table for one, please.", "No. Do you have a table for one?", "Yes, I have a reservation.", 'A table for one, please.', "No, I don't. Is there a table for one?"],
      need: [['no', 'yes', 'table', 'reservation', 'one', 'two']],
      polite: true,
      options: [{ en: "No, I don't. A table for one, please.", ok: true }, { en: 'Yes, I have a reservation.', ok: true }, { en: 'Table.', ok: 'meh', why: 'Clear, but short. Try: "A table for one, please."', whyZh: '太簡短了，可以說 A table for one, please.' }],
      item: 'reservation', words: ['reservation'],
    });
    await c.listenDo({ who: 'grace', en: 'Right this way. Please take table two, by the window.', zh: '這邊請，請坐靠窗的二號桌。', targets: (id) => id === 'rtable_2' || id.startsWith('rchair2'), item: 'table', hideText: true,
      wrong: (id) => (id.startsWith('rtable_') || id.startsWith('rchair') ? `That's table ${id.match(/\d/)[0]}. Listen for the number!` : null) });
    await c.say('grace', "Here's the menu. I'll be back in a minute.", '這是菜單，我等一下回來。');
    await c.sheet((b, done) => { b.append(el('h2', {}, '📖 Sunny Table Menu'), el('p', { class: 'sub' }, '慢慢讀，可以點畫面中的單字查詢'), restaurantMenuDOM(), el('div', { class: 'center-actions' }, el('button', { class: 'btn', onclick: () => done() }, 'Ready to order ✓'))); });
    await c.choose('buddy', 'Quick check: which dish has onions in it?', '確認一下：哪一道菜有洋蔥？', [
      { en: 'Green Salad', ok: true }, { en: 'Cheese Omelet', why: 'The omelet has eggs, milk, tomatoes and cheese.', whyZh: '歐姆蛋是蛋、牛奶、番茄和起司。' }, { en: 'Apple Pie', why: 'Apple pie is a dessert — no onions!', whyZh: '蘋果派是甜點，沒有洋蔥！' },
    ], { skills: ['reading'], item: 'onion' });
    await c.buddy("You don't like onions, but the salad looks good. Ask Grace about it!", '你不喜歡洋蔥，但沙拉看起來不錯。問問 Grace 吧！', 'think');
    await c.ask('grace', 'Are you ready to order?', '準備好點餐了嗎？', {
      answers: ['Could I have the green salad without onions, please?', "I'd like the green salad, but without onions, please.", 'Can I have the salad with no onions?', 'Could I get the salad without onions?'],
      need: [['salad'], ['without', 'no', 'not'], ['onion', 'onions']],
      polite: true,
      options: [
        { en: 'Could I have the green salad without onions, please?', ok: true },
        { en: 'Salad. No onion.', ok: 'meh', why: 'Clear! Polite version: "Could I have the salad without onions, please?"', whyZh: '意思懂！禮貌說法：Could I have the salad without onions, please?' },
        { en: "I'd like the green salad with extra onions.", ok: false, why: 'You don\'t like onions!', whyZh: '你不喜歡洋蔥喔！' },
      ],
      wrongMeaning: [{ has: ['extra'], tip: "You don't want onions!", tipZh: '你不想要洋蔥！' }],
      item: 'could_you', words: ['salad', 'onion'],
    });
    await c.say('grace', 'Sure, no onions. And would you like a main dish too?', '沒問題，不加洋蔥。還想點一道主餐嗎？');
    const main = await c.choose(null, null, null, RESTAURANT_MENU.filter((m) => !['salad', 'dessert'].includes(m.id)).map((m) => ({ en: `I'll have the ${m.en.toLowerCase()}, please.`, zh: m.zh, ok: true, value: m.id })), { prompt: { en: 'Choose your main dish.', zh: '選一道主餐（每個都可以）' }, item: 'ill_have', kind: 'pattern', skills: ['speaking'] });
    const dish = RESTAURANT_MENU.find((m) => m.id === main.value);
    c.learn(dish.word);
    const drinkR = await c.ask('grace', 'Would you like something to drink?', '要喝點什麼嗎？', {
      answers: ["I'd like an orange juice, please.", 'Just water, please.', 'Can I have an iced tea, please?', 'Water is fine, thank you.'],
      need: [['juice', 'water', 'tea', 'iced']],
      polite: true,
      options: [{ en: "I'd like an orange juice, please.", ok: true }, { en: 'Just water, please.', ok: true }, { en: 'An iced tea, please.', ok: true }],
      item: 'would_you_like', words: ['juice', 'water'],
    });
    const t = (drinkR.text || '').toLowerCase();
    const drink = t.includes('juice') ? RESTAURANT_DRINKS[1] : t.includes('tea') ? RESTAURANT_DRINKS[2] : RESTAURANT_DRINKS[0];
    await c.say('grace', `OK, the green salad with no onions, the ${dish.en.toLowerCase()} and ${drink.id === 'water' ? 'water' : 'an ' + drink.en.toLowerCase()}. Coming right up!`, '好的，馬上來！');
    // 上菜
    const top = I.tables[2].top;
    for (const [k, id] of [[0, 'salad'], [1, dish.id], [2, drink.id]].map(([k, id]) => [k, id])) {
      const d = I.putDish(id, k);
      await I.moveDish(d, top.clone().add({ x: -0.6 + k * 0.7, y: 0, z: 0 }));
    }
    await c.say('grace', 'Here you are. Enjoy your meal!', '請慢用！');
    c.learn('waiter');
    await c.buddy('Yum! ... When you finish, ask for the check.', '好吃！吃完記得跟店員要帳單。', 'happy');
    await c.respondHere({
      answers: ['Could I have the check, please?', 'Can I get the check, please?', 'Check, please.', 'Could we have the bill, please?'],
      need: [['check', 'bill']],
      polite: true,
      options: [{ en: 'Could I have the check, please?', ok: true }, { en: 'Give me the money paper.', ok: false, why: 'We call it "the check" (or "the bill").', whyZh: '帳單叫 the check 或 the bill。' }, { en: 'Check!', ok: 'meh', why: 'Add "please": "Check, please."', whyZh: '加上 please 比較禮貌。' }],
      item: 'check', words: ['check'], prompt: { en: 'Ask Grace for the check.', zh: '向 Grace 要帳單。' },
    });
    const total = 6 + dish.price + drink.price;
    await c.pay(total, { who: 'grace', en: `Sure. That's ${sayMoney(total)}.`, zh: `好的，總共 ${fmt(total)}。` });
    await c.say('grace', pick(['Thank you! Please come again.', 'Thanks for coming! Have a lovely evening.']), '謝謝光臨！');
    I.clearDishes();
  },
});

// ---------------- 2. 服務生：聽點餐 → 記下 → 送到正確桌號 ----------------
defineMission({
  id: 'server_mode', scene: 'restaurant', order: 2, level: 'A2', icon: '🧑‍🍳',
  title: { en: 'Server for a Night', zh: '當一晚服務生' },
  goal: { en: 'Take orders and bring dishes to the right tables.', zh: '聽懂顧客點餐，把餐點送到正確的桌號。' },
  skills: ['listening', 'daily'], domainSkills: ['daily'],
  reward: { xp: 40, coins: 22 }, card: { icon: '🧾', en: 'Super Server', zh: '超級服務生卡' },
  async run(c) {
    const I = c.I;
    I.clearDishes();
    await c.say('grace', "We're so busy tonight! Could you help me take orders?", '今晚好忙！你可以幫忙點餐嗎？');
    c.learn('take_order');
    const tables = [1, 3, 4].sort(() => Math.random() - 0.5);
    const pool = SRS.pickWeak(RESTAURANT_MENU.map((m) => m.word), 6);
    const orders = [];
    for (let k = 0; k < 3; k++) {
      const m = RESTAURANT_MENU.find((x) => x.word === pool[k]) || pick(RESTAURANT_MENU);
      const who = ['customer1', 'customer2', 'customer4'][k];
      const say = pick([`I'll have the ${m.en.toLowerCase()}, please.`, `Could I get the ${m.en.toLowerCase()}?`, `The ${m.en.toLowerCase()} for me, please.`]);
      await c.say('grace', `Table ${['one', 'two', 'three', 'four'][tables[k] - 1]} is ready to order.`, `${tables[k]} 號桌要點餐。`);
      const opts = [m, ...RESTAURANT_MENU.filter((x) => x.id !== m.id).sort(() => Math.random() - 0.5).slice(0, 3)];
      await c.choose(who, say, '（顧客點餐）', opts.map((x) => ({ en: x.en, zh: x.zh, ok: x.id === m.id, why: 'Listen again — what did they order?', whyZh: '再聽一次，顧客點了什麼？' })), { hideText: true, prompt: { en: 'Write down the order. 記下點餐', zh: '' }, skills: ['listening'], item: m.word });
      orders.push({ table: tables[k], dish: m });
    }
    await c.say('marco', 'Order up! The dishes are ready at the counter.', '出餐囉！餐點在出餐台上。');
    orders.forEach((o, i) => { o.obj = I.putDish(o.dish.id, i); });
    for (const o of orders.sort(() => Math.random() - 0.5)) {
      const di = I.dishes.indexOf(o.obj);
      const name = o.dish.en.toLowerCase();
      const tn = ['one', 'two', 'three', 'four'][o.table - 1];
      await c.listenDo({ who: 'marco', en: `Take the ${name} to table ${tn}.`, zh: `把${o.dish.zh}送到 ${o.table} 號桌。`, targets: 'dish_' + di, item: o.dish.word,
        wrong: (id) => (id.startsWith('dish_') ? 'Wrong dish. Which one did Marco say?' : null) });
      await c.listenDo({ who: 'marco', en: `Table ${tn}, please.`, zh: `${o.table} 號桌。`, targets: (id) => id === 'rtable_' + o.table || id.startsWith('rchair' + o.table), item: 'table',
        wrong: (id) => (id.startsWith('rtable_') || id.startsWith('rchair') ? `That's table ${id.match(/\d/)[0]}. Listen for the number!` : null) });
      await I.moveDish(o.obj, I.tables[o.table].top);
      await c.ask(['customer1', 'customer2', 'customer4'][orders.indexOf(o) % 3], 'Oh, thank you!', '喔，謝謝！', {
        answers: ['Enjoy your meal!', 'Here you are. Enjoy!', 'Here is your ' + name + '. Enjoy!', "You're welcome. Enjoy your meal!"],
        need: [['enjoy', 'here', 'welcome']],
        options: [{ en: 'Here you are. Enjoy your meal!', ok: true }, { en: 'Eat!', ok: 'meh', why: 'A server would say: "Enjoy your meal!"', whyZh: '服務生會說 Enjoy your meal!' }],
        modes: ['choose', 'type', 'speak'], polite: true,
      });
    }
    await c.say('grace', 'Wow, every table got the right dish. Thank you!', '哇，每桌都送對了，謝謝你！');
    I.clearDishes();
  },
});

// ---------------- 3. 廚師：照英文食譜做起司歐姆蛋 ----------------
defineMission({
  id: 'chef_mode', scene: 'restaurant', order: 3, level: 'A1', icon: '🍳',
  title: { en: "Marco's Kitchen", zh: '跟主廚做歐姆蛋' },
  goal: { en: 'Follow the English recipe and cook a cheese omelet.', zh: '聽英文指令，照食譜做起司歐姆蛋。' },
  skills: ['listening', 'grammar', 'daily'], domainSkills: ['daily'],
  reward: { xp: 35, coins: 18 }, card: { icon: '🍳', en: 'Little Chef', zh: '小主廚卡' },
  async run(c) {
    const I = c.I;
    I.kitchen.reset();
    await c.say('marco', "Ciao! I'm Marco, the chef. Today you'll help me make a cheese omelet.", '嗨！我是主廚 Marco，今天你要幫我做起司歐姆蛋。');
    await c.listenDo({ who: 'marco', en: 'First, look at the recipe on the wall.', zh: '先看看牆上的食譜。', targets: 'recipe', item: 'recipe', hideText: false });
    const noOnion = (id) => (id === 'k_onion' ? 'No onions in this recipe! Listen again.' : null);
    await c.listenDo({ who: 'marco', en: 'Cut the tomatoes.', zh: '切番茄。', targets: ['k_tomato', 'cutting_board'], item: 'cut', wrong: noOnion });
    await I.kitchen.chop();
    await I.kitchen.toBowl('tomato');
    await c.listenDo({ who: 'marco', en: 'Now add two eggs.', zh: '加兩顆蛋。', targets: 'k_eggs', item: 'add', wrong: noOnion });
    await I.kitchen.toBowl('eggs');
    await c.listenDo({ who: 'marco', en: 'Pour in the milk.', zh: '倒入牛奶。', targets: 'k_milk', item: 'pour_in', wrong: noOnion });
    await I.kitchen.toBowl('milk');
    await c.listenDo({ who: 'marco', en: 'Add the cheese.', zh: '加入起司。', targets: 'k_cheese', item: 'cheese', wrong: noOnion });
    await I.kitchen.toBowl('cheese');
    await c.listenDo({ who: 'marco', en: 'Mix everything together in the bowl.', zh: '在碗裡把全部攪拌均勻。', targets: 'k_bowl', item: 'mix', wrong: noOnion });
    await I.kitchen.mix();
    await c.listenDo({ who: 'marco', en: 'Cook it in the frying pan.', zh: '用平底鍋煎。', targets: ['frying_pan', 'stove'], item: 'frying_pan', wrong: noOnion });
    await I.kitchen.cook();
    await c.say('marco', 'Bellissimo! It smells wonderful.', '太棒了！聞起來好香。');
    await c.ask('marco', 'Tell me: what did you do first?', '告訴我，你第一步做了什麼？', {
      answers: ['I cut the tomatoes.', 'First, I cut the tomatoes.', 'I cut tomatoes first.'],
      build: 'First I cut the tomatoes.', extraTiles: ['cutting', 'cuts'],
      need: [['cut', 'chopped', 'sliced'], ['tomato', 'tomatoes']],
      options: [{ en: 'I cut the tomatoes.', ok: true }, { en: 'I added two eggs.', ok: false, why: 'That was the second step.', whyZh: '那是第二步。' }, { en: 'I am cutting the tomatoes.', ok: 'meh', why: 'It\'s finished, so use the past: "I cut…" (cut → cut).', whyZh: '已經做完了，用過去式 I cut（cut 的過去式還是 cut）。' }],
      item: 'past_simple',
    });
    await c.ask('marco', 'And what did you do after that?', '然後呢？', {
      answers: ['I added two eggs.', 'Then I added two eggs.', 'After that, I added two eggs.'],
      build: 'Then I added two eggs.', extraTiles: ['add', 'adding'],
      need: [['added', 'put'], ['egg', 'eggs']],
      options: [{ en: 'Then I added two eggs.', ok: true }, { en: 'Then I add two eggs.', ok: 'meh', why: 'Past → "added".', whyZh: '過去的事 → added。' }, { en: 'Then I poured in the milk.', ok: false, why: 'That came later. What was second?', whyZh: '那是後面的步驟，第二步是什麼？' }],
      rules: [{ test: /\bi add (two|2) eggs\b/, kind: 'grammar', tip: 'It\'s finished → "I added".', tipZh: '完成的動作用過去式 added。' }],
      item: 'past_simple', words: ['add'],
    });
    await c.say('marco', "Perfect! You're a real chef now. 👨‍🍳", '完美！你現在是真正的廚師了。');
    I.kitchen.reset();
  },
});
