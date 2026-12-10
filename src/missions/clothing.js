// Thread & Co. 任務：Rainy Day／The Right Size／Exchange or Refund
import { defineMission, pick, fmt, sayMoney } from './engine.js';
import { el } from '../engine/ui.js';
import { CLOTHES } from '../interiors/clothing.js';
import * as SRS from '../learn/srs.js';

const art = (w) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;

// ---------------- 1. Rainy Day（A1：顏色＋衣物，聽指令拿東西） ----------------
defineMission({
  id: 'rainy_day', scene: 'clothing', order: 1, level: 'A1', icon: '☔',
  title: { en: 'Rainy Day', zh: '下雨天要買雨具' },
  goal: { en: 'Find the right umbrella and raincoat by color.', zh: '聽顏色和物品名稱，找到正確的雨傘和雨衣。' },
  skills: ['listening', 'vocabulary', 'daily'], domainSkills: ['daily'],
  reward: { xp: 35, coins: 18 }, card: { icon: '☔', en: 'Rain Ready', zh: '雨天準備卡' },
  async run(c) {
    const I = c.I;
    await c.buddy("It's raining a lot this week. Don't forget your umbrella! Let's buy rain gear.", '這週雨下很多，別忘了帶傘！我們來買雨具吧。');
    c.learn('raincoat'); c.learn('umbrella');
    await c.say('chloe', pick(["Hi, welcome to Thread & Co.! Terrible weather today, isn't it?", 'Hello! Come in, come in — it\'s pouring outside!']), '歡迎光臨！今天天氣真糟，對吧？');
    await c.respondHere({
      answers: ["Yes, it's raining a lot.", 'Yes! I need an umbrella.', "Yes, it's really wet outside.", 'It really is!'],
      need: [['yes', 'raining', 'rain', 'is', 'wet', 'umbrella']],
      options: [{ en: "Yes, it's raining a lot.", ok: true }, { en: 'Yes, I need an umbrella.', ok: true }, { en: "No, it's sunny.", ok: false, why: "Look outside — it's raining!", whyZh: '外面在下雨喔！' }],
    });
    const uCol = pick(CLOTHES.umbrella.colors), rCol = pick(CLOTHES.raincoat.colors);
    await c.buddy('Now listen. Which ones do we want? Try without reading!', '現在仔細聽，要哪一把、哪一件？試著不看字！', 'think');
    await c.listenDo({ who: 'buddy', en: `Let's get ${art(uCol)} umbrella.`, zh: '（聽顏色）', targets: `umbrella_${uCol}`, item: uCol, wrong: (id) => (id.startsWith('umbrella_') ? `That's ${art(id.split('_')[1])} umbrella. Listen for the color!` : null) });
    c.learn(uCol);
    await c.listenDo({ who: 'buddy', en: `And ${art(rCol)} raincoat, please.`, zh: '（聽顏色）', targets: `raincoat_${rCol}`, item: rCol, wrong: (id) => (id.startsWith('raincoat_') ? `That's ${art(id.split('_')[1])} raincoat. Listen again!` : null) });
    c.learn(rCol);
    I.showOnCounter([['umbrella', uCol], ['raincoat', rCol]]);
    await c.listenDo({ en: 'Take them to the counter.', zh: '拿到櫃台。', targets: ['counter_c', 'cash_register', 'npc:chloe'], hideText: false });
    await c.say('chloe', `Great choices! ${art(uCol)[0].toUpperCase() + art(uCol).slice(1)} umbrella and ${art(rCol)} raincoat.`, '好選擇！');
    await c.ask('chloe', 'Would you like to wear the raincoat now?', '要現在就穿上雨衣嗎？', {
      answers: ['Yes, please. It\'s raining.', 'Yes, I\'ll wear it now.', 'No, thanks. A bag is fine.', 'Yes, please!'],
      need: [['yes', 'no', 'please', 'thanks', 'wear']], options: [{ en: "Yes, please. I'll wear it now.", ok: true }, { en: 'No, thanks. A bag is fine.', ok: true }], polite: true,
    });
    const total = CLOTHES.umbrella.price + CLOTHES.raincoat.price;
    await c.pay(total, { who: 'chloe', en: `The umbrella is twelve dollars and the raincoat is twenty-five. That's ${sayMoney(total)}.`, zh: `雨傘 12 元，雨衣 25 元，共 ${fmt(total)}。` });
    await c.say('chloe', 'Stay dry out there!', '別淋濕囉！');
    I.showOnCounter([]);
  },
});

// ---------------- 2. The Right Size（A2：尺寸、試穿、換大一號、打折） ----------------
defineMission({
  id: 'right_size', scene: 'clothing', order: 2, level: 'A2', icon: '👕',
  title: { en: 'The Right Size', zh: '找到合適的尺寸' },
  goal: { en: 'Choose a T-shirt, try it on, ask for another size and read the sale sign.', zh: '挑 T 恤、試穿、換尺寸，並看懂折扣標示。' },
  skills: ['speaking', 'reading', 'daily'], domainSkills: ['daily'],
  reward: { xp: 40, coins: 22 }, card: { icon: '👕', en: 'Perfect Fit', zh: '剛剛好卡' },
  async run(c) {
    const I = c.I;
    const col = pick(['blue', 'green', 'red', 'white']);
    await c.say('chloe', 'Hi! Are you looking for anything special today?', '嗨！今天在找什麼嗎？');
    await c.respondHere({
      answers: ["I'm looking for a T-shirt.", "Yes, I'm looking for a T-shirt.", "I'd like a T-shirt, please.", 'Do you have T-shirts?'],
      need: [['t-shirt', 'tshirt', 'shirt', 't shirt']],
      options: [{ en: "I'm looking for a T-shirt.", ok: true }, { en: 'I look for T-shirt.', ok: 'meh', why: 'Now → "I\'m looking for a T-shirt."', whyZh: '正在找 → I\'m looking for a T-shirt.' }],
      item: 'looking_for', words: ['t_shirt'],
    });
    await c.say('chloe', `They're on the rack on the left. We have red, blue, green, white and black.`, 'T 恤在左邊的衣架，有紅、藍、綠、白、黑。');
    await c.listenDo({ who: 'buddy', en: `Pick ${art(col)} T-shirt.`, zh: '（聽顏色）', targets: `t_shirt_${col}`, item: col, wrong: (id) => (id.startsWith('t_shirt_') ? `That one is ${id.split('_')[2]}. Listen again!` : null) });
    // 尺寸：之前在咖啡廳學過 medium → 這裡再用一次（間隔複習）
    await c.ask('chloe', 'What size are you?', '你穿什麼尺寸？', {
      answers: ["I'm a medium.", 'Medium, please.', 'I usually wear a medium.', 'A medium, please.'],
      need: [['medium']],
      options: [{ en: "I'm a medium.", ok: true }, { en: 'I usually wear a medium.', ok: true }, { en: "I'm a tall.", ok: false, why: 'Sizes: small, medium, large.', whyZh: '尺寸是 small、medium、large。' }],
      prompt: { en: 'You usually wear M (medium).', zh: '你通常穿 M（中號）。' },
      item: 'size', words: ['size'], grade: ['medium'],
    });
    await c.ask('chloe', 'Here you go. Would you like to try it on?', '給你，要試穿嗎？', {
      answers: ['Yes, please. Where is the fitting room?', 'Yes. Where can I try it on?', 'Sure! Where is the fitting room?'],
      need: [['fitting', 'try', 'room', 'yes']],
      options: [{ en: 'Yes, please. Where is the fitting room?', ok: true }, { en: 'Yes. Where can I try it on?', ok: true }],
      item: 'try_on', words: ['fitting_room'],
    });
    await c.say('chloe', "It's over there, next to the mirror.", '在那邊，鏡子旁邊。');
    await c.listenDo({ en: 'Go into the fitting room.', zh: '走進試衣間。', targets: 'fitting_room', item: 'fitting_room' });
    await c.wait(700);
    await c.buddy("Hmm... it's too small! The sleeves are too short.", '嗯…太小了！袖子太短。', 'think');
    c.learn('too_small');
    I.toggleCurtain(false);
    await c.ask('chloe', 'How does it fit?', '穿起來合身嗎？', {
      answers: ["It's too small. Do you have this in a large?", 'It\'s a little small. Do you have a large?', 'Too small. Can I try a large?', 'Do you have this in a bigger size?'],
      need: [['small', 'large', 'bigger', 'big']],
      options: [{ en: "It's too small. Do you have this in a large?", ok: true }, { en: 'It is very small. Give me large.', ok: 'meh', why: 'Clear, but polite is better: "Do you have this in a large?"', whyZh: '意思懂，但更禮貌：Do you have this in a large?' }, { en: "It's too big.", ok: false, why: 'Buddy said it was too SMALL.', whyZh: 'Buddy 說太「小」了。' }],
      rules: [{ test: /\bgive me\b/, kind: 'tone', tip: '"Give me…" can sound rude in shops. Try "Do you have…?" or "Could I have…?"', tipZh: '在店裡說 Give me 有點不禮貌，可以用 Do you have…? 或 Could I have…?' }],
      item: 'do_you_have', polite: true,
    });
    await c.say('chloe', "Sure, here's a large. Let me know how it fits.", '好，這是 L 號，穿穿看。');
    await c.listenDo({ en: 'Try on the large one in the fitting room.', zh: '到試衣間試穿 L 號。', targets: 'fitting_room' });
    await c.wait(600);
    I.toggleCurtain(false);
    await c.ask('chloe', 'How is it?', '如何？', {
      answers: ['It fits perfectly. I\'ll take it.', "It's perfect! I'll take it.", 'It fits well. I\'ll take it, please.'],
      need: [['fit', 'fits', 'perfect', 'good', 'great', 'take']],
      options: [{ en: "It fits perfectly. I'll take it.", ok: true }, { en: "It's perfect! I'll take it.", ok: true }],
    });
    await c.say('chloe', "Great! Oh, and don't miss our sale today.", '太好了！另外別錯過今天的特價喔。');
    await c.listenDo({ en: 'Read the sale sign.', zh: '看特價標示。', targets: 'sale_sign', item: 'discount' });
    await c.choose('buddy', 'A jacket is $45. With the sale, how much is it?', '外套原價 $45，打折後多少？', [
      { en: '$36', ok: true }, { en: '$25', why: '20% of $45 is $9. $45 − $9 = $36.', whyZh: '45 的 20% 是 9，45 − 9 = 36。' }, { en: '$45', why: 'Jackets are 20% off today!', whyZh: '外套今天打八折喔！' },
    ], { skills: ['reading'], item: 'discount' });
    await c.choose('buddy', 'Is the T-shirt on sale too?', 'T 恤也有打折嗎？', [
      { en: 'No — the sale is only for jackets.', ok: true }, { en: 'Yes, everything is 20% off.', why: 'The sign says "all jackets".', whyZh: '標示寫的是「所有外套」。' },
    ], { skills: ['reading'] });
    I.showOnCounter([['t_shirt', col]]);
    await c.pay(15, { who: 'chloe', en: "That's fifteen dollars for the T-shirt.", zh: 'T 恤 15 元。' });
    await c.say('chloe', 'Thank you! Keep the receipt in case you need to exchange it.', '謝謝！收據留著，萬一要換貨。');
    c.learn('receipt');
    I.showOnCounter([]);
  },
});

// ---------------- 3. Exchange or Refund（B1：問題說明、退換貨政策） ----------------
defineMission({
  id: 'exchange', scene: 'clothing', order: 3, level: 'B1', icon: '🧥',
  title: { en: 'Exchange or Refund?', zh: '換貨還是退款？' },
  goal: { en: 'Explain a problem with a jacket and solve it politely.', zh: '說明外套的問題，有禮貌地辦理換貨或退款。' },
  skills: ['speaking', 'reading', 'daily'], domainSkills: ['daily'],
  reward: { xp: 45, coins: 25 }, card: { icon: '🧥', en: 'Problem Solver', zh: '問題解決卡' },
  async run(c) {
    const I = c.I;
    I.showOnCounter([['jacket', 'blue']]);
    await c.buddy("Oh no — the zipper on your new jacket is broken! You bought it three days ago. Let's go back to the store.", '糟糕，新外套的拉鍊壞了！三天前買的，我們回店裡吧。', 'think');
    c.learn('zipper');
    await c.listenDo({ en: 'First, read the store policy.', zh: '先看看店裡的退換貨規定。', targets: 'policy_sign', item: 'exchange' });
    await c.choose('buddy', 'Can we return the jacket?', '這件外套可以退嗎？', [
      { en: 'Yes — it\'s within 30 days and we have the receipt.', ok: true },
      { en: 'No — returns are only on the same day.', why: 'The sign says within 30 days.', whyZh: '告示寫的是 30 天內。' },
      { en: 'Only if we pay a fee.', why: 'The sign doesn\'t say that.', whyZh: '告示上沒有這樣寫。' },
    ], { skills: ['reading'] });
    await c.ask('chloe', 'Hi again! How can I help you?', '又見面了，需要什麼幫忙嗎？', {
      answers: ['I bought this jacket three days ago, but the zipper is broken.', 'The zipper on this jacket is broken. I bought it on Monday.', "Hi, there's a problem with this jacket. The zipper doesn't work."],
      need: [['zipper'], ['broken', "doesn't work", 'does not work', 'problem', 'stuck']],
      options: [{ en: 'I bought this jacket three days ago, but the zipper is broken.', ok: true }, { en: 'Jacket bad. Zipper.', ok: 'meh', why: 'We get it! Full sentence: "The zipper is broken."', whyZh: '懂你的意思！完整說：The zipper is broken.' }, { en: 'I want my money now!', ok: 'meh', why: 'Clear, but a bit rude. Start by explaining the problem.', whyZh: '意思清楚但有點不禮貌，先說明問題。' }],
      rules: [{ test: /\bi buy\b.*\bago\b/, kind: 'grammar', tip: '"ago" → past: I bought it three days ago.', tipZh: 'ago 要用過去式：I bought it three days ago.' }],
      item: 'isnt_working', words: ['zipper'], skills: ['speaking'],
    });
    await c.say('chloe', "I'm so sorry about that! Do you have the receipt?", '真的很抱歉！你有收據嗎？');
    await c.respondHere({
      answers: ['Yes, here it is.', 'Yes, here you go.', 'Here is the receipt.'],
      need: [['yes', 'here']], options: [{ en: 'Yes, here it is.', ok: true }], words: ['receipt'],
    });
    await c.ask('chloe', 'Would you like an exchange or a refund?', '你想換貨還是退款？', {
      answers: ["I'd like to exchange it for a new one, please.", "Could I exchange it? I really like the color.", "I'd like a refund, please.", 'Can I get a refund?'],
      need: [['exchange', 'refund', 'new one', 'money back']],
      options: [{ en: "I'd like to exchange it for a new one, please.", ok: true }, { en: "I'd like a refund, please.", ok: true }],
      item: 'id_like', words: ['exchange', 'refund'],
    }).then(async (r) => {
      c.state.flags = c.state.flags || {};
      if (/refund|money back/i.test(r.text || '')) {
        await c.say('chloe', "No problem. I'll put the money back on your card. It may take three to five days.", '沒問題，款項會退回你的卡片，大約 3 到 5 天。');
      } else {
        await c.say('chloe', "Sure! Let me get a new one for you... Oh, I'm sorry. We don't have blue in your size right now.", '好的！我拿一件新的給你…喔，抱歉，你的尺寸藍色目前缺貨。');
        await c.ask('chloe', 'We have it in black or green. Or I can order a blue one for you — it will arrive on Friday.', '有黑色或綠色。或者我幫你訂藍色的，星期五會到。', {
          answers: ["I'll wait. Could you order a blue one for me?", "Green is fine. I'll take the green one.", 'Could you order a blue one, please?', "I'll take the black one, thanks."],
          need: [['order', 'wait', 'green', 'black', 'blue']],
          options: [{ en: 'Could you order a blue one for me, please?', ok: true }, { en: "Green is fine. I'll take the green one.", ok: true }],
          item: 'could_you',
        });
        await c.say('chloe', 'Perfect. Thank you for your patience!', '好的，謝謝你的耐心！');
      }
    });
    await c.buddy('Nice! You explained the problem, used the receipt and stayed polite. That\'s how to solve problems in English.', '很棒！你說明了問題、提供收據、保持禮貌，這就是用英文解決問題的方法。', 'clap');
    I.showOnCounter([]);
  },
});
