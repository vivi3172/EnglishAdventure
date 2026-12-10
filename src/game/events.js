// 小鎮生活事件：每天依日期、天氣與玩家進度挑一件「今天發生的事」。
// 事件會把玩家帶到某個任務（同一個學習目標在不同情境重複練習）；完成當天的事件可以拿到額外獎勵。
import { MISSIONS } from '../missions/engine.js';
import { today } from '../engine/save.js';

export const EVENTS = [
  { id: 'umbrella', icon: '☔', mission: 'rainy_day', when: (c) => c.weather === 'rain' || c.weather === 'snow',
    en: "It's raining and you don't have an umbrella. Let's buy one at Thread & Co.!", zh: '下雨了，你沒有傘。去服飾店買一把吧！', phrase: "Don't forget your umbrella." },
  { id: 'no_milk', icon: '🥛', mission: 'breakfast_list',
    en: "Oh no — there's no milk in the fridge! Let's go to FreshMart.", zh: '糟糕，冰箱裡沒有牛奶了！去超市吧。', phrase: "We've run out of milk." },
  { id: 'dinner_invite', icon: '🍝', mission: 'dinner_customer', when: (c) => c.pod !== 'morning',
    en: 'Sam invited you to dinner at Sunny Table tonight!', zh: 'Sam 邀你今晚到陽光餐桌吃晚餐！', phrase: 'Would you like to have dinner with me?' },
  { id: 'train_leaving', icon: '🚆', mission: 'platform_change',
    en: "Your train to Old Harbor leaves soon. Let's check the platform!", zh: '去 Old Harbor 的火車快開了，確認一下月台！', phrase: 'Which platform does it leave from?' },
  { id: 'surprise_meeting', icon: '📣', mission: 'standup',
    en: 'Mia scheduled a quick English meeting at Bytewood Tech this morning.', zh: 'Mia 臨時安排了一場英文會議。', phrase: 'Are there any blockers?' },
  { id: 'client_bug', icon: '🐞', mission: 'bug_report',
    en: 'A client reported a new problem. The login page is not responding!', zh: '客戶回報新問題：登入頁沒有回應！', phrase: 'I can reproduce the issue.' },
  { id: 'seasonal_drink', icon: '🎃', mission: 'special_order',
    en: (c) => `Morning Bean has a new ${c.season} special drink! Let's try it.`, zh: '咖啡廳推出季節限定飲品，去試試！', phrase: "What do you recommend?" },
  { id: 'birthday', icon: '🎂', mission: 'cake_order',
    en: "Sam's birthday is this weekend. Let's order a cake!", zh: 'Sam 這週末生日，去訂蛋糕吧！', phrase: "I'd like to order a birthday cake." },
  { id: 'hot_room', icon: '🥵', mission: 'room_problem', travel: true,
    en: "The air conditioner in your hotel room isn't working again!", zh: '飯店房間的冷氣又壞了！', phrase: "The air conditioner isn't working." },
  { id: 'lost_dog', icon: '🐶', mission: 'lost_dog', when: (c) => c.weather !== 'rain',
    en: "Kate can't find her dog in Maple Park. Let's help!", zh: 'Kate 在公園找不到她的狗，去幫忙吧！', phrase: 'What does your dog look like?' },
  { id: 'lost_bag', icon: '🧳', mission: 'lost_bag', travel: true,
    en: "You lost your bag on your trip! Ask Baggage Services for help.", zh: '旅途中行李不見了！去行李服務處求助。', phrase: 'Could you help me?' },
  { id: 'library_due', icon: '📚', mission: 'find_a_book',
    en: 'Lily says the library is very busy today. Can you help readers find books?', zh: '圖書館今天很忙，可以幫讀者找書嗎？', phrase: "I'm looking for a book about..." },
  { id: 'new_shirt', icon: '👕', mission: 'right_size',
    en: 'You need a new T-shirt for the Park Run. Thread & Co. has a sale!', zh: '路跑需要新 T 恤，服飾店正在特價！', phrase: 'Do you have this in a large?' },
];

const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };

// 今天的事件（同一天固定；可以用「換一個」換成別的）
export function todaysEvent(G) {
  const S = G.state;
  const ctx = { weather: G.weatherNow?.() || 'sunny', season: G.seasonNow?.() || 'summer', pod: G.partOfDay?.() || 'day' };
  S.event = S.event || {};
  if (S.event.date === today() && EVENTS.find((e) => e.id === S.event.id)) return { ev: EVENTS.find((e) => e.id === S.event.id), ctx, done: !!S.event.done };
  // 可用的事件：任務存在、未被鎖住、天氣條件符合；優先選已經玩過的任務（複習），偶爾給新任務
  const ok = EVENTS.filter((e) => MISSIONS[e.mission] && !G.missionLock?.(MISSIONS[e.mission]) && (!e.when || e.when(ctx)));
  if (!ok.length) return null;
  const skip = S.event.skipDate === today() ? S.event.skip || 0 : 0;
  const weather = ok.find((e) => e.id === 'umbrella');
  const pool = ok.length > 1 && S.event.prev ? ok.filter((e) => e.id !== S.event.prev) : ok;
  const pick = !skip && weather && hash(today() + 'w') < 0.7 ? weather : pool[Math.floor(hash(today() + ':' + skip) * pool.length)];
  S.event = { date: today(), id: pick.id, done: false, skip, skipDate: today() };
  return { ev: pick, ctx, done: false };
}
// 換一個事件（今天不想做這件事）
export function reroll(G) {
  const S = G.state;
  if (!S.event || S.event.done) return todaysEvent(G);
  S.event = { date: '', prev: S.event.id, skip: (S.event.skipDate === today() ? S.event.skip || 0 : 0) + 1, skipDate: today() };
  return todaysEvent(G);
}
export const eventText = (ev, ctx) => (typeof ev.en === 'function' ? ev.en(ctx) : ev.en);

// 任務完成時檢查：是不是今天的事件
export function onMissionDone(G, missionId) {
  const S = G.state;
  if (!S.event || S.event.date !== today() || S.event.done) return null;
  const ev = EVENTS.find((e) => e.id === S.event.id);
  if (!ev || ev.mission !== missionId) return null;
  S.event.done = true;
  S.eventsDone = S.eventsDone || [];
  S.eventsDone.push({ id: ev.id, date: today() });
  return ev;
}
