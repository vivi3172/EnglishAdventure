// 介面：對話框（英文為主、中文輔助）、單字卡、彈窗、提示、印章特效
import { VOCAB } from '../learn/vocab.js';
import { PHRASES } from '../learn/phrases.js';
import { npcSVG, NPCS } from '../world/art.js';
import { Speech } from './speech.js';

export const $ = (id) => document.getElementById(id);
export function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of children.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
}
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---- 單字索引：對話中的字可以點開查看 ----
const INDEX = new Map();
function addIdx(form, id) { const k = form.toLowerCase(); if (!INDEX.has(k)) INDEX.set(k, id); }
for (const w of Object.values(VOCAB)) {
  addIdx(w.en, w.id);
  (w.alt || []).forEach((a) => addIdx(a, w.id));
  if (w.plural) addIdx(w.plural, w.id);
  if (w.past) addIdx(w.past, w.id);
  if (w.pos === 'n.' && !w.en.endsWith('s')) addIdx(w.en + 's', w.id);
  if (w.en.endsWith('s') && w.pos === 'n.') addIdx(w.en.slice(0, -1), w.id);
}
for (const p of Object.values(PHRASES)) if (!/[.?!]$/.test(p.en)) addIdx(p.en, p.id);
INDEX.delete('add'); INDEX.delete('check'); INDEX.delete('mix'); INDEX.delete('cut'); INDEX.delete('glass'); INDEX.delete('small'); INDEX.delete('large');

export function linkify(text) {
  const toks = String(text).split(/(\s+)/);
  const words = [];
  toks.forEach((t) => { if (t.trim()) words.push(t); else if (words.length) words[words.length - 1] += t; });
  const out = [];
  for (let i = 0; i < words.length;) {
    let matched = false;
    for (let n = 3; n >= 1; n--) {
      if (i + n > words.length) continue;
      const chunk = words.slice(i, i + n).join('');
      const core = chunk.trim().replace(/^[^A-Za-z]+|[^A-Za-z']+$/g, '');
      const id = INDEX.get(core.toLowerCase());
      if (id && core) {
        const pre = chunk.slice(0, chunk.indexOf(core));
        const post = chunk.slice(chunk.indexOf(core) + core.length);
        out.push(esc(pre) + `<span class="w" data-id="${id}">${esc(core)}</span>` + esc(post));
        i += n; matched = true; break;
      }
    }
    if (!matched) { out.push(esc(words[i])); i++; }
  }
  return out.join('');
}

export class UI {
  constructor(game) {
    this.G = game;
    this.talk = $('talk');
    this.modalEl = $('modal');
    this.modalBody = $('modal-body');
    this.onModalClose = null;
    this.current = null;
    this.zhShown = false;
    $('modal-close').addEventListener('click', () => { this.G.sound.click(); this.closeModal(true); });
    $('talk-play').addEventListener('click', () => this.replay(false));
    $('talk-slow').addEventListener('click', () => this.replay(true));
    $('talk-zh').addEventListener('click', () => this.toggleZh());
    $('talk-line').addEventListener('click', (e) => {
      const w = e.target.closest('.w');
      if (w) { e.stopPropagation(); this.wordPop(w.dataset.id, { context: this.current?.ctx, small: true }); }
      const r = e.target.closest('.reveal-text');
      if (r) { this.revealText(); }
    });
    document.addEventListener('pointerdown', (e) => {
      const wp = $('wordpop');
      if (!wp.classList.contains('hidden') && !wp.contains(e.target) && !e.target.closest('.w')) this.closeWordPop();
    });
  }

  get assist() { return this.G.state.settings.assist; }
  zhDefault(kind = 'line') {
    if (this.assist === 'assist') return true;
    if (this.assist === 'guide') return kind === 'ui';
    return false;
  }

  // ---------- 對話 ----------
  // line = { who, en, zh, mood, hideText, ctx, slow }
  showLine(line) {
    this.closeWordPop();
    const who = line.who || 'buddy';
    const npc = NPCS[who] || NPCS.buddy;
    this.current = line;
    this.talk.classList.remove('hidden');
    this.talk.style.animation = 'none'; void this.talk.offsetWidth; this.talk.style.animation = '';
    const av = $('talk-avatar');
    av.innerHTML = npcSVG(who, line.mood || (who === 'buddy' ? 'talk' : undefined));
    av.classList.remove('bounce'); void av.offsetWidth; av.classList.add('bounce');
    $('talk-name').textContent = line.name || (who === 'player' ? this.G.state.nickname : npc.name);
    $('talk-role').textContent = line.role ?? (npc.role || '');
    this.textHidden = !!line.hideText && !this.zhDefault() ;
    this.renderLineText();
    this.zhShown = !!line.zh && this.zhDefault();
    $('talk-zhline').textContent = line.zh || '';
    $('talk-zhline').classList.toggle('hidden', !this.zhShown);
    $('talk-zh').classList.toggle('hidden', !line.zh);
    $('talk-zh').classList.toggle('on', this.zhShown);
    $('talk-play').classList.toggle('hidden', !line.en);
    $('talk-slow').classList.toggle('hidden', !line.en);
    $('talk-body').innerHTML = '';
    if (line.en && line.speak !== false) this.speakLine(line, !!line.slow);
    if (who === 'buddy') this.G.buddyMood?.(line.mood || 'talk');
  }
  renderLineText() {
    const line = this.current;
    const box = $('talk-line');
    if (!line.en) { box.innerHTML = ''; return; }
    box.innerHTML = this.textHidden
      ? `<span class="hidden-text">🎧 Listen carefully… <button class="reveal reveal-text">Show text 顯示文字</button></span>`
      : linkify(line.en);
  }
  revealText() {
    this.textHidden = false;
    this.renderLineText();
    this.G.onHint?.('text', this.current);
  }
  speakLine(line, slow) {
    return Speech.speak(line.en, { who: NPCS[line.who]?.voice || line.who || 'buddy', slow });
  }
  replay(slow) {
    if (!this.current?.en) return;
    this.G.sound.click();
    this.speakLine(this.current, slow);
    this.G.onReplay?.(this.current, slow);
  }
  toggleZh() {
    if (!this.current?.zh) return;
    this.zhShown = !this.zhShown;
    $('talk-zhline').classList.toggle('hidden', !this.zhShown);
    $('talk-zh').classList.toggle('on', this.zhShown);
    if (this.zhShown && !this.zhDefault()) this.G.onHint?.('zh', this.current);
  }
  body() { return $('talk-body'); }
  hideTalk() { this.talk.classList.add('hidden'); this.current = null; Speech.stop(); }
  get talkOpen() { return !this.talk.classList.contains('hidden'); }

  // 一句一句說，玩家按 Next 前進
  async say(lines, defaults = {}) {
    const list = Array.isArray(lines) ? lines : [lines];
    let res;
    for (const raw of list) {
      const line = typeof raw === 'string' ? { en: raw } : raw;
      res = await this.line({ ...defaults, ...line });
    }
    return res;
  }
  line(line) {
    return new Promise((resolve) => {
      this.showLine(line);
      const acts = line.actions || [{ label: line.next || 'Next ▶', value: true }];
      const row = el('div', { class: 'row-actions' });
      for (const a of acts) {
        row.append(el('button', { class: 'btn' + (a.alt ? ' alt' : ''), onclick: () => { this.G.sound.click(); resolve(a.value); } }, a.label));
      }
      this.body().append(row);
      this.nextBtn = row.querySelector('button');
    });
  }
  pressNext() { if (this.talkOpen && this.nextBtn && document.contains(this.nextBtn)) this.nextBtn.click(); }

  // ---------- 單字卡 ----------
  wordPop(id, { context, actions = [], small = false } = {}) {
    const w = VOCAB[id] || PHRASES[id];
    if (!w) return;
    const G = this.G;
    const wp = $('wordpop');
    const zhNow = this.assist === 'assist';
    const isNew = G.learnExpose(id, context);
    const m = G.mastery(id);
    wp.innerHTML = '';
    const zhBox = el('div', { class: 'wp-zh' + (zhNow ? '' : ' hidden') }, w.zh);
    const exZh = el('small', { class: zhNow ? '' : 'hidden' }, w.exZh || '');
    wp.append(
      el('button', { class: 'close-btn', style: 'position:absolute;right:10px;top:10px;width:36px;height:36px;font-size:16px', onclick: () => this.closeWordPop(), 'aria-label': 'Close' }, '✕'),
      el('div', { class: 'wp-top' },
        el('div', { class: 'wp-emo' }, w.icon || '💬'),
        el('div', {},
          el('div', {}, el('span', { class: 'wp-en' }, w.en), el('span', { class: 'wp-pos' }, w.pos || (w.type === 'phrase' ? 'phrase' : ''))),
          w.alt ? el('div', { class: 'wp-alt' }, 'also: ' + w.alt.join(', ')) : null,
          el('div', { class: 'stars', title: '熟悉程度' }, '★'.repeat(m) + '☆'.repeat(5 - m), isNew ? el('span', { class: 'tag a1' }, 'NEW') : null),
        )),
      el('div', { class: 'wp-def' }, '💡 ' + w.def),
      zhBox,
      zhNow ? null : el('button', { class: 'reveal', onclick: (e) => { zhBox.classList.remove('hidden'); exZh.classList.remove('hidden'); e.target.remove(); G.onHint?.('zh', { item: id }); } }, '中 Show Chinese 顯示中文'),
      w.ex ? el('div', { class: 'wp-ex' }, w.ex, exZh) : null,
      w.col?.length ? el('div', { class: 'wp-col' }, 'Common: ', ...w.col.map((c) => el('span', { class: 'chip' }, c))) : null,
      el('div', { class: 'row-actions' },
        el('button', { class: 'btn alt', onclick: () => Speech.speak(w.en, { who: 'buddy' }) }, '🔊 ' + w.en),
        w.ex ? el('button', { class: 'btn alt', onclick: () => Speech.speak(w.ex, { who: 'buddy' }) }, '🔊 Example') : null,
        w.ex ? el('button', { class: 'btn alt', onclick: () => Speech.speak(w.ex, { who: 'buddy', slow: true }) }, '🐢') : null,
        ...actions.map((a) => el('button', { class: 'btn', onclick: () => { this.closeWordPop(); a.fn(); } }, a.label)),
      ),
    );
    wp.classList.remove('hidden');
    wp.style.top = small ? '38%' : '50%';
    Speech.speak(w.en, { who: 'buddy' });
    G.sound.paper();
  }
  closeWordPop() { $('wordpop').classList.add('hidden'); }

  // ---------- 彈窗 ----------
  openModal(build, { onClose, closable = true, wide = false } = {}) {
    this.closeWordPop();
    // 若有另一個彈窗正在等待結果，先讓它正常收尾，避免 Promise 永遠卡住
    if (this.onModalClose) { const prev = this.onModalClose; this.onModalClose = null; prev(false); }
    this.modalEl.classList.remove('hidden');
    this.modalBody.innerHTML = '';
    $('modal-close').classList.toggle('hidden', !closable);
    this.modalEl.querySelector('.modal-sheet').style.width = wide ? 'min(920px, 100%)' : '';
    this.onModalClose = onClose || null;
    build(this.modalBody);
    this.modalEl.querySelector('.modal-sheet').scrollTop = 0;
    this.G.sound.paper();
  }
  closeModal(byUser = false) {
    if (this.modalEl.classList.contains('hidden')) return;
    this.modalEl.classList.add('hidden');
    this.modalBody.innerHTML = '';
    const cb = this.onModalClose;
    this.onModalClose = null;
    if (cb) cb(byUser);
  }
  get modalOpen() { return !this.modalEl.classList.contains('hidden'); }
  // 以 Promise 形式開啟，resolve 由內容呼叫 done(value)
  sheet(build, opts = {}) {
    return new Promise((resolve) => {
      let finished = false;
      const done = (v) => { if (finished) return; finished = true; this.onModalClose = null; this.closeModal(); resolve(v); };
      this.openModal((body) => build(body, done), { ...opts, onClose: () => { if (!finished) { finished = true; resolve(opts.cancelValue ?? null); } } });
    });
  }

  toast(text, ms = 2400) {
    const t = $('toast');
    t.textContent = text;
    t.classList.remove('hidden');
    t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
    clearTimeout(this.toastT);
    this.toastT = setTimeout(() => t.classList.add('hidden'), ms);
  }
  stamp(icon, title, sub) {
    return new Promise((res) => {
      const e = $('stamp-fx');
      e.innerHTML = '';
      e.append(el('div', { class: 'stamp' }, el('span', { class: 'e' }, icon), title, el('small', {}, sub)));
      e.classList.remove('hidden');
      setTimeout(() => this.G.sound.stamp(), 250);
      setTimeout(() => { e.classList.add('hidden'); res(); }, this.G.still() ? 900 : 1800);
    });
  }
  hint(en, zh) {
    const h = $('task-hint');
    if (!en) { h.classList.add('hidden'); return; }
    h.innerHTML = '';
    h.append(document.createTextNode(en));
    const showZh = zh && this.assist !== 'immersion';
    if (showZh) h.append(el('small', {}, zh));
    h.classList.remove('hidden');
  }
  fade() {
    const f = $('fade');
    f.classList.remove('hidden');
    f.style.animation = 'none'; void f.offsetWidth; f.style.animation = '';
    return new Promise((r) => { setTimeout(r, this.G.still() ? 50 : 420); setTimeout(() => f.classList.add('hidden'), 1000); });
  }
}
