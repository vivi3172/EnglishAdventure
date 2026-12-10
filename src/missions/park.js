// Maple Park 任務：Picnic Time／Lost Dog／Weekend Plans
import { defineMission, pick, fmt } from './engine.js';
import { el } from '../engine/ui.js';
import { DOGS, SPOTS } from '../interiors/park.js';

// ---------------- 1. Picnic Time（A1：聽指令擺野餐、閒聊、買冰淇淋） ----------------
defineMission({
  id: 'picnic', scene: 'park', order: 1, level: 'A1', icon: '🧺',
  title: { en: 'Picnic Time', zh: '公園野餐' },
  goal: { en: 'Set up a picnic with Sam, chat, and buy ice cream.', zh: '和 Sam 一起野餐、聊天、買冰淇淋。' },
  skills: ['listening', 'speaking', 'daily'], domainSkills: ['daily'],
  reward: { xp: 35, coins: 18 }, card: { icon: '🧺', en: 'Sunny Picnic', zh: '陽光野餐卡' },
  async run(c) {
    const I = c.I;
    I.setPicnic();
    await c.say('sam', `Hey, ${c.state.nickname || 'friend'}! Perfect weather for a picnic, right? I brought some food.`, '嘿！很適合野餐的天氣，對吧？我帶了一些吃的。');
    await c.respondHere({
      answers: ["Yes, it's a beautiful day!", "It's really nice today.", 'Yes! The weather is great.', 'Hi Sam! It\'s lovely today.'],
      need: [['yes', 'nice', 'beautiful', 'great', 'lovely', 'sunny', 'perfect']],
      options: [{ en: "Yes, it's a beautiful day!", ok: true }, { en: 'Yes! The weather is great.', ok: true }],
      words: ['weather'],
    });
    await c.listenDo({ who: 'sam', en: "Let's put the blanket under the big tree... Oh, it's already there. Tap the blanket!", zh: '野餐墊已經鋪好了，點一下野餐墊。', targets: 'blanket', item: 'blanket', hideText: false });
    const order = ['sandwiches', 'apples', 'juice', 'cookies'].sort(() => Math.random() - 0.5).slice(0, 3);
    const say = { sandwiches: 'Could you put the sandwiches on the blanket?', apples: 'Can you get the apples, please?', juice: 'Pass me the juice, please.', cookies: "Don't forget the cookies!" };
    for (const f of order) {
      await c.listenDo({ who: 'sam', en: say[f], zh: '（聽 Sam 要什麼）', targets: 'food_' + f, item: { sandwiches: 'sandwich', apples: 'apple', juice: 'juice', cookies: 'cookie' }[f] });
      await I.placeFood(f);
    }
    await c.say('sam', 'This is nice. So, what do you usually do on weekends?', '真舒服。你週末通常做什麼？');
    c.learn('weekend');
    await c.respondHere({
      answers: ['I usually go to the park.', 'I usually read books and drink coffee.', 'I often meet my friends.', 'I like to stay home and cook.'],
      need: [['usually', 'often', 'like', 'go', 'read', 'meet', 'play', 'stay', 'watch', 'sleep', 'cook']], minWords: 3,
      options: [{ en: 'I usually read books and drink coffee.', ok: true }, { en: 'I often meet my friends.', ok: true }, { en: 'I am usually go park.', ok: 'meh', why: 'Habits: "I usually go to the park."', whyZh: '習慣用現在簡單式：I usually go to the park.' }],
      rules: [{ test: /\bi am usually (go|read|play|meet|watch)\b/, kind: 'grammar', tip: 'Habit → "I usually go…" (no "am").', tipZh: '習慣用 I usually go…，不用 am。' }],
      item: 'present_simple',
    });
    await c.say('sam', 'Nice! Hey, the ice cream cart is open. Do you want some? My treat!', '不錯！冰淇淋車開了，要不要吃？我請客！');
    await c.listenDo({ en: 'Walk to the ice cream cart.', zh: '走到冰淇淋車。', targets: ['ice_cream', 'cone'], item: 'ice_cream' });
    await c.choose('buddy', 'Read the sign. How much are two scoops?', '看招牌，兩球多少錢？', [{ en: '$3.50', ok: true }, { en: '$2', why: '$2 is for one scoop.', whyZh: '$2 是一球的價錢。' }, { en: '$4', why: 'Look again: 2 scoops $3.50.', whyZh: '再看一次：兩球 $3.50。' }], { skills: ['reading'] });
    await c.ask('nina', 'Hi! What flavor would you like?', '嗨！想要什麼口味？', {
      answers: ["Two scoops of strawberry in a cone, please.", "Can I have two scoops, chocolate and vanilla, please?", "I'd like one scoop of chocolate, please."],
      need: [['scoop', 'scoops', 'chocolate', 'vanilla', 'strawberry']], polite: true,
      options: [{ en: 'Two scoops of strawberry in a cone, please.', ok: true }, { en: 'Can I have one scoop of chocolate, please?', ok: true }, { en: 'Strawberry two.', ok: 'meh', why: 'Clear! Try "Two scoops of strawberry, please."', whyZh: '懂了！可以說 Two scoops of strawberry, please.' }],
      item: 'can_i_have', words: ['ice_cream', 'cone'],
    });
    await c.say('nina', 'Here you go! Enjoy the sunshine.', '給你！享受陽光吧。');
    await c.say('sam', "Thanks for coming. Let's do this again sometime!", '謝謝你來，改天再來野餐吧！');
  },
});

// ---------------- 2. Lost Dog（A2：外觀描述＋位置介系詞） ----------------
defineMission({
  id: 'lost_dog', scene: 'park', order: 2, level: 'A2', icon: '🐶',
  title: { en: 'The Lost Dog', zh: '幫 Kate 找狗狗' },
  goal: { en: 'Listen to a description, find the right dog and say where it is.', zh: '聽外觀描述，找到正確的狗，並用介系詞說出位置。' },
  skills: ['listening', 'speaking', 'grammar'], domainSkills: ['daily'],
  reward: { xp: 40, coins: 22 }, card: { icon: '🐶', en: 'Dog Finder', zh: '尋狗英雄卡' },
  async run(c) {
    const I = c.I;
    const ids = Object.keys(DOGS);
    const spots = Object.keys(SPOTS).sort(() => Math.random() - 0.5);
    const where = Object.fromEntries(ids.map((id, i) => [id, spots[i]]));
    I.placeDogs(where);
    const lost = pick(ids);
    await c.say('kate', "Excuse me! Can you help me? I can't find my dog!", '不好意思！可以幫我嗎？我的狗不見了！');
    await c.respondHere({
      answers: ['Of course! What does your dog look like?', 'Sure. What does it look like?', "Oh no! I'll help you. What does your dog look like?"],
      need: [['look', 'like', 'help', 'sure', 'course']],
      options: [{ en: 'Of course! What does your dog look like?', ok: true }, { en: 'What is your dog like?', ok: 'meh', why: 'For appearance: "What does it look like?"', whyZh: '問外觀要說 What does it look like?' }],
      item: 'could_you',
    });
    await c.say('kate', `${lost[0].toUpperCase() + lost.slice(1)} is ${DOGS[lost].en}.`, `牠是${DOGS[lost].zh}。`);
    c.learn('dog'); c.learn('collar');
    await c.listenDo({ who: 'kate', en: `Please find ${lost[0].toUpperCase() + lost.slice(1)} — ${DOGS[lost].en}.`, zh: '（聽外觀描述）', targets: 'dog_' + lost, item: 'collar',
      wrong: (id) => (id.startsWith('dog_') ? `That's ${DOGS[id.slice(4)].en}. Listen again!` : null) });
    const S = SPOTS[where[lost]];
    const prep = S.en.split(' ')[0] === 'next' ? 'next to' : S.en.split(' ')[0];
    await c.ask('kate', "You found him! Where is he?", '你找到了！牠在哪裡？', {
      answers: [`He's ${S.en}.`, `He is ${S.en}.`, `${S.en[0].toUpperCase() + S.en.slice(1)}.`, `Your dog is ${S.en}.`],
      need: [[prep], [S.en.split(' ').pop()]],
      options: Object.values(SPOTS).map((x) => ({ en: `He's ${x.en}.`, ok: x === S, why: 'Look where the dog is.', whyZh: '看看狗在哪裡。' })),
      prompt: { en: 'Say where the dog is.', zh: `說出狗的位置（${S.zh}）。` },
      item: 'prepositions', skills: ['speaking', 'grammar'],
    });
    await c.say('kate', `Thank you so much! Come here, ${lost[0].toUpperCase() + lost.slice(1)}!`, '太謝謝你了！');
    I.placeDogs({ [lost]: 'pond' });
    // 反向練習：說出其他狗的位置
    const other = pick(ids.filter((x) => x !== lost));
    const S2 = SPOTS[where[other]];
    await c.ask('sam', `Hey, whose dog is that? The one ${S2.en}.`, '那隻是誰的狗？', {
      answers: [`It's ${DOGS[other].en}.`, `It's ${DOGS[other].en}. I don't know whose dog it is.`],
      need: [[...DOGS[other].en.split(' ').filter((w) => w.length > 3)]],
      options: [{ en: `Oh, it's ${DOGS[other].en}.`, ok: true }, { en: `It's ${DOGS[lost].en}.`, ok: false, why: `${lost} is with Kate now.`, whyZh: '那隻已經回到 Kate 身邊了。' }],
      prompt: { en: 'Describe the dog.', zh: '描述那隻狗的外觀。' },
      skills: ['speaking'],
    });
    await c.buddy("Great job! You used 'look like', colors, sizes and prepositions.", '做得好！你用到了 look like、顏色、大小和介系詞。', 'clap');
  },
});

// ---------------- 3. Weekend Plans（A2：讀公告、be going to、約朋友） ----------------
const EVENTS = [
  { k: 'concert', en: 'the Picnic Concert', day: 'Saturday', time: '10:00', zh: '野餐音樂會' },
  { k: 'kite', en: 'Kite Day', day: 'Saturday', time: '3:00', zh: '風箏日' },
  { k: 'run', en: 'the Park Run', day: 'Sunday', time: '9:00', zh: '公園路跑' },
  { k: 'market', en: 'the Farmers Market', day: 'Sunday', time: '2:00', zh: '農夫市集' },
];
defineMission({
  id: 'weekend_plans', scene: 'park', order: 3, level: 'A2', icon: '📅',
  title: { en: 'Weekend Plans', zh: '週末計畫' },
  goal: { en: 'Read the notice board and make plans with "be going to".', zh: '看懂公告欄，用 be going to 和朋友約時間。' },
  skills: ['reading', 'speaking', 'grammar'], domainSkills: ['daily'],
  reward: { xp: 38, coins: 20 }, card: { icon: '📅', en: 'Weekend Planner', zh: '週末計畫卡' },
  async run(c) {
    await c.say('sam', "Do you have any plans this weekend? There's a lot going on in the park.", '這週末有計畫嗎？公園有很多活動喔。');
    await c.listenDo({ who: 'sam', en: 'Check the notice board.', zh: '看看公告欄。', targets: 'notice_board', item: 'notice_board' });
    const q = pick(EVENTS);
    await c.choose('buddy', `When is ${q.en}?`, `${q.zh}是什麼時候？`, EVENTS.map((e) => ({ en: `${e.day} at ${e.time}`, ok: e === q, why: 'Read the board again.', whyZh: '再看一次公告。' })), { skills: ['reading'] });
    await c.choose('buddy', 'How long is the Park Run?', '路跑多長？', [{ en: '5 kilometers', ok: true }, { en: '9 kilometers', why: '9:00 is the time.', whyZh: '9:00 是時間。' }, { en: '2 kilometers', why: 'Look for "km".', whyZh: '找 km。' }], { skills: ['reading'] });
    c.learn('im_going_to');
    await c.buddy('For plans we use "be going to": I\'m going to fly a kite on Saturday.', '說計畫用 be going to：I\'m going to fly a kite on Saturday.', 'think');
    await c.ask('sam', "I'm going to run in the Park Run on Sunday morning. What are you going to do?", '我星期天早上要參加路跑，你呢？', {
      answers: ["I'm going to fly a kite on Saturday.", "I'm going to go to the Farmers Market on Sunday.", "I'm going to the Picnic Concert on Saturday.", "I'm going to join the Park Run too!"],
      need: [['going', 'will', 'plan']],
      options: [{ en: "I'm going to fly a kite on Saturday afternoon.", ok: true }, { en: "I'm going to go to the Farmers Market on Sunday.", ok: true }, { en: 'I go to kite Saturday.', ok: 'meh', why: 'Plans: "I\'m going to fly a kite on Saturday."', whyZh: '計畫用 I\'m going to…，並加 on Saturday。' }],
      rules: [{ test: /\bi going to\b/, kind: 'grammar', tip: 'Don\'t forget "am": I\'m going to…', tipZh: '別忘了 am：I\'m going to…' }],
      item: 'im_going_to', skills: ['speaking', 'grammar'],
    });
    await c.ask('sam', 'Sounds fun! Do you want to go to the Farmers Market together on Sunday?', '聽起來很好玩！星期天要不要一起去農夫市集？', {
      answers: ["Sure! What time should we meet?", "I'd love to! Let's meet at two.", "Sorry, I can't. I'm going to visit my family."],
      need: [['sure', 'love', 'yes', 'sorry', "can't", 'meet', 'okay', 'ok']],
      options: [{ en: "I'd love to! What time should we meet?", ok: true }, { en: "Sorry, I can't on Sunday. Maybe next time!", ok: true }],
      skills: ['speaking'],
    });
    await c.ask('sam', "Let's meet at the fountain at a quarter to two. OK?", '我們一點四十五分在噴水池碰面，好嗎？', {
      answers: ["OK, see you at a quarter to two!", 'Sounds good. See you at 1:45 by the fountain.', 'Perfect, see you on Sunday!'],
      need: [['ok', 'okay', 'see', 'good', 'perfect', 'great', 'sure']],
      options: [{ en: 'Sounds good. See you at 1:45!', ok: true }, { en: 'See you at 2:15!', ok: 'meh', why: '"A quarter to two" = 1:45.', whyZh: 'a quarter to two 是 1:45 喔。' }],
    });
    await c.choose('buddy', 'What time are you meeting Sam?', '你和 Sam 幾點見？', [{ en: '1:45', ok: true }, { en: '2:15', why: '"A quarter PAST two" is 2:15. "To two" is 1:45.', whyZh: 'quarter past two 才是 2:15。' }, { en: '2:00', why: 'Fifteen minutes before two.', whyZh: '兩點前 15 分。' }], { skills: ['listening'] });
    await c.write({
      title: { en: 'Text Sam', zh: '傳訊息給 Sam' },
      intro: el('p', { class: 'sub' }, 'Send a short message to confirm. 傳簡短訊息確認時間地點。'),
      model: "Hi Sam! I'm going to see you at the fountain at 1:45 on Sunday. See you then!",
      starter: 'Hi Sam! ',
      checks: [
        { en: 'Use "going to" or "will"', zh: '用 going to 或 will', test: (t) => /going to|'ll|\bwill\b/i.test(t) },
        { en: 'Say the place (fountain)', zh: '寫出地點', test: (t) => /fountain/i.test(t) },
        { en: 'Say the time (1:45 / a quarter to two)', zh: '寫出時間', test: (t) => /1:45|quarter to two/i.test(t) },
      ],
      hints: ['See you at the fountain ', 'at 1:45 on Sunday.', "I'm going to ", 'See you then!'],
    });
    await c.say('sam', 'Got your message. See you on Sunday!', '收到訊息了，星期天見！');
  },
});
