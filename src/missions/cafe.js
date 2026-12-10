// Morning Bean Café 任務：Menu & Treats／Iced Latte／Barista Helper／Special Requests
import { defineMission, pick, fmt, sayMoney } from './engine.js';
import { el } from '../engine/ui.js';
import { CAFE_MENU, SIZES } from '../interiors/cafe.js';
import * as SRS from '../learn/srs.js';

const priceOf = (id, size = 'medium', { iced, oat } = {}) => {
  const d = CAFE_MENU.drinks.find((x) => x.id === id);
  return d.price[SIZES.indexOf(size)] + (iced ? 0.5 : 0) + (oat ? 0.5 : 0);
};
export function cafeMenuDOM() {
  return el('div', { class: 'menu-board' },
    el('h4', {}, '☕ DRINKS  (S · M · L)'),
    ...CAFE_MENU.drinks.map((d) => el('div', { class: 'mi' }, el('span', {}, d.en), el('span', {}, d.price.map((p) => p.toFixed(2)).join(' · ')))),
    el('div', { style: 'color:#bfe6c8;font-size:13px;margin:6px 8px' }, 'Iced +$0.50 · Oat milk +$0.50'),
    el('h4', {}, '🥐 BAKERY'),
    ...CAFE_MENU.food.map((f) => el('div', { class: 'mi' }, el('span', {}, f.en), el('span', {}, f.price.toFixed(2)))));
}
const greet = () => pick(['Hi! What can I get for you?', 'Good morning! What would you like?', 'Hi there! What can I get you today?', 'Hello! Are you ready to order?']);

// ---------------- 1. 讀菜單、點點心 ----------------
defineMission({
  id: 'cafe_menu', scene: 'cafe', order: 1, level: 'A1', icon: '📋',
  title: { en: 'Menu & Treats', zh: '看懂菜單、買點心' },
  goal: { en: 'Read the menu and buy a snack.', zh: '看懂菜單價格，買一個點心。' },
  skills: ['reading', 'vocabulary', 'daily'], domainSkills: ['daily'],
  reward: { xp: 25, coins: 12 }, card: { icon: '📋', en: 'Menu Reader', zh: '菜單達人卡' },
  async run(c) {
    await c.say('emma', "Hi! I'm Emma. Welcome to Morning Bean! Take a look at our menu.", '嗨！我是 Emma，歡迎來到晨豆咖啡！先看看我們的菜單吧。');
    await c.listenDo({ who: 'emma', en: 'The menu is on the wall behind me.', zh: '菜單在我後面的牆上。', targets: 'menu', item: 'menu', hideText: false });
    await c.sheet((b, done) => { b.append(el('h2', {}, '📋 Morning Bean Menu'), el('p', { class: 'sub' }, '讀一讀菜單，等一下 Emma 會問你問題'), cafeMenuDOM(), el('div', { class: 'center-actions' }, el('button', { class: 'btn', onclick: () => done() }, "I'm ready ✓"))); });
    const d = pick(CAFE_MENU.drinks.slice(0, 3)); const sz = pick(SIZES);
    const right = d.price[SIZES.indexOf(sz)];
    const wrongs = [...new Set([...d.price, right + 1, right - 0.5].filter((p) => p !== right && p > 0))].slice(0, 2);
    await c.choose('emma', `Quick quiz! How much is a ${sz} ${d.en.toLowerCase()}?`, `小測驗！${sz} 的 ${d.zh} 多少錢？`,
      [{ en: fmt(right), ok: true }, ...wrongs.map((w) => ({ en: fmt(w), why: `Find "${d.en}" and the ${sz.toUpperCase()[0]} column.`, whyZh: `找到 ${d.en} 那一行，再看 ${sz} 的價格。` }))],
      { skills: ['reading'], item: sz, prompt: { en: 'Tap 📋 Menu below if you need it.', zh: '需要的話可以再看一次菜單。' } });
    await c.choose('emma', "Which drink doesn't have any coffee in it?", '哪一種飲料沒有咖啡？', [
      { en: 'Hot Chocolate', ok: true }, { en: 'Latte', why: 'A latte is coffee with milk.', whyZh: '拿鐵是咖啡加牛奶。' }, { en: 'Americano', why: 'An Americano is coffee with water.', whyZh: '美式是咖啡加水。' },
    ], { skills: ['reading', 'vocabulary'], item: 'hot_chocolate' });
    const food = pick(CAFE_MENU.food);
    await c.say('emma', 'We also have fresh treats today.', '我們今天也有新鮮的點心喔。');
    await c.listenDo({ who: 'emma', en: `Can you find the ${food.id === 'cake' ? 'chocolate cake' : food.id === 'muffin' ? 'muffins' : 'croissants'}? Tap it!`, zh: `你能找到${food.zh}嗎？點它！`, targets: food.id, item: food.id });
    await c.ask('emma', 'Would you like one?', '要來一個嗎？', {
      answers: ['Yes, please.', "Yes, I'd like one, please.", 'Sure, thank you!', 'Yes please, one ' + food.en.toLowerCase() + '.'],
      need: [['yes', 'sure', 'ok', 'okay', 'like', 'please']],
      options: [{ en: 'Yes, please.', ok: true }, { en: "Yes, I'd like one, please.", ok: true }, { en: 'Give me.', ok: 'meh', why: 'Clear, but a bit rude. Try: "Yes, please."', whyZh: '意思懂，但有點不禮貌，可以說 Yes, please.' }],
      polite: true, item: 'would_you_like', words: [food.id],
    });
    await c.pay(food.price, { who: 'emma' });
    await c.say('emma', pick(['Here you go! Enjoy!', 'Here you are. Have a nice day!', 'Enjoy your ' + food.en.toLowerCase() + '!']), '給你，請慢用！');
    c.learn('here_you_go');
  },
});

// ---------------- 2. 點一杯中杯冰拿鐵（多輪對話＋付款＋取餐） ----------------
defineMission({
  id: 'iced_latte', scene: 'cafe', order: 2, level: 'A1', icon: '🧋',
  title: { en: 'Buy a Medium Iced Latte', zh: '買一杯中杯冰拿鐵' },
  goal: { en: 'Order a medium iced latte, pay, and pick it up.', zh: '用英文點中杯冰拿鐵、付款並取餐。' },
  skills: ['speaking', 'listening', 'daily'], domainSkills: ['daily'],
  reward: { xp: 35, coins: 18 }, card: { icon: '🧋', en: 'Coffee Lover', zh: '咖啡愛好者卡' }, achievement: 'coffee_lover',
  async run(c) {
    await c.buddy("Today's task: buy a medium iced latte. You can say it in different ways!", '今天的任務：買一杯中杯冰拿鐵。有很多種說法都可以喔！', 'happy');
    await c.ask('emma', greet(), '嗨！想喝點什麼？', {
      answers: ["I'd like an iced latte, please.", 'Can I have an iced latte, please?', 'Could I get an iced latte?', 'An iced latte, please.', "I'll have an iced latte, please."],
      need: [['iced', 'ice', 'cold'], ['latte', 'lattes']],
      polite: true,
      options: [
        { en: "I'd like an iced latte, please.", ok: true }, { en: 'Can I have an iced latte, please?', ok: true },
        { en: 'I want ice latte.', ok: 'meh', why: 'Your meaning is clear! More natural and polite: "I\'d like an iced latte, please."', whyZh: '意思有傳達到！更自然禮貌的說法：I\'d like an iced latte, please.' },
        { en: "I'd like a hot latte, please.", ok: false, why: 'Your task is an ICED latte.', whyZh: '任務是要冰的拿鐵喔。' },
      ],
      wrongMeaning: [{ has: ['hot'], tip: 'Your task is an iced (cold) latte.', tipZh: '任務是冰拿鐵，不是熱的喔。' }, { has: ['americano'], tip: 'Your task is a latte.', tipZh: '任務是拿鐵喔。' }],
      item: 'id_like', words: ['latte', 'iced'], prompt: { en: 'Order an iced latte politely.', zh: '禮貌地點一杯冰拿鐵。' },
    });
    await c.ask('emma', pick(['What size would you like?', 'Sure! What size?', 'Small, medium, or large?']), '要什麼尺寸？', {
      answers: ['A medium, please.', 'Medium, please.', "I'd like a medium, please.", 'Medium.'],
      need: [['medium', 'regular']],
      options: [{ en: 'A medium, please.', ok: true }, { en: 'Medium.', ok: 'meh', why: 'Clear! Add "please" to sound friendly.', whyZh: '很清楚！加上 please 會更有禮貌。' }, { en: 'A large, please.', ok: false, why: 'Your task says medium.', whyZh: '任務是中杯（medium）喔。' }],
      wrongMeaning: [{ has: ['large'], tip: 'Your task is a medium.', tipZh: '任務是中杯。' }, { has: ['small'], tip: 'Your task is a medium.', tipZh: '任務是中杯。' }],
      item: 'medium', grade: ['medium'], polite: true,
    });
    const hereOrToGo = Math.random() < 0.6;
    if (hereOrToGo) {
      await c.ask('emma', pick(['For here or to go?', 'Is that for here or to go?']), '內用還是外帶？', {
        answers: ['To go, please.', 'For here, please.', "It's to go.", 'For here.'],
        need: [['go', 'here', 'take', 'away']],
        options: [{ en: 'To go, please.', ok: true }, { en: 'For here, please.', ok: true }, { en: 'Yes, please.', ok: false, why: 'She asked "here OR to go" — pick one!', whyZh: '她問的是內用還是外帶，要選一個喔！' }],
        item: pick(['to_go', 'for_here']), polite: true,
      });
    }
    await c.ask('emma', pick(['Anything else?', 'Would you like anything else?', 'Is that everything?']), '還需要別的嗎？', {
      answers: ["That's all, thank you.", "No, that's all. Thanks!", "That's it, thanks.", 'No, thank you.'],
      need: [['all', 'it', 'no', 'everything', 'nothing']],
      options: [{ en: "That's all, thank you.", ok: true }, { en: 'No, thank you.', ok: true }, { en: 'Yes.', ok: false, why: '"Yes" means you want MORE. Want to finish? Say "That\'s all."', whyZh: '說 Yes 代表還要別的。要結束點餐可以說 That\'s all.' }],
      item: 'thats_all', polite: true,
    });
    await c.pay(5, { who: 'emma', en: "That'll be five dollars.", zh: '總共五美元。' });
    c.learn('thatll_be');
    await c.say('emma', pick(['Thanks! Your drink will be ready at the end of the counter.', 'Thank you! Please wait at the pick-up area.']), '謝謝！飲料好了會放在櫃台尾端。');
    await c.I.brew();
    c.I.serve([{ size: 'large', iced: false, label: 'Latte' }, { size: 'medium', iced: true, label: 'Latte' }, { size: 'medium', iced: true, label: 'Americano' }].sort(() => Math.random() - 0.5));
    const right = c.I.pickup.find((p) => p.d.iced && p.d.size === 'medium' && p.d.label === 'Latte').id;
    await c.listenDo({ who: 'emma', en: 'One medium iced latte! It\'s ready.', zh: '中杯冰拿鐵好了！', targets: right, item: 'iced', hideText: false,
      wrong: (id) => { const p = c.I.pickup.find((x) => x.id === id); return p ? `That's a ${p.d.size} ${p.d.iced ? 'iced' : 'hot'} ${p.d.label.toLowerCase()}. Look for the medium iced latte!` : null; } });
    await c.say('emma', pick(['Have a great day!', 'Enjoy your latte!', 'See you next time!']), '祝你有美好的一天！');
    c.I.serve([]);
  },
});

// ---------------- 3. 當咖啡師小幫手（聽顧客點餐，選尺寸、做飲料） ----------------
defineMission({
  id: 'barista_helper', scene: 'cafe', order: 3, level: 'A2', icon: '👩‍🍳',
  title: { en: 'Barista Helper', zh: '咖啡師小幫手' },
  goal: { en: 'Listen to customers and make the right drinks.', zh: '聽懂顧客點的飲料，做出正確的飲品。' },
  skills: ['listening', 'vocabulary', 'daily'], domainSkills: ['daily'],
  reward: { xp: 35, coins: 20 }, card: { icon: '👩‍🍳', en: 'Barista', zh: '小咖啡師卡' }, achievement: 'listening_master_1',
  async run(c) {
    await c.say('emma', "Oh, it's so busy this morning! Can you help me make drinks?", '今天早上好忙喔！你可以幫我做飲料嗎？');
    await c.say('emma', "Listen to each order. Pick the cup size, then make the drink. If it's iced, add ice!", '聽每位客人的點餐，先選杯子尺寸，再做飲料。如果是冰的，記得加冰塊！');
    const drinks = [
      { id: 'latte', en: 'latte', tap: 'espresso_machine' }, { id: 'americano', en: 'Americano', tap: 'espresso_machine' },
      { id: 'tea', en: 'green tea', tap: 'tea' }, { id: 'hot_chocolate', en: 'hot chocolate', tap: 'hot_chocolate' },
    ];
    // 優先練習不熟的尺寸
    const sizes = SRS.pickWeak(SIZES, 3);
    for (let k = 0; k < 3; k++) {
      const who = ['customer1', 'customer2', 'customer1'][k];
      const d = drinks[(k + Math.floor(Math.random() * 4)) % 4];
      const size = sizes[k] || pick(SIZES);
      const iced = d.id !== 'hot_chocolate' && Math.random() < 0.5;
      const order = pick([`Can I get a ${size} ${iced ? 'iced ' : ''}${d.en}, please?`, `I'd like a ${size} ${iced ? 'iced ' : ''}${d.en}, please.`, `Hi! A ${size} ${iced ? 'iced ' : ''}${d.en}, please.`]);
      await c.listenDo({ who, en: order, zh: `（顧客點餐）`, targets: 'cup_' + size, item: size, wrong: (id) => (id.startsWith('cup_') ? `That's a ${id.slice(4)} cup. Listen for the size!` : null) });
      await c.listenDo({ who, en: order, zh: '（顧客點餐）', targets: d.tap, item: d.id, wrong: (id) => (['espresso_machine', 'tea', 'hot_chocolate'].includes(id) ? 'Hmm, wrong drink. Listen again!' : null) });
      if (iced) await c.listenDo({ who: 'emma', en: "It's iced, so add some ice.", zh: '是冰的，加些冰塊。', targets: 'ice', item: 'ice', hideText: false });
      c.I.serve([{ size, iced, label: d.en[0].toUpperCase() + d.en.slice(1) }]);
      await c.say(who, pick(['Thank you so much!', 'Perfect, thanks!', 'Great, thank you!']), '謝謝！');
    }
    c.I.serve([]);
    await c.say('emma', "You're a natural! Thanks for your help.", '你很有天分耶！謝謝你的幫忙。');
  },
});

// ---------------- 4. 特殊需求＋送錯飲料（A2+/B1） ----------------
defineMission({
  id: 'special_order', scene: 'cafe', order: 4, level: 'B1', icon: '🥛',
  title: { en: 'Special Requests', zh: '客製化需求與送錯飲料' },
  goal: { en: 'Order with oat milk and less ice, and fix a wrong drink politely.', zh: '點燕麥奶、少冰，並禮貌地處理送錯的飲料。' },
  skills: ['speaking', 'daily'], domainSkills: ['daily'],
  reward: { xp: 40, coins: 22 }, card: { icon: '🥛', en: 'Just the Way I Like It', zh: '我的專屬口味卡' },
  async run(c) {
    await c.buddy("This time, let's customize your drink: a large iced cappuccino with oat milk, and less ice.", '這次我們來客製化：大杯冰卡布奇諾，換燕麥奶，少冰。', 'think');
    await c.ask('emma', greet(), '想喝點什麼？', {
      answers: ["I'd like a large iced cappuccino with oat milk, please.", 'Can I have a large iced cappuccino with oat milk, please?', 'Could I get a large iced cappuccino with oat milk?'],
      need: [['large', 'big'], ['cappuccino'], ['oat']],
      polite: true,
      options: [{ en: "I'd like a large iced cappuccino with oat milk, please.", ok: true }, { en: 'Large iced cappuccino. Oat milk.', ok: 'meh', why: 'Clear! Add "I\'d like… please" to sound polite.', whyZh: '很清楚！加上 I\'d like … please 更禮貌。' }, { en: "I'd like a large latte, please.", ok: false, why: 'You wanted a cappuccino with oat milk.', whyZh: '你想要的是燕麥奶卡布奇諾。' }],
      item: 'id_like', words: ['cappuccino', 'oat_milk', 'large'],
    });
    await c.ask('emma', 'Sure. Anything else for your drink?', '好的，飲料還有其他需求嗎？', {
      answers: ['Less ice, please.', 'Could I have less ice, please?', 'Light ice, please.', 'Not too much ice, please.'],
      need: [['less', 'light', 'little', 'not too much', 'half']], polite: true,
      options: [{ en: 'Less ice, please.', ok: true }, { en: 'Could I have less ice, please?', ok: true }, { en: 'More ice, please.', ok: false, why: 'You want LESS ice.', whyZh: '你要的是少冰喔。' }],
      item: 'could_you', words: ['ice'],
    });
    await c.ask('emma', 'No problem.', '沒問題。', {
      answers: ['Is there sugar in it?', 'Does it have sugar?', 'Is it sweet?', 'Is there any sugar in it?'],
      need: [['sugar', 'sweet']],
      options: [{ en: 'Is there sugar in it?', ok: true }, { en: 'Does it have sugar?', ok: true }, { en: 'Sugar is there?', ok: 'meh', why: 'Questions start with "Is there…?": Is there sugar in it?', whyZh: '問句用 Is there … ? 開頭。' }],
      item: 'is_there', words: ['sugar'], prompt: { en: 'Ask if there is sugar in the drink.', zh: '問問看飲料裡有沒有糖。' },
    });
    await c.say('emma', "No, there isn't. You can add some at the counter if you like.", '沒有喔，需要的話可以在櫃台自己加。');
    const total = priceOf('cappuccino', 'large', { iced: true, oat: true });
    await c.pay(total, { who: 'emma', en: `That'll be ${sayMoney(total)}.`, zh: `總共 ${fmt(total)}。` });
    await c.I.brew();
    c.I.serve([{ size: 'large', iced: true, label: 'Cappuccino' }]);
    await c.say('emma', 'Here you go! One large iced cappuccino.', '給你，大杯冰卡布奇諾。');
    await c.buddy('Hmm… wait. Look at the label. It says regular milk, not oat milk! 🤔', '嗯⋯等等，看看標籤，上面寫一般牛奶，不是燕麥奶！', 'think');
    await c.respondHere({
      answers: ["Excuse me, I think this is the wrong drink. I asked for oat milk.", "Sorry, I ordered oat milk, not regular milk.", "Excuse me, this has regular milk. I asked for oat milk."],
      need: [['oat'], ['excuse', 'sorry', 'asked', 'ordered', 'wrong', 'think']],
      polite: true,
      options: [
        { en: 'Excuse me, I think this is the wrong drink. I asked for oat milk.', ok: true },
        { en: 'This is wrong! Change it.', ok: 'meh', why: 'Emma will understand, but it sounds angry. Try: "Excuse me, I think this is the wrong drink."', whyZh: '對方懂，但聽起來在生氣。可以說 Excuse me, I think this is the wrong drink.' },
        { en: 'Thank you, bye!', ok: false, why: 'But it has the wrong milk! Tell Emma politely.', whyZh: '可是牛奶錯了！禮貌地告訴 Emma。' },
      ],
      item: 'excuse_me', prompt: { en: 'Tell Emma politely about the problem.', zh: '禮貌地告訴 Emma 飲料有問題。' },
    });
    await c.say('emma', "Oh, I'm so sorry! I'll make a new one for you right away.", '真的很抱歉！我馬上幫你重做一杯。');
    await c.I.brew();
    c.I.serve([{ size: 'large', iced: true, label: 'Oat Cappuccino' }]);
    await c.listenDo({ who: 'emma', en: 'Here you go — a large iced cappuccino with oat milk. Sorry again!', zh: '燕麥奶大杯冰卡布奇諾，再次抱歉！', targets: 'pickup_0', hideText: false });
    await c.ask('emma', 'Is everything OK now?', '現在都沒問題了嗎？', {
      answers: ["Yes, it's perfect. Thank you!", 'Yes, thanks a lot!', 'No problem. Thank you!'],
      need: [['yes', 'perfect', 'great', 'thank', 'thanks', 'problem', 'fine', 'ok', 'okay']],
      options: [{ en: "Yes, it's perfect. Thank you!", ok: true }, { en: 'No problem. Thanks!', ok: true }],
      item: 'no_problem',
    });
    c.I.serve([]);
  },
});
