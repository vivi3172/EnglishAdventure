// Golden Crust Bakery 任務：Fresh Bread／Birthday Cake Order／Bakery Helper（介系詞）
import { defineMission, pick, fmt, sayMoney } from './engine.js';
import { el } from '../engine/ui.js';
import { BAKERY_ITEMS } from '../interiors/bakery.js';
import * as SRS from '../learn/srs.js';
import { practice } from '../learn/progress.js';

const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
const nameOf = (k, n) => (n === 1 ? (k === 'pie' ? 'a slice of apple pie' : k === 'loaf' ? 'a loaf of bread' : 'a ' + BAKERY_ITEMS[k].en) : `${NUMW[n]} ${BAKERY_ITEMS[k].plural}`);

// 在展示櫃點選要買的東西（夾到托盤上）
function pickFromCase(c, { who = 'ben', en, zh, want, hideText = false }) {
  const { G, ui } = c;
  return new Promise((resolve) => {
    const got = {};
    G.__collect = { list: Object.entries(want).map(([id, n]) => ({ id, n })), check: true, prefix: '' };
    const render = (msg) => {
      ui.showLine({ who, en, zh, hideText, speak: !render.spoken }); render.spoken = true;
      const b = ui.body(); b.innerHTML = '';
      const rows = el('div', { class: 'cart-list' });
      for (const [k, n] of Object.entries(want)) {
        const h = got[k] || 0;
        rows.append(el('div', { class: 'list-row' + (h >= n ? ' done' : '') }, el('span', {}, (h >= n ? '✅ ' : '⬜ ') + (ui.textHidden ? '???' : nameOf(k, n))), el('b', {}, `${h}/${n}`)));
      }
      b.append(el('div', { class: 'prompt' }, '🥐 Your tray 你的托盤', el('small', {}, 'Tap the bread in the glass case. 點玻璃櫃裡的麵包')), rows);
      if (msg) b.append(msg);
      b.append(el('div', { class: 'row-actions' }, el('button', { class: 'btn ghost', onclick: () => { for (const k in got) delete got[k]; render(); } }, '↺ Start over')));
    };
    G.clickHandler = (id) => {
      if (!BAKERY_ITEMS[id]) return false;
      if (!want[id] || (got[id] || 0) >= want[id]) {
        G.sound.gentle();
        G.recordMistake({ key: 'bakery:' + Object.keys(want).join(','), kind: 'vocabulary', text: Object.keys(want).map((k) => nameOf(k, want[k])).join(', '), note: '拿錯：' + BAKERY_ITEMS[id].en });
        render(el('div', { class: 'feedback bad' }, want[id] ? `You have enough ${BAKERY_ITEMS[id].plural}.` : `That's ${nameOf(id, 1)}. Not on your list.`, el('span', { class: 'zh' }, want[id] ? '這個已經夠了。' : `那是${BAKERY_ITEMS[id].zh}，不在清單上。`)));
        return true;
      }
      got[id] = (got[id] || 0) + 1;
      c.learn(id === 'pie' ? 'pie' : id); G.sound.pop(); c.I.flash(id);
      if (Object.entries(want).every(([k, n]) => (got[k] || 0) >= n)) { G.clickHandler = null; G.sound.good(); render(); setTimeout(() => resolve(got), 400); return true; }
      render(); return true;
    };
    render();
  });
}

// ---------------- 1. Fresh Bread（A1：點麵包、數量、付款） ----------------
defineMission({
  id: 'fresh_bread', scene: 'bakery', order: 1, level: 'A1', icon: '🥐',
  title: { en: 'Fresh Bread', zh: '買新鮮麵包' },
  goal: { en: 'Order bread and pastries, then pay.', zh: '用英文點麵包和點心，然後付款。' },
  skills: ['vocabulary', 'speaking', 'daily'], domainSkills: ['daily'],
  reward: { xp: 35, coins: 18 }, card: { icon: '🥐', en: 'Bread Lover', zh: '麵包控卡' },
  async run(c) {
    const I = c.I;
    I.bake();
    await c.say('ben', pick(["Good morning! Everything just came out of the oven.", "Hi there! The bread is still warm — it's fresh from the oven."]), '早安！麵包剛出爐。');
    c.learn('oven'); c.learn('fresh');
    await c.buddy("Let's look around first. Tap the bread in the glass case to learn the names.", '先看看四周，點玻璃櫃裡的麵包認識名稱。');
    for (const k of ['loaf', 'croissant', 'bagel']) {
      await c.listenDo({ who: 'buddy', en: `Find the ${BAKERY_ITEMS[k].en === 'loaf of bread' ? 'loaf of bread' : BAKERY_ITEMS[k].en}.`, zh: `找到${BAKERY_ITEMS[k].zh}。`, targets: k, item: k });
    }
    await c.ask('ben', 'What can I get for you today?', '今天想買什麼？', {
      answers: ["I'd like a loaf of bread and two croissants, please.", 'Can I have a loaf of bread and two croissants, please?', 'A loaf of bread and two croissants, please.', "I'll have a loaf of bread and two croissants."],
      need: [['loaf', 'bread'], ['croissant', 'croissants']],
      polite: true,
      options: [{ en: "I'd like a loaf of bread and two croissants, please.", ok: true }, { en: 'Can I have a loaf of bread and two croissants?', ok: true }, { en: 'Bread. Two croissant.', ok: 'meh', why: 'Clear! Try: "a loaf of bread and two croissants, please."', whyZh: '意思懂了！兩個以上要加 s：two croissants，並用 a loaf of bread。' }],
      rules: [{ test: /\btwo croissant\b/, kind: 'grammar', tip: 'Two or more → add -s: two croissants.', tipZh: '兩個以上要加 s：two croissants。' }],
      item: 'id_like', words: ['loaf', 'croissant'], prompt: { en: 'Order a loaf of bread and two croissants.', zh: '點一條吐司和兩個可頌。' },
    });
    await pickFromCase(c, { en: 'Sure! Please use the tongs and put them on your tray.', zh: '好的！請用夾子把它們夾到托盤上。', want: { loaf: 1, croissant: 2 } });
    c.learn('tongs'); c.learn('tray');
    const extra = pick(['cookie', 'cupcake', 'bagel']);
    await c.say('ben', `Anything else? The ${BAKERY_ITEMS[extra].plural} are really good today.`, `還需要別的嗎？今天的${BAKERY_ITEMS[extra].zh}很好吃。`);
    const r = await c.respondHere({
      answers: ["That's all, thank you.", `Sure, one ${BAKERY_ITEMS[extra].en}, please.`, "No, thanks. That's all.", `Yes, I'll take one ${BAKERY_ITEMS[extra].en}.`],
      need: [['all', 'no', 'yes', 'sure', 'one', 'take', 'please', 'thanks']],
      options: [{ en: "That's all, thank you.", ok: true }, { en: `Sure, one ${BAKERY_ITEMS[extra].en}, please.`, ok: true }],
      item: 'thats_all',
    });
    const more = !/that's all|no\b/i.test(r.text || '') && /one|yes|sure|take/i.test(r.text || '');
    if (more) await pickFromCase(c, { en: `One ${BAKERY_ITEMS[extra].en}. Here you go — tap it!`, zh: '一個，點它放到托盤。', want: { [extra]: 1 } });
    const kinds = ['loaf', 'croissant', ...(more ? [extra] : [])];
    const total = 3.5 + 2 * 2.25 + (more ? BAKERY_ITEMS[extra].price : 0);
    await c.ask('ben', 'For here or to go?', '內用還是外帶？', {
      answers: ['To go, please.', 'For here, please.', "It's to go."],
      need: [['go', 'here']], options: [{ en: 'To go, please.', ok: true }, { en: 'For here, please.', ok: true }], item: 'to_go',
    });
    await I.handBag(kinds);
    c.learn('paper_bag');
    await c.pay(total, { who: 'ben', en: `That comes to ${sayMoney(total)}.`, zh: `總共 ${fmt(total)}。` });
    await c.say('ben', pick(['Enjoy your bread! See you tomorrow.', 'Thanks! Have a lovely day.']), '好好享用！明天見。');
  },
});

// ---------------- 2. Birthday Cake Order（A2：訂蛋糕表單、日期、口味） ----------------
const FLAVORS = ['chocolate', 'strawberry', 'lemon'];
defineMission({
  id: 'cake_order', scene: 'bakery', order: 2, level: 'A2', icon: '🎂',
  title: { en: 'A Birthday Cake for Sam', zh: '幫 Sam 訂生日蛋糕' },
  goal: { en: 'Order a birthday cake: flavor, size, message and pick-up day.', zh: '訂生日蛋糕：口味、尺寸、卡片文字、取貨日期。' },
  skills: ['speaking', 'reading', 'writing', 'daily'], domainSkills: ['daily'],
  reward: { xp: 40, coins: 22 }, card: { icon: '🎂', en: 'Party Planner', zh: '派對策劃卡' },
  async run(c) {
    const flavor = pick(FLAVORS);
    await c.buddy(`Sam's birthday is on Saturday! Sam loves ${flavor}. Let's order a cake.`, `Sam 星期六生日！Sam 很喜歡${{ chocolate: '巧克力', strawberry: '草莓', lemon: '檸檬' }[flavor]}口味，我們去訂蛋糕吧。`, 'happy');
    await c.listenDo({ en: 'Read the sign about birthday cakes.', zh: '看看生日蛋糕的告示牌。', targets: ['order_sign', 'birthday_cake'], item: 'birthday_cake' });
    await c.choose('buddy', 'The sign says "Order 2 days ahead." Today is Thursday. Can we get the cake on Saturday?', '告示寫「請提前兩天訂」。今天星期四，星期六拿得到嗎？', [
      { en: 'Yes — Saturday is two days from Thursday.', ok: true },
      { en: 'No — we need to order a week ahead.', why: 'The sign says 2 days ahead.', whyZh: '告示寫的是提前兩天。' },
    ], { skills: ['reading'] });
    await c.ask('ben', 'Hi again! How can I help?', '又見面了，需要什麼？', {
      answers: ["I'd like to order a birthday cake, please.", 'Can I order a birthday cake?', "I'd like to order a cake for Saturday.", 'Could I order a birthday cake for my friend?'],
      need: [['order', 'like', 'want', 'could', 'can'], ['cake']], polite: true,
      options: [{ en: "I'd like to order a birthday cake, please.", ok: true }, { en: 'I want cake.', ok: 'meh', why: 'Clear! More polite: "I\'d like to order a birthday cake."', whyZh: '意思懂！更禮貌：I\'d like to order a birthday cake.' }],
      item: 'id_like', words: ['birthday_cake'],
    });
    await c.ask('ben', 'Of course! What flavor would you like? We have chocolate, strawberry and lemon.', '當然！想要什麼口味？有巧克力、草莓和檸檬。', {
      answers: [`${flavor[0].toUpperCase() + flavor.slice(1)}, please.`, `I'd like ${flavor}, please.`, `${flavor}, please. It's my friend's favorite.`],
      need: [[flavor]],
      options: FLAVORS.map((f) => (f === flavor ? { en: `${f[0].toUpperCase() + f.slice(1)}, please. It's Sam's favorite.`, ok: true } : { en: `${f[0].toUpperCase() + f.slice(1)}, please.`, ok: false, why: `Sam loves ${flavor}!`, whyZh: 'Sam 喜歡的是另一個口味喔！' })),
      wrongMeaning: FLAVORS.filter((f) => f !== flavor).map((f) => ({ has: [f], tip: `Sam loves ${flavor}, not ${f}!`, tipZh: 'Sam 喜歡的是另一個口味喔！' })),
      item: 'would_you_like',
    });
    await c.ask('ben', 'How many people is it for?', '大約幾個人吃？', {
      answers: ["It's for eight people.", 'For eight people.', 'About eight people.', 'Eight people.'],
      need: [['eight', '8']],
      options: [{ en: "It's for eight people.", ok: true }, { en: "It's for eighty people.", ok: false, why: 'Eight (8), not eighty (80)!', whyZh: 'eight 是 8，eighty 是 80 喔！' }],
      prompt: { en: 'The party is for 8 people.', zh: '派對有 8 個人。' },
    });
    await c.say('ben', 'Then a medium cake is perfect. Could you fill out this order form?', '那中型蛋糕剛好。可以幫我填這張訂單嗎？');
    c.learn('fill_out');
    const res = await c.write({
      title: { en: 'Cake order form', zh: '蛋糕訂購單' },
      intro: el('div', { class: 'doc' }, el('b', {}, 'GOLDEN CRUST · Cake Order'), el('div', {}, 'Write: Name / Flavor / Size / Message on the cake / Pick-up day'), el('div', { class: 'zh' }, '填寫：姓名、口味、尺寸、蛋糕上的字、取貨日')),
      model: `Name: ${c.state.nickname || 'Alex'}\nFlavor: ${flavor}\nSize: medium\nMessage: Happy Birthday, Sam!\nPick-up day: Saturday morning`,
      starter: 'Name: \nFlavor: \nSize: \nMessage: \nPick-up day: ',
      checks: [
        { en: `Flavor: ${flavor}`, zh: '口味正確', test: (t) => new RegExp('flavou?r:.*' + flavor, 'i').test(t) },
        { en: 'Size: medium', zh: '尺寸：medium', test: (t) => /size:.*medium/i.test(t) },
        { en: 'Message has "Happy Birthday"', zh: '卡片寫上 Happy Birthday', test: (t) => /happy birthday/i.test(t) },
        { en: 'Pick-up day: Saturday', zh: '取貨日：Saturday', test: (t) => /pick.?up.*saturday/i.test(t) },
      ],
      hints: ['Happy Birthday, Sam!', 'medium', 'Saturday morning', flavor],
    });
    c.result.total++; if (res?.complete) c.result.ok++;
    await c.say('ben', "Perfect. So that's a medium " + flavor + ' cake, "Happy Birthday, Sam!", ready on Saturday morning.', '好的，中型蛋糕，寫「生日快樂 Sam」，星期六早上取。');
    await c.ask('ben', 'What time will you pick it up?', '你幾點來拿？', {
      answers: ["I'll pick it up at ten.", "I'll pick it up at 10 a.m.", 'At ten in the morning.', "Around ten o'clock."],
      need: [['ten', '10', 'nine', '9', 'eleven', '11', 'o\'clock', 'morning', 'at']],
      options: [{ en: "I'll pick it up at ten.", ok: true }, { en: 'I pick up it at ten.', ok: 'meh', why: 'With "it": pick it up (not pick up it).', whyZh: '代名詞要放中間：pick it up。' }],
      rules: [{ test: /\bpick up it\b/, kind: 'grammar', tip: 'Pronoun in the middle: pick it up.', tipZh: '代名詞放中間：pick it up。' }],
      item: 'pick_up',
    });
    await c.pay(10, { who: 'ben', en: 'You can pay a ten-dollar deposit today.', zh: '今天先付十美元訂金。' });
    await c.say('ben', "Thank you! Sam is lucky to have a friend like you.", '謝謝！Sam 有你這個朋友真幸運。');
    c.G.state.flags = c.G.state.flags || {}; c.G.state.flags.cakeOrdered = true;
  },
});

// ---------------- 3. Bakery Helper（A2：介系詞，把點心放到架上指定位置） ----------------
const ROWS = ['top', 'middle', 'bottom'], COLS = ['left', 'middle', 'right'];
defineMission({
  id: 'bakery_helper', scene: 'bakery', order: 3, level: 'A2', icon: '🧺',
  title: { en: "Ben's Helper", zh: '麵包店小幫手（介系詞）' },
  goal: { en: 'Listen and put the bakery items in the right place.', zh: '聽 Ben 的英文指示，把點心放到架上正確位置。' },
  skills: ['listening', 'grammar', 'daily'], domainSkills: ['daily'],
  reward: { xp: 38, coins: 20 }, card: { icon: '🧺', en: 'Shelf Master', zh: '上架達人卡' },
  async run(c) {
    const I = c.I;
    I.resetShelf();
    await c.say('ben', "Oh no, I'm so busy this morning! Could you help me put the new bread on the shelf?", '今天早上好忙！你可以幫我把新麵包放上架嗎？');
    await c.buddy('Listen for: on the top shelf, on the bottom shelf, on the left, on the right, next to, between.', '注意聽：最上層、最下層、左邊、右邊、旁邊、中間。', 'think');
    c.learn('top_shelf'); c.learn('prepositions');
    const tasks = [];
    const used = new Set(Object.values(I.slots).filter((s) => s.item).map((s) => Object.keys(I.slots).find((k) => I.slots[k] === s)));
    const free = () => Object.keys(I.slots).filter((k) => !used.has(k) && !I.slots[k].item);
    const kinds = ['baguette', 'cupcake', 'pie', 'cookie'];
    // 第一、二題：位置（層 + 左右）
    for (const k of kinds.slice(0, 2)) {
      const id = pick(free()); used.add(id);
      const S = I.slots[id];
      tasks.push({ kind: k, id, en: `Put the ${BAKERY_ITEMS[k].plural.replace('slices of apple pie', 'apple pie')} on the ${S.row} shelf, on the ${S.col === 'middle' ? 'middle' : S.col}.`.replace('on the middle.', 'in the middle.') });
    }
    // 第三題：next to 已有的東西
    {
      const nb = Object.entries(I.slots).filter(([sid, s]) => s.item && Object.keys(I.slots).some((o) => I.slots[o].row === s.row && Math.abs(COLS.indexOf(I.slots[o].col) - COLS.indexOf(s.col)) === 1 && !I.slots[o].item && !used.has(o)));
      const [sid, s] = pick(nb);
      const targets = Object.keys(I.slots).filter((o) => I.slots[o].row === s.row && Math.abs(COLS.indexOf(I.slots[o].col) - COLS.indexOf(s.col)) === 1 && !I.slots[o].item && !used.has(o));
      targets.forEach((t) => used.add(t));
      tasks.push({ kind: kinds[2], id: targets, en: `Put the apple pie next to the ${BAKERY_ITEMS[s.item].plural.replace('loaves of bread', 'bread')}.`, ref: sid });
    }
    // 第四題：between
    for (const r of ROWS) {
      const L = I.slots[`slot_${r}_left`], M = I.slots[`slot_${r}_middle`], R = I.slots[`slot_${r}_right`];
      if (L.item && R.item && !M.item && !used.has(`slot_${r}_middle`)) { tasks.push({ kind: kinds[3], id: `slot_${r}_middle`, en: `Put the cookies between the ${BAKERY_ITEMS[L.item].plural.replace('loaves of bread', 'bread')} and the ${BAKERY_ITEMS[R.item].plural.replace('loaves of bread', 'bread')}.` }); break; }
    }
    if (tasks.length < 4) { const id = pick(free()); tasks.push({ kind: kinds[3], id, en: `Put the cookies on the ${I.slots[id].row} shelf, ${I.slots[id].col === 'middle' ? 'in the middle' : 'on the ' + I.slots[id].col}.` }); }
    for (const t of tasks) {
      I.setStage([t.kind]);
      await c.listenDo({ who: 'ben', en: `First, pick up the ${BAKERY_ITEMS[t.kind].plural.replace('slices of apple pie', 'apple pie')} from the worktable.`, zh: '先從工作台拿起點心。', targets: 'stage_' + t.kind, item: t.kind, hideText: false });
      I.takeStage(t.kind);
      const ok = [].concat(t.id);
      const r = await c.listenDo({
        who: 'ben', en: t.en, zh: '（聽位置）', targets: ok, item: 'prepositions',
        wrong: (id) => (I.slots[id] ? (I.slots[id].item ? 'Something is already there. Listen again!' : `That's the ${I.slots[id].row} shelf, on the ${I.slots[id].col}. Listen again!`) : null),
      });
      I.putOnSlot(t.kind, r.id);
      c.G.sound.pop();
    }
    await c.say('ben', "Wow, the shelf looks great! Thank you so much.", '哇，架子看起來好棒！太感謝了。');
    await c.choose('ben', 'Quick question: where are the bagels?', '考考你：貝果在哪裡？', [
      { en: 'On the middle shelf, on the left.', ok: true },
      { en: 'On the top shelf, on the right.', why: 'Look again — the bagels are on the middle shelf.', whyZh: '再看一下，貝果在中間那層。' },
      { en: 'Under the oven.', why: 'They are on the shelf.', whyZh: '它們在架子上喔。' },
    ], { skills: ['grammar'], item: 'prepositions' });
    await c.say('ben', 'Here, take a warm croissant. You earned it!', '拿個熱可頌吧，這是你應得的！');
    practice(['grammar'], true, 1);
  },
});
