// Maple Station 任務：Reading the Timetable／A Ticket to the Airport／Platform Change
import { defineMission, pick, fmt } from './engine.js';
import { el } from '../engine/ui.js';
import { TRAINS } from '../interiors/station.js';

// ---------------- 1. Timetable（A2：看時刻表、問時間、聽廣播） ----------------
defineMission({
  id: 'station_info', scene: 'station', order: 1, level: 'A2', icon: '🕘',
  title: { en: 'Reading the Timetable', zh: '看懂火車時刻表' },
  goal: { en: 'Read the departures board and help travelers find their trains.', zh: '看懂發車看板，幫旅客找到他們的火車。' },
  skills: ['reading', 'listening', 'travel'], domainSkills: ['travel'],
  reward: { xp: 38, coins: 20 }, card: { icon: '🕘', en: 'On Time', zh: '準時出發卡' },
  async run(c) {
    const I = c.I;
    I.setBoard(TRAINS);
    await c.say('noah', "Good morning! I'm Noah, the station master. It's busy today — could you help me answer some questions?", '早安！我是站長 Noah。今天很忙，可以幫我回答旅客問題嗎？');
    await c.listenDo({ who: 'noah', en: 'First, look at the departures board.', zh: '先看發車看板。', targets: 'timetable', item: 'timetable' });
    c.learn('departure'); c.learn('platform');
    const t = pick(TRAINS.filter((x) => x.to !== 'Maple Airport'));
    await c.say('customer3', `Excuse me, what time does the next train to ${t.to} leave?`, `請問下一班去 ${t.to} 的火車幾點開？`);
    c.learn('what_time_does');
    await c.ask('customer3', '(The traveler is waiting for your answer.)', '（旅客在等你回答）', {
      answers: [`It leaves at ${t.time}.`, `At ${t.time}.`, `The next train leaves at ${t.time} from platform ${t.plat}.`],
      need: [[t.time, t.time.replace(':', ' '), t.time.replace(':', '')]],
      options: TRAINS.filter((x) => x.to === t.to || x.to === 'Maple Airport').slice(0, 3).map((x) => ({ en: `It leaves at ${x.time}.`, ok: x.time === t.time, why: 'Find the right city on the board.', whyZh: '在看板上找對城市。' })),
      prompt: { en: 'Read the board and tell the time.', zh: '看看板，說出時間。' },
      item: 'what_time_does', skills: ['reading', 'speaking'],
    });
    await c.ask('customer3', 'And which platform is it?', '那是幾號月台？', {
      answers: [`Platform ${t.plat}.`, `It's platform ${['', 'one', 'two'][t.plat]}.`, `It leaves from platform ${t.plat}.`],
      need: [[String(t.plat), ['', 'one', 'two'][t.plat]]],
      options: [1, 2].map((n) => ({ en: `It's platform ${n}.`, ok: n === t.plat, why: 'Look at the PLATFORM column.', whyZh: '看 PLATFORM 那一欄。' })),
      item: 'platform',
    });
    const d = TRAINS.find((x) => /Delayed/.test(x.status));
    await c.choose('buddy', `The ${d.time} train to ${d.to} says "Delayed 10 min". When will it leave?`, '這班車延誤 10 分鐘，幾點開？', [
      { en: '10:40', ok: true }, { en: '10:20', why: 'Delayed = later, not earlier.', whyZh: 'delayed 是延後，不是提早。' }, { en: '10:30', why: 'It is 10 minutes late.', whyZh: '晚了 10 分鐘。' },
    ], { skills: ['reading'], item: 'delayed' });
    c.learn('delayed');
    await c.say('noah', 'Listen — there\'s an announcement.', '注意聽，有廣播。');
    await c.listenDo({ who: 'noah', en: 'Attention, please. The ten fifteen train to Maple Airport is now arriving at platform two.', zh: '（車站廣播）', targets: 'platform_2', item: 'announcement',
      wrong: (id) => (id === 'platform_1' ? 'That\'s platform one. Listen again!' : null) });
    c.learn('announcement');
    await I.trainArrive();
    await c.say('noah', 'Great job! You read the board like a local.', '做得好！你看時刻表像本地人一樣熟練。');
  },
});

// ---------------- 2. A Ticket to the Airport（A2：買來回票、找月台、搭車 → 解鎖旅行） ----------------
defineMission({
  id: 'train_ticket', scene: 'station', order: 2, level: 'A2', icon: '🎫',
  title: { en: 'A Ticket to the Airport', zh: '買一張去機場的車票' },
  goal: { en: 'Buy a round-trip ticket and find the airport train.', zh: '買來回票，找到去機場的火車。' },
  skills: ['speaking', 'reading', 'travel'], domainSkills: ['travel'],
  reward: { xp: 45, coins: 25 }, card: { icon: '🎫', en: 'Ready to Travel', zh: '準備出發卡' },
  requires: (s, { doneCount }) => (doneCount < 6 && !s.missions.train_ticket?.done ? { en: `Complete ${6 - doneCount} more missions in town first. Then you can travel!`, zh: `先在小鎮再完成 ${6 - doneCount} 個任務，就能出發旅行！` } : null),
  async run(c) {
    const I = c.I;
    await c.buddy("Big news! You've learned so much that you're ready to travel. We're flying to Harbor City! First, we need a train to the airport.", '好消息！你已經學了很多，可以去旅行了。我們要飛去港灣市！先搭火車去機場。', 'clap');
    await c.listenDo({ en: 'Look at the fares sign.', zh: '看看票價表。', targets: 'fares', item: 'round_trip' });
    await c.choose('buddy', 'We are going to the airport and coming back later. Which ticket is better?', '我們去機場，之後會回來。哪種票比較好？', [
      { en: 'Round-trip — $11', ok: true }, { en: 'One-way — $6', why: 'One-way is only there. Two one-way tickets = $12.', whyZh: '單程只有去程，買兩張要 $12。' },
    ], { skills: ['reading'], item: 'round_trip' });
    c.learn('one_way');
    await c.listenDo({ en: 'Go to the ticket office.', zh: '到售票窗口。', targets: ['ticket_office', 'npc:noah'], hideText: false });
    await c.ask('noah', 'Next, please! Where are you going today?', '下一位！今天要去哪裡？', {
      answers: ['A round-trip ticket to Maple Airport, please.', "I'd like a round-trip ticket to the airport, please.", 'Can I have a round-trip ticket to Maple Airport?'],
      need: [['round', 'return'], ['airport']], polite: true,
      options: [{ en: "I'd like a round-trip ticket to Maple Airport, please.", ok: true }, { en: 'Airport ticket.', ok: 'meh', why: 'Say what kind: "A round-trip ticket to Maple Airport, please."', whyZh: '說清楚票種：A round-trip ticket to…' }, { en: 'A one-way ticket to Riverside.', ok: false, why: 'We are going to the airport.', whyZh: '我們要去機場。' }],
      item: 'id_like', words: ['ticket', 'round_trip'],
    });
    await c.pay(11, { who: 'noah', en: "That's eleven dollars, please.", zh: '11 美元。' });
    c.learn('ticket');
    await c.ask('noah', 'Here\'s your ticket. Anything else?', '這是你的票，還需要什麼嗎？', {
      answers: ['Which platform does the airport train leave from?', 'What time is the next train to the airport?', 'Excuse me, which platform is it?'],
      need: [['platform', 'time', 'when']],
      options: [{ en: 'Which platform does the airport train leave from?', ok: true }, { en: 'What time is the next train to the airport?', ok: true }, { en: 'Platform?', ok: 'meh', why: 'Full question: "Which platform is it?"', whyZh: '完整問法：Which platform is it?' }],
      item: 'what_time_does',
    });
    await c.say('noah', 'The next airport train leaves at 10:15 from platform 2. It takes about twenty-five minutes.', '下一班機場列車 10:15 從 2 號月台開，大約 25 分鐘。');
    await c.listenDo({ who: 'noah', en: 'Go through the ticket gate.', zh: '通過剪票口。', targets: ['gate_s0', 'gate_s1', 'gate_s2'], item: 'gate', hideText: false });
    await c.listenDo({ who: 'buddy', en: 'Which platform? Tap it!', zh: '幾號月台？點它！', targets: 'platform_2', item: 'platform', wrong: (id) => (id === 'platform_1' ? 'Platform 1 goes to Riverside and Green Hills. Listen again!' : null) });
    await I.trainArrive();
    await c.buddy('Here comes our train! Next stop: Maple Airport. ✈️', '火車來了！下一站：楓葉機場。', 'happy');
    c.learn('get_on');
  },
});

// ---------------- 3. Platform Change（B1：臨時變更月台、問路與求助） ----------------
defineMission({
  id: 'platform_change', scene: 'station', order: 3, level: 'B1', icon: '📢',
  title: { en: 'Platform Change!', zh: '月台臨時變更！' },
  goal: { en: 'Understand a change, ask for help and catch your train.', zh: '聽懂臨時變更、向站務求助、趕上火車。' },
  skills: ['listening', 'speaking', 'travel'], domainSkills: ['travel'],
  reward: { xp: 42, coins: 22 }, card: { icon: '📢', en: 'Quick Thinker', zh: '臨機應變卡' },
  async run(c) {
    const I = c.I;
    const rows = TRAINS.map((r) => ({ ...r }));
    I.setBoard(rows);
    await c.buddy("We're taking the 11:05 train to Old Harbor to visit a friend. It usually leaves from platform 1.", '我們要搭 11:05 去 Old Harbor 的火車找朋友，通常是 1 號月台。');
    await c.listenDo({ en: 'Go to platform 1.', zh: '去 1 號月台。', targets: 'platform_1', item: 'platform' });
    await c.say('noah', 'Attention, please. The eleven-oh-five train to Old Harbor will now leave from platform two. We apologize for the change.', '（廣播）11:05 開往 Old Harbor 的列車改由 2 號月台發車，造成不便敬請見諒。', { hideText: true });
    const r5 = rows.find((r) => r.to === 'Old Harbor'); r5.plat = 2; r5.status = 'Platform change'; r5.changed = true; I.setBoard(rows);
    await c.choose('buddy', 'What did the announcement say?', '廣播說了什麼？', [
      { en: 'The train will leave from platform 2.', ok: true }, { en: 'The train is cancelled.', why: 'It is not cancelled — only the platform changed.', whyZh: '沒有取消，只是換月台。' }, { en: 'The train is 25 minutes late.', why: 'Listen again — "platform two".', whyZh: '再聽一次：platform two。' },
    ], { skills: ['listening'], item: 'announcement' });
    await c.ask('noah', 'You look confused. Can I help?', '你看起來有點困惑，需要幫忙嗎？', {
      answers: ['Excuse me, did the Old Harbor train change platforms?', 'Sorry, could you say that again? Which platform is the Old Harbor train?', 'Is the 11:05 train to Old Harbor on platform 2 now?'],
      need: [['platform', 'again', 'change', 'changed']], polite: true,
      options: [{ en: 'Sorry, could you say that again? Which platform is the Old Harbor train?', ok: true }, { en: 'Is the 11:05 to Old Harbor on platform 2 now?', ok: true }, { en: 'What?', ok: 'meh', why: 'Polite: "Sorry, could you say that again?"', whyZh: '禮貌說法：Sorry, could you say that again?' }],
      item: 'could_you',
    });
    await c.say('noah', "Yes, it's on platform 2 today. You'd better hurry — it leaves in five minutes!", '對，今天在 2 號月台，快點，五分鐘後開！');
    await c.listenDo({ who: 'noah', en: 'Hurry to the right platform!', zh: '快去正確的月台！', targets: 'platform_2', item: 'platform' });
    await I.trainArrive();
    await c.ask('customer3', 'Excuse me, is this the train to Old Harbor?', '請問這班是去 Old Harbor 的嗎？', {
      answers: ["Yes, it is. They changed the platform.", "Yes! It moved to platform 2 today.", "Yes, it is. It leaves at 11:05."],
      need: [['yes']], options: [{ en: 'Yes, it is. They changed the platform today.', ok: true }],
    });
    await c.buddy('You listened, checked politely and helped someone else too. Great travel English!', '你聽懂了、有禮貌地確認，還幫了別人，旅行英文很棒！', 'clap');
    I.setBoard(TRAINS);
  },
});
