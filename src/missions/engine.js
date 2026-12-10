// 任務引擎：任務腳本用的工具（對話、回答、聽指令操作、閱讀、寫作、獎勵）
import { respond, shadow, choose, writeTask } from '../learn/activities.js';
import { el } from '../engine/ui.js';
import { Speech } from '../engine/speech.js';
import * as SRS from '../learn/srs.js';
import { practice } from '../learn/progress.js';
import { NPCS } from '../world/art.js';
import { VOCAB } from '../learn/vocab.js';

export const MISSIONS = {};
export function defineMission(m) { MISSIONS[m.id] = m; return m; }
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function makeCtx(G, mission) {
  const ui = G.ui;
  const result = { ok: 0, total: 0, tips: [], words: new Set(), skills: new Set(mission.skills || []), started: Date.now() };
  G.tipSink = result.tips;
  const ctx = {
    G, ui, result, mission,
    get I() { return G.interior; },
    state: G.state,
    level: G.state.level,
    zh: (s) => s,
    // NPC 說話
    say(who, en, zh, opts = {}) { return ui.line({ who, en, zh, ...opts, ctx: mission.id }); },
    buddy(en, zh, mood = 'talk', opts = {}) { return ui.line({ who: 'buddy', en, zh, mood, ...opts }); },
    // NPC 說一句，接著玩家回答
    async ask(who, en, zh, spec, opts = {}) {
      ui.showLine({ who, en, zh, ...opts, ctx: mission.id });
      return ctx.respondHere(spec);
    },
    async respondHere(spec) {
      (spec.words || []).forEach((w) => ctx.learn(w));
      const r = await respond(G, { ...spec, ctx: mission.id });
      result.total++;
      if (r.firstTry) result.ok++;
      if (spec.item) { SRS.expose(spec.item, mission.id); SRS.grade(spec.item, r.firstTry, { context: mission.id, kind: 'pattern' }); }
      for (const w of spec.grade || []) SRS.grade(w, r.firstTry, { context: mission.id });
      practice(spec.skills || [r.mode === 'speak' ? 'speaking' : r.mode === 'type' ? 'writing' : 'grammar', ...(mission.domainSkills || [])], r.level !== 'unclear', r.firstTry ? 1 : 0.5);
      return r;
    },
    shadow(en, zh, who) { ctx.result.skills.add('speaking'); return shadow(G, en, { zh, who }); },
    async choose(who, en, zh, opts, cfg = {}) {
      if (en) ui.showLine({ who, en, zh, ctx: mission.id, hideText: cfg.hideText });
      const r = await choose(G, { options: opts, prompt: cfg.prompt, pics: cfg.pics });
      result.total++; if (!r.wrong) result.ok++;
      if (cfg.item) SRS.grade(cfg.item, !r.wrong, { context: mission.id, kind: cfg.kind });
      practice(cfg.skills || ['vocabulary'], true, r.wrong ? 0.5 : 1);
      return r;
    },
    learn(id) { if (!id) return; if (SRS.expose(id, mission.id)) result.words.add(id); else result.words.add(id); },
    hint(en, zh) { ui.hint(en, zh); },
    clearHint() { ui.hint(null); },
    // ---- 聽指令，在 3D 場景裡點正確的東西 ----
    // targets：hotspot id 或陣列或判斷函式；item：SRS 項目
    listenDo({ who = 'buddy', en, zh, targets, item, hideText = true, wrong, onRight, skills = ['listening'], allowAny = false }) {
      const ok = typeof targets === 'function' ? targets : (id) => [].concat(targets).includes(id);
      return new Promise((resolve) => {
        G.__listen = ok;
        let misses = 0, revealed = false;
        ui.showLine({ who, en, zh, hideText, ctx: mission.id });
        const body = ui.body();
        const fb = el('div', {});
        const hintBtn = el('button', { class: 'btn ghost', onclick: () => {
          revealed = true; G.onHint?.('target', { item });
          const t = typeof targets === 'function' ? null : [].concat(targets)[0];
          if (t) ctx.I?.flash(t);
        } }, '💡 Show me 提示位置');
        body.append(el('div', { class: 'prompt' }, '👆 Tap the right thing in the scene. 在畫面中點選正確的物品'), fb, el('div', { class: 'row-actions' }, hintBtn));
        G.clickHandler = async (id) => {
          if (ok(id)) {
            G.clickHandler = null;
            G.sound.good();
            fb.innerHTML = ''; fb.append(el('div', { class: 'feedback good' }, '✅ ' + (onRight?.text || 'Great!')));
            const h = ctx.I?.hots.get(id);
            if (h?.word) ctx.learn(h.word);
            if (h?.use) await h.use();
            result.total++; if (!misses && !revealed) result.ok++;
            if (item) SRS.grade(item, !misses && !revealed, { context: mission.id, kind: 'listening' });
            practice(skills, true, misses || revealed ? 0.5 : 1);
            await wait(350);
            resolve({ id, misses });
            return true;
          }
          if (allowAny) return false;
          misses++;
          G.sound.gentle();
          const h = ctx.I?.hots.get(id);
          const w = h?.word && VOCAB[h.word];
          fb.innerHTML = '';
          const msg = wrong?.(id) || (w ? `That's the ${w.en}. Listen again! 🔊` : id.startsWith('npc:') ? 'Listen again! 🔊' : "Hmm, not that one. Listen again! 🔊");
          fb.append(el('div', { class: 'feedback bad' }, '🤔 ' + msg, w && ui.assist === 'assist' ? el('span', { class: 'zh' }, `那是「${w.zh}」。再聽一次指令吧！`) : null));
          if (misses === 1) Speech.speak(en, { who: NPCS[who]?.voice || who, slow: true });
          if (misses >= 2 && ui.textHidden) ui.revealText();
          if (item) G.recordMistake({ key: 'listen:' + item, kind: 'listening', text: en, note: zh || '' });
          return true;
        };
      });
    },
    use(id) { return ctx.I?.hots.get(id)?.use?.(); },
    sheet: (build, opts) => ui.sheet(build, opts),
    write: (cfg) => { result.skills.add('writing'); return writeTask(G, cfg); },
    wait,
    pick,
    // 手機／遊戲內的金錢支付
    pay(total, { who, en, zh } = {}) {
      return new Promise((resolve) => {
        ui.showLine({ who, en: en || `That'll be ${sayMoney(total)}.`, zh: zh || `總共 ${fmt(total)}。`, ctx: mission.id });
        const body = ui.body();
        let paid = 0;
        const bar = el('div', { class: 'prompt' });
        const upd = () => { bar.innerHTML = ''; bar.append(`💵 You paid 你已付: ${fmt(paid)}`, el('small', {}, ` (Total 總額 ${ui.textHidden ? '?' : fmt(total)})`)); };
        upd();
        const fb = el('div', {});
        const coins = [[20, 'bill'], [10, 'bill'], [5, 'bill'], [1, 'bill'], [0.5, 'coin'], [0.25, 'coin']];
        const box = el('div', { class: 'money', 'data-total': total });
        coins.forEach(([v, k]) => box.append(el('button', { class: k === 'coin' ? 'coin' : '', onclick: () => { paid = Math.round((paid + v) * 100) / 100; G.sound.coin(); upd(); } }, v >= 1 ? '$' + v : (v * 100) + '¢')));
        const done = el('button', { class: 'btn', onclick: () => {
          if (paid + 1e-6 < total) { fb.innerHTML = ''; fb.append(el('div', { class: 'feedback bad' }, `Not enough yet — listen to the price again. 還不夠喔，再聽一次價格。`)); G.sound.gentle(); return; }
          const change = Math.round((paid - total) * 100) / 100;
          result.total++; if (change < 5) result.ok++;
          practice(['listening'], true, 1);
          G.sound.register();
          resolve({ paid, change });
        } }, 'Here you go! 付款');
        body.append(bar, box, fb, el('div', { class: 'row-actions' }, el('button', { class: 'btn ghost', onclick: () => { paid = 0; upd(); } }, '↺'), done));
      });
    },
  };
  return ctx;
}

export function fmt(n) { return '$' + n.toFixed(2); }
export function sayMoney(n) {
  const d = Math.floor(n + 1e-9), c = Math.round((n - d) * 100);
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const num = (x) => (x <= 20 ? words[x] : x < 100 ? ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'][Math.floor(x / 10)] + (x % 10 ? '-' + words[x % 10] : '') : String(x));
  if (!c) return `${num(d)} dollar${d === 1 ? '' : 's'}`;
  if (!d) return `${num(c)} cents`;
  return `${num(d)} ${c < 10 ? 'oh ' + words[c] : num(c)}`; // 口語：four fifty
}
