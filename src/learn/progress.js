// 學習紀錄：每日日誌、能力（依實際練習結果計算，不因登入或遊戲時間增加）
import { today } from '../engine/save.js';
import { lookup, mastery } from './srs.js';

let ST = null;
export function bindProgress(state) { ST = state; }

export function dayLog(date = today()) {
  if (!ST.log[date]) ST.log[date] = { secs: 0, words: [], phrases: [], patterns: [], missions: [], acts: {}, speak: 0 };
  return ST.log[date];
}
export function addTime(secs) { dayLog().secs += secs; }
export function noteNew(id) {
  const it = lookup(id); if (!it) return;
  const L = dayLog();
  const key = it.type === 'word' ? 'words' : it.type === 'phrase' ? 'phrases' : 'patterns';
  if (!L[key].includes(id)) L[key].push(id);
}
export function noteUsed(id) { // 今天使用過的句型
  const it = lookup(id); if (!it || it.type !== 'pattern') return;
  const L = dayLog(); if (!L.patterns.includes(id)) L.patterns.push(id);
}
export function noteMission(id) { const L = dayLog(); if (!L.missions.includes(id)) L.missions.push(id); }

// 能力項目：technique（技能）與 domain（情境領域）
export const SKILLS = [
  { id: 'vocabulary', en: 'Vocabulary', zh: '單字', icon: '🔤' },
  { id: 'listening', en: 'Listening', zh: '聽力', icon: '👂' },
  { id: 'speaking', en: 'Speaking', zh: '口說', icon: '🗣️' },
  { id: 'reading', en: 'Reading', zh: '閱讀', icon: '📖' },
  { id: 'writing', en: 'Writing', zh: '寫作', icon: '✍️' },
  { id: 'grammar', en: 'Grammar', zh: '文法', icon: '🧩' },
  { id: 'daily', en: 'Daily Life', zh: '生活英文', icon: '🏡' },
  { id: 'travel', en: 'Travel English', zh: '旅行英文', icon: '✈️' },
  { id: 'business', en: 'Business English', zh: '職場英文', icon: '💼' },
  { id: 'tech', en: 'Technical English', zh: '技術英文', icon: '💻' },
];

// 記錄一次練習的結果（ok: 是否成功完成）
export function practice(skillIds, ok, weight = 1) {
  const L = dayLog();
  for (const s of skillIds) {
    if (!ST.skills[s]) ST.skills[s] = { ok: 0, n: 0, pts: 0 };
    const r = ST.skills[s];
    r.n++; if (ok) { r.ok++; r.pts += weight; }
    L.acts[s] = (L.acts[s] || 0) + 1;
  }
}

// 能力等級：根據成功完成的練習點數與相關單字熟悉度計算
const TIERS = [0, 6, 18, 40, 80, 150];
export const TIER_NAMES = [['Seed', '種子'], ['Sprout', '發芽'], ['Leaf', '長葉'], ['Branch', '枝幹'], ['Tree', '大樹'], ['Forest', '森林']];
export function skillInfo(id) {
  const r = ST.skills[id] || { ok: 0, n: 0, pts: 0 };
  let pts = r.pts;
  if (id === 'vocabulary') pts += Object.keys(ST.learn.items).filter((k) => lookup(k)?.type === 'word').reduce((a, k) => a + mastery(k) * 0.25, 0);
  let tier = 0;
  while (tier < TIERS.length - 1 && pts >= TIERS[tier + 1]) tier++;
  const next = TIERS[tier + 1];
  const frac = next ? (pts - TIERS[tier]) / (next - TIERS[tier]) : 1;
  return { pts: Math.round(pts * 10) / 10, tier, frac, ok: r.ok, n: r.n, next };
}

export function totals() {
  const days = Object.values(ST.log);
  return {
    secs: days.reduce((a, d) => a + d.secs, 0),
    days: days.filter((d) => d.secs > 60).length,
    speak: ST.speakCount || 0,
  };
}
