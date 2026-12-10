// 國際旅行任務：機場（報到、安檢與登機、航班延誤）→ 入境（入境審查、提領行李、行李遺失）
// → 飯店（入住、房間問題、退房）→ 旅遊服務中心（問路、選導覽、寄明信片）
import { defineMission, pick, fmt, sayMoney } from './engine.js';
import { el } from '../engine/ui.js';
import { Speech } from '../engine/speech.js';
import { FLIGHTS } from '../interiors/airport.js';
import { BAGS } from '../interiors/arrival.js';
import { HOTEL } from '../interiors/hotel.js';
import { LANDMARKS, TOURS } from '../interiors/info.js';

const need = (id, en, zh) => (s) => (s.missions[id]?.done ? null : { en, zh });

// ======================= 機場 =======================
defineMission({
  id: 'airport_checkin', scene: 'airport', order: 1, level: 'A2', icon: '🧳',
  title: { en: 'Airport Check-in', zh: '機場報到' },
  goal: { en: 'Show your passport, choose a seat, check your bag and read your boarding pass.', zh: '出示護照、選座位、托運行李、看懂登機證。' },
  skills: ['speaking', 'reading', 'travel'], domainSkills: ['travel'],
  reward: { xp: 45, coins: 24 }, card: { icon: '🧳', en: 'Checked In', zh: '報到完成卡' },
  async run(c) {
    const I = c.I;
    I.resetBag(); I.setBoard(FLIGHTS);
    await c.buddy("We're at Maple Airport! Our flight to Harbor City is MA 205. Let's find it on the board.", '我們到楓葉機場了！班機是 MA 205，先在看板上找到它。', 'happy');
    await c.listenDo({ en: 'Look at the departures board.', zh: '看出發航班看板。', targets: 'departures_board', item: 'departures_board' });
    await c.choose('buddy', 'What time does flight MA 205 leave?', 'MA 205 幾點起飛？', FLIGHTS.map((f) => ({ en: f.time, ok: f.no === 'MA 205', why: 'Find "Harbor City" in the TO column.', whyZh: '在 TO 欄找到 Harbor City。' })), { skills: ['reading'], item: 'flight' });
    c.learn('flight');
    await c.listenDo({ en: 'Go to the check-in counter.', zh: '到報到櫃台。', targets: ['checkin_counter', 'npc:ava'], hideText: false });
    await c.ask('ava', 'Good morning! Where are you flying to today?', '早安！今天飛哪裡？', {
      answers: ["I'm flying to Harbor City.", "To Harbor City, please. I'd like to check in.", "Harbor City. I'd like to check in, please."],
      need: [['harbor']],
      options: [{ en: "I'm flying to Harbor City. I'd like to check in.", ok: true }, { en: 'I fly Harbor City.', ok: 'meh', why: 'Try: "I\'m flying to Harbor City."', whyZh: '可以說：I\'m flying to Harbor City.' }],
      item: 'check_in',
    });
    await c.listenDo({ who: 'ava', en: 'May I see your passport, please?', zh: '請出示護照。', targets: 'passport', item: 'passport' });
    await c.say('ava', 'Thank you.', '謝謝。');
    await c.ask('ava', 'Would you like a window seat or an aisle seat?', '想要靠窗還是靠走道的位子？', {
      answers: ["A window seat, please.", "I'd like an aisle seat, please.", "Window, please. I want to see the view."],
      need: [['window', 'aisle']], polite: true,
      options: [{ en: 'A window seat, please.', ok: true }, { en: "I'd like an aisle seat, please.", ok: true }, { en: 'Yes.', ok: false, why: 'Choose one: window or aisle.', whyZh: '要選一個：靠窗或靠走道。' }],
      words: ['window_seat', 'aisle_seat'],
    });
    await c.listenDo({ who: 'ava', en: 'Please put your suitcase on the scale.', zh: '請把行李放上磅秤。', targets: ['my_suitcase', 'scale'], item: 'scale' });
    await I.bagToScale();
    const kg = 25.4;
    I.setWeight(kg);
    c.learn('suitcase'); c.learn('scale');
    await c.say('ava', "Hmm, it's 25.4 kilograms. The limit is 23 kilos, I'm afraid.", '嗯，25.4 公斤，限重是 23 公斤。');
    await c.ask('ava', 'You can pay a fee or take something out and put it in your carry-on.', '你可以付超重費，或拿些東西放進隨身行李。', {
      answers: ["I'll take some things out and put them in my carry-on.", "Can I move some things to my carry-on bag?", "I'll take out my jacket and some books.", "How much is the fee?"],
      need: [['take', 'move', 'carry', 'fee', 'pay', 'out']],
      options: [{ en: "I'll take some things out and put them in my carry-on.", ok: true }, { en: 'How much is the fee?', ok: true }],
      words: ['carry_on'], item: 'take_off',
    }).then(async (r) => {
      if (/fee|pay|how much/i.test(r.text || '')) {
        await c.say('ava', "It's thirty dollars. Many people just move a few things to their carry-on instead.", '要 30 美元。很多人會改成把東西移到隨身行李。');
        await c.buddy("Let's save money and move a few things!", '我們省點錢，移一些東西吧！');
      }
    });
    await c.buddy('You take out your jacket and two books.', '你拿出外套和兩本書。');
    I.setWeight(22.6);
    await c.say('ava', '22.6 kilos — perfect.', '22.6 公斤，剛好。');
    await I.bagToBelt();
    c.learn('baggage');
    await c.say('ava', "Here's your boarding pass. Boarding starts at 13:50. Have a nice flight!", '這是你的登機證，13:50 開始登機，祝旅途愉快！');
    await c.listenDo({ en: 'Take your boarding pass.', zh: '拿起登機證。', targets: 'boarding_pass', item: 'boarding_pass' });
    await c.sheet((b, done) => b.append(
      el('h2', {}, '🎫 Boarding Pass'),
      el('div', { class: 'doc' }, el('div', {}, el('b', {}, 'MAPLE AIR · MA 205')), el('div', {}, 'FROM Maple Airport → TO Harbor City'), el('div', {}, 'DATE 10 DEC · DEPARTS 14:30'), el('div', {}, 'BOARDING 13:50 · GATE B12 · SEAT 23A'), el('div', {}, 'Gate closes 20 minutes before departure.')),
      el('div', { class: 'center-actions' }, el('button', { class: 'btn', onclick: () => done() }, 'Got it ✓'))));
    await c.choose('buddy', 'Which gate do we go to?', '要去哪個登機門？', [{ en: 'B12', ok: true }, { en: '23A', why: '23A is your seat.', whyZh: '23A 是座位。' }, { en: 'A3', why: 'A3 is the Tokyo flight.', whyZh: 'A3 是東京的班機。' }], { skills: ['reading'], item: 'gate' });
    await c.choose('buddy', 'When does the gate close?', '登機門幾點關？', [{ en: '14:10', ok: true }, { en: '14:30', why: 'That\'s departure. It closes 20 minutes before.', whyZh: '那是起飛時間，登機門提早 20 分鐘關。' }, { en: '13:50', why: 'Boarding STARTS at 13:50.', whyZh: '13:50 是開始登機。' }], { skills: ['reading'] });
    c.learn('boarding_pass');
  },
});

defineMission({
  id: 'security_gate', scene: 'airport', order: 2, level: 'A2', icon: '🛂',
  title: { en: 'Security & Boarding', zh: '安檢與登機' },
  goal: { en: 'Follow security instructions, notice a gate change and board your flight.', zh: '聽懂安檢指令、注意登機門變更、登機出發。' },
  skills: ['listening', 'reading', 'travel'], domainSkills: ['travel'],
  reward: { xp: 45, coins: 24 }, card: { icon: '🛫', en: 'Up in the Air', zh: '起飛卡' },
  requires: need('airport_checkin', 'Check in at the counter first.', '先到櫃台報到。'),
  async run(c) {
    const I = c.I;
    I.resetSecurity(); I.resetTrays(); I.setGateSign(['GATE B12', 'MA 205 Harbor City']);
    await c.say('ray', "Hello! Please put your things in the trays. I'll tell you what goes where.", '你好！請把東西放進置物籃，我會告訴你怎麼放。');
    c.learn('security'); c.learn('tray_bin');
    const steps = pick([[['laptop', 0, 'Take your laptop out of your bag and put it in the first tray.'], ['liquids', 1, 'Liquids go in the second tray.'], ['jacket', 2, 'Put your jacket in the third tray.'], ['shoes', 2, 'Please take off your shoes and put them in the third tray, too.']],
      [['liquids', 0, 'Put your liquids in the first tray, please.'], ['laptop', 1, 'Your laptop goes in the second tray.'], ['shoes', 2, 'Take off your shoes, please. Third tray.'], ['jacket', 2, 'And your jacket goes in the third tray, too.']]]);
    for (const [k, tray, en] of steps) {
      await c.listenDo({ who: 'ray', en, zh: '（聽安檢指令）', targets: 'sec_' + k, item: k === 'liquids' ? 'liquids' : k, wrong: (id) => (id.startsWith('sec_') ? `That's your ${id.slice(4)}. Listen again!` : null) });
      await c.listenDo({ who: 'ray', en: ['Now the first tray.', 'Now the second tray.', 'Now the third tray.'][tray] + ' Tap it.', zh: '點正確的置物籃。', targets: 'tray_' + tray, hideText: true, wrong: (id) => (id.startsWith('tray_') ? `That's tray ${+id.slice(5) + 1}. Listen again!` : null) });
      await I.moveToTray(k, tray);
    }
    c.learn('take_off');
    await I.scanTrays();
    await c.listenDo({ who: 'ray', en: 'Thank you. Now walk through the metal detector, please.', zh: '謝謝，請走過金屬探測門。', targets: 'metal_detector', item: 'security' });
    await c.say('ray', 'All clear. Have a good trip!', '沒問題，旅途愉快！');
    await c.buddy("Let's check the board again before we go to the gate. Things can change!", '去登機門前再看一次看板，資訊可能會變喔！', 'think');
    const rows = FLIGHTS.map((f) => (f.no === 'MA 205' ? { ...f, gate: 'B14', status: 'Gate change' } : f));
    I.setBoard(rows);
    I.setGateSign(['GATE B12', 'MA 412 Vancouver']);
    await c.listenDo({ en: 'Check the departures board.', zh: '看出發航班看板。', targets: 'departures_board' });
    await c.choose('buddy', 'Our flight MA 205 — which gate now?', 'MA 205 現在在哪個登機門？', [{ en: 'B14', ok: true }, { en: 'B12', why: 'Look at the STATUS: "Gate change".', whyZh: '看狀態欄：Gate change。' }], { skills: ['reading'], item: 'gate' });
    await c.listenDo({ who: 'buddy', en: "Let's go to the new gate.", zh: '去新的登機門。', targets: 'gate_b14', item: 'gate', wrong: (id) => (id === 'gate_b12' ? 'Gate B12 is now for Vancouver. Our gate changed!' : null) });
    await c.say('nina', 'Good afternoon. We are now boarding flight MA 205 to Harbor City. Passengers in rows 20 to 30, please come to the gate.', '午安，MA 205 飛往港灣市開始登機，第 20 到 30 排乘客請到登機門。', { hideText: true });
    await c.choose('buddy', 'Our seat is 23A. Can we board now?', '我們的座位是 23A，現在可以登機嗎？', [{ en: 'Yes — rows 20 to 30 are boarding.', ok: true }, { en: 'No — only rows 1 to 10.', why: 'Listen again: rows twenty to thirty.', whyZh: '再聽一次：20 到 30 排。' }], { skills: ['listening'], item: 'boarding' });
    c.learn('boarding');
    await c.ask('nina', 'Boarding pass and passport, please.', '請出示登機證和護照。', {
      answers: ['Here you are.', 'Here you go.', 'Sure, here they are.'],
      need: [['here']], options: [{ en: 'Here you are.', ok: true }, { en: 'Sure, here they are.', ok: true }], item: 'here_you_go',
    });
    await c.say('nina', 'Thank you. Enjoy your flight!', '謝謝，祝飛行愉快！');
    await I.planeTakeoff();
    await c.buddy('We\'re flying to Harbor City! ✈️ When we land, we\'ll go through immigration.', '我們飛往港灣市了！降落後要先過入境審查。', 'clap');
    c.learn('plane');
  },
});

defineMission({
  id: 'flight_delay', scene: 'airport', order: 3, level: 'B1', icon: '⏰',
  title: { en: 'Flight Delayed', zh: '班機延誤了' },
  goal: { en: 'Understand a delay announcement and ask about your options.', zh: '聽懂延誤廣播，詢問改班或補償。' },
  skills: ['listening', 'speaking', 'travel'], domainSkills: ['travel'],
  reward: { xp: 45, coins: 25 }, card: { icon: '⏰', en: 'Calm Traveler', zh: '冷靜旅人卡' },
  requires: need('security_gate', 'Finish "Security & Boarding" first.', '先完成「安檢與登機」。'),
  async run(c) {
    const I = c.I;
    I.setBoard(FLIGHTS.map((f) => (f.no === 'MA 205' ? { ...f, status: 'Delayed' } : f)));
    await c.buddy("This time we're flying back to Harbor City for a weekend trip. Oh — listen!", '這次我們週末要再飛去港灣市。喔，注意聽！');
    await c.say('nina', 'Attention, please. Flight MA 205 to Harbor City is delayed because of bad weather. The new departure time is 16:45.', '（廣播）MA 205 因天候不佳延誤，新的起飛時間是 16:45。', { hideText: true });
    await c.choose('buddy', 'Why is the flight delayed?', '為什麼延誤？', [{ en: 'Because of bad weather.', ok: true }, { en: 'Because of a problem with the plane.', why: 'Listen again: "bad weather".', whyZh: '再聽一次：bad weather。' }], { skills: ['listening'] });
    await c.choose('buddy', 'What is the new departure time?', '新的起飛時間？', [{ en: '16:45', ok: true }, { en: '14:30', why: 'That was the old time.', whyZh: '那是原本的時間。' }, { en: '15:45', why: 'Listen: sixteen forty-five.', whyZh: '是 sixteen forty-five。' }], { skills: ['listening'], item: 'delayed' });
    await c.listenDo({ en: 'Go to the gate desk and talk to Nina.', zh: '到登機門櫃台找 Nina。', targets: ['gate_b12', 'gate_b14', 'npc:nina'], hideText: false });
    await c.ask('nina', 'Hello. How can I help you?', '你好，需要什麼協助？', {
      answers: ["My flight is delayed. Will I miss my connection?", "I'm on flight MA 205. Is there an earlier flight?", 'Excuse me, is it possible to change to an earlier flight?', "My flight is delayed. Could you tell me my options?"],
      need: [['delayed', 'earlier', 'change', 'options', 'connection', 'flight']], polite: true,
      options: [{ en: 'My flight is delayed. Could you tell me my options?', ok: true }, { en: 'Would it be possible to change to an earlier flight?', ok: true }, { en: 'This is terrible! Fix it!', ok: 'meh', why: 'Understandable, but staff help more when you stay polite.', whyZh: '可以理解，但保持禮貌比較容易得到幫助。' }],
      item: 'would_it_be_possible',
    });
    await c.say('nina', "I'm sorry for the delay. There are no earlier flights, but here's a meal voucher for the café. It's worth fifteen dollars.", '很抱歉延誤，沒有更早的班機，但這是咖啡廳的 15 美元餐券。');
    await c.ask('nina', 'Is there anything else I can do for you?', '還有什麼可以幫你的嗎？', {
      answers: ['Could you tell me where the café is?', 'Is there Wi-Fi in the waiting area?', "No, that's all. Thank you for your help.", 'Could you let my hotel know I will arrive late?'],
      need: [['could', 'is there', 'where', 'thank', 'thanks', 'all']],
      options: [{ en: 'Is there Wi-Fi in the waiting area?', ok: true }, { en: "No, that's all. Thank you for your help.", ok: true }],
      item: 'is_there',
    });
    await c.say('nina', "Of course. The password for the Wi-Fi is on the screen by the gate. Thanks for your patience!", '當然，Wi-Fi 密碼在登機門旁的螢幕上。謝謝你的耐心！');
    await c.write({
      title: { en: 'Message the hotel', zh: '傳訊息告訴飯店會晚到' },
      intro: el('div', { class: 'email' }, el('div', { class: 'eh' }, 'To: Harbor Inn · Subject: Late arrival')),
      model: `Hello,\n\nI have a reservation for tonight. My flight is delayed, so I will arrive at about 10 p.m. Could you please keep my room?\n\nThank you,\n${c.state.nickname || 'Alex'}`,
      starter: 'Hello,\n\n',
      checks: [
        { en: 'Say you have a reservation', zh: '說明有訂房', test: (t) => /reservation|booked|booking/i.test(t) },
        { en: 'Say the flight is delayed', zh: '說明班機延誤', test: (t) => /delay/i.test(t) },
        { en: 'Say when you will arrive', zh: '說明預計抵達時間', test: (t) => /arrive|get there|be there/i.test(t) && /\d|late|night|evening/i.test(t) },
        { en: 'Polite request (Could you…?)', zh: '禮貌請求', test: (t) => /could you|would you|can you|please/i.test(t) },
      ],
      hints: ['I have a reservation for tonight.', 'My flight is delayed, so ', 'I will arrive at about 10 p.m.', 'Could you please keep my room?', 'Thank you,'],
    });
    I.setBoard(FLIGHTS);
  },
});

// ======================= 入境 =======================
defineMission({
  id: 'immigration', scene: 'arrival', order: 1, level: 'A2', icon: '🛂',
  title: { en: 'Welcome to Harbor City', zh: '入境審查' },
  goal: { en: 'Answer the immigration officer\'s questions clearly.', zh: '清楚回答入境審查官的問題。' },
  skills: ['speaking', 'listening', 'travel'], domainSkills: ['travel'],
  reward: { xp: 45, coins: 24 }, card: { icon: '🛂', en: 'Passport Stamp', zh: '入境章卡' },
  async run(c) {
    const I = c.I;
    await c.buddy("We've landed in Harbor City! First, immigration. Look for the right line.", '降落港灣市了！先過入境審查，找對排隊的地方。', 'happy');
    c.learn('immigration');
    await c.listenDo({ en: 'We are visitors. Go to the visitors line.', zh: '我們是旅客，去 VISITORS 隊伍。', targets: 'booth_visitors', item: 'immigration', wrong: (id) => (id === 'booth_residents' ? 'That line is for people who live here.' : null) });
    await c.ask('grant', 'Good afternoon. Passport, please.', '午安，請出示護照。', {
      answers: ['Here you are.', 'Here you go.', 'Here it is.'], need: [['here']], options: [{ en: 'Here you are.', ok: true }], words: ['passport'],
    });
    await c.ask('grant', 'What is the purpose of your visit?', '你來訪的目的是什麼？', {
      answers: ["I'm here for sightseeing.", "I'm here on vacation.", "Sightseeing. I'm a tourist.", "I'm here for a holiday."],
      need: [['sightseeing', 'vacation', 'holiday', 'tourist', 'travel', 'trip']],
      options: [{ en: "I'm here for sightseeing.", ok: true }, { en: "I'm here on vacation.", ok: true }, { en: 'Purpose.', ok: false, why: 'Give the reason: sightseeing, vacation…', whyZh: '要回答目的：sightseeing、vacation…' }],
      item: 'im_here_for', words: ['sightseeing'],
    });
    await c.ask('grant', 'How long are you going to stay?', '你會停留多久？', {
      answers: ["I'm staying for five days.", 'For five days.', "I'm going to stay for a week.", 'About five days.'],
      need: [['day', 'days', 'week', 'weeks', 'night', 'nights']],
      options: [{ en: "I'm staying for five days.", ok: true }, { en: 'Five days.', ok: true }, { en: 'Since five days.', ok: 'meh', why: 'Use "for": for five days.', whyZh: '時間長度用 for：for five days。' }],
      rules: [{ test: /\bsince (five|\d|a|one|two|three|four|six|seven)\b/, kind: 'grammar', tip: 'Length of time → "for five days".', tipZh: '一段時間用 for。' }],
    });
    await c.ask('grant', 'Where are you staying?', '你住哪裡？', {
      answers: ["I'm staying at the Harbor Inn.", 'At the Harbor Inn.', "I'm staying at a hotel called Harbor Inn."],
      need: [['harbor', 'inn', 'hotel']],
      options: [{ en: "I'm staying at the Harbor Inn.", ok: true }], prompt: { en: 'Your hotel: Harbor Inn.', zh: '你的飯店：Harbor Inn。' }, words: ['hotel'],
    });
    await c.ask('grant', 'Do you have anything to declare?', '有需要申報的物品嗎？', {
      answers: ['No, nothing to declare.', 'No, I don\'t.', 'No, I only have clothes and books.'],
      need: [['no', 'nothing']], options: [{ en: 'No, nothing to declare.', ok: true }, { en: 'Yes, many clothes.', ok: 'meh', why: '"Declare" means special things like food or lots of money. Clothes are fine.', whyZh: 'declare 是申報食物、大量現金等，衣服不用。' }],
    });
    await I.stampPassport();
    c.G.sound.stamp?.();
    await c.say('grant', 'Welcome to Harbor City. Enjoy your stay!', '歡迎來到港灣市，祝你玩得愉快！');
    await c.buddy('Short, clear answers are perfect at immigration. Well done!', '入境時簡短清楚的回答最好，做得好！', 'clap');
  },
});

defineMission({
  id: 'baggage_claim', scene: 'arrival', order: 2, level: 'A2', icon: '🛄',
  title: { en: 'Baggage Claim', zh: '提領行李' },
  goal: { en: 'Find your suitcase by its description, and help another traveler.', zh: '聽外觀描述找到行李，再幫其他旅客。' },
  skills: ['listening', 'vocabulary', 'travel'], domainSkills: ['travel'],
  reward: { xp: 40, coins: 22 }, card: { icon: '🛄', en: 'Bag Spotter', zh: '找行李高手卡' },
  requires: need('immigration', 'Go through immigration first.', '先通過入境審查。'),
  async run(c) {
    const I = c.I;
    I.setBags(BAGS.map((b) => b.id));
    await c.buddy("Our bags are on the carousel. Remember: ours is a blue suitcase with a yellow tag.", '行李在轉盤上，我們的是有黃色吊牌的藍色行李箱。');
    c.learn('baggage_claim');
    await c.listenDo({ en: 'Find our suitcase: a blue suitcase with a yellow tag.', zh: '（聽描述）', targets: 'bag_blue_y', item: 'suitcase', wrong: (id) => { const b = BAGS.find((x) => x.id === id); return b ? `That's ${b.en}. Look for the yellow tag!` : null; } });
    await I.takeBag('bag_blue_y');
    c.learn('name_tag');
    const other = pick(BAGS.filter((b) => !['bag_blue_y', 'bag_blue_r'].includes(b.id)));
    await c.say('customer2', `Excuse me, could you help me? My bag is ${other.en}. I can't see it.`, '不好意思，可以幫我嗎？我找不到我的行李。');
    await c.listenDo({ who: 'customer2', en: `It's ${other.en}.`, zh: '（聽描述）', targets: other.id, item: 'suitcase', wrong: (id) => { const b = BAGS.find((x) => x.id === id); return b ? `That's ${b.en}. Listen again!` : null; } });
    await I.takeBag(other.id);
    await c.ask('customer2', 'That\'s it! Thank you so much.', '就是它！太感謝了。', {
      answers: ["You're welcome!", 'No problem. Have a nice trip!', 'Glad I could help.'], need: [['welcome', 'problem', 'glad', 'trip']], options: [{ en: "You're welcome! Have a nice trip!", ok: true }],
    });
    await c.listenDo({ en: 'Now let\'s get a luggage cart and go to the exit.', zh: '拿一台行李推車，去出口。', targets: 'luggage_cart', item: 'luggage_cart', hideText: false });
    await c.listenDo({ en: 'Follow the exit sign.', zh: '跟著出口指示走。', targets: 'exit_sign', hideText: false });
  },
});

defineMission({
  id: 'lost_bag', scene: 'arrival', order: 3, level: 'B1', icon: '❓',
  title: { en: 'My Bag Is Missing', zh: '行李不見了' },
  goal: { en: 'Report a missing bag: describe it and fill out a claim form.', zh: '回報遺失行李：描述外觀並填寫申報單。' },
  skills: ['speaking', 'writing', 'travel'], domainSkills: ['travel'],
  reward: { xp: 48, coins: 26 }, card: { icon: '❓', en: 'Problem Reporter', zh: '問題回報卡' },
  requires: need('baggage_claim', 'Finish "Baggage Claim" first.', '先完成「提領行李」。'),
  async run(c) {
    const I = c.I;
    I.setBags(['bag_red', 'bag_black', 'bag_purple']);
    await c.buddy("Oh no. Everyone has their bags, but ours isn't here. The carousel has stopped. Let's go to Baggage Services.", '糟糕，大家都拿到行李了，但我們的不見了。轉盤也停了，去行李服務處吧。', 'think');
    c.learn('lost_and_found');
    await c.listenDo({ en: 'Go to Baggage Services.', zh: '到行李服務處。', targets: ['baggage_services', 'npc:nina'], item: 'lost_and_found' });
    await c.ask('nina', 'Hi, how can I help you?', '你好，需要幫忙嗎？', {
      answers: ["My suitcase didn't arrive. I was on flight MA 205.", "I can't find my bag. I came on flight MA 205.", 'My bag is missing. My flight was MA 205 from Maple Airport.'],
      need: [['bag', 'suitcase', 'luggage'], ['missing', "didn't", "can't", 'lost', 'find', 'arrive']],
      options: [{ en: "My suitcase didn't arrive. I was on flight MA 205.", ok: true }, { en: 'Bag no come.', ok: 'meh', why: 'Clear! Try: "My bag didn\'t arrive."', whyZh: '懂！可以說：My bag didn\'t arrive.' }],
      rules: [{ test: /\bmy (bag|suitcase) (do not|does not|not|no) (come|arrive)/, kind: 'grammar', tip: 'Past: "My bag didn\'t arrive."', tipZh: '過去發生的事：didn\'t arrive。' }],
      item: 'past_simple',
    });
    await c.ask('nina', "I'm sorry about that. Can you describe your bag?", '很抱歉，可以描述一下你的行李嗎？', {
      answers: ["It's a blue suitcase with a yellow tag.", "It's a medium blue suitcase. It has a yellow name tag.", 'A blue suitcase with a yellow tag and wheels.'],
      need: [['blue'], ['suitcase', 'bag', 'tag']],
      options: [{ en: "It's a medium blue suitcase with a yellow name tag.", ok: true }, { en: "It's a big red suitcase.", ok: false, why: 'Ours is blue with a yellow tag.', whyZh: '我們的是藍色，有黃色吊牌。' }],
      prompt: { en: 'Your bag: blue, medium, yellow tag.', zh: '你的行李：藍色、中型、黃色吊牌。' },
      words: ['name_tag'],
    });
    await c.say('nina', 'Thank you. Please fill out this claim form. We usually find bags within 24 hours and deliver them to your hotel.', '謝謝，請填這張申報單。我們通常 24 小時內找到，並送到你的飯店。');
    await c.listenDo({ en: 'Take the claim form.', zh: '拿申報單。', targets: 'claim_form' });
    const r = await c.write({
      title: { en: 'Missing baggage claim form', zh: '遺失行李申報單' },
      intro: el('div', { class: 'doc' }, 'Flight number / Description of bag / Contents (2–3 things) / Hotel address in Harbor City'),
      model: 'Flight number: MA 205\nDescription: a medium blue suitcase with a yellow name tag\nContents: clothes, a camera charger, two books\nHotel: Harbor Inn, 12 Harbor Road',
      starter: 'Flight number: \nDescription: \nContents: \nHotel: ',
      checks: [
        { en: 'Flight number MA 205', zh: '航班號', test: (t) => /ma ?205/i.test(t) },
        { en: 'Color + "suitcase" or "bag"', zh: '顏色與行李', test: (t) => /blue/i.test(t) && /suitcase|bag/i.test(t) },
        { en: 'At least two contents', zh: '寫兩樣以上的內容物', test: (t) => { const m = t.match(/contents?:(.*)/i); return !!m && m[1].split(/,| and /).filter((x) => x.trim()).length >= 2; } },
        { en: 'Hotel name', zh: '飯店名稱', test: (t) => /hotel:.*harbor inn/i.test(t) },
      ],
      hints: ['MA 205', 'a medium blue suitcase with a yellow name tag', 'clothes, ', 'a camera charger', 'Harbor Inn, 12 Harbor Road'],
    });
    c.result.total++; if (r?.complete) c.result.ok++;
    await c.ask('nina', "Thank you. Here's your reference number: HC-4471. Do you have any questions?", '謝謝，你的查詢編號是 HC-4471，還有問題嗎？', {
      answers: ['How long will it take?', 'Will you call me when you find it?', 'Could you deliver it to my hotel?', "No, that's all. Thank you."],
      need: [['how long', 'call', 'deliver', 'when', 'thank', 'thanks', 'all', 'could', 'will']],
      options: [{ en: 'Will you call me when you find it?', ok: true }, { en: 'How long will it take?', ok: true }],
      item: 'could_you',
    });
    await c.say('nina', "We'll call you as soon as we find it. Usually by tomorrow morning.", '找到後馬上打給你，通常明早前。');
    await c.buddy("Good news! I just got a message — they found our bag. It'll be at the hotel tonight. 😊", '好消息！剛收到訊息，行李找到了，今晚會送到飯店。', 'happy');
  },
});

// ======================= 飯店 =======================
defineMission({
  id: 'hotel_checkin', scene: 'hotel', order: 1, level: 'A2', icon: '🏨',
  title: { en: 'Hotel Check-in', zh: '飯店入住' },
  goal: { en: 'Check in, confirm your dates and get the important information.', zh: '辦理入住、確認日期，問到重要資訊。' },
  skills: ['speaking', 'listening', 'travel'], domainSkills: ['travel'],
  reward: { xp: 45, coins: 24 }, card: { icon: '🏨', en: 'Welcome Guest', zh: '貴賓入住卡' },
  async run(c) {
    const I = c.I;
    await c.listenDo({ en: 'Ring the bell at the front desk.', zh: '按櫃台的服務鈴。', targets: ['bell', 'front_desk', 'npc:leo'], item: 'reception' });
    await c.ask('leo', 'Good evening! Welcome to the Harbor Inn. How can I help you?', '晚安！歡迎光臨 Harbor Inn，需要什麼服務？', {
      answers: ["Hi, I have a reservation. I'd like to check in, please.", "I'd like to check in. I have a reservation.", 'Hello, I booked a room for five nights.'],
      need: [['reservation', 'check in', 'check-in', 'booked', 'booking']], polite: true,
      options: [{ en: "Hi, I have a reservation. I'd like to check in, please.", ok: true }, { en: 'I want room.', ok: 'meh', why: 'Clear! At a hotel: "I have a reservation."', whyZh: '懂！在飯店可以說：I have a reservation.' }],
      item: 'check_in', words: ['hotel'],
    });
    await c.ask('leo', 'May I have your name, please?', '請問您的大名？', {
      answers: [`It's ${c.state.nickname || 'Alex'}.`, `My name is ${c.state.nickname || 'Alex'}.`, `${c.state.nickname || 'Alex'}.`],
      need: [[...(c.state.nickname || 'alex').toLowerCase().split(/\s+/), 'name']],
      options: [{ en: `My name is ${c.state.nickname || 'Alex'}.`, ok: true }],
    });
    await c.say('leo', 'Thank you. I have you for five nights, checking out on Monday the fifteenth. Is that right?', '謝謝。您住五晚，15 號星期一退房，對嗎？');
    await c.respondHere({
      answers: ["Yes, that's right.", "Yes, that's correct.", 'Yes, five nights.'], need: [['yes', 'right', 'correct']],
      options: [{ en: "Yes, that's right.", ok: true }],
    });
    await c.say('leo', 'Here is your key card. You are in room five-one-two, on the fifth floor.', '這是房卡，房號 512，在五樓。', { hideText: true });
    c.learn('key_card');
    await c.choose('buddy', "What's our room number?", '我們房號是幾號？', [{ en: '512', ok: true }, { en: '215', why: 'Listen: five-one-two.', whyZh: '是 five-one-two。' }, { en: '502', why: 'Five-ONE-two.', whyZh: '中間是 one。' }], { skills: ['listening'] });
    await c.ask('leo', 'Do you have any questions?', '還有問題嗎？', {
      answers: ['What time is breakfast?', 'When is breakfast served?', 'What time does breakfast start?'],
      need: [['breakfast']], options: [{ en: 'What time is breakfast?', ok: true }, { en: 'Breakfast time?', ok: 'meh', why: 'Full question: "What time is breakfast?"', whyZh: '完整問：What time is breakfast?' }],
      prompt: { en: 'Ask about breakfast.', zh: '問早餐時間。' }, item: 'what_time_does', words: ['breakfast'],
    });
    await c.say('leo', `Breakfast is from ${HOTEL.breakfast} in the Sea View Room on the second floor.`, `早餐 ${HOTEL.breakfast}，在二樓海景廳。`);
    await c.ask('leo', 'Anything else?', '還有嗎？', {
      answers: ["What's the Wi-Fi password?", 'Could I have the Wi-Fi password, please?', 'Is there Wi-Fi in the room?'],
      need: [['wi-fi', 'wifi', 'password', 'internet']], options: [{ en: "What's the Wi-Fi password?", ok: true }, { en: 'Could I have the Wi-Fi password, please?', ok: true }],
      prompt: { en: 'Ask about the Wi-Fi.', zh: '問 Wi-Fi。' }, item: 'could_you', words: ['wifi_password'],
    });
    await c.say('leo', "It's on the card: H-A-R-B-O-R, two-oh-two-six. With a capital H.", '寫在卡片上：Harbor2026，H 大寫。');
    await c.sheet((b, done) => {
      const inp = el('input', { class: 'field', placeholder: 'Wi-Fi password', autocomplete: 'off', 'data-answer': HOTEL.wifi });
      inp.addEventListener('keydown', (e) => e.stopPropagation());
      const fb = el('div', {});
      b.append(el('h2', {}, '📶 Connect to Wi-Fi'), el('p', { class: 'sub' }, 'Network: HarborInn_Guest · Type the password you heard. 輸入剛剛聽到的密碼'), inp, fb,
        el('div', { class: 'center-actions' }, el('button', { class: 'btn ghost', onclick: () => Speech.speak('H, A, R, B, O, R, two, oh, two, six. Capital H.', { who: 'leo', slow: true }) }, '🔊 Again'),
          el('button', { class: 'btn', onclick: () => {
            const ok = inp.value.trim() === HOTEL.wifi;
            c.result.total++;
            if (ok) { c.result.ok++; c.G.sound.good(); done(); return; }
            c.G.sound.gentle(); fb.innerHTML = '';
            fb.append(el('div', { class: 'feedback bad' }, /harbor2026/i.test(inp.value.trim()) ? 'Almost! Passwords care about capital letters: capital H.' : 'Not quite. Listen again: H-A-R-B-O-R + 2026.', el('span', { class: 'zh' }, '密碼有分大小寫，H 要大寫。')));
          } }, 'Connect ✓')));
    });
    c.learn('wifi_password');
    await c.say('leo', 'The elevator is on your right. Enjoy your stay!', '電梯在您右手邊，祝您住得愉快！');
    await c.listenDo({ en: 'Take the elevator to the fifth floor.', zh: '搭電梯到五樓。', targets: 'elevator', item: 'elevator' });
  },
});

defineMission({
  id: 'room_problem', scene: 'hotel', order: 2, level: 'B1', icon: '🥵',
  title: { en: 'Something Is Wrong in My Room', zh: '房間出問題了' },
  goal: { en: 'Explain what isn\'t working and ask for what you need.', zh: '說明哪裡壞了，提出需要的東西。' },
  skills: ['speaking', 'listening', 'travel'], domainSkills: ['travel'],
  reward: { xp: 45, coins: 25 }, card: { icon: '🛎️', en: 'Smooth Stay', zh: '住得舒服卡' },
  requires: need('hotel_checkin', 'Check in at the Harbor Inn first.', '先在飯店辦理入住。'),
  async run(c) {
    const I = c.I;
    I.acBreak();
    await c.buddy("Phew, it's hot in our room. Let's turn on the air conditioner.", '房間好熱，開冷氣吧。');
    await c.listenDo({ en: 'Use the remote to turn on the air conditioner.', zh: '用遙控器開冷氣。', targets: ['remote', 'air_conditioner'], item: 'remote' });
    await c.buddy("Hmm... nothing. The air conditioner isn't working. And there's only one towel!", '嗯…沒反應，冷氣壞了。而且只有一條毛巾！', 'think');
    c.learn('air_conditioner'); c.learn('isnt_working');
    await c.listenDo({ en: 'Call the front desk.', zh: '打電話給櫃台。', targets: 'telephone', item: 'telephone' });
    await c.ask('leo', 'Front desk, this is Leo speaking. How may I help you?', '櫃台您好，我是 Leo，有什麼需要？', {
      answers: ["Hi, this is room 512. The air conditioner isn't working.", "Hello, I'm in room 512. The air conditioner doesn't work.", "The air conditioner in room 512 isn't working. Could you send someone?"],
      need: [['air conditioner', 'ac', 'a/c', 'aircon'], ["isn't", "doesn't", 'not', 'broken']],
      options: [{ en: "Hi, this is room 512. The air conditioner isn't working.", ok: true }, { en: 'Air conditioner is bad.', ok: 'meh', why: 'Natural: "The air conditioner isn\'t working."', whyZh: '自然說法：The air conditioner isn\'t working.' }],
      item: 'isnt_working', skills: ['speaking'],
    });
    await c.say('leo', "I'm very sorry. I'll send someone up right away. Is there anything else?", '非常抱歉，馬上派人上去。還有其他需要嗎？');
    await c.respondHere({
      answers: ['Could I have an extra towel, please?', 'Could you bring two more towels, please?', 'Yes, could I get some extra towels?'],
      need: [['towel', 'towels']], polite: true,
      options: [{ en: 'Could I have an extra towel, please?', ok: true }, { en: 'Bring towels.', ok: 'meh', why: 'Polite: "Could I have an extra towel, please?"', whyZh: '禮貌說法：Could I have an extra towel, please?' }],
      item: 'could_you', words: ['towel'],
    });
    await c.say('leo', "Of course. We'll bring them with the technician.", '好的，會跟技師一起送上去。');
    await c.wait(500);
    await I.deliverTowels();
    await c.say('nina', "Hi! Here are your towels. Let me check the air conditioner... Ah, the batteries in the remote were dead. Try it now!", '這是毛巾。我看看冷氣…原來是遙控器沒電了，再試試！');
    I.acWorks();
    await c.listenDo({ who: 'nina', en: 'Try the remote again.', zh: '再按一次遙控器。', targets: ['remote', 'air_conditioner'] });
    await c.ask('nina', 'Is it working now?', '現在可以了嗎？', {
      answers: ["Yes, it's working now. Thank you so much!", "Yes, it's nice and cool. Thanks!", 'It works! Thank you for your help.'],
      need: [['yes', 'works', 'working', 'thank', 'thanks']], options: [{ en: "Yes, it's working now. Thank you so much!", ok: true }],
    });
    await c.buddy('"…isn\'t working" + "Could I have…?" will help you in any hotel in the world!', '「…isn\'t working」和「Could I have…?」在世界上任何飯店都用得到！', 'clap');
  },
});

defineMission({
  id: 'hotel_checkout', scene: 'hotel', order: 3, level: 'B1', icon: '🧾',
  title: { en: 'Check-out Day', zh: '退房日' },
  goal: { en: 'Ask for a late check-out, check the bill and fix a mistake politely.', zh: '詢問延遲退房、核對帳單、有禮貌地指出錯誤。' },
  skills: ['speaking', 'reading', 'travel'], domainSkills: ['travel'],
  reward: { xp: 48, coins: 26 }, card: { icon: '🧾', en: 'Careful Checker', zh: '細心核對卡' },
  requires: need('hotel_checkin', 'Check in at the Harbor Inn first.', '先在飯店辦理入住。'),
  async run(c) {
    await c.buddy(`It's our last day. Check-out is at ${HOTEL.checkout}, but our flight is in the evening.`, '最後一天了，11 點要退房，但我們的班機在晚上。', 'think');
    c.learn('would_it_be_possible');
    await c.ask('leo', 'Good morning! How was your stay?', '早安！住得還好嗎？', {
      answers: ['It was great, thank you. Would it be possible to check out late?', 'Very nice! Could I have a late check-out?', 'Great, thanks. Is it possible to check out at one?'],
      need: [['late', 'later', 'one', '1', 'two', '2']],
      options: [{ en: 'It was great, thanks. Would it be possible to check out late?', ok: true }, { en: 'I check out late.', ok: 'meh', why: 'Ask, don\'t tell: "Would it be possible to check out late?"', whyZh: '要用詢問：Would it be possible to…?' }],
      item: 'would_it_be_possible',
    });
    await c.say('leo', "Sure, you can stay until one o'clock at no extra charge. Shall I prepare your bill?", '可以，您可以待到一點，不另收費。要幫您準備帳單嗎？');
    await c.respondHere({ answers: ['Yes, please.', 'Yes, thank you.'], need: [['yes', 'please']], options: [{ en: 'Yes, please.', ok: true }], words: ['bill'] });
    await c.sheet((b, done) => b.append(
      el('h2', {}, '🧾 Harbor Inn — Bill'),
      el('div', { class: 'doc' },
        el('div', {}, 'Room 512 · 5 nights × $90 ...... $450.00'),
        el('div', {}, 'Breakfast (included) ...... $0.00'),
        el('div', {}, 'Minibar: 2 sodas ...... $6.00'),
        el('div', {}, 'Minibar: 1 bottle of wine ...... $28.00'),
        el('div', {}, 'Late check-out (1 p.m.) ...... $0.00'),
        el('div', {}, el('b', {}, 'TOTAL ...... $484.00'))),
      el('p', { class: 'sub' }, 'You had two sodas from the minibar. Nothing else. 你只喝了兩罐汽水。'),
      el('div', { class: 'center-actions' }, el('button', { class: 'btn', onclick: () => done() }, 'Checked ✓'))));
    c.learn('minibar');
    await c.choose('buddy', 'Is the bill correct?', '帳單正確嗎？', [
      { en: 'No — we didn\'t have any wine.', ok: true }, { en: 'Yes, everything is correct.', why: 'Look at the minibar lines again.', whyZh: '再看迷你吧台的項目。' }, { en: 'No — breakfast should be free.', why: 'Breakfast is already $0.', whyZh: '早餐已經是 $0 了。' },
    ], { skills: ['reading'] });
    await c.ask('leo', 'Here you are. Is everything OK?', '這是帳單，都沒問題嗎？', {
      answers: ["I'm sorry, but I think there's a mistake. I didn't have any wine.", "Excuse me, I didn't drink the wine from the minibar.", "I think there's a mistake on the bill. I only had two sodas."],
      need: [['mistake', "didn't", 'wrong', 'only', 'not'], ['wine', 'minibar', 'soda', 'sodas', 'bill']], polite: true,
      options: [{ en: "Sorry, I think there's a mistake. I didn't have any wine.", ok: true }, { en: 'This bill is wrong!', ok: 'meh', why: 'Softer: "I think there\'s a mistake."', whyZh: '委婉說法：I think there\'s a mistake.' }],
      item: 'i_think_because',
    });
    await c.say('leo', "Let me check... You're right, I'm so sorry. That was for another room. Your new total is $456.", '我查一下…您說得對，非常抱歉，那是別的房間的。新的總額是 $456。');
    await c.choose('buddy', 'Is $456 correct?', '$456 對嗎？', [{ en: 'Yes: $450 + $6 = $456', ok: true }, { en: 'No, it should be $428', why: '$484 − $28 = $456.', whyZh: '484 − 28 = 456。' }], { skills: ['reading'] });
    await c.ask('leo', 'How would you like to pay?', '要怎麼付款？', {
      answers: ['By card, please.', "I'll pay by credit card.", 'Can I pay by card?'], need: [['card', 'cash']], options: [{ en: "I'll pay by card, please.", ok: true }],
    });
    await c.ask('leo', 'Thank you for staying with us. Can we help with anything else?', '謝謝您的入住，還有需要幫忙的嗎？', {
      answers: ['Could you keep my luggage until this afternoon?', 'Can I leave my bags here until five?', "No, that's all. Thank you for everything!"],
      need: [['luggage', 'bags', 'bag', 'all', 'thank', 'thanks', 'keep', 'leave']],
      options: [{ en: 'Could you keep my luggage until this afternoon?', ok: true }, { en: "No, that's all. Thank you for everything!", ok: true }],
      item: 'could_you',
    });
    await c.say('leo', 'Of course! Have a safe trip home.', '當然！祝您一路平安。');
  },
});

// ======================= 旅遊服務中心 =======================
defineMission({
  id: 'city_directions', scene: 'info', order: 1, level: 'A2', icon: '🧭',
  title: { en: 'Finding Your Way', zh: '問路與看地圖' },
  goal: { en: 'Ask for directions and follow them on the city model.', zh: '用英文問路，在城市模型上跟著路線找到地點。' },
  skills: ['listening', 'speaking', 'travel'], domainSkills: ['travel'],
  reward: { xp: 42, coins: 22 }, card: { icon: '🧭', en: 'City Explorer', zh: '城市探險卡' },
  async run(c) {
    await c.say('sophie', "Hi, welcome to Harbor City Tourist Information! I'm Sophie. Here's a free map.", '嗨，歡迎來到港灣市旅遊服務中心！我是 Sophie，這是免費地圖。');
    await c.listenDo({ en: 'Find "You are here" on the city model.', zh: '在城市模型上找到「你在這裡」。', targets: 'you_are_here', item: 'map', hideText: false });
    c.learn('map'); c.learn('turn_left'); c.learn('go_straight');
    const order = ['museum', ...['aquarium', 'park', 'market', 'pier', 'lighthouse', 'bank'].sort(() => Math.random() - 0.5).slice(0, 2)];
    let first = true;
    for (const id of order) {
      const L = LANDMARKS[id];
      if (first) {
        await c.ask('sophie', 'Where would you like to go?', '你想去哪裡？', {
          answers: ['How do I get to the museum?', 'Could you tell me the way to the museum?', 'Excuse me, where is the museum?'],
          need: [['museum']], polite: true,
          options: [{ en: 'How do I get to the museum?', ok: true }, { en: 'Could you tell me the way to the museum?', ok: true }, { en: 'Museum where?', ok: 'meh', why: 'Try: "How do I get to the museum?"', whyZh: '可以說：How do I get to the museum?' }],
          item: 'how_do_i_get', words: ['museum'],
        });
        first = false;
      }
      await c.listenDo({ who: 'sophie', en: L.dir, zh: L.dirZh, targets: 'lm_' + id, item: 'how_do_i_get',
        wrong: (h) => (h.startsWith('lm_') ? `That's the ${LANDMARKS[h.slice(3)].en}. Start at "You are here" and follow the directions again.` : null) });
      c.learn(L.word);
      if (id !== order[order.length - 1]) {
        const nx = LANDMARKS[order[order.indexOf(id) + 1]];
        await c.say('buddy', `Now let's ask about the ${nx.en}.`, `再問問${nx.zh}。`);
        await c.respondHere({
          answers: [`How do I get to the ${nx.en}?`, `Could you tell me the way to the ${nx.en}?`, `Where is the ${nx.en}?`],
          need: [[...nx.en.split(' ')]], polite: true,
          options: [{ en: `How do I get to the ${nx.en}?`, ok: true }, { en: `Could you tell me the way to the ${nx.en}?`, ok: true }],
          item: 'how_do_i_get',
        });
      }
    }
    await c.choose('buddy', 'The museum is "across from the bank". What does that mean?', '博物館在銀行「對面」是什麼意思？', [
      { en: 'They are on opposite sides of the street.', ok: true }, { en: 'They are next to each other.', why: '"Next to" = side by side. "Across from" = on the other side of the street.', whyZh: 'next to 是旁邊，across from 是馬路對面。' },
    ], { skills: ['grammar'], item: 'across_from' });
    c.learn('across_from');
    await c.say('sophie', 'You read maps like a local! Enjoy Harbor City.', '你看地圖像本地人一樣！好好享受港灣市。');
  },
});

defineMission({
  id: 'book_a_tour', scene: 'info', order: 2, level: 'B1', icon: '🚤',
  title: { en: 'Book a Tour', zh: '預訂導覽行程' },
  goal: { en: 'Read the brochures, choose a tour that fits your plans and book it.', zh: '看懂行程介紹，選出符合條件的導覽並預訂。' },
  skills: ['reading', 'speaking', 'travel'], domainSkills: ['travel'],
  reward: { xp: 45, coins: 24 }, card: { icon: '🚤', en: 'Tour Booker', zh: '行程達人卡' },
  async run(c) {
    await c.buddy("Let's book a tour! Our plan: we're free in the morning, our budget is under $20, and we want to see the lighthouse.", '來訂導覽吧！條件：早上有空、預算 20 美元內、想看燈塔。', 'think');
    await c.listenDo({ en: 'Look at the tour brochures.', zh: '看看導覽手冊。', targets: 'brochures', item: 'brochure' });
    await c.sheet((b, done) => b.append(el('h2', {}, '🗺️ Harbor City Tours'), ...TOURS.map((t) => el('div', { class: 'doc', style: 'margin-bottom:8px' }, el('b', {}, `${t.en} — $${t.price}`), el('div', {}, `${t.time} · ${t.len}`), el('div', {}, t.about))), el('div', { class: 'center-actions' }, el('button', { class: 'btn', onclick: () => done() }, 'I read them ✓'))));
    c.learn('tour');
    await c.choose('buddy', 'Which tour fits our plan? (morning, under $20, the lighthouse)', '哪個行程符合條件？', TOURS.map((t) => ({ en: `${t.en} ($${t.price}, ${t.time})`, ok: t.id === 'boat', why: t.id === 'walk' ? 'Cheap and in the morning, but no lighthouse.' : t.id === 'food' ? 'It\'s in the evening and $35.' : 'It\'s in the afternoon and $25.', whyZh: t.id === 'walk' ? '便宜又在早上，但沒有燈塔。' : t.id === 'food' ? '晚上而且 35 元。' : '下午而且 25 元。' })), { skills: ['reading'] });
    await c.ask('sophie', 'Have you decided?', '決定好了嗎？', {
      answers: ["I'd like to book the Harbor Boat Tour for tomorrow, please.", 'Can I book the boat tour for two people?', "We'd like two tickets for the boat tour tomorrow morning."],
      need: [['boat'], ['book', 'like', 'tickets', 'ticket', 'can', 'could']], polite: true,
      options: [{ en: "I'd like to book the Harbor Boat Tour for tomorrow, please.", ok: true }, { en: 'Boat.', ok: 'meh', why: 'Full sentence: "I\'d like to book the boat tour."', whyZh: '完整說：I\'d like to book the boat tour.' }],
      item: 'id_like',
    });
    await c.ask('sophie', 'Great choice! Do you have any questions about the tour?', '好選擇！對行程有問題嗎？', {
      answers: ['Where does the tour start?', 'What should I bring?', 'Is it OK if it rains?', 'How long is the tour?'],
      need: [['where', 'what', 'how', 'is', 'when', 'do']], minWords: 3,
      options: [{ en: 'Where does the tour start?', ok: true }, { en: 'What should I bring?', ok: true }, { en: 'What happens if it rains?', ok: true }],
    });
    await c.say('sophie', 'It starts at the ferry pier at ten. Bring a jacket — it can be windy on the water. If it rains, you can change to another day for free.', '十點在渡輪碼頭出發。帶件外套，海上風大。下雨可以免費改期。');
    await c.choose('buddy', 'What should we bring?', '要帶什麼？', [{ en: 'A jacket', ok: true }, { en: 'An umbrella', why: 'She said a jacket, because it\'s windy.', whyZh: '她說要帶外套，因為海上風大。' }, { en: 'Lunch', why: 'Listen again: "Bring a jacket".', whyZh: '再聽一次：Bring a jacket。' }], { skills: ['listening'] });
    await c.pay(18, { who: 'sophie', en: "That's eighteen dollars, please.", zh: '18 美元。' });
    await c.say('sophie', 'Here are your tickets. Have fun on the water!', '這是票，海上玩得開心！');
  },
});

defineMission({
  id: 'postcard', scene: 'info', order: 3, level: 'A2', icon: '💌',
  title: { en: 'A Postcard Home', zh: '寄一張明信片回家' },
  goal: { en: 'Buy a postcard and a stamp, write about your trip and mail it.', zh: '買明信片和郵票、寫下旅行點滴並寄出。' },
  skills: ['writing', 'speaking', 'travel'], domainSkills: ['travel'],
  reward: { xp: 42, coins: 22 }, card: { icon: '💌', en: 'Wish You Were Here', zh: '想念你卡' },
  async run(c) {
    await c.buddy("Let's send a postcard to our friends in English Town!", '寄張明信片給小鎮的朋友吧！', 'happy');
    await c.listenDo({ en: 'Pick a postcard from the rack.', zh: '從架上挑一張明信片。', targets: 'postcards', item: 'postcard' });
    await c.ask('sophie', 'Nice choice! Anything else?', '眼光真好！還需要別的嗎？', {
      answers: ['Do you sell stamps?', 'Could I have a stamp for this postcard, please?', 'I also need a stamp. How much is it?'],
      need: [['stamp', 'stamps']], polite: true,
      options: [{ en: 'Do you sell stamps?', ok: true }, { en: 'Could I have a stamp, please?', ok: true }],
      item: 'do_you_have', words: ['stamp'],
    });
    await c.say('sophie', 'Sure. The postcard is one fifty and the stamp is one dollar.', '明信片 1.5 元，郵票 1 元。');
    await c.pay(2.5, { who: 'sophie', en: "That's two fifty in total.", zh: '共 $2.50。' });
    await c.choose('buddy', 'Which sentence is best for a postcard?', '哪句最適合寫在明信片上？', [
      { en: 'Wish you were here!', ok: true }, { en: 'I request your attendance.', why: 'Too formal for a postcard.', whyZh: '太正式了，不適合明信片。' }, { en: 'Please reply ASAP.', why: 'That sounds like a work email.', whyZh: '像工作信件。' },
    ], { skills: ['writing'] });
    const r = await c.write({
      title: { en: 'Write your postcard', zh: '寫明信片' },
      intro: el('p', { class: 'sub' }, 'To your friends in English Town (Sam, Emma, Ben…). Say where you are, what you did (past) and what you are going to do. 說在哪裡、做了什麼（過去式）、接下來要做什麼。'),
      model: "Dear Sam,\n\nGreetings from Harbor City! Yesterday I visited the lighthouse and ate fresh fish at the market. The weather is sunny and warm. Tomorrow I'm going to take a boat tour.\n\nWish you were here!\n" + (c.state.nickname || 'Alex'),
      starter: 'Dear ',
      checks: [
        { en: 'Greeting (Dear / Hi …)', zh: '開頭稱呼', test: (t) => /^(dear|hi|hello)\b/i.test(t.trim()) },
        { en: 'Where you are (Harbor City)', zh: '寫出地點', test: (t) => /harbor city/i.test(t) },
        { en: 'Something you did (past: visited, ate, saw…)', zh: '用過去式寫做過的事', test: (t) => /\b(visited|ate|saw|went|took|bought|walked|tried|met|had)\b/i.test(t) },
        { en: 'A plan (going to / will)', zh: '寫計畫', test: (t) => /going to|\bwill\b|'ll/i.test(t) },
        { en: 'Closing (Wish you were here / See you soon)', zh: '結尾', test: (t) => /(wish you were here|see you|love|best|take care|miss you)/i.test(t) },
      ],
      hints: ['Greetings from Harbor City!', 'Yesterday I visited ', 'The weather is ', "Tomorrow I'm going to ", 'Wish you were here!'],
    });
    c.result.total++; if (r?.complete) c.result.ok++;
    await c.listenDo({ en: 'Put the stamp on and drop it in the mailbox.', zh: '貼上郵票，投進郵筒。', targets: 'mailbox', item: 'postcard' });
    await c.say('sophie', "It'll arrive in about a week. Your friends will love it!", '大約一週會到，朋友一定會很開心！');
    c.state.flags = c.state.flags || {}; c.state.flags.postcardSent = true;
  },
});
