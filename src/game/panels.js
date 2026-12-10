// 遊戲面板：英文冒險手帳、每日冒險、地圖、設定、商店、任務總結、角色設定、複習練習、成就
import { el } from '../engine/ui.js';
import { Speech } from '../engine/speech.js';
import { VOCAB, VOCAB_LIST } from '../learn/vocab.js';
import { PHRASES, PATTERNS } from '../learn/phrases.js';
import * as SRS from '../learn/srs.js';
import { SKILLS, skillInfo, TIER_NAMES, totals, dayLog, practice } from '../learn/progress.js';
import { MISSIONS } from '../missions/engine.js';
import { PLACES } from '../world/town.js';
import { PLAYER_LOOKS, playerSVG, NPCS, npcSVG } from '../world/art.js';
import { CAR_COLORS, CAR_DECOR } from '../world/car.js';
import { shuffle } from '../learn/matcher.js';
import { respond } from '../learn/activities.js';
import { today } from '../engine/save.js';
import * as Events from './events.js';

export const SCENES = {
  home: { en: 'My Home', zh: '我的小屋', icon: '🏠', place: 'home' },
  cafe: { en: 'Morning Bean Café', zh: '晨豆咖啡', icon: '☕', place: 'cafe' },
  market: { en: 'FreshMart', zh: '鮮選超市', icon: '🛒', place: 'market' },
  restaurant: { en: 'Sunny Table', zh: '陽光餐桌', icon: '🍝', place: 'restaurant' },
  office: { en: 'Bytewood Tech', zh: '樹位科技', icon: '💻', place: 'tech' },
  bakery: { en: 'Golden Crust Bakery', zh: '金色麵包坊', icon: '🥐', place: 'bakery' },
  clothing: { en: 'Thread & Co.', zh: '線與布服飾店', icon: '👕', place: 'clothing' },
  library: { en: 'Maple Library', zh: '楓葉圖書館', icon: '📚', place: 'library' },
  park: { en: 'Maple Park', zh: '楓葉公園', icon: '🌳', place: 'park' },
  station: { en: 'Maple Station', zh: '楓葉火車站', icon: '🚆', place: 'station' },
  airport: { en: 'Maple Airport', zh: '楓葉機場', icon: '✈️', place: 'airport', travel: true },
  arrival: { en: 'Harbor City Airport', zh: '港灣市機場入境', icon: '🛂', place: 'arrival', travel: true },
  hotel: { en: 'Harbor Inn', zh: '港灣旅館', icon: '🏨', place: 'hotel', travel: true },
  info: { en: 'Tourist Information', zh: '旅遊服務中心', icon: 'ℹ️', place: 'info', travel: true },
};
export const CHAPTER1 = ['home', 'cafe', 'market', 'restaurant', 'office'];
export const TOWN_SCENES = Object.keys(SCENES).filter((s) => !SCENES[s].travel);
export const missionsOf = (scene) => Object.values(MISSIONS).filter((m) => m.scene === scene).sort((a, b) => a.order - b.order);
// 故事主線：先熟悉小鎮生活，完成 6 個任務後買車票去機場，飛到港灣市，再回到小鎮與職場
export const STORY = ['good_morning', 'iced_latte', 'breakfast_list', 'put_away', 'cafe_menu', 'fresh_bread', 'olivers_request', 'rainy_day', 'picnic', 'library_card',
  'station_info', 'train_ticket', 'airport_checkin', 'security_gate', 'immigration', 'baggage_claim', 'hotel_checkin', 'city_directions',
  'chef_mode', 'standup', 'dinner_customer', 'my_routine', 'cake_order', 'right_size', 'lost_dog', 'find_a_book', 'room_problem', 'book_a_tour', 'postcard',
  'barista_helper', 'quantities', 'bakery_helper', 'weekend_plans', 'bug_report', 'server_mode', 'requirements', 'special_order',
  'exchange', 'book_club', 'platform_change', 'flight_delay', 'lost_bag', 'hotel_checkout', 'code_review', 'deployment'];
export const TRAVEL_LIST = ['station_info', 'train_ticket', 'airport_checkin', 'security_gate', 'immigration', 'baggage_claim', 'hotel_checkin', 'city_directions', 'room_problem', 'book_a_tour', 'postcard', 'platform_change', 'flight_delay', 'lost_bag', 'hotel_checkout'];
export const CAREER = ['standup', 'bug_report', 'requirements', 'code_review', 'deployment'];
const done = (S, id) => !!S.missions[id]?.done;
const zhOn = (G) => G.ui.assist === 'assist';
const Z = (G, zh) => (G.ui.assist === 'immersion' ? null : el('small', { class: 'zh' }, ' ' + zh));

// ---------------- 成就 ----------------
export const ACHIEVEMENTS = [
  { id: 'first_adventure', icon: '🌟', en: 'First Adventure', zh: '完成第一個英文任務', test: (S) => Object.values(S.missions).some((m) => m.done) },
  { id: 'coffee_lover', icon: '☕', en: 'Coffee Lover', zh: '完成咖啡廳點餐任務', test: (S) => done(S, 'iced_latte') },
  { id: 'smart_shopper', icon: '🛒', en: 'Smart Shopper', zh: '完成超市購物任務', test: (S) => done(S, 'breakfast_list') },
  { id: 'food_explorer', icon: '🍽️', en: 'Food Explorer', zh: '完成兩種餐廳情境', test: (S) => ['dinner_customer', 'server_mode', 'chef_mode'].filter((x) => done(S, x)).length >= 2 },
  { id: 'daily_hero', icon: '🏡', en: 'Daily English Hero', zh: '完成我的小屋全部任務', test: (S) => missionsOf('home').every((m) => done(S, m.id)) },
  { id: 'meeting_hero', icon: '🧍', en: 'Meeting Hero', zh: '完成英文會議任務', test: (S) => done(S, 'standup') && done(S, 'requirements') },
  { id: 'english_developer', icon: '💻', en: 'English Developer', zh: '完成三個工程師英文任務', test: (S) => CAREER.filter((x) => done(S, x)).length >= 3 },
  { id: 'confident_speaker', icon: '🗣️', en: 'Confident Speaker', zh: '完成 20 次口說或回答練習', test: (S) => (S.speakCount || 0) >= 20 },
  { id: 'listening_master', icon: '👂', en: 'Listening Master', zh: '成功完成 30 次聽力操作', test: (S) => (S.skills.listening?.ok || 0) >= 30 },
  { id: 'vocab_collector', icon: '🔤', en: 'Vocabulary Collector', zh: '收藏 50 個英文單字', test: () => SRS.stats().words >= 50 },
  { id: 'english_explorer', icon: '🧭', en: 'English Explorer', zh: '探索小鎮全部十個場景', test: (S) => TOWN_SCENES.every((s) => S.interiorsSeen.includes(s)) },
  { id: 'world_traveler', icon: '🌍', en: 'World Traveler', zh: '飛到港灣市並完成問路任務', test: (S) => done(S, 'security_gate') && done(S, 'city_directions') },
  { id: 'bread_lover', icon: '🥐', en: 'Bakery Regular', zh: '完成麵包店全部任務', test: (S) => missionsOf('bakery').every((m) => done(S, m.id)) },
  { id: 'bookworm', icon: '📚', en: 'Bookworm', zh: '完成圖書館全部任務', test: (S) => missionsOf('library').every((m) => done(S, m.id)) },
  { id: 'good_neighbor', icon: '🐶', en: 'Good Neighbor', zh: '在公園幫 Kate 找到狗並和 Sam 約好週末', test: (S) => done(S, 'lost_dog') && done(S, 'weekend_plans') },
  { id: 'problem_solver', icon: '🛠️', en: 'Problem Solver', zh: '處理三種突發狀況（退換貨、行李遺失、房間問題…）', test: (S) => ['exchange', 'lost_bag', 'room_problem', 'flight_delay', 'platform_change', 'hotel_checkout'].filter((x) => done(S, x)).length >= 3 },
  { id: 'life_events', icon: '🌦️', en: 'Life in Town', zh: '完成 5 個小鎮生活事件', test: (S) => (S.eventsDone || []).length >= 5 },
  { id: 'daily_adventurer', icon: '📅', en: 'Daily Adventurer', zh: '完成一次每日冒險', test: (S) => Object.values(S.log).some((d) => d.dailyDone) },
];
export function checkAchievements(G) {
  const S = G.state, got = [];
  for (const a of ACHIEVEMENTS) if (!S.achievements.includes(a.id) && a.test(S)) { S.achievements.push(a.id); got.push(a); }
  return got;
}
export const levelOf = (xp) => Math.floor(Math.sqrt(xp / 25)) + 1;
export const xpFor = (lv) => (lv - 1) * (lv - 1) * 25;

// ---------------- 複習練習（聽音選圖、看圖選字、片語意思） ----------------
export function reviewQuiz(G, ids, { title = 'Warm-up', zh = '暖身複習' } = {}) {
  const items = ids.map((id) => SRS.lookup(id)).filter(Boolean);
  return G.ui.sheet((b, finish) => {
    let k = 0, ok = 0;
    const draw = () => {
      b.innerHTML = '';
      if (k >= items.length) {
        G.sound.success();
        b.append(el('h2', {}, '🎉 ' + title + ' done!'), el('p', { class: 'sub' }, `${zh}完成：答對 ${ok} / ${items.length}`),
          el('div', { class: 'center-actions' }, el('button', { class: 'btn', onclick: () => finish({ ok, total: items.length }) }, 'Continue ▶')));
        return;
      }
      const it = items[k];
      const isWord = it.type === 'word';
      const others = shuffle((isWord ? VOCAB_LIST.filter((w) => w.topic === it.topic) : Object.values(it.type === 'phrase' ? PHRASES : PATTERNS)).filter((x) => x.id !== it.id && x.en !== it.en)).slice(0, 3);
      const kind = isWord ? (k % 2 ? 'listen' : 'picture') : 'phrase';
      b.append(el('h2', {}, `🔁 ${title} ${k + 1}/${items.length}`));
      const fb = el('div', {});
      let tries = 0;
      const opts = el('div', { class: 'opts' + (kind === 'listen' ? ' grid4' : '') });
      const answer = (o, btn) => {
        if (o.id === it.id) {
          btn.classList.add('good'); G.sound.good();
          SRS.grade(it.id, tries === 0, { context: 'review' }); practice([kind === 'listen' ? 'listening' : 'vocabulary'], true, tries ? 0.5 : 1);
          if (!tries) { ok++; SRS.resolveMistake(it.id); }
          fb.innerHTML = ''; fb.append(el('div', { class: 'feedback good' }, '✅ ' + (it.ex || it.examples?.[0]?.[0] || it.en)));
          if (it.ex) Speech.speak(it.ex, { who: 'buddy' });
          setTimeout(() => { k++; draw(); }, 1300);
        } else {
          tries++; btn.classList.add('bad'); G.sound.gentle();
          fb.innerHTML = ''; fb.append(el('div', { class: 'feedback bad' }, `🤔 That's "${o.en}". Try again!`, Z(G, `那是「${o.zh}」，再試一次！`)));
        }
      };
      const all = shuffle([it, ...others]);
      if (kind === 'listen') {
        b.append(el('div', { class: 'prompt' }, '🎧 Listen and tap the picture.', Z(G, '聽英文，點正確的圖。')), el('div', { class: 'row-actions', style: 'justify-content:flex-start' },
          el('button', { class: 'btn alt', onclick: () => Speech.speak(it.en, { who: 'buddy' }) }, '🔊 Play'), el('button', { class: 'btn alt', onclick: () => Speech.speak(it.en, { who: 'buddy', slow: true }) }, '🐢 Slow')));
        all.forEach((o) => { const btn = el('button', { class: 'opt pic', 'data-ok': o.id === it.id ? '1' : '' }, el('span', { class: 'emo' }, o.icon || '❓'), el('span', {}, tries > 1 ? o.en : '')); btn.onclick = () => answer(o, btn); opts.append(btn); });
        setTimeout(() => Speech.speak(it.en, { who: 'buddy' }), 300);
      } else if (kind === 'picture') {
        b.append(el('div', { class: 'prompt', style: 'font-size:18px' }, el('span', { style: 'font-size:44px;margin-right:10px' }, it.icon || '❓'), it.def, Z(G, '這是什麼？')));
        all.forEach((o) => { const btn = el('button', { class: 'opt', 'data-ok': o.id === it.id ? '1' : '' }, o.en); btn.onclick = () => answer(o, btn); opts.append(btn); });
      } else {
        const ex = it.ex || it.examples?.[0]?.[0] || '';
        b.append(el('div', { class: 'prompt' }, '💬 Which one means: “' + it.def + '”?', Z(G, '哪一個符合這個意思？')), ex ? el('div', { class: 'sub' }, 'Example: ' + ex.replace(new RegExp(it.en.replace(/\.\.\./g, '').replace(/[?.]/g, '').trim(), 'i'), '____')) : '');
        all.forEach((o) => { const btn = el('button', { class: 'opt', 'data-ok': o.id === it.id ? '1' : '' }, o.en, zhOn(G) ? el('small', {}, o.zh) : null); btn.onclick = () => answer(o, btn); opts.append(btn); });
      }
      b.append(opts, fb);
    };
    draw();
  }, { closable: true, cancelValue: null });
}
export function reviewPool(n) {
  let ids = SRS.dueItems(n);
  if (ids.length < n) ids = [...new Set([...ids, ...SRS.pickWeak(SRS.allIds(), n)])].slice(0, n);
  return ids;
}

// ---------------- 任務總結 ----------------
export function missionSummary(G, m, res, rw) {
  return G.ui.sheet((b, finish) => {
    const stars = res.total ? Math.max(1, Math.round((res.ok / res.total) * 3)) : 3;
    b.append(el('div', { style: 'text-align:center' },
      el('div', { style: 'font-size:54px' }, m.icon), el('h2', {}, 'Mission Complete!'), el('p', { class: 'sub' }, `${m.title.en} · ${m.title.zh}`),
      el('div', { class: 'stars', style: 'font-size:30px' }, '★'.repeat(stars) + '☆'.repeat(3 - stars)),
      el('div', { class: 'sub' }, `First-try answers 一次就答對: ${res.ok} / ${res.total}`)));
    const rewards = el('div', { class: 'rewards' }, el('div', { class: 'reward' }, '⭐ +' + rw.xp + ' XP'), el('div', { class: 'reward' }, '🪙 +' + rw.coins));
    if (rw.card) rewards.append(el('div', { class: 'reward' }, rw.card.icon + ' ' + rw.card.en + ' card'));
    if (rw.repeat) rewards.append(el('div', { class: 'reward', style: 'opacity:.8' }, '🔁 Practice run 複習回合'));
    b.append(rewards);
    for (const a of rw.achievements) b.append(el('div', { class: 'feedback good' }, `🏅 New badge: ${a.icon} ${a.en}`, el('span', { class: 'zh' }, a.zh)));
    if (rw.levelUp) b.append(el('div', { class: 'feedback good' }, `🎉 Level up! You are now Lv ${rw.levelUp}.`, el('span', { class: 'zh' }, `升級了！現在是 ${rw.levelUp} 級。`)));
    const words = [...res.words].filter((id) => VOCAB[id] || PHRASES[id] || PATTERNS[id]);
    if (words.length) {
      b.append(el('h3', {}, '🔤 Words & phrases in this mission 本次學到'));
      b.append(el('div', {}, ...words.map((id) => { const it = SRS.lookup(id); return el('button', { class: 'chip', style: 'border:0;cursor:pointer;font-size:14px', onclick: () => G.ui.wordPop(id, { context: m.id }) }, (it.icon || '💬') + ' ' + it.en); })));
    }
    // 對話結束後才整理的建議（不在對話中打斷）
    const tips = [];
    const seen = new Set();
    for (const t of res.tips) { const key = t.tip; if (seen.has(key)) continue; seen.add(key); tips.push(t); }
    b.append(el('h3', {}, '🤖 Buddy\'s notes 學習建議'));
    if (!tips.length) b.append(el('div', { class: 'feedback good' }, 'Clear and natural English all the way. Great job!', el('span', { class: 'zh' }, '整趟任務的英文都很清楚自然，太棒了！')));
    else b.append(el('ul', { class: 'tip-list' }, ...tips.slice(0, 5).map((t) => el('li', {},
      t.said ? el('div', { class: 'sub' }, 'You said: “' + t.said + '”') : null,
      el('b', {}, { grammar: '🧩 Grammar: ', natural: '🌿 More natural: ', polite: '🙂 More polite: ', meaning: '💡 Meaning: ' }[t.kind] || '💡 '), t.tip,
      t.tipZh ? el('div', { class: 'zh' }, t.tipZh) : null))));
    b.append(el('div', { class: 'sub', style: 'margin-top:8px' }, 'Skills practiced 練習的能力: ' + [...res.skills].map((s) => SKILLS.find((x) => x.id === s)?.icon + ' ' + SKILLS.find((x) => x.id === s)?.en).filter((x) => !x.includes('undefined')).join(' · ')));
    b.append(el('div', { class: 'center-actions' },
      el('button', { class: 'btn ghost', onclick: () => finish('again') }, '🔁 Play again 再玩一次'),
      el('button', { class: 'btn', onclick: () => finish('ok') }, 'Continue ▶ 繼續')));
  }, { closable: false, wide: true });
}

// ---------------- 角色設定 ----------------
export function setupSheet(G) {
  const S = G.state;
  return G.ui.sheet((b, finish) => {
    let look = S.look || 0, level = S.level || 'A1', assist = S.settings.assist;
    const name = el('input', { class: 'field', maxlength: 16, placeholder: 'e.g. Sunny, Kai, Momo', value: S.nickname || '' });
    name.addEventListener('keydown', (e) => e.stopPropagation());
    const looks = el('div', { class: 'look-grid' });
    const drawLooks = () => { looks.innerHTML = ''; PLAYER_LOOKS.forEach((_, i) => { const d = el('button', { class: 'opt pic' + (i === look ? ' good' : ''), 'aria-label': 'Look ' + (i + 1), onclick: () => { look = i; G.sound.click(); drawLooks(); } }); d.innerHTML = playerSVG(i); looks.append(d); }); };
    drawLooks();
    const seg = (opts, cur, set) => { const s = el('div', { class: 'seg' }); const draw = () => { s.innerHTML = ''; opts.forEach(([v, t]) => s.append(el('button', { class: v === cur() ? 'on' : '', onclick: () => { set(v); G.sound.click(); draw(); } }, t))); }; draw(); return s; };
    b.append(el('h2', {}, '✉️ Welcome to English Town!'), el('p', { class: 'sub' }, '歡迎搬到英語小鎮！先設定你的小鎮身分（不需要真實姓名）。'),
      el('h3', {}, 'Nickname 暱稱'), name,
      el('h3', {}, 'Your look 外觀'), looks,
      el('h3', {}, 'Your English level 目前程度（之後可在設定中更改）'),
      seg([['A1', 'A1 Beginner 入門'], ['A2', 'A2 Elementary 基礎'], ['B1', 'B1 Intermediate 中級']], () => level, (v) => { level = v; }),
      el('p', { class: 'sub' }, 'A1：多用選擇題　A2：多用拼句　B1：多用輸入與口說（任何時候都能切換作答方式）'),
      el('h3', {}, 'Chinese support 中文輔助'),
      seg([['assist', '輔助 Assist'], ['guide', '引導 Guide'], ['immersion', '沉浸 Immersion']], () => assist, (v) => { assist = v; }),
      el('p', { class: 'sub' }, '輔助：英文＋中文同時顯示　引導：只顯示英文，需要時點「中」　沉浸：以英文為主，中文仍可隨時開啟'),
      el('div', { class: 'center-actions' }, el('button', { class: 'btn', onclick: () => {
        S.nickname = name.value.trim().slice(0, 16) || 'Traveler'; S.look = look; S.level = level; S.settings.assist = assist;
        G.save(); finish(true);
      } }, "Let's go! 出發")));
  }, { closable: false });
}

// ---------------- 英文冒險手帳 ----------------
export function openJournal(G, tab = 'words') {
  const S = G.state;
  G.ui.openModal((b) => {
    const tabs = [['words', '🔤 Words'], ['phrases', '🧩 Phrases'], ['patterns', '💬 Patterns'], ['scenes', '🎬 Scenes'], ['mistakes', '📌 Mistakes'], ['growth', '🌱 Growth'], ['badges', '🏅 Badges']];
    const head = el('div', { class: 'tabs', role: 'tablist' });
    const body = el('div', {});
    const show = (t) => { tab = t; head.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.t === t)); body.innerHTML = ''; RENDER[t](body); };
    tabs.forEach(([t, label]) => head.append(el('button', { 'data-t': t, role: 'tab', onclick: () => { G.sound.paper(); show(t); } }, label)));
    const st = SRS.stats();
    b.append(el('h2', {}, `📔 ${S.nickname || 'My'}'s English Journal`), el('p', { class: 'sub' }, `英文冒險手帳 · ${st.words} words · ${st.phrases} phrases · ${st.patterns} patterns · ${st.mastered} mastered 已熟悉`), head, body);
    const RENDER = {
      words(x) {
        const ids = SRS.allIds('word');
        if (!ids.length) { x.append(el('p', { class: 'sub' }, 'Tap things in the town and inside buildings to collect words! 點擊場景中的物品來收集單字。')); return; }
        const due = SRS.dueItems(99).filter((id) => VOCAB[id]);
        x.append(el('div', { class: 'row-actions', style: 'justify-content:flex-start' }, el('button', { class: 'btn', onclick: async () => { G.ui.closeModal(); await reviewQuiz(G, reviewPool(6), { title: 'Review', zh: '複習' }); G.save(); } }, `🔁 Review now (${due.length} due 待複習)`)));
        const topics = [...new Set(ids.map((id) => VOCAB[id].topic))];
        for (const t of topics) {
          x.append(el('h3', {}, t[0].toUpperCase() + t.slice(1)));
          const grid = el('div', { class: 'grid-cards' });
          ids.filter((id) => VOCAB[id].topic === t).sort().forEach((id) => {
            const w = VOCAB[id], m = SRS.mastery(id);
            grid.append(el('button', { class: 'wcard', onclick: () => G.ui.wordPop(id, { context: 'journal' }) }, el('div', { class: 'emo' }, w.icon), el('b', {}, w.en), zhOn(G) ? el('small', {}, w.zh) : null, el('div', { class: 'stars' }, '★'.repeat(m) + '☆'.repeat(5 - m))));
          });
          x.append(grid);
        }
      },
      phrases(x) { listItems(x, 'phrase'); },
      patterns(x) { listItems(x, 'pattern'); },
      scenes(x) {
        for (const [sid, sc] of Object.entries(SCENES)) {
          x.append(el('h3', {}, sc.icon + ' ' + sc.en + ' ', el('small', { class: 'zh' }, sc.zh)));
          for (const m of missionsOf(sid)) {
            const r = S.missions[m.id];
            x.append(el('div', { class: 'list-row' + (r?.done ? ' done' : '') }, el('span', {}, `${m.icon} ${m.title.en}`, el('small', { class: 'zh' }, ' ' + m.title.zh), el('span', { class: 'tag ' + m.level.toLowerCase() }, m.level)),
              el('span', {}, r?.done ? `✅ ×${r.plays}` : '—', ' ', el('button', { class: 'mini-btn', onclick: () => { G.ui.closeModal(); G.goToMission(m.id); } }, r?.done ? '🔁 Replay' : '▶ Go'))));
          }
        }
      },
      mistakes(x) {
        const list = SRS.mistakes().filter((m) => !m.resolved);
        x.append(el('p', { class: 'sub' }, 'These are things to practice again — not failures! 這些是值得再練習的內容，不是失敗喔。'));
        if (!list.length) { x.append(el('div', { class: 'feedback good' }, 'Nothing here right now. Keep exploring! 目前沒有需要加強的內容。')); return; }
        const ids = [...new Set(list.map((m) => m.key).filter((k) => SRS.lookup(k)))].slice(0, 8);
        if (ids.length) x.append(el('div', { class: 'row-actions', style: 'justify-content:flex-start' }, el('button', { class: 'btn', onclick: async () => { G.ui.closeModal(); await reviewQuiz(G, ids, { title: 'Mistake review', zh: '錯誤複習' }); G.save(); } }, '🔁 Practice these 練習這些')));
        const kindLabel = { word: '🔤 Word', vocabulary: '🔤 Word', listening: '👂 Listening', expression: '💬 Expression', quantity: '🧮 Quantity', pattern: '🧩 Pattern' };
        list.slice(0, 40).forEach((m) => x.append(el('div', { class: 'list-row' },
          el('span', {}, el('span', { class: 'chip' }, kindLabel[m.kind] || m.kind), ' ', el('b', {}, m.text), m.said ? el('div', { class: 'sub' }, 'You said: ' + m.said) : null, m.note ? el('div', { class: 'zh' }, m.note) : null),
          el('span', {}, '×' + m.count, ' ', el('button', { class: 'mini-btn', onclick: () => Speech.speak(m.text, { who: 'buddy' }) }, '🔊')))));
      },
      growth(x) {
        const t = totals();
        const L = dayLog();
        x.append(el('div', { class: 'stat-row' },
          stat('⏱️', Math.round(t.secs / 60) + ' min', 'Total time 累積時間'), stat('📅', t.days, 'Learning days 學習天數'),
          stat('🔤', SRS.stats().words, 'Words 單字'), stat('🎯', Object.values(S.missions).filter((m) => m.done).length + '/' + Object.keys(MISSIONS).length, 'Missions 任務'),
          stat('🗣️', S.speakCount || 0, 'Answers & speaking 回答次數'), stat('🏠', S.interiorsSeen.length + '/5', 'Places explored 探索場景')));
        x.append(el('h3', {}, '🌳 Skill tree 能力樹'), el('p', { class: 'sub' }, 'Grows only from practice you completed — not from time spent. 只依實際完成的練習成長。這是學習參考，不是正式的 CEFR 認證。'));
        for (const s of SKILLS) {
          const i = skillInfo(s.id);
          x.append(el('div', { class: 'skill' }, el('div', { class: 'ico' }, s.icon), el('div', { class: 'grow' }, el('b', {}, s.en), el('small', { class: 'zh' }, ' ' + s.zh), el('span', { class: 'tag' }, TIER_NAMES[i.tier][0] + ' ' + TIER_NAMES[i.tier][1]),
            el('div', { class: 'bar', role: 'progressbar', 'aria-valuenow': Math.round(i.frac * 100), 'aria-label': s.en }, el('i', { style: `width:${Math.round(i.frac * 100)}%` })), el('small', {}, `${i.ok} successful practices · ${i.pts} pts`))));
        }
        x.append(el('h3', {}, '📆 Today 今天'), el('div', { class: 'sub' }, `${Math.round(L.secs / 60)} min · ${L.words.length} new words · ${L.phrases.length} phrases · ${L.patterns.length} patterns · ${L.missions.length} missions`));
        const recent = Object.entries(S.log).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 7);
        if (recent.length) x.append(el('h3', {}, '🗓️ Recent days 最近'), ...recent.map(([d, l]) => el('div', { class: 'list-row' }, el('span', {}, d), el('span', {}, `${Math.round(l.secs / 60)} min · ${l.words.length} words · ${l.missions.length} missions${l.dailyDone ? ' · 📅' : ''}`))));
      },
      badges(x) {
        x.append(el('h3', {}, '🏅 Achievements 成就'), el('p', { class: 'sub' }, 'Badges show what you did in the game — they are not language certificates. 徽章記錄你在遊戲中完成的活動，並非語言能力證明。'));
        const grid = el('div', { class: 'grid-cards' });
        ACHIEVEMENTS.forEach((a) => { const has = S.achievements.includes(a.id); grid.append(el('div', { class: 'wcard' + (has ? '' : ' locked') }, el('div', { class: 'emo' }, has ? a.icon : '🔒'), el('b', {}, a.en), el('small', {}, a.zh))); });
        x.append(grid, el('h3', {}, '🃏 Collection cards 收藏卡'));
        if (!S.cards.length) x.append(el('p', { class: 'sub' }, 'Finish missions to get cards. 完成任務就能獲得收藏卡。'));
        const cg = el('div', { class: 'grid-cards' });
        S.cards.forEach((c) => cg.append(el('div', { class: 'wcard' }, el('div', { class: 'emo' }, c.icon), el('b', {}, c.en), el('small', {}, c.zh))));
        x.append(cg, el('h3', {}, '📮 Place stamps 探索印章'), el('div', {}, ...(S.stamps.length ? S.stamps.map((s) => el('span', { class: 'chip', style: 'font-size:15px' }, s)) : [el('span', { class: 'sub' }, 'Enter places to collect stamps. 進入場景收集印章。')])));
      },
    };
    function listItems(x, type) {
      const src = type === 'phrase' ? PHRASES : PATTERNS;
      const ids = SRS.allIds(type);
      x.append(el('p', { class: 'sub' }, `${ids.length} / ${Object.keys(src).length} collected 已收藏 · Each one comes with the situation where you used it. 每個都附上使用情境。`));
      Object.values(src).forEach((p) => {
        const has = ids.includes(p.id);
        const rec = G.state.learn.items[p.id];
        const ex = p.ex ? [[p.ex, p.exZh]] : p.examples || [];
        x.append(el('div', { class: 'list-row' + (has ? '' : ' locked') }, el('span', {},
          el('b', {}, has ? p.en : '🔒 ' + p.en.replace(/[a-z]/gi, (ch, i) => (i < 2 ? ch : '·'))),
          has ? el('small', { class: 'zh' }, '  ' + p.zh) : null,
          has ? el('div', { class: 'sub' }, '💡 ' + p.def) : el('div', { class: 'sub' }, 'Found in: ' + (p.scene || 'the town')),
          has ? el('div', {}, ...ex.slice(0, 2).map(([e, z]) => el('div', { class: 'sub' }, '“' + e + '” ', zhOn(G) && z ? el('span', { class: 'zh' }, z) : null))) : null,
          has && rec?.ctx?.length ? el('div', { class: 'sub' }, '🎬 Used in: ' + rec.ctx.map((c) => MISSIONS[c]?.title.en || c).join(', ')) : null),
        has ? el('span', {}, el('span', { class: 'stars' }, '★'.repeat(SRS.mastery(p.id)) + '☆'.repeat(5 - SRS.mastery(p.id))), ' ', el('button', { class: 'mini-btn', onclick: () => Speech.speak(ex[0]?.[0] || p.en, { who: 'buddy' }) }, '🔊')) : null));
      });
    }
    show(tab);
  }, { wide: true });
}
const stat = (icon, n, label) => el('div', { class: 'stat' }, el('div', { class: 'n' }, icon + ' ' + n), el('small', {}, label));

// ---------------- 每日冒險 ----------------
export function dailyPlan(G) {
  const S = G.state;
  const len = S.settings.dailyLength;
  if (S.daily?.date === today() && S.daily.len === len) return S.daily;
  const sceneWords = (sid) => (G.sceneWords?.(sid) || []);
  const scenes = Object.keys(SCENES).filter((s) => (s !== 'office' || S.level !== 'A1' || done(S, 'standup')) && !G.travelLock?.(SCENES[s].place));
  const explore = scenes.map((s) => [s, sceneWords(s).filter((w) => !(S.discovered[s] || []).includes(w)).length]).sort((a, b) => b[1] - a[1])[0]?.[0] || 'home';
  const next = STORY.find((id) => !done(S, id)) || SRS.pickWeak(STORY, 1)[0];
  S.daily = { date: today(), len, warmN: len <= 10 ? 4 : len >= 25 ? 8 : 6, explore, exploreN: len <= 10 ? 3 : len >= 25 ? 8 : 5, mission: next, warm: false, review: false };
  dayLog().found = dayLog().found || {};
  G.save();
  return S.daily;
}
export function openToday(G) {
  const S = G.state;
  const D = dailyPlan(G);
  const L = dayLog();
  const foundN = (L.found || {})[D.explore] || 0;
  const missionDone = L.missions.includes(D.mission);
  const exploreDone = foundN >= D.exploreN;
  const all = D.warm && exploreDone && missionDone;
  G.ui.openModal((b) => {
    const m = MISSIONS[D.mission];
    const sc = SCENES[D.explore];
    const step = (n, min, icon, en, zh, isDone, action) => el('div', { class: 'plan-step' + (isDone ? ' done' : '') },
      el('div', { class: 'ico' }, isDone ? '✅' : icon), el('div', { class: 'grow' }, el('b', {}, `${n}. ${en}`), el('small', { class: 'zh' }, ` ${min} · ${zh}`)), action);
    b.append(el('h2', {}, '📅 Daily Adventure'), el('p', { class: 'sub' }, `Good ${G.partOfDay()}, ${S.nickname || 'friend'}! 今天的英文冒險（約 ${D.len} 分鐘，沒有時間限制，想停就停）`),
      todayBox(G),
      step(1, '~3 min', '🔁', `Warm-up: review ${D.warmN} things`, '暖身：複習之前學過的內容', D.warm,
        el('button', { class: 'btn', disabled: D.warm, onclick: async () => { G.ui.closeModal(); const ids = reviewPool(D.warmN); if (!ids.length) { D.warm = true; G.ui.toast('Nothing to review yet — go explore! 還沒有可複習的內容，先去探索吧！'); G.save(); openToday(G); return; } const r = await reviewQuiz(G, ids); if (r) D.warm = true; G.save(); openToday(G); } }, D.warm ? 'Done' : 'Start')),
      step(2, '~5 min', '🔍', `Explore: find ${D.exploreN} new things at ${sc.en} (${Math.min(foundN, D.exploreN)}/${D.exploreN})`, `探索：在${sc.zh}點擊物品認識 ${D.exploreN} 個新東西`, exploreDone,
        el('button', { class: 'btn', disabled: exploreDone, onclick: () => { G.ui.closeModal(); G.goTo(sc.place); } }, exploreDone ? 'Done' : 'Go 🚗')),
      step(3, '~5 min', m?.icon || '🎯', `Mission: ${m?.title.en}`, `情境任務：${m?.title.zh}`, missionDone,
        el('button', { class: 'btn', disabled: missionDone, onclick: () => { G.ui.closeModal(); G.goToMission(D.mission); } }, missionDone ? 'Done' : 'Go 🚗')),
      step(4, '~2 min', '📔', 'Review: look back at today', '回顧：整理今天學到的內容', D.review,
        el('button', { class: 'btn', onclick: () => { G.ui.closeModal(); daySummary(G); } }, 'Open')));
    if (all && !L.dailyDone) { L.dailyDone = true; G.sound.success(); G.grant?.({ xp: 30, coins: 15 }, 'Daily Adventure'); }
    b.append(el('h3', {}, '🎮 Play modes 遊戲模式'), modeGrid(G));
    b.append(el('div', { class: 'setting-row' }, el('span', {}, 'Session length 每日長度'), segEl(G, [[10, '10 min'], [15, '15 min'], [25, '25 min']], () => S.settings.dailyLength, (v) => { S.settings.dailyLength = v; S.daily = null; G.save(); G.ui.closeModal(); openToday(G); })));
  }, { wide: true });
}
// 今天的天氣、季節與生活事件
const WEATHER_EN = { sunny: ["It's sunny today.", '今天是晴天。', '☀️'], cloudy: ["It's cloudy today.", '今天多雲。', '☁️'], rain: ["It's raining. Take an umbrella!", '下雨了，帶把傘！', '🌧️'], snow: ["It's snowing! Wear something warm.", '下雪了！穿暖一點。', '🌨️'] };
const SEASON_EN = { spring: ['spring', '春天', '🌸'], summer: ['summer', '夏天', '🌞'], autumn: ['autumn (fall)', '秋天', '🍂'], winter: ['winter', '冬天', '❄️'] };
function todayBox(G) {
  const box = el('div', { class: 'event-box' });
  const draw = () => {
    box.innerHTML = '';
    const w = G.weatherNow?.() || 'sunny', se = G.seasonNow?.() || 'summer';
    const W = WEATHER_EN[w], SE = SEASON_EN[se];
    box.append(el('div', { class: 'weather-line' }, `${SE[2]} It's ${SE[0]}. ${W[2]} ${W[0]}`, Z(G, `現在是${SE[1]}。${W[1]}`),
      el('button', { class: 'mini-btn', 'aria-label': 'Listen', onclick: () => Speech.speak(`It's ${SE[0]}. ${W[0]}`, { who: 'buddy' }) }, '🔊')));
    const r = Events.todaysEvent(G);
    if (!r) return;
    const { ev, ctx, done: evDone } = r;
    const m = MISSIONS[ev.mission];
    box.append(el('div', { class: 'plan-step event' + (evDone ? ' done' : '') },
      el('div', { class: 'ico' }, evDone ? '✅' : ev.icon),
      el('div', { class: 'grow' }, el('b', {}, '🌟 Today in town: ' + Events.eventText(ev, ctx)), Z(G, ev.zh), el('div', { class: 'sub' }, `💬 "${ev.phrase}" · ${m.title.en} · +20 XP +15 🪙`)),
      el('div', { class: 'row-actions' },
        evDone ? el('span', { class: 'sub' }, 'Done 完成') : el('button', { class: 'btn', onclick: () => { G.ui.closeModal(); G.goToMission(ev.mission); } }, 'Go 🚗'),
        evDone ? null : el('button', { class: 'btn ghost', title: 'Another event 換一個', onclick: () => { Events.reroll(G); G.save(); draw(); } }, '🔄'))));
  };
  draw();
  return box;
}
export function daySummary(G) {
  const S = G.state, L = dayLog();
  if (S.daily) S.daily.review = true;
  const items = (arr) => (arr.length ? el('div', {}, ...arr.map((id) => { const it = SRS.lookup(id); return it ? el('button', { class: 'chip', style: 'border:0;cursor:pointer;font-size:14px', onclick: () => G.ui.wordPop(id) }, (it.icon || '💬') + ' ' + it.en) : ''; })) : el('span', { class: 'sub' }, '—'));
  const weak = SRS.mistakes().filter((m) => !m.resolved).slice(0, 5);
  const next = STORY.find((id) => !done(S, id));
  G.ui.openModal((b) => {
    b.append(el('h2', {}, '📔 Today\'s Review'), el('p', { class: 'sub' }, '今天的學習回顧'),
      el('div', { class: 'stat-row' }, stat('⏱️', Math.round(L.secs / 60) + ' min', 'Time today 今日時間'), stat('🔤', L.words.length, 'New words 新單字'), stat('🧩', L.phrases.length, 'Phrases 片語'), stat('💬', L.patterns.length, 'Patterns 句型'), stat('🎯', L.missions.length, 'Missions 任務')),
      el('h3', {}, '🔤 New words 新學會的單字'), items(L.words),
      el('h3', {}, '🧩 Phrases & patterns 片語與句型'), items([...L.phrases, ...L.patterns]),
      el('h3', {}, '🎯 Missions 完成的任務'), el('div', {}, ...(L.missions.length ? L.missions.map((id) => el('span', { class: 'chip', style: 'font-size:14px' }, MISSIONS[id]?.icon + ' ' + MISSIONS[id]?.title.en)) : [el('span', { class: 'sub' }, '—')])),
      el('h3', {}, '📌 Worth reviewing 建議複習'), weak.length ? el('ul', { class: 'tip-list' }, ...weak.map((m) => el('li', {}, el('b', {}, m.text), m.note ? el('span', { class: 'zh' }, ' — ' + m.note) : ''))) : el('span', { class: 'sub' }, 'Nothing for now. 目前沒有。'),
      el('h3', {}, '🧭 Tomorrow 明日建議'), el('div', { class: 'sub' }, next ? `Try “${MISSIONS[next].title.en}” (${MISSIONS[next].title.zh}). Buddy will mix in today's words.` : 'Replay any mission — Buddy will bring back your weak words. 重玩任何任務，Buddy 會安排你較不熟的內容。'));
  }, { wide: true });
  G.save();
}
const segEl = (G, opts, cur, set) => { const s = el('div', { class: 'seg' }); const draw = () => { s.innerHTML = ''; opts.forEach(([v, t]) => s.append(el('button', { class: v === cur() ? 'on' : '', 'aria-pressed': v === cur(), onclick: () => { set(v); G.sound.click(); draw(); } }, t))); }; draw(); return s; };

// ---------------- 遊戲模式 ----------------
export const MODES = [
  { id: 'story', icon: '📖', en: 'Story Mode', zh: '故事模式：依主線任務前進' },
  { id: 'free', icon: '🧭', en: 'Free Exploration', zh: '自由探索：自由去任何地方、重玩任務' },
  { id: 'career', icon: '💼', en: 'Career Mode', zh: '職場模式：專注職場與軟體工程英文' },
  { id: 'travel', icon: '✈️', en: 'Travel Mode', zh: '旅行模式：專注交通、機場、飯店與旅遊英文' },
  { id: 'conversation', icon: '💬', en: 'Conversation Mode', zh: '對話模式：選一位居民和主題聊天' },
  { id: 'review', icon: '🔁', en: 'Review Mode', zh: '複習模式：用互動練習複習已學內容' },
  { id: 'relax', icon: '🌿', en: 'Relax Mode', zh: '療癒模式：不出任務，單純逛小鎮' },
];
function modeGrid(G) {
  const g = el('div', { class: 'grid-cards' });
  for (const m of MODES) g.append(el('button', { class: 'wcard' + (G.state.mode === m.id ? ' picked' : ''), style: G.state.mode === m.id ? 'outline:3px solid #4f9fcf' : '', onclick: () => { G.ui.closeModal(); G.setMode(m.id); } }, el('div', { class: 'emo' }, m.icon), el('b', {}, m.en), el('small', {}, m.zh)));
  return g;
}

// 對話模式：和居民閒聊（每次題目與說法都有變化）
const TOPICS = {
  weekend: { en: 'Weekend plans', zh: '週末計畫', turns: [
    { q: ['What are you doing this weekend?', 'Any plans for the weekend?'], answers: ["I'm going to visit my family.", "I'm going to relax at home.", "I'm going to the park with friends."], need: [['going', 'will', 'plan', 'want', 'visit', 'relax', 'stay']], item: 'present_cont' },
    { q: ['That sounds nice! Who are you going with?', 'Nice! Are you going alone?'], answers: ["I'm going with my friends.", "I'm going alone.", 'With my family.'], need: [['with', 'alone', 'myself', 'friend', 'family']] },
    { q: ['Have a great weekend!', 'Enjoy your weekend!'], answers: ['Thanks, you too!', 'Thank you! You too.'], need: [['thank', 'thanks', 'too']] },
  ] },
  food: { en: 'Favorite food', zh: '喜歡的食物', turns: [
    { q: ['What kind of food do you like?', "What's your favorite food?"], answers: ['I like noodles.', 'My favorite food is pasta.', 'I really like Taiwanese food.'], need: [['like', 'love', 'favorite', 'enjoy']], item: 'present_simple' },
    { q: ['Can you cook it?', 'Do you cook at home?'], answers: ['Yes, I can cook a little.', "No, I can't cook very well.", 'Sometimes I cook at home.'], need: [['yes', 'no', 'sometimes', 'can', 'little', 'cook']] },
    { q: ['Cool! We should eat at Sunny Table sometime.', 'You should try the soup at Sunny Table!'], answers: ['That sounds great!', "Sure, let's do that!", "Good idea. I'll try it."], need: [['sound', 'sure', 'great', 'good', 'ok', 'okay', 'yes', 'try']] },
  ] },
  work: { en: 'Work & study', zh: '工作與學習', turns: [
    { q: ['So, what do you do?', 'What do you do for work?'], answers: ["I'm a software engineer.", "I'm a student.", 'I work at a tech company.'], need: [['am', 'work', 'student', 'engineer', 'designer', 'teacher', 'job']] },
    { q: ['Do you like it?', 'How do you like it?'], answers: ['Yes, I like it a lot.', "It's busy, but I enjoy it.", "It's interesting."], need: [['like', 'enjoy', 'busy', 'fun', 'interesting', 'yes', 'love', 'hard', 'good']] },
    { q: ['Why are you learning English?', 'Why do you study English?'], answers: ['I want to travel abroad.', 'I use English at work.', 'I want to make friends from other countries.'], need: [['want', 'need', 'use', 'travel', 'work', 'job', 'friends', 'because']] },
  ] },
};
export async function conversationMode(G) {
  const pickNpc = await G.ui.sheet((b, finish) => {
    b.append(el('h2', {}, '💬 Conversation Mode'), el('p', { class: 'sub' }, '選一位居民和一個主題聊天（多輪對話、可用任何作答方式）'));
    const g = el('div', { class: 'grid-cards' });
    for (const id of ['emma', 'oliver', 'grace', 'alex', 'mia', 'sam']) {
      const d = el('button', { class: 'wcard', onclick: () => chooseTopic(id) });
      d.innerHTML = `<div style="height:70px">${npcSVG(id)}</div>`;
      d.append(el('b', {}, NPCS[id].name), el('small', {}, NPCS[id].zh));
      g.append(d);
    }
    const topics = el('div', {});
    const chooseTopic = (id) => { topics.innerHTML = ''; topics.append(el('h3', {}, 'Topic 主題'), el('div', { class: 'row-actions', style: 'justify-content:flex-start' }, ...Object.entries(TOPICS).map(([k, t]) => el('button', { class: 'btn alt', onclick: () => finish({ id, topic: k }) }, t.en + ' ' + t.zh)))); };
    b.append(g, topics);
  }, { cancelValue: null });
  if (!pickNpc) return;
  const T = TOPICS[pickNpc.topic];
  const tips = []; G.tipSink = tips;
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
  await G.ui.line({ who: pickNpc.id, en: pickOne(['Hey! Nice to see you.', 'Oh, hi! How are you doing?', 'Hello again! Got a minute to chat?']), zh: '嗨！很高興見到你。' });
  for (const t of T.turns) {
    G.ui.showLine({ who: pickNpc.id, en: pickOne(t.q) });
    await respond(G, { answers: t.answers, need: t.need, options: t.answers.map((a) => ({ en: a, ok: true })), item: t.item, modes: ['speak', 'type', 'choose'], free: false });
    practice(['speaking'], true, 1);
  }
  await G.ui.line({ who: pickNpc.id, en: pickOne(['It was great talking with you!', 'Thanks for the chat. See you around!']), zh: '跟你聊天很開心！' });
  G.ui.hideTalk();
  G.state.speakCount = (G.state.speakCount || 0) + 1;
  if (tips.length) await G.ui.sheet((b, finish) => { b.append(el('h2', {}, '🤖 Buddy\'s notes'), el('ul', { class: 'tip-list' }, ...tips.slice(0, 4).map((t) => el('li', {}, t.said ? el('div', { class: 'sub' }, '“' + t.said + '”') : '', t.tip, t.tipZh ? el('div', { class: 'zh' }, t.tipZh) : ''))), el('div', { class: 'center-actions' }, el('button', { class: 'btn', onclick: () => finish() }, 'OK'))); });
  G.save();
}

// ---------------- 地圖 ----------------
export function openMap(G) {
  const S = G.state;
  G.ui.openModal((b) => {
    b.append(el('h2', {}, '🗺️ English Town Map'), el('p', { class: 'sub' }, '選擇目的地，小黃車會沿著道路自動開過去（自動導航）'));
    const map = el('div', { style: 'position:relative;width:100%;aspect-ratio:1;max-width:520px;margin:0 auto;background:#cfe6b8;border-radius:16px;border:4px solid #e8dcc4;overflow:hidden' });
    const P = (v) => ((v + 66) / 132) * 100;
    for (const L of [-50, 0, 50]) { map.append(el('div', { style: `position:absolute;left:${P(L) - 2.6}%;top:2%;width:5.2%;height:96%;background:#a3a8ad` })); map.append(el('div', { style: `position:absolute;top:${P(L) - 2.6}%;left:2%;height:5.2%;width:96%;background:#a3a8ad` })); }
    for (const p of PLACES) {
      const seen = S.revealed.includes(p.id);
      const ok = !!p.interior || p.open;
      const pin = el('button', { class: 'pill-btn', style: `position:absolute;left:${P(p.x)}%;top:${P(p.z)}%;right:auto;white-space:nowrap;transform:translate(-50%,-50%);font-size:12px;padding:4px 8px;z-index:1;${ok ? '' : 'opacity:.7'}`, onclick: () => { G.ui.closeModal(); G.goTo(p.id); } },
        p.icon + ' ' + (seen ? p.en : '???'));
      map.append(pin);
    }
    const me = G.playerPos();
    map.append(el('div', { style: `position:absolute;left:${P(me.x)}%;top:${P(me.z)}%;transform:translate(-50%,-50%);font-size:20px`, title: 'You' }, '📍'));
    b.append(map);
    const list = el('div', { style: 'margin-top:10px' });
    for (const p of PLACES) {
      const cnt = p.interior ? missionsOf(p.interior).filter((m) => done(S, m.id)).length + '/' + missionsOf(p.interior).length + ' missions' : p.later ? 'Opening soon 即將開放' : 'Outdoor 戶外';
      list.append(el('div', { class: 'list-row' }, el('span', {}, p.icon + ' ' + p.en, el('small', { class: 'zh' }, ' ' + p.zh), el('div', { class: 'sub' }, cnt)), el('button', { class: 'btn', onclick: () => { G.ui.closeModal(); G.goTo(p.id); } }, 'Go 🚗')));
    }
    b.append(list);
    // 國際旅行（火車 → 機場 → 港灣市）
    b.append(el('h3', {}, '✈️ Travel World 國際旅行'), el('p', { class: 'sub' }, 'Take the train from Maple Station to the airport, then fly to Harbor City. 從火車站搭車到機場，再飛往港灣市。'));
    const tl = el('div', {});
    for (const sid of Object.keys(SCENES).filter((k) => SCENES[k].travel)) {
      const sc = SCENES[sid], lock = G.travelLock?.(sc.place);
      const ms = missionsOf(sid);
      tl.append(el('div', { class: 'list-row' + (lock ? ' locked' : '') }, el('span', {}, sc.icon + ' ' + sc.en, el('small', { class: 'zh' }, ' ' + sc.zh), el('div', { class: 'sub' }, lock ? '🔒 ' + lock.en + ' ' + lock.zh : ms.filter((m) => done(S, m.id)).length + '/' + ms.length + ' missions')),
        el('button', { class: 'btn' + (lock ? ' ghost' : ''), onclick: () => { G.ui.closeModal(); G.goTo(sc.place); } }, lock ? '🔒' : 'Go ✈️')));
    }
    b.append(tl);
  }, { wide: true });
}

// ---------------- 商店：小屋裝飾與車庫 ----------------
export function openShop(G, tab = 'decor') {
  const S = G.state;
  G.ui.openModal((b) => {
    const draw = () => {
      b.innerHTML = '';
      b.append(el('h2', {}, tab === 'decor' ? '🛋️ Home Decor Shop' : '🚗 Car Garage'), el('p', { class: 'sub' }, `🪙 ${S.coins} coins · 用任務獲得的金幣購買（沒有付費或抽卡）`),
        el('div', { class: 'tabs' }, el('button', { class: tab === 'decor' ? 'on' : '', onclick: () => { tab = 'decor'; draw(); } }, '🛋️ Decor 小屋裝飾'), el('button', { class: tab === 'car' ? 'on' : '', onclick: () => { tab = 'car'; draw(); } }, '🚗 Garage 車庫')));
      const grid = el('div', { class: 'grid-cards' });
      if (tab === 'decor') {
        VOCAB_LIST.filter((w) => w.decor).forEach((w) => {
          const own = S.decor.owned.includes(w.id), placed = S.decor.placed.includes(w.id);
          grid.append(el('div', { class: 'wcard' }, el('div', { class: 'emo' }, w.icon), el('b', {}, w.en), el('small', {}, w.zh), el('small', {}, '“' + w.ex + '”'),
            own ? el('button', { class: 'mini-btn', onclick: () => { if (placed) S.decor.placed = S.decor.placed.filter((x) => x !== w.id); else S.decor.placed.push(w.id); G.applyDecor(); G.save(); draw(); } }, placed ? '✅ Placed 已擺放' : 'Place 擺放')
              : el('button', { class: 'mini-btn', disabled: S.coins < w.decor, onclick: () => { if (S.coins < w.decor) return; S.coins -= w.decor; S.decor.owned.push(w.id); S.decor.placed.push(w.id); G.sound.register(); G.learnExpose(w.id, 'shop'); G.ui.toast(`You bought a ${w.en}! 已擺到小屋`); G.applyDecor(); G.updateHUD(); G.save(); draw(); G.ui.wordPop(w.id, { context: 'shop' }); } }, `🪙 ${w.decor}`)));
        });
      } else {
        Object.entries(CAR_COLORS).forEach(([k, c]) => {
          const own = S.carDecor.owned.includes(k), on = S.carDecor.color === k;
          grid.append(el('div', { class: 'wcard' }, el('div', { class: 'emo', style: `color:${c.hex}` }, '🚗'), el('b', {}, c.en), el('small', {}, c.zh),
            el('button', { class: 'mini-btn', disabled: !own && S.coins < c.price, onclick: () => { if (!own) { if (S.coins < c.price) return; S.coins -= c.price; S.carDecor.owned.push(k); G.sound.register(); } S.carDecor.color = k; G.applyCarLook(); G.updateHUD(); G.save(); draw(); } }, on ? '✅ Using' : own ? 'Use 使用' : `🪙 ${c.price}`)));
        });
        Object.entries(CAR_DECOR).forEach(([k, c]) => {
          const own = S.carDecor.owned.includes(k), on = S.carDecor.on.includes(k);
          grid.append(el('div', { class: 'wcard' }, el('div', { class: 'emo' }, c.icon), el('b', {}, c.en), el('small', {}, c.zh),
            el('button', { class: 'mini-btn', disabled: !own && S.coins < c.price, onclick: () => { if (!own) { if (S.coins < c.price) return; S.coins -= c.price; S.carDecor.owned.push(k); S.carDecor.on.push(k); G.sound.register(); } else if (on) S.carDecor.on = S.carDecor.on.filter((x) => x !== k); else S.carDecor.on.push(k); G.applyCarLook(); G.updateHUD(); G.save(); draw(); } }, own ? (on ? '✅ On 使用中' : 'Off 未使用') : `🪙 ${c.price}`)));
        });
      }
      b.append(grid);
    };
    draw();
  }, { wide: true });
}

// ---------------- 設定 ----------------
export function openSettings(G) {
  const S = G.state, st = S.settings;
  G.ui.openModal((b) => {
    const slider = (key, label) => { const r = el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: st[key], 'aria-label': label }); r.addEventListener('input', () => { st[key] = +r.value; G.applySettings(); }); r.addEventListener('change', () => G.save()); return el('div', { class: 'setting-row' }, el('span', {}, label), r); };
    const set = (k) => (v) => { st[k] = v; G.applySettings(); G.save(); };
    b.append(el('h2', {}, '⚙️ Settings 設定'),
      el('h3', {}, '🔊 Sound 聲音'), slider('music', '🎵 Music 音樂'), slider('sfx', '🔔 Sound effects 音效'), slider('voice', '🗣️ English voice 英文語音'),
      el('div', { class: 'setting-row' }, el('span', {}, '🐢 Voice speed 語速'), segEl(G, [[0.8, 'Slower'], [1, 'Normal'], [1.1, 'Faster']], () => st.voiceRate, set('voiceRate'))),
      el('h3', {}, '📚 Learning 學習'),
      el('div', { class: 'setting-row' }, el('span', {}, '中 Chinese support 中文輔助'), segEl(G, [['assist', '輔助'], ['guide', '引導'], ['immersion', '沉浸']], () => st.assist, set('assist'))),
      el('div', { class: 'setting-row' }, el('span', {}, '📈 Level 程度（任務難度參考）'), segEl(G, [['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1']], () => S.level, (v) => { S.level = v; G.save(); })),
      el('div', { class: 'setting-row' }, el('span', {}, '✍️ Default answer style 預設作答'), segEl(G, [['auto', 'Auto'], ['choose', 'Choose'], ['build', 'Build'], ['type', 'Type'], ['speak', 'Speak']], () => st.input, set('input'))),
      el('h3', {}, '🌤️ World 世界'),
      el('div', { class: 'setting-row' }, el('span', {}, '🕰️ Time of day 時間'), segEl(G, [['auto', 'Real time'], ['morning', 'Morning'], ['day', 'Day'], ['evening', 'Evening'], ['night', 'Night']], () => st.timeMode, set('timeMode'))),
      el('div', { class: 'setting-row' }, el('span', {}, '🌧️ Weather 天氣'), segEl(G, [['auto', 'Auto'], ['sunny', 'Sunny'], ['cloudy', 'Cloudy'], ['rain', 'Rain/Snow']], () => st.weather || 'auto', set('weather'))),
      el('div', { class: 'setting-row' }, el('span', {}, '🍂 Season 季節'), segEl(G, [['auto', 'Auto'], ['spring', 'Spring'], ['summer', 'Summer'], ['autumn', 'Autumn'], ['winter', 'Winter']], () => st.season || 'auto', set('season'))),
      el('div', { class: 'setting-row' }, el('span', {}, '✨ Reduce motion 減少動畫'), segEl(G, [[false, 'Off'], [true, 'On']], () => st.reduceMotion, set('reduceMotion'))),
      el('h3', {}, '🔒 Privacy 隱私'),
      el('p', { class: 'sub' }, 'Your progress is saved only in this browser (localStorage). No account, no real name, no cloud. Speech recognition uses your browser\'s built-in service when you tap 🎤 — on some browsers (e.g. Chrome) the audio may be processed by the browser vendor\'s servers. 進度只存在這個瀏覽器，不需要帳號，也不會上傳。只有在你按下 🎤 時才會使用瀏覽器內建的語音辨識；部分瀏覽器（例如 Chrome）可能由瀏覽器廠商的伺服器處理語音。'),
      el('div', { class: 'center-actions' }, el('button', { class: 'btn ghost', onclick: () => G.restart() }, '🗑️ Restart game 重新開始')));
  }, { wide: true });
}
