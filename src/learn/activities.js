// 互動練習元件：同一個回答步驟可以用「選擇／拼句／輸入／口說」四種方式完成。
import { el, $ } from '../engine/ui.js';
import { Speech } from '../engine/speech.js';
import { evaluate, shuffle, tiles as toTiles, normalize, shadowScore } from './matcher.js';

const MODE_LABEL = { choose: '🔘 Choose 選擇', build: '🧩 Build 拼句', type: '⌨️ Type 輸入', speak: '🎤 Speak 口說' };

export function defaultMode(G, modes) {
  const pref = G.state.settings.input;
  if (pref !== 'auto' && modes.includes(pref)) return pref;
  const lv = G.state.level;
  const order = lv === 'A1' ? ['choose', 'build', 'type'] : lv === 'A2' ? ['build', 'choose', 'type'] : ['type', 'build', 'choose'];
  return order.find((m) => modes.includes(m)) || modes[0];
}

function promptEl(G, prompt) {
  if (!prompt) return null;
  const zh = prompt.zh && G.ui.assist !== 'immersion' ? el('small', {}, prompt.zh) : null;
  return el('div', { class: 'prompt' }, '💬 ' + prompt.en, zh);
}

// ===== 回答（對話中玩家要說一句話） =====
export function respond(G, spec) {
  const modes = (spec.modes || ['choose', 'build', 'type', 'speak']).filter((m) => (m === 'choose' ? spec.options?.length : true));
  const body = G.ui.body();
  return new Promise((resolve) => {
    let mode = spec.mode || defaultMode(G, modes);
    let attempts = 0, usedHelp = false, finished = false;
    const finish = (res) => {
      if (finished) return; finished = true;
      res.firstTry = attempts <= 1 && !usedHelp && res.level !== 'unclear';
      res.mode = mode;
      if (mode === 'speak' || res.spoke) { G.state.speakCount = (G.state.speakCount || 0) + 1; }
      setTimeout(() => resolve(res), res.level === 'perfect' || res.level === 'good' ? 650 : 900);
    };
    const render = () => {
      body.innerHTML = '';
      body.append(promptEl(G, spec.prompt) || '');
      if (modes.length > 1) {
        const tabs = el('div', { class: 'modes', role: 'tablist' });
        for (const m of modes) tabs.append(el('button', { class: m === mode ? 'on' : '', role: 'tab', onclick: () => { if (m === mode) return; if (['choose', 'build'].includes(m) && attempts > 0) usedHelp = true; mode = m; G.sound.click(); render(); } }, MODE_LABEL[m]));
        body.append(tabs);
      }
      const area = el('div', {});
      const fb = el('div', {});
      body.append(area, fb);
      ({ choose: renderChoose, build: renderBuild, type: renderType, speak: renderSpeak })[mode](area, fb);
      body.closest('.talk-bubble').scrollTop = 9999;
    };
    const showFeedback = (fb, res, text) => {
      fb.innerHTML = '';
      if (res.level === 'perfect' || res.level === 'good' || res.level === 'meaning') {
        const msg = res.level === 'meaning' ? '👍 Your meaning is clear! 意思有傳達到' : res.level === 'perfect' ? '✨ Perfect!' : '✅ Nice! 很自然';
        fb.append(el('div', { class: 'feedback ' + (res.level === 'meaning' ? 'meh' : 'good') }, msg));
        G.sound.good();
        (res.tips || []).forEach((t) => G.collectTip?.({ ...t, said: text, ctx: spec.ctx, item: spec.item }));
        finish({ ...res, text });
        return;
      }
      attempts++;
      G.sound.gentle();
      const tip = res.tips?.[0];
      const box = el('div', { class: 'feedback bad' },
        '🤔 ', tip?.tip || "Hmm, let's try that again.",
        tip?.tipZh ? el('span', { class: 'zh' }, tip.tipZh) : null);
      if (attempts >= 2) {
        box.append(el('div', { class: 'model' }, 'You can say: ', el('b', {}, spec.answers[0]), ' ', el('button', { class: 'mini-btn', onclick: () => Speech.speak(spec.answers[0], { who: 'buddy' }) }, '🔊')));
        if (spec.answers[1]) box.append(el('div', { class: 'model' }, 'or: ', el('b', {}, spec.answers[1])));
        usedHelp = true;
      }
      fb.append(box);
      G.recordMistake?.({ key: 'say:' + (spec.item || spec.answers[0]), kind: 'expression', text: spec.answers[0], note: tip?.tipZh || '', said: text });
    };

    function renderChoose(area, fb) {
      const opts = el('div', { class: 'opts' });
      const list = spec.shuffle === false ? spec.options : shuffle(spec.options);
      list.forEach((o, i) => {
        const b = el('button', { class: 'opt', 'data-ok': o.ok === true ? '1' : '' }, el('span', { class: 'k' }, String.fromCharCode(65 + i)), el('span', {}, o.en, o.zh && G.ui.assist === 'assist' ? el('small', {}, o.zh) : null));
        b.addEventListener('click', () => {
          if (finished) return;
          if (o.ok === true) { b.classList.add('good'); showFeedback(fb, { level: attempts ? 'good' : 'perfect', tips: o.tip ? [o.tip] : [] }, o.en); }
          else if (o.ok === 'meh') { b.classList.add('meh'); showFeedback(fb, { level: 'meaning', tips: [{ kind: 'polite', tip: o.why || `Clear, but a more natural way: "${spec.answers[0]}"`, tipZh: o.whyZh || '' }] }, o.en); }
          else { b.classList.add('bad'); showFeedback(fb, { level: 'unclear', tips: [{ tip: o.why || 'That doesn\'t fit here.', tipZh: o.whyZh || '' }] }, o.en); }
        });
        opts.append(b);
      });
      area.append(opts);
    }

    function renderBuild(area, fb) {
      const target = spec.build || spec.answers[0];
      const words = toTiles(target);
      const pool = shuffle([...words, ...(spec.extraTiles || [])]);
      const line = el('div', { class: 'build-line' });
      const tilesBox = el('div', { class: 'tiles' });
      const chosen = [];
      const redraw = () => {
        line.innerHTML = '';
        chosen.forEach((c, k) => line.append(el('button', { class: 'tile', onclick: () => { chosen.splice(k, 1); c.btn.classList.remove('used'); redraw(); } }, c.w)));
      };
      pool.forEach((w) => {
        const b = el('button', { class: 'tile' }, w);
        b.addEventListener('click', () => { if (b.classList.contains('used')) return; b.classList.add('used'); chosen.push({ w, btn: b }); G.sound.click(); redraw(); });
        tilesBox.append(b);
      });
      const check = el('button', { class: 'btn', onclick: () => {
        if (finished || !chosen.length) return;
        const text = chosen.map((c) => c.w).join(' ');
        const exact = [target, ...spec.answers].some((a) => normalize(a) === normalize(text));
        if (exact) { showFeedback(fb, { level: attempts ? 'good' : 'perfect', tips: [] }, text); return; }
        const res = evaluate(text, spec);
        if (res.level === 'unclear' || chosen.length < words.length - 1) {
          // 指出第一個位置不對的字
          const tw = toTiles(target).map((x) => x.toLowerCase());
          const k = chosen.findIndex((c, i) => c.w.toLowerCase() !== tw[i]);
          if (k >= 0) line.children[k]?.classList.add('wrong');
          showFeedback(fb, { level: 'unclear', tips: [{ tip: k >= 0 ? `Check the word order from "${chosen[k].w}".` : 'Some words are missing.', tipZh: k >= 0 ? `從「${chosen[k].w}」開始的順序再想想看。` : '還少了幾個字。' }] }, text);
        } else showFeedback(fb, res, text);
      } }, 'Check ✓');
      const reset = el('button', { class: 'btn ghost', onclick: () => { chosen.length = 0; tilesBox.querySelectorAll('.tile').forEach((t) => t.classList.remove('used')); redraw(); } }, '↺');
      area.append(line, tilesBox, el('div', { class: 'row-actions' }, reset, check));
    }

    function renderType(area, fb) {
      const inp = el('input', { type: 'text', 'data-answer': spec.answers[0], placeholder: spec.placeholder || 'Type in English…', autocomplete: 'off', autocapitalize: 'sentences', spellcheck: 'false', 'aria-label': 'Your answer' });
      const go = () => {
        if (finished) return;
        const res = evaluate(inp.value, spec);
        showFeedback(fb, res, inp.value);
      };
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') go(); });
      const helpBtn = el('button', { class: 'btn ghost', onclick: () => { usedHelp = true; inp.placeholder = spec.answers[0]; G.onHint?.('model', { item: spec.item }); } }, '💡 Hint');
      area.append(el('div', { class: 'type-row' }, inp, el('button', { class: 'btn', onclick: go }, 'Send ➤')), el('div', { class: 'row-actions' }, helpBtn));
      setTimeout(() => inp.focus(), 60);
    }

    function renderSpeak(area, fb) {
      if (!Speech.canListen) {
        area.append(el('div', { class: 'feedback meh' }, '🎤 This browser can\'t do speech recognition. Say it out loud for practice, then type or choose your answer.', el('span', { class: 'zh' }, '這個瀏覽器不支援語音辨識。你可以先開口說說看，再用「輸入」或「選擇」作答。')));
        area.append(el('div', { class: 'row-actions' }, el('button', { class: 'btn', onclick: () => { mode = 'type'; render(); } }, '⌨️ Type instead')));
        return;
      }
      const heard = el('div', { class: 'heard' }, 'Tap the mic and speak. 點麥克風說英文');
      const mic = el('button', { class: 'mic', 'aria-label': 'Start speaking' }, '🎤');
      mic.addEventListener('click', async () => {
        if (mic.classList.contains('on')) { Speech.stopListening(); return; }
        mic.classList.add('on'); heard.textContent = 'Listening… 聆聽中';
        G.sound.duck(true);
        const r = await Speech.listen({ onInterim: (t) => { heard.textContent = '… ' + t; } });
        G.sound.duck(false);
        mic.classList.remove('on');
        if (!r.ok) {
          heard.textContent = r.error === 'not-allowed' ? 'Microphone permission is off. 麥克風權限未開啟，可以改用輸入。' : "I didn't hear anything. Try again? 沒聽到聲音，再試一次？";
          return;
        }
        // 從多個辨識候選中選最好的
        let best = null, bestText = r.text;
        for (const t of [r.text, ...(r.alts || [])]) { const e = evaluate(t, spec); if (!best || rank(e.level) > rank(best.level)) { best = e; bestText = t; } }
        heard.innerHTML = '';
        heard.append('I heard: ', el('b', {}, '“' + bestText + '”'));
        showFeedback(fb, { ...best, spoke: true }, bestText);
      });
      area.append(el('div', { class: 'speak-box' }, mic, heard),
        el('div', { class: 'sub', style: 'margin-top:6px' }, 'Speech recognition is only a guide — it is not a pronunciation score. Clear and understandable is great! 語音辨識僅供參考，不代表發音分數。'));
    }
    render();
  });
}
const rank = (l) => ({ unclear: 0, meaning: 1, good: 2, perfect: 3 }[l] ?? 0);

// ===== 跟讀練習 =====
export function shadow(G, target, { who = 'buddy', zh } = {}) {
  const body = G.ui.body();
  return new Promise((resolve) => {
    body.innerHTML = '';
    body.append(el('div', { class: 'prompt' }, '🗣️ Listen and repeat 聽完跟著說', zh && G.ui.assist !== 'immersion' ? el('small', {}, zh) : null));
    const fb = el('div', {});
    const done = (ok, spoke) => { if (spoke) G.state.speakCount = (G.state.speakCount || 0) + 1; G.practice?.(['speaking'], ok); resolve(ok); };
    const listenBtn = el('button', { class: 'btn alt', onclick: () => Speech.speak(target, { who }) }, '🔊 Listen');
    const slowBtn = el('button', { class: 'btn alt', onclick: () => Speech.speak(target, { who, slow: true }) }, '🐢 Slow');
    if (Speech.canListen) {
      const heard = el('div', { class: 'heard' }, '');
      const mic = el('button', { class: 'mic' }, '🎤');
      let tries = 0;
      mic.addEventListener('click', async () => {
        mic.classList.add('on'); heard.textContent = 'Listening…';
        G.sound.duck(true);
        const r = await Speech.listen({ onInterim: (t) => { heard.textContent = '… ' + t; } });
        G.sound.duck(false); mic.classList.remove('on');
        if (!r.ok) { heard.textContent = "I didn't catch that. 再試一次？"; return; }
        tries++;
        const sc = Math.max(...[r.text, ...(r.alts || [])].map((t) => shadowScore(t, target).s));
        const { missed } = shadowScore(r.text, target);
        heard.innerHTML = ''; heard.append('I heard: ', el('b', {}, '“' + r.text + '”'));
        fb.innerHTML = '';
        if (sc >= 0.8) { fb.append(el('div', { class: 'feedback good' }, '✨ Clear and easy to understand! 很清楚！')); G.sound.good(); setTimeout(() => done(true, true), 900); }
        else {
          fb.append(el('div', { class: 'feedback meh' }, `Good try! Listen again and focus on: ${missed.slice(0, 3).map((m) => '"' + m + '"').join(', ') || 'the whole sentence'}.`, el('span', { class: 'zh' }, '很棒的嘗試！再聽一次，注意這幾個字。（辨識結果僅供參考）')));
          if (tries >= 2) fb.append(el('div', { class: 'row-actions' }, el('button', { class: 'btn', onclick: () => done(true, true) }, 'Continue ▶')));
        }
      });
      body.append(el('div', { class: 'row-actions', style: 'justify-content:flex-start' }, listenBtn, slowBtn), el('div', { class: 'speak-box', style: 'margin-top:8px' }, mic, heard), fb,
        el('div', { class: 'row-actions' }, el('button', { class: 'btn ghost', onclick: () => done(true, false) }, 'Skip speaking 這次先不說')));
    } else {
      body.append(el('div', { class: 'row-actions', style: 'justify-content:flex-start' }, listenBtn, slowBtn),
        el('div', { class: 'sub', style: 'margin:8px 0' }, 'Say it out loud a few times. 這個瀏覽器不支援語音辨識，請自己大聲跟讀幾次。'),
        el('div', { class: 'row-actions' }, el('button', { class: 'btn', onclick: () => done(true, true) }, '✓ I said it 我說好了')));
    }
    setTimeout(() => Speech.speak(target, { who }), 300);
  });
}

// ===== 選擇（文字或圖片） =====
// options: [{ en, zh, emo, ok }]
export function choose(G, { prompt, options, pics = false, shuffle: sh = true, hideZh = false }) {
  const body = G.ui.body();
  return new Promise((resolve) => {
    body.innerHTML = '';
    if (prompt) body.append(promptEl(G, prompt));
    const box = el('div', { class: 'opts' + (pics ? ' grid4' : '') });
    const fb = el('div', {});
    let wrong = 0;
    (sh ? shuffle(options) : options).forEach((o) => {
      const b = el('button', { class: 'opt' + (pics ? ' pic' : ''), 'data-ok': o.ok ? '1' : '' }, pics ? el('span', { class: 'emo' }, o.emo) : null, el('span', {}, o.en, o.zh && !hideZh && G.ui.assist === 'assist' ? el('small', {}, o.zh) : null));
      b.addEventListener('click', () => {
        if (o.ok) { b.classList.add('good'); G.sound.good(); setTimeout(() => resolve({ ok: true, wrong, value: o.value ?? o.en }), 550); }
        else { b.classList.add('bad'); wrong++; G.sound.gentle(); fb.innerHTML = ''; fb.append(el('div', { class: 'feedback bad' }, '🤔 ', o.why || 'Not quite. Try another one!', el('span', { class: 'zh' }, o.whyZh || '再試試看別的選項！'))); }
      });
      box.append(b);
    });
    body.append(box, fb);
  });
}

// ===== 寫作：範本＋自由寫，檢查必要元素並給修改建議 =====
// checks: [{ id, en, zh, test: (text) => bool }]
export function writeTask(G, { title, intro, model, starter = '', checks, hints = [] }) {
  return G.ui.sheet((body, done) => {
    body.append(el('h2', {}, '✍️ ' + title.en), el('p', { class: 'sub' }, title.zh));
    if (intro) body.append(intro);
    const ta = el('textarea', { class: 'field', spellcheck: 'true' });
    ta.value = starter;
    ta.addEventListener('keydown', (e) => e.stopPropagation());
    const list = el('ul', { class: 'checklist' });
    const fb = el('div', {});
    const refresh = () => { list.innerHTML = ''; checks.forEach((c) => list.append(el('li', { class: c.test(ta.value) ? 'ok' : '' }, (c.test(ta.value) ? '✅ ' : '⬜ ') + c.en, el('span', { class: 'zh' }, '  ' + c.zh)))); };
    ta.addEventListener('input', refresh);
    refresh();
    const hintBox = el('div', {});
    if (hints.length) body.append(el('h3', {}, '🧩 Useful phrases 好用句型'), el('div', {}, ...hints.map((h) => el('button', { class: 'chip', style: 'border:0;cursor:pointer;font-size:13px', onclick: () => { ta.setRangeText(h, ta.selectionStart, ta.selectionEnd, 'end'); ta.focus(); refresh(); } }, '+ ' + h))));
    body.append(el('h3', {}, '📝 Your message 你的內容'), ta, el('h3', {}, '✔️ Checklist 檢查清單'), list, hintBox, fb);
    let tries = 0;
    body.append(el('div', { class: 'center-actions' },
      el('button', { class: 'btn ghost', onclick: () => { hintBox.innerHTML = ''; hintBox.append(el('h3', {}, '📄 Example 範例'), el('div', { class: 'doc', style: 'white-space:pre-wrap' }, model)); G.onHint?.('model', {}); } }, '💡 Show example 看範例'),
      el('button', { class: 'btn', onclick: () => {
        tries++;
        const missing = checks.filter((c) => !c.test(ta.value));
        const words = ta.value.trim().split(/\s+/).filter(Boolean).length;
        fb.innerHTML = '';
        if (missing.length && tries < 3) {
          fb.append(el('div', { class: 'feedback meh' }, `Almost there! Please add: ${missing.map((m) => m.en).join('; ')}`, el('span', { class: 'zh' }, '快完成了！還可以補上：' + missing.map((m) => m.zh).join('、'))));
          G.sound.gentle();
          return;
        }
        G.sound.good();
        done({ text: ta.value, complete: !missing.length, words });
      } }, 'Send ➤ 送出')));
    setTimeout(() => ta.focus(), 100);
  }, { closable: false, wide: true });
}
