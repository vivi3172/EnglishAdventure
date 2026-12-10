// 個人化學習記憶：記錄每個單字／片語／句型的熟悉程度，用間隔複習排程。
import { VOCAB } from './vocab.js';
import { item as phraseItem } from './phrases.js';

const DAY = 86400000;
let S = null; // state.learn
let onEvent = () => {};
export function bindLearn(learnState, eventCb) { S = learnState; if (eventCb) onEvent = eventCb; }

export function lookup(id) { return VOCAB[id] || phraseItem(id); }

function rec(id) {
  if (!S.items[id]) S.items[id] = { seen: 0, ok: 0, bad: 0, streak: 0, ivl: 0, due: 0, last: 0, first: Date.now(), hints: 0, ctx: [] };
  return S.items[id];
}

// 看到／聽到（第一次接觸）
export function expose(id, context) {
  if (!lookup(id)) return false;
  const isNew = !S.items[id];
  const r = rec(id);
  r.seen++;
  r.last = Date.now();
  if (context && !r.ctx.includes(context)) r.ctx.push(context);
  if (isNew) { r.due = Date.now() + DAY * 0.5; onEvent('new', id); }
  return isNew;
}

// 回想／使用的結果
export function grade(id, correct, { hint = false, context, kind } = {}) {
  if (!lookup(id)) return;
  const r = rec(id);
  r.last = Date.now();
  if (context && !r.ctx.includes(context)) r.ctx.push(context);
  if (hint) r.hints++;
  if (correct) {
    r.ok++;
    r.streak++;
    r.ivl = r.ivl <= 0 ? 1 : Math.min(120, r.ivl * (hint ? 1.5 : 2.3));
    r.due = Date.now() + r.ivl * DAY;
  } else {
    r.bad++;
    r.streak = 0;
    r.ivl = 0.3;
    r.due = Date.now() + 10 * 60000;
    addMistake({ key: id, kind: kind || 'word', text: lookup(id).en, note: '' });
  }
}

export function mastery(id) {
  const r = S.items[id];
  if (!r) return 0;
  if (r.streak === 0) return r.ok > 0 ? 2 : 1;
  if (r.streak === 1) return 2;
  if (r.streak === 2) return 3;
  if (r.streak === 3 || r.ivl < 7) return 4;
  return 5;
}
export const MASTERY_LABEL = ['未學', '初次見面', '有點印象', '漸漸熟悉', '熟悉', '已掌握'];
export const MASTERY_EN = ['New', 'Met', 'Familiar', 'Getting there', 'Good', 'Mastered'];

export function known(id) { return !!S.items[id]; }
export function allIds(type) { return Object.keys(S.items).filter((id) => !type || lookup(id)?.type === type); }

// 到期需要複習的項目（最急的在前）
export function dueItems(n = 8, { type } = {}) {
  const now = Date.now();
  return Object.entries(S.items)
    .filter(([id, r]) => r.due <= now && lookup(id) && (!type || lookup(id).type === type))
    .sort((a, b) => (b[1].bad - b[1].ok * 0.5) - (a[1].bad - a[1].ok * 0.5) || a[1].due - b[1].due)
    .slice(0, n).map(([id]) => id);
}

// 從候選清單中，優先挑「還不熟／快忘記／常錯」的項目（讓複習自然融入任務）
export function pickWeak(pool, n = 1, rand = Math.random) {
  const now = Date.now();
  const scored = pool.map((id) => {
    const r = S.items[id];
    let s = rand() * 0.8;
    if (!r) s += 1;                       // 沒學過的也值得出現
    else {
      s += r.bad * 0.8 - r.streak * 0.6;
      if (r.due <= now) s += 1.5;
    }
    return [id, s];
  }).sort((a, b) => b[1] - a[1]);
  return scored.slice(0, n).map((x) => x[0]);
}

// ---- 我的錯誤筆記 ----
export function addMistake({ key, kind, text, note = '', fix = '' }) {
  const m = S.mistakes.find((x) => x.key === key && x.kind === kind);
  if (m) { m.count++; m.last = Date.now(); if (note) m.note = note; if (fix) m.fix = fix; m.resolved = false; }
  else S.mistakes.unshift({ key, kind, text, note, fix, count: 1, last: Date.now(), resolved: false });
  if (S.mistakes.length > 120) S.mistakes.length = 120;
}
export function resolveMistake(key) {
  const m = S.mistakes.find((x) => x.key === key);
  if (m) m.resolved = true;
}
export function mistakes() { return S.mistakes; }
export function stats() {
  const ids = Object.keys(S.items);
  const by = (t) => ids.filter((id) => lookup(id)?.type === t);
  return {
    words: by('word').length, phrases: by('phrase').length, patterns: by('pattern').length,
    mastered: ids.filter((id) => mastery(id) >= 4).length,
    due: dueItems(999).length,
  };
}
