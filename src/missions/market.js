// FreshMart 任務：Breakfast Shopping List／Oliver's Request／Quantities & Prices
import { defineMission, pick, fmt, sayMoney } from './engine.js';
import { el } from '../engine/ui.js';
import { VOCAB } from '../learn/vocab.js';
import { AISLES, PRICES, UNITS } from '../interiors/market.js';
import * as SRS from '../learn/srs.js';
import { practice } from '../learn/progress.js';

const aisleOf = (id) => AISLES.find((a) => a.items.includes(id));
const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
const plural = (id, n) => {
  const w = VOCAB[id];
  if (UNITS[id]) return n === 1 ? UNITS[id][0] : `${NUMW[n]} ${UNITS[id][1]}`;
  const p = w.plural || (w.en.endsWith('o') ? w.en + 'es' : w.en + 's');
  return n === 1 ? (/^[aeiou]/.test(w.en) ? 'an ' : 'a ') + w.en : `${NUMW[n]} ${p}`;
};

// 在貨架上自由拿取商品：顯示清單、購物籃、可向店員詢問
function collect(c, { who = 'buddy', en, zh, list, hideText = false, ask = true, title = '🧺 Your basket 購物籃', check = true }) {
  const { G, ui, I } = c;
  const basket = {};
  const total = () => Object.values(basket).reduce((a, b) => a + b, 0);
  return new Promise((resolve) => {
    G.__collect = { list, check };
    let misses = 0;
    const render = (msg) => {
      ui.showLine({ who, en, zh, hideText: render.spoken ? hideText && ui.textHidden : hideText, speak: !render.spoken });
      render.spoken = true;
      const body = ui.body();
      body.innerHTML = '';
      const rows = el('div', { class: 'cart-list' });
      if (check) list.forEach((it) => {
        const have = basket[it.id] || 0;
        rows.append(el('div', { class: 'list-row' + (have >= it.n ? ' done' : '') }, el('span', {}, (have >= it.n ? '✅ ' : '⬜ ') + it.label), el('b', {}, `${have}/${it.n}`)));
      });
      else rows.append(el('div', { class: 'list-row' }, el('span', {}, Object.keys(basket).length ? Object.entries(basket).map(([k, v]) => `${v} × ${VOCAB[k].en}`).join(', ') : '(empty 空的)'), el('button', { class: 'mini-btn', onclick: () => { for (const k in basket) delete basket[k]; I.clearCart(); render(); } }, '↺')));
      body.append(el('div', { class: 'prompt' }, title, el('small', {}, 'Tap products on the shelves. 點貨架上的商品放進購物籃')), rows);
      if (msg) body.append(msg);
      const acts = el('div', { class: 'row-actions' });
      if (ask) acts.append(el('button', { class: 'btn alt', onclick: () => { G.clickHandler = null; resolve({ ask: true, basket }); } }, '🙋 Ask Oliver 問店員'));
      if (!check) acts.append(el('button', { class: 'btn', onclick: () => { G.clickHandler = null; resolve({ done: true, basket }); } }, 'Done ✓'));
      body.append(acts);
      G.clickHandler = (id) => {
        if (!id.startsWith('p_')) return false;
        const pid = id.slice(2);
        const want = list.find((x) => x.id === pid);
        if (check && (!want || (basket[pid] || 0) >= want.n)) {
          misses++; G.sound.gentle();
          const w = VOCAB[pid];
          render(el('div', { class: 'feedback bad' }, want ? `You already have enough ${w.plural || w.en}.` : `That's ${/^[aeiou]/.test(w.en) ? 'an' : 'a'} ${w.en}. It's not on the list.`, el('span', { class: 'zh' }, want ? `${w.zh}已經夠了。` : `那是「${w.zh}」，不在清單上喔。`)));
          G.recordMistake({ key: 'find:' + (list.find((x) => !basket[x.id])?.id || pid), kind: 'vocabulary', text: list.map((x) => x.label).join(', '), note: '找錯商品：' + w.en });
          return true;
        }
        basket[pid] = (basket[pid] || 0) + 1;
        I.addToCart(pid);
        c.learn(pid);
        G.sound.pop();
        if (check && list.every((x) => (basket[x.id] || 0) >= x.n)) { G.clickHandler = null; G.sound.good(); render(); setTimeout(() => resolve({ done: true, basket, misses }), 500); return true; }
        render();
        return true;
      };
    };
    render();
  });
}
// 問店員：「Excuse me, where can I find …?」
async function askWhere(c, id, { reveal } = {}) {
  const w = VOCAB[id];
  const name = UNITS[id] ? UNITS[id][0].replace(/^a /, 'the ').replace(/ of .*/, ' of ' + w.en) : 'the ' + (w.plural || w.en);
  const simple = w.plural || w.en;
  await c.ask('oliver', 'Hi! Can I help you?', '嗨！需要幫忙嗎？', {
    answers: [`Excuse me, where can I find the ${simple}?`, `Where can I find the ${simple}?`, `Excuse me, where are the ${simple}?`, `I'm looking for ${simple}.`, `Do you have ${simple}?`],
    need: [[...simple.split(' '), ...w.en.split(' ')]],
    polite: true,
    options: [{ en: `Excuse me, where can I find the ${simple}?`, ok: true }, { en: `I'm looking for ${simple}.`, ok: true }, { en: `Where ${simple}?`, ok: 'meh', why: `Clear! More natural: "Where can I find the ${simple}?"`, whyZh: '意思懂！更自然的問法：Where can I find …?' }],
    item: 'where_find', words: [id], prompt: { en: `Ask Oliver where the ${simple} are.`, zh: `問 Oliver ${w.zh}在哪裡。` },
  });
  const A = aisleOf(id);
  const n = NUMW[A.n];
  const next = A.items.filter((x) => x !== id)[0];
  const line = `${['eggs', 'coffee_beans', 'apple', 'banana', 'orange', 'tomato', 'carrot', 'onion'].includes(id) ? "They're" : "It's"} in aisle ${n}${next ? `, next to the ${VOCAB[next].plural || VOCAB[next].en}` : ''}.`;
  reveal?.();
  await c.say('oliver', line, `在第 ${A.n} 走道${next ? '，' + VOCAB[next].zh + '旁邊' : ''}。`);
  c.learn('its_in'); c.learn('aisle');
  return A;
}

// ---------------- 1. 明天的早餐（購物清單） ----------------
const BREAKFAST = [
  { id: 'apple', n: 2, label: 'Two apples 🍎' },
  { id: 'milk', n: 1, label: 'A bottle of milk 🥛' },
  { id: 'eggs', n: 1, label: 'Six eggs (one carton) 🥚' },
  { id: 'bread', n: 1, label: 'A loaf of bread 🍞' },
  { id: 'coffee_beans', n: 1, label: 'A bag of coffee beans ☕' },
];
defineMission({
  id: 'breakfast_list', scene: 'market', order: 1, level: 'A1', icon: '🛒',
  title: { en: 'Prepare Breakfast for Tomorrow', zh: '準備明天的早餐' },
  goal: { en: 'Buy everything on the shopping list.', zh: '照著英文購物清單買齊東西並結帳。' },
  skills: ['reading', 'vocabulary', 'daily'], domainSkills: ['daily'],
  reward: { xp: 40, coins: 20 }, card: { icon: '🛒', en: 'Smart Shopper', zh: '聰明購物卡' }, achievement: 'smart_shopper',
  async run(c) {
    const I = c.I;
    I.clearCart();
    const beans = I.hots.get('p_coffee_beans').obj; beans.visible = false;
    await c.buddy("Here's our shopping list for tomorrow's breakfast. Let's find everything!", '這是明天早餐的購物清單，我們把東西找齊吧！', 'happy');
    await c.sheet((b, done) => {
      b.append(el('h2', {}, '📝 Shopping List'), el('p', { class: 'sub' }, '購物清單（看貨架上方的走道標示 AISLE 1–4）'),
        el('div', { class: 'doc' }, ...BREAKFAST.map((x) => el('div', {}, '• ' + x.label.replace(/ [^\w)]+$/u, '')))),
        el('div', { class: 'doc', style: 'margin-top:8px' }, ...AISLES.map((A) => el('div', {}, el('b', {}, `Aisle ${A.n}: `), A.en))),
        el('div', { class: 'center-actions' }, el('button', { class: 'btn', onclick: () => done() }, "Let's shop! 🛒")));
    });
    let asked = false;
    for (;;) {
      const r = await collect(c, { who: 'buddy', en: 'Find the things on the list. Look at the aisle signs!', zh: '找到清單上的東西，看看走道標示！', list: BREAKFAST });
      if (r.done) break;
      const missing = BREAKFAST.find((x) => (r.basket[x.id] || 0) < x.n);
      await askWhere(c, missing.id, { reveal: () => { if (missing.id === 'coffee_beans') { beans.visible = true; asked = true; } } });
      await c.listenDo({ who: 'oliver', en: `It's in aisle ${NUMW[aisleOf(missing.id).n]}. Look at the sign.`, zh: '看走道上方的標示。', targets: 'aisle_' + aisleOf(missing.id).n, item: 'aisle', hideText: false, onRight: { text: 'Found the aisle!' } });
      I.flash('p_' + missing.id);
    }
    if (!asked) { /* 若玩家沒問就找到了（例如重玩），也算完成 */ }
    await c.buddy("That's everything! Let's go to the checkout.", '都買齊了！去結帳吧。', 'clap');
    await c.listenDo({ en: 'Push the cart to the checkout.', zh: '把推車推到結帳櫃台。', targets: 'checkout', item: 'checkout' });
    await c.say('oliver', 'Hi again! Did you find everything OK?', '又見面了！東西都有找到嗎？');
    await c.respondHere({
      answers: ['Yes, thank you!', 'Yes, I did. Thanks for your help!', 'Yes, thanks!'],
      need: [['yes', 'did', 'thank', 'thanks', 'everything']],
      options: [{ en: 'Yes, thanks for your help!', ok: true }, { en: 'Yes, I did. Thank you!', ok: true }, { en: 'No, thanks.', ok: false, why: 'You found everything! Say yes.', whyZh: '你都找到了，回答 Yes 吧！' }],
    });
    await c.say('oliver', 'Great. Oh, apples are on sale today — two for eighty cents!', '太好了。喔，今天蘋果特價，兩顆八十美分！');
    c.learn('on_sale');
    const total = 0.8 + 2 + 1.5 + 2.5 + 7;
    await c.ask('oliver', 'Do you need a bag?', '需要袋子嗎？', {
      answers: ['Yes, please.', 'No, thank you. I have one.', "No, thanks. I've got my own bag.", 'Yes, one bag, please.'],
      need: [['yes', 'no', 'please', 'thanks', 'thank']],
      options: [{ en: 'Yes, please.', ok: true }, { en: 'No, thank you. I have one.', ok: true }],
      words: ['bag'], polite: true,
    });
    await c.pay(total, { who: 'oliver', en: `That'll be ${sayMoney(total)}.`, zh: `總共 ${fmt(total)}。` });
    await c.say('oliver', pick(['Here is your receipt. Have a nice day!', "Here's your receipt. See you next time!"]), '這是您的收據，祝您有美好的一天！');
    c.learn('receipt');
    I.clearCart();
  },
});

// ---------------- 2. Oliver 的請求（聽數量與名稱，拿正確的東西） ----------------
const COUNTABLE = ['apple', 'banana', 'orange', 'tomato', 'carrot', 'onion'];
const UNIT_ITEMS = ['milk', 'cheese', 'juice', 'bread', 'water', 'yogurt'];
defineMission({
  id: 'olivers_request', scene: 'market', order: 2, level: 'A1', icon: '🍌',
  title: { en: "Oliver's Request", zh: 'Oliver 的請求（聽力）' },
  goal: { en: 'Listen to Oliver and bring the right things.', zh: '聽 Oliver 說的英文，拿正確的商品和數量。' },
  skills: ['listening', 'vocabulary', 'daily'], domainSkills: ['daily'],
  reward: { xp: 35, coins: 18 }, card: { icon: '🍌', en: 'Good Listener', zh: '好耳朵卡' },
  async run(c) {
    const I = c.I;
    await c.say('oliver', "Hey! I'm setting up a fruit display. Could you help me?", '嘿！我正在布置水果展示台，你可以幫我嗎？');
    await c.buddy("Listen carefully. Try not to read — just listen! You can replay with 🔊 or 🐢.", '仔細聽，盡量不要看字！可以按 🔊 或 🐢 重播。');
    const pool = SRS.pickWeak(COUNTABLE, 6);
    for (let k = 0; k < 3; k++) {
      I.clearCart();
      const a = pool[k * 2] || pick(COUNTABLE), b = k === 2 ? pick(UNIT_ITEMS) : (pool[k * 2 + 1] || pick(COUNTABLE));
      const na = 2 + Math.floor(Math.random() * 2), nb = k === 2 ? 1 : 1;
      const en = `${pick(['Please bring me', 'Could you bring me', 'Can you get me'])} ${plural(a, na)} and ${plural(b, nb)}${k === 0 ? '' : ', please'}.`;
      let ok = false;
      while (!ok) {
        const r = await collect(c, { who: 'oliver', en, zh: '（Oliver 的請求）', list: [{ id: a, n: na }, { id: b, n: nb }], hideText: true, ask: false, check: false, title: '🧺 What Oliver wants' });
        const bk = r.basket;
        ok = bk[a] === na && bk[b] === nb && Object.keys(bk).length === 2;
        if (!ok) {
          c.G.sound.gentle();
          const got = Object.entries(bk).map(([id, n]) => `${n} × ${VOCAB[id].en}`).join(', ') || 'nothing';
          await c.say('oliver', `Hmm, you brought: ${got}. Let me say it again.`, '嗯，數量或品項不太對，我再說一次。', { mood: 'think' });
          SRS.grade(a, false, { context: 'olivers_request', kind: 'listening' });
          c.G.recordMistake({ key: 'listen:' + a + b, kind: 'listening', text: en, note: '聽數量與品項' });
          c.result.total++;
          I.clearCart();
        } else { c.result.total++; c.result.ok++; SRS.grade(a, true, { context: 'olivers_request', kind: 'listening' }); SRS.grade(b, true, { context: 'olivers_request', kind: 'listening' }); practice(['listening'], true, 1); }
      }
      await c.say('oliver', pick(['Perfect, thank you!', 'Great, that\'s exactly right!', 'Thanks a lot!']), '完全正確，謝謝！');
    }
    I.clearCart();
    await c.say('oliver', "You're a big help! Here's a little something for you.", '你幫了大忙！這是給你的小禮物。');
  },
});

// ---------------- 3. 量詞、價格與結帳對話 ----------------
defineMission({
  id: 'quantities', scene: 'market', order: 3, level: 'A2', icon: '🏷️',
  title: { en: 'Quantities & Prices', zh: '量詞、價格與結帳' },
  goal: { en: 'Use "a bottle of", ask prices, read the sale sign and pay.', zh: '學會量詞、問價錢、看懂特價並結帳。' },
  skills: ['grammar', 'reading', 'daily'], domainSkills: ['daily'],
  reward: { xp: 35, coins: 18 }, card: { icon: '🏷️', en: 'Price Checker', zh: '精打細算卡' },
  async run(c) {
    const I = c.I;
    I.clearCart();
    await c.buddy("Some food can't be counted, like milk or rice. We use words like bottle, loaf and bag.", '有些食物不能直接數，例如牛奶、米。我們會用 bottle、loaf、bag 這些量詞。', 'think');
    const Q = [
      { id: 'bread', unit: 'loaf', wrong: ['bottle', 'cup'] },
      { id: 'milk', unit: 'bottle', wrong: ['loaf', 'head'] },
      { id: 'rice', unit: 'bag', wrong: ['loaf', 'cup'] },
      { id: 'lettuce', unit: 'head', wrong: ['bottle', 'bag'] },
      { id: 'yogurt', unit: 'cup', wrong: ['loaf', 'head'] },
    ];
    for (const q of SRS.pickWeak(Q.map((x) => x.id), 3).map((id) => Q.find((x) => x.id === id))) {
      await c.choose('buddy', `a ___ of ${VOCAB[q.id].en}`, `一___${VOCAB[q.id].zh}`, [{ en: q.unit, ok: true }, ...q.wrong.map((w) => ({ en: w, why: `We say "${UNITS[q.id][0]}".`, whyZh: `英文說 ${UNITS[q.id][0]}。` }))], { skills: ['grammar', 'vocabulary'], item: q.id, kind: 'quantity' });
    }
    await c.choose('buddy', 'How ___ apples do you need?', '你需要幾顆蘋果？', [{ en: 'many', ok: true }, { en: 'much', why: 'Apples can be counted → "how many".', whyZh: '蘋果可以數 → how many。' }], { skills: ['grammar'] });
    await c.choose('buddy', 'How ___ milk do you need?', '你需要多少牛奶？', [{ en: 'much', ok: true }, { en: 'many', why: 'Milk can\'t be counted → "how much".', whyZh: '牛奶不能數 → how much。' }], { skills: ['grammar'] });
    await c.listenDo({ en: 'There is a big yellow sale sign. Tap it.', zh: '有一個黃色的大特價牌，點它。', targets: 'sale', item: 'sale' });
    await c.choose('buddy', 'Read the sign. How much are four apples today?', '看看標示，今天四顆蘋果多少錢？', [
      { en: '$1.60', ok: true }, { en: '$0.80', why: '$0.80 is for TWO apples.', whyZh: '$0.80 是兩顆的價錢喔。' }, { en: '$2.00', why: 'That\'s the normal price. Look at the sale!', whyZh: '那是原價，看看特價！' },
    ], { skills: ['reading'], item: 'sale' });
    await c.listenDo({ en: 'Get the cheese for me, please. It\'s in the dairy aisle.', zh: '幫我拿起司，在乳製品走道。', targets: 'p_cheese', item: 'cheese' });
    I.addToCart('cheese');
    await c.buddy("There's no price on the cheese. Let's ask Oliver!", '起司上看不清楚價格，去問 Oliver 吧！');
    await c.listenDo({ en: 'Go to the checkout and talk to Oliver.', zh: '到結帳櫃台跟 Oliver 說話。', targets: ['checkout', 'npc:oliver'], hideText: false });
    await c.ask('oliver', 'Hi there!', '你好！', {
      answers: ['How much is the cheese?', 'Excuse me, how much is this cheese?', 'How much does the cheese cost?', 'What is the price of the cheese?'],
      need: [['much', 'price', 'cost'], ['cheese', 'this', 'it']],
      options: [{ en: 'How much is the cheese?', ok: true }, { en: 'How many is the cheese?', ok: 'meh', why: 'For prices we say "How much".', whyZh: '問價錢要用 How much。' }, { en: 'Where is the cheese?', ok: false, why: 'You want the price, not the place.', whyZh: '你想問的是價錢，不是位置。' }],
      rules: [{ test: /\bhow many (is|does)\b/, kind: 'grammar', tip: 'Prices: "How much is…?"', tipZh: '問價錢用 How much is…?' }],
      item: 'how_much', words: ['price'],
    });
    await c.say('oliver', "It's four dollars.", '四美元。');
    await c.ask('oliver', 'Will that be cash or card?', '付現還是刷卡？', {
      answers: ['Cash, please.', 'Card, please.', "I'll pay by card.", "I'll pay in cash."],
      need: [['cash', 'card']],
      options: [{ en: 'Cash, please.', ok: true }, { en: "I'll pay by card.", ok: true }, { en: 'Yes.', ok: false, why: 'He asked "cash OR card" — choose one.', whyZh: '他問付現還是刷卡，要選一個。' }],
      polite: true,
    }).then(async (r) => {
      const card = /card/i.test(r.text || '');
      if (card) { await c.say('oliver', "That's four dollars. Please tap your card here.", '四美元，請在這裡感應卡片。'); c.G.sound.register(); }
      else await c.pay(4, { who: 'oliver', en: "That's four dollars, please.", zh: '四美元。' });
    });
    await c.say('oliver', 'Thank you! Have a good one!', '謝謝！祝你順心！');
    I.clearCart();
  },
});
