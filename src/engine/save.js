// 遊戲進度保存（只存在本機瀏覽器，不需要帳號或任何個人資料）
const KEY = 'english-adventure-save-v1';

export function defaultState() {
  return {
    v: 1,
    created: Date.now(),
    nickname: '',
    look: 0,
    level: 'A1',
    introSeen: false,
    tutorial: 0,              // 0 尚未開始、1 已見到 Buddy、2 已進過家、9 完成
    pos: null,                // { x, z, heading, inCar, car: {x,z,heading} }
    revealed: [],             // 已展開的建築
    interiorsSeen: [],
    missions: {},             // { id: { done, last, best } }
    discovered: {},           // { scene: [wordId] } 點擊物品認識的單字
    learn: { items: {}, mistakes: [] },
    favorites: [],
    xp: 0, coins: 20,
    cards: [], stamps: [], achievements: [],
    decor: { owned: [], placed: [] },
    carDecor: { color: 'yellow', owned: ['yellow'], on: [] },
    npc: {},                  // NPC 的記憶 { emma: { met, last, order } }
    log: {},                  // { 'YYYY-MM-DD': { secs, words:[], phrases:[], patterns:[], missions:[], acts:{} } }
    skills: {},               // { listening: { ok, n }, ... } 依實際練習紀錄累計
    daily: null,
    mode: 'story',            // story / free / career / conversation / review / relax              // 今日冒險計畫
    speakCount: 0,
    settings: {
      music: 0.6, sfx: 0.8, voice: 1, voiceRate: 1,
      assist: 'assist',       // assist 輔助 / guide 引導 / immersion 沉浸
      reduceMotion: false, timeMode: 'auto', input: 'auto', dailyLength: 15,
    },
  };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    const d = defaultState();
    return { ...d, ...s, settings: { ...d.settings, ...(s.settings || {}) }, learn: { ...d.learn, ...(s.learn || {}) }, decor: { ...d.decor, ...(s.decor || {}) }, carDecor: { ...d.carDecor, ...(s.carDecor || {}) } };
  } catch {
    return defaultState();
  }
}
export function hasSave() { try { return !!localStorage.getItem(KEY); } catch { return false; } }
export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 私密瀏覽等情況忽略 */ }
}
export function reset() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }

export function today(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
