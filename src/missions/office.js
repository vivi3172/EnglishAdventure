// Bytewood Tech 任務：Stand-up／Bug Report／Requirement Clarification／Code Review／Deployment & Email
import { defineMission, pick } from './engine.js';
import { el } from '../engine/ui.js';

const lower = (s) => s.toLowerCase();
const has = (t, ...ws) => ws.some((w) => lower(t).includes(w));

// ---------------- 1. Daily Stand-up ----------------
defineMission({
  id: 'standup', scene: 'office', order: 1, level: 'A2', icon: '🧍',
  title: { en: 'Daily Stand-up', zh: '每日站立會議' },
  goal: { en: 'Tell the team: yesterday, today, and blockers.', zh: '用英文說：昨天做了什麼、今天做什麼、有沒有卡關。' },
  skills: ['speaking', 'business', 'tech'], domainSkills: ['business', 'tech'],
  reward: { xp: 40, coins: 20 }, card: { icon: '🧍', en: 'Stand-up Star', zh: '站會之星卡' }, achievement: 'meeting_hero',
  async run(c) {
    const I = c.I;
    await c.say('mia', "Good morning! I'm Mia, the project manager. It's 9:30 — time for our daily stand-up.", '早安！我是專案經理 Mia。9 點半了，該開每日站會了。');
    await c.listenDo({ who: 'mia', en: "Let's meet in the meeting room.", zh: '我們在會議室集合。', targets: ['meeting', 'whiteboard'], item: 'meeting' });
    I.drawBoard(['Daily Stand-up', '1. Yesterday', '2. Today', '3. Blockers']);
    c.learn('stand_up');
    await c.say('alex', "I'll start. Yesterday I fixed a bug in the search page. Today I'm working on the API. No blockers.", '我先。昨天我修好搜尋頁的 bug，今天在做 API，沒有卡關。');
    await c.say('mia', 'Thanks, Alex. Your turn!', '謝謝 Alex，換你了！');
    await c.ask('mia', 'What did you work on yesterday?', '你昨天做了什麼？', {
      answers: ['I fixed a bug yesterday.', 'Yesterday I fixed a bug on the login page.', 'I worked on the login page yesterday.', 'I fixed a bug on the login page.'],
      need: [['fixed', 'worked', 'finished', 'tested', 'wrote', 'updated', 'reviewed']],
      options: [{ en: 'Yesterday I fixed a bug on the login page.', ok: true }, { en: 'Yesterday I fix a bug.', ok: 'meh', why: 'Yesterday → past: "fixed".', whyZh: '昨天 → 過去式 fixed。' }, { en: "I'm fixing a bug tomorrow.", ok: false, why: 'Mia asked about YESTERDAY.', whyZh: 'Mia 問的是昨天。' }],
      rules: [{ test: /\b(i|yesterday i) (fix|work|finish|test|write|update|review) /, kind: 'grammar', tip: 'Yesterday → past simple: I fixed / I worked.', tipZh: '昨天的事用過去式：fixed、worked。' }],
      item: 'fix_bug', words: ['bug'], skills: ['speaking', 'business', 'tech'],
    });
    await c.ask('mia', 'And what are you working on today?', '今天在做什麼？', {
      answers: ["I'm working on a new feature today.", "Today I'm working on the report page.", "I'm working on the login page today.", "Today I'm going to work on a new feature."],
      need: [['working', 'work', 'going'], ['feature', 'page', 'api', 'bug', 'test', 'tests', 'report', 'login', 'design']],
      options: [{ en: "I'm working on a new feature today.", ok: true }, { en: 'I work on new feature today.', ok: 'meh', why: 'Now → "I\'m working on a new feature."', whyZh: '正在做 → I\'m working on…，記得加 a。' }],
      rules: [{ test: /\bi work on\b/, kind: 'grammar', tip: 'For now / today: "I\'m working on…"', tipZh: '今天正在做的事：I\'m working on…' }],
      item: 'im_working_on', words: ['feature'], skills: ['speaking', 'business', 'tech'],
    });
    await c.ask('mia', 'Are there any blockers?', '有沒有卡關的地方？', {
      answers: ["I'm waiting for the API documentation.", 'There are no blockers at the moment.', 'No blockers right now.', "I'm blocked. I'm waiting for the API documentation."],
      need: [['waiting', 'no', 'none', 'blocked', 'nothing', 'need']],
      options: [{ en: "I'm waiting for the API documentation.", ok: true }, { en: 'There are no blockers at the moment.', ok: true }, { en: 'Blockers no.', ok: 'meh', why: 'Natural: "No blockers right now."', whyZh: '自然說法：No blockers right now.' }],
      item: 'waiting_for', words: ['blocker'], skills: ['speaking', 'business', 'tech'],
    });
    await c.say('mia', 'Great, thanks everyone! Please move your card on the task board.', '很好，謝謝大家！請把你的卡片在任務看板上移動。');
    await c.listenDo({ who: 'mia', en: 'Move your card to "In Progress" on the task board.', zh: '在任務看板上把卡片移到「進行中」。', targets: 'task_board', item: 'task_board' });
    I.taskCard(1);
    await c.say('alex', 'Nice stand-up! Short and clear — that\'s how we like it.', '很棒的站會！簡短清楚，正是我們想要的。');
  },
});

// ---------------- 2. Bug Report ----------------
defineMission({
  id: 'bug_report', scene: 'office', order: 2, level: 'B1', icon: '🐞',
  title: { en: 'Bug Report', zh: '回報系統問題' },
  goal: { en: 'Read the error, reproduce it, and write a bug report.', zh: '看懂錯誤訊息、重現問題並寫英文 bug report。' },
  skills: ['reading', 'writing', 'tech'], domainSkills: ['tech'],
  reward: { xp: 45, coins: 25 }, card: { icon: '🐞', en: 'Bug Hunter', zh: '抓蟲高手卡' }, achievement: 'english_developer',
  async run(c) {
    const I = c.I;
    I.drawScreen('error');
    await c.say('alex', 'Hey, the monitoring alert just went off. Can you check your computer?', '嘿，監控警報剛剛響了，你可以看一下你的電腦嗎？');
    await c.listenDo({ who: 'alex', en: 'Check your computer screen.', zh: '看你的電腦螢幕。', targets: ['my_computer', 'keyboard'], item: 'computer', hideText: false });
    await c.sheet((b, done) => {
      b.append(el('h2', {}, '🖥️ Error Log'), el('p', { class: 'sub' }, '閱讀錯誤訊息與使用者回報'),
        el('div', { class: 'doc mono' },
          el('div', {}, '[09:41:07] ERROR LoginService: request timeout (30000 ms)'),
          el('div', {}, '[09:41:07] POST /api/login → 500 Internal Server Error'),
          el('div', {}, '[09:41:15] ERROR LoginService: request timeout (30000 ms)')),
        el('div', { class: 'email', style: 'margin-top:10px' }, el('div', { class: 'eh' }, 'From: Support Team · Subject: Users can\'t log in'),
          el('div', { class: 'eb', style: 'padding:10px 12px' }, 'Hi team, several users say they see "Something went wrong" when they click the Log In button. It started about 10 minutes ago. Could someone take a look?')),
        el('div', { class: 'center-actions' }, el('button', { class: 'btn', onclick: () => done() }, 'Got it ✓')));
    }, { wide: true });
    await c.choose('buddy', 'So, what is the problem?', '所以問題是什麼？', [
      { en: 'Users can\'t log in. The login request times out.', ok: true },
      { en: 'The search page is too slow.', why: 'Look at the log: LoginService.', whyZh: '看日誌：是 LoginService。' },
      { en: 'Users forgot their passwords.', why: 'The server returns 500 — it\'s our problem, not the users\'.', whyZh: '伺服器回傳 500，是系統的問題。' },
    ], { skills: ['reading', 'tech'], item: 'error_message' });
    await c.buddy("Let's try to reproduce the issue. Put the steps in the right order.", '我們來重現問題，把步驟排好順序。', 'think');
    const steps = ['Open the login page.', 'Enter a username and password.', 'Click the "Log In" button.', 'Wait 30 seconds — an error message appears.'];
    await c.sheet((b, done) => {
      b.append(el('h2', {}, '🔁 Steps to Reproduce'), el('p', { class: 'sub' }, '依照正確順序點選步驟'));
      const out = el('ol', { class: 'doc' }); const fb = el('div', {});
      const pool = el('div', { class: 'opts' });
      let k = 0;
      [...steps].sort(() => Math.random() - 0.5).forEach((s) => {
        const btn = el('button', { class: 'opt', 'data-k': steps.indexOf(s) }, s);
        btn.addEventListener('click', () => {
          if (s === steps[k]) { k++; btn.classList.add('good'); btn.disabled = true; out.append(el('li', {}, s)); c.G.sound.good(); fb.innerHTML = ''; if (k === steps.length) { c.result.ok++; setTimeout(() => done(), 600); } }
          else { c.G.sound.gentle(); fb.innerHTML = ''; fb.append(el('div', { class: 'feedback bad' }, 'Think like a user: what happens first? 想想使用者先做什麼？')); }
        });
        pool.append(btn);
      });
      c.result.total++;
      b.append(out, pool, fb);
    }, { closable: false });
    c.learn('login_page'); c.learn('button');
    await c.ask('alex', 'Did you find anything?', '你有發現什麼嗎？', {
      answers: ['I found an issue on the login page.', 'Yes, I can reproduce the issue.', 'Yes. The error occurs when the user clicks the login button.'],
      need: [['issue', 'bug', 'error', 'problem', 'reproduce'], ['login', 'log', 'reproduce', 'button']],
      options: [{ en: 'I found an issue on the login page.', ok: true }, { en: 'Yes, I can reproduce the issue.', ok: true }, { en: 'Login is broken, very bad.', ok: 'meh', why: 'Clear! More professional: "I found an issue on the login page."', whyZh: '意思懂！更專業：I found an issue on the login page.' }],
      item: 'error_occurs_when', words: ['bug'], skills: ['speaking', 'tech'],
    });
    await c.say('alex', 'Thanks. Could you write a bug report so we can track it?', '謝謝，可以寫一份 bug report 方便追蹤嗎？');
    await c.write({
      title: { en: 'Write a bug report', zh: '寫一份英文 bug report' },
      intro: el('p', { class: 'sub' }, 'Include: title, steps, actual result, expected result. 包含標題、步驟、實際結果、預期結果。'),
      model: 'Title: Users can\'t log in (500 error)\n\nSteps to reproduce:\n1. Open the login page.\n2. Enter a username and password.\n3. Click the "Log In" button.\n\nActual result: After 30 seconds, the page shows "Something went wrong." The server returns 500.\nExpected result: The user should log in and see the home page.',
      starter: 'Title: \n\nSteps to reproduce:\n1. \n\nActual result: \nExpected result: ',
      checks: [
        { en: 'Title mentions login', zh: '標題提到 login', test: (t) => /title:.*log ?in/i.test(t) },
        { en: 'Has a step with "click"', zh: '步驟中有 click', test: (t) => /click/i.test(t) },
        { en: 'Describes the actual result (error)', zh: '描述實際結果（錯誤）', test: (t) => /actual result:\s*\S.*(error|wrong|500|fail|timeout)/i.test(t) },
        { en: 'Says what should happen ("should")', zh: '用 should 說明預期結果', test: (t) => /expected result:\s*\S/i.test(t) && /\bshould\b/i.test(t) },
      ],
      hints: ['The error occurs when ', 'The user should ', 'Click the "Log In" button.', 'The server returns 500.'],
    });
    await c.say('alex', 'Great report! I see the problem — the database connection is too slow. Let me fix it.', '很棒的報告！我找到原因了，資料庫連線太慢。我來修。');
    I.drawScreen('code');
    await c.say('alex', "OK, I've fixed the issue.", '好，我修好了。');
    await c.ask('alex', 'What do you want to ask me now?', '你現在想請我做什麼？', {
      answers: ['Could you help me verify the fix?', 'Can you help me test the fix?', "Let's verify the fix together."],
      need: [['verify', 'test', 'check'], ['fix', 'it']],
      polite: true,
      options: [{ en: 'Could you help me verify the fix?', ok: true }, { en: 'Test it now!', ok: 'meh', why: 'Sounds bossy. Softer: "Could you help me verify the fix?"', whyZh: '有點像命令，柔和一點：Could you help me verify the fix?' }],
      item: 'could_you', skills: ['speaking', 'business'],
    });
    I.drawScreen('home');
    await c.say('alex', 'Sure. ... It works! Users can log in again. Nice teamwork!', '當然。⋯可以了！使用者能登入了，合作愉快！');
  },
});

// ---------------- 3. Requirement Clarification ----------------
defineMission({
  id: 'requirements', scene: 'office', order: 3, level: 'B1', icon: '📝',
  title: { en: 'Requirement Clarification', zh: '需求釐清' },
  goal: { en: 'Ask the client good questions, then confirm your understanding.', zh: '向客戶問清楚需求，最後確認你的理解。' },
  skills: ['speaking', 'business', 'tech'], domainSkills: ['business', 'tech'],
  reward: { xp: 45, coins: 25 }, card: { icon: '📝', en: 'Clear Communicator', zh: '溝通高手卡' },
  async run(c) {
    const I = c.I;
    await c.say('rivera', "Hello, I'm Ms. Rivera from Greenleaf Books. We need a report page. It should be simple and fast.", '你好，我是 Greenleaf 書店的 Rivera。我們需要一個報表頁面，要簡單又快速。');
    c.learn('client'); c.learn('requirement');
    await c.buddy("Hmm, that's not very clear. Ask some questions! Choose the most useful ones.", '嗯，這個需求不太清楚。問一些問題吧！選最有幫助的問法。', 'think');
    const QA = [
      { q: 'Who will use this feature?', a: 'Our store managers. About fifty people.', zh: '我們的店長，大約五十人。', note: 'Users: 50 store managers' },
      { q: 'What information should the report show?', a: 'Daily sales for each store, and the top five books.', zh: '每家店的每日銷售額，還有前五名的書。', note: 'Data: daily sales + top 5 products' },
      { q: 'Could you provide an example?', a: 'Sure. I\'ll send you our current Excel report.', zh: '好的，我會寄目前用的 Excel 報表給你。', note: 'Example: current Excel report' },
      { q: 'Does this affect the existing functionality?', a: 'No, it\'s a new page. Don\'t change the dashboard.', zh: '不會，是新頁面，不要動到儀表板。', note: 'New page — keep dashboard as is' },
      { q: 'When do you need it?', a: 'By the end of next month.', zh: '下個月底前。', note: 'Deadline: end of next month' },
    ];
    const BAD = [
      { q: 'Why is your requirement so bad?', why: 'That sounds rude. Ask about details instead.', whyZh: '這樣很不禮貌，改問細節吧。' },
      { q: 'Can we just do it later?', why: 'This doesn\'t help you understand the requirement.', whyZh: '這對釐清需求沒有幫助。' },
    ];
    const notes = [];
    const used = new Set();
    for (let round = 0; round < 3; round++) {
      const avail = QA.filter((x) => !used.has(x.q)).sort(() => Math.random() - 0.5).slice(0, 2);
      const r = await c.choose('rivera', round ? 'Anything else you\'d like to know?' : 'Do you have any questions?', round ? '還有想知道的嗎？' : '有什麼問題嗎？', [
        ...avail.map((x) => ({ en: x.q, ok: true, value: x.q })), (({ q, why, whyZh }) => ({ en: q, why, whyZh, ok: false }))(pick(BAD)),
      ], { skills: ['business'], item: 'could_you_explain' });
      const qa = QA.find((x) => x.q === r.value); used.add(qa.q);
      await c.say('rivera', qa.a, qa.zh);
      notes.push(qa.note);
      I.drawBoard(['Report Page', ...notes]);
    }
    await c.ask('rivera', 'Is there anything that\'s still unclear?', '還有不清楚的地方嗎？', {
      answers: ['Could you explain "fast" in more detail?', 'Could you explain the requirement in more detail?', 'What is the expected behavior when there is no data?', 'How fast should the page load?'],
      need: [['explain', 'what', 'how', 'could', 'can', 'which', 'when', 'who']],
      polite: true,
      options: [{ en: 'Could you explain "fast" in more detail?', ok: true }, { en: 'What is the expected behavior when there is no data?', ok: true }, { en: 'Fast means what?', ok: 'meh', why: 'Clear, but more polite: "Could you explain what \'fast\' means?"', whyZh: '意思懂，更禮貌：Could you explain…?' }],
      item: 'could_you_explain', skills: ['speaking', 'business'],
    });
    await c.say('rivera', 'Good question. The page should load in under two seconds.', '好問題，頁面要在兩秒內載入。');
    notes.push('Load time < 2 s');
    I.drawBoard(['Report Page', ...notes.slice(-4)]);
    await c.buddy('Now confirm your understanding. Summarize what she wants.', '最後確認你的理解，總結她的需求。');
    await c.respondHere({
      answers: ['Let me confirm my understanding: you need a new report page that shows daily sales.', 'Let me confirm my understanding. You need a new report page for store managers.', 'So, you need a new report page that loads in under two seconds.'],
      build: 'Let me confirm my understanding: you need a new report page.', extraTiles: ['want', 'confirms'],
      need: [['confirm', 'understand', 'so', 'summarize'], ['report', 'page', 'sales']],
      options: [{ en: 'Let me confirm my understanding: you need a new report page that shows daily sales.', ok: true }, { en: 'OK, I will do whatever.', ok: false, why: 'Repeat the key points to make sure you understood.', whyZh: '把重點重複一次，確保理解正確。' }],
      item: 'confirm_understanding', skills: ['speaking', 'business'],
    });
    await c.say('rivera', "Yes, exactly! I'm glad we're on the same page. Let's follow up next week.", '完全正確！很高興我們想法一致，下週再追蹤進度。');
    c.learn('follow_up');
  },
});

// ---------------- 4. Code Review ----------------
defineMission({
  id: 'code_review', scene: 'office', order: 4, level: 'B1', icon: '🔍',
  title: { en: 'Code Review', zh: '程式碼審查' },
  goal: { en: "Review Alex's pull request with clear, polite comments.", zh: '用清楚又有禮貌的英文審查 Alex 的 PR。' },
  skills: ['reading', 'writing', 'tech'], domainSkills: ['tech', 'business'],
  reward: { xp: 45, coins: 25 }, card: { icon: '🔍', en: 'Kind Reviewer', zh: '友善審查者卡' },
  async run(c) {
    const I = c.I;
    I.drawScreen('code');
    await c.say('alex', 'Hey, could you take a look at my pull request? It adds a discount to the cart total.', '嘿，可以幫我看一下我的 PR 嗎？它在購物車總額加上折扣。');
    c.learn('pull_request'); c.learn('take_a_look'); c.learn('code_review');
    await c.listenDo({ who: 'alex', en: "It's on your screen.", zh: '在你的螢幕上。', targets: 'my_computer', hideText: false });
    const diff = [
      ['ln', 'cart.js  ·  PR #42: Add discount to cart total'],
      ['', 'function getTotal(items, discount) {'],
      ['add', '  let total = 0;'],
      ['add', '  for (const i of items) {'],
      ['add', '    if (i.price) { if (i.qty) { if (i.qty > 0) { total += i.price * i.qty; } } }', 'A'],
      ['add', '  }'],
      ['add', '  const code = discount.code.toUpperCase();', 'B'],
      ['add', '  return total - total * DISCOUNTS[code];'],
      ['', '}'],
    ];
    const found = new Set();
    await c.sheet((b, done) => {
      b.append(el('h2', {}, '🔍 Pull Request #42'), el('p', { class: 'sub' }, 'Find two lines that could cause problems. 找出兩行可能有問題的程式碼'));
      const box = el('div', { class: 'diff' });
      const fb = el('div', {});
      diff.forEach(([k, t, tag]) => {
        const d = el('div', { class: k + ' pick', 'data-ok': tag ? '1' : '' }, (k === 'add' ? '+ ' : '  ') + t);
        d.addEventListener('click', () => {
          if (tag) { d.classList.add('picked'); found.add(tag); c.G.sound.good(); fb.innerHTML = ''; fb.append(el('div', { class: 'feedback good' }, tag === 'A' ? '✅ Deeply nested ifs — hard to read.  巢狀 if 太深，難以閱讀。' : '✅ If discount is missing, this line crashes.  沒有折扣時這行會出錯。')); if (found.size === 2) setTimeout(() => done(), 900); }
          else { c.G.sound.gentle(); fb.innerHTML = ''; fb.append(el('div', { class: 'feedback meh' }, 'This line looks OK. Keep looking! 這行看起來沒問題。')); }
        });
        box.append(d);
      });
      b.append(box, fb);
    }, { wide: true, closable: false });
    c.result.total++; c.result.ok++;
    await c.choose('buddy', 'Line A has many nested ifs. Which comment is clear AND polite?', 'A 行有很多巢狀 if，哪一個留言清楚又有禮貌？', [
      { en: 'Could we simplify this logic? Maybe combine the conditions.', ok: true },
      { en: 'This code is terrible.', why: 'Comment on the code, not the person — and suggest a fix.', whyZh: '針對程式碼而不是人，並提出建議。' },
      { en: 'Why you write like this?', why: 'Grammar + tone: "Is there a reason for this structure?"', whyZh: '文法和語氣都要調整：Is there a reason for…?' },
    ], { skills: ['business', 'tech'], item: 'could_we' });
    await c.ask('buddy', 'Line B can crash if there is no discount. Write a comment for Alex.', 'B 行在沒有折扣時會出錯，寫一則留言給 Alex。', {
      answers: ['We should handle this exception.', 'We should handle the case when discount is missing.', 'Could we add a null check here?', 'This might crash if there is no discount code.'],
      need: [['handle', 'check', 'crash', 'null', 'missing', 'undefined', 'error', 'exception', 'empty']],
      options: [{ en: 'We should handle the case when the discount is missing.', ok: true }, { en: 'Could we add a null check here?', ok: true }, { en: 'Bad line.', ok: 'meh', why: 'Explain the problem and suggest a fix.', whyZh: '說明問題並提出修正方向。' }],
      item: 'we_should', skills: ['writing', 'tech'], modes: ['choose', 'type', 'build'],
    });
    c.learn('figure_out');
    await c.say('alex', "Good catches! I've updated the code. Is there anything else?", '抓得好！我已經更新程式碼了，還有其他的嗎？');
    await c.ask('alex', 'Can I merge it now?', '我現在可以合併了嗎？', {
      answers: ['Looks good to me!', 'LGTM. Nice work!', 'Yes, it looks good to me. Thanks!', 'Looks good. You can merge it.'],
      need: [['good', 'lgtm', 'yes', 'merge', 'approve', 'approved']],
      options: [{ en: 'Looks good to me! Nice work.', ok: true }, { en: 'OK.', ok: 'meh', why: 'Reviewers often say "Looks good to me (LGTM)!"', whyZh: '審查者常說 Looks good to me（LGTM）！' }],
      skills: ['business', 'tech'],
    });
    I.drawScreen('home');
    await c.say('alex', 'Thanks for the review! Merging now. 🚀', '謝謝你的審查，現在合併！');
  },
});

// ---------------- 5. Deployment & Email ----------------
defineMission({
  id: 'deployment', scene: 'office', order: 5, level: 'B1', icon: '🚀',
  title: { en: 'Release Day', zh: '系統部署與工作郵件' },
  goal: { en: 'Deploy safely, handle a problem, and email the team.', zh: '完成部署流程、處理突發狀況，並寫英文郵件通知團隊。' },
  skills: ['tech', 'business', 'writing'], domainSkills: ['tech', 'business'],
  reward: { xp: 50, coins: 30 }, card: { icon: '🚀', en: 'Release Captain', zh: '發布隊長卡' },
  async run(c) {
    const I = c.I;
    await c.say('mia', "It's release day! Let's deploy version 2.3 to production.", '今天是發布日！我們要把 2.3 版部署到正式環境。');
    c.learn('deployment');
    const flow = [
      { en: 'Back up the database.', zh: '備份資料庫' },
      { en: 'Deploy to the testing environment.', zh: '部署到測試環境' },
      { en: 'Run the tests.', zh: '執行測試' },
      { en: 'Deploy to production.', zh: '部署到正式環境' },
      { en: 'Monitor the service.', zh: '監控服務' },
    ];
    await c.sheet((b, done) => {
      b.append(el('h2', {}, '🚀 Release Checklist'), el('p', { class: 'sub' }, 'Put the steps in a safe order. 依安全的順序排好部署步驟'));
      const out = el('ol', { class: 'doc' }); const fb = el('div', {}); const pool = el('div', { class: 'opts' });
      let k = 0, miss = 0;
      [...flow].sort(() => Math.random() - 0.5).forEach((s) => {
        const btn = el('button', { class: 'opt', 'data-k': flow.indexOf(s) }, el('span', {}, s.en, c.ui.assist === 'assist' ? el('small', {}, s.zh) : null));
        btn.addEventListener('click', () => {
          if (s === flow[k]) { k++; btn.classList.add('good'); btn.disabled = true; out.append(el('li', {}, s.en)); c.G.sound.good(); fb.innerHTML = ''; if (k === flow.length) { c.result.total++; if (!miss) c.result.ok++; setTimeout(() => done(), 600); } }
          else { miss++; c.G.sound.gentle(); fb.innerHTML = ''; fb.append(el('div', { class: 'feedback bad' }, 'Safety first! What should we do before that? 安全第一，在那之前應該先做什麼？')); }
        });
        pool.append(btn);
      });
      b.append(out, pool, fb);
    }, { closable: false });
    I.drawScreen('deploy', { done: false });
    await c.listenDo({ who: 'mia', en: 'Check the servers in the server room.', zh: '去看看伺服器。', targets: 'server', item: 'server' });
    I.drawScreen('deploy', { done: true });
    await c.ask('mia', 'How is the deployment going?', '部署進行得怎麼樣？', {
      answers: ['The deployment is complete.', 'The deployment is done. The service is running normally.', "It's complete. Everything is running normally."],
      need: [['complete', 'done', 'finished', 'running', 'success', 'successful']],
      options: [{ en: 'The deployment is complete. The service is running normally.', ok: true }, { en: 'Deploy finish.', ok: 'meh', why: 'More natural: "The deployment is complete."', whyZh: '更自然：The deployment is complete.' }],
      skills: ['speaking', 'tech'], words: ['deployment'],
    });
    await c.say('alex', "Uh-oh. The error rate is going up. Users can't open the cart page!", '糟糕，錯誤率在上升，使用者打不開購物車頁面！');
    await c.choose('mia', "What should we do? Let's be careful.", '我們該怎麼辦？要謹慎一點。', [
      { en: 'We may need to roll back the changes.', ok: true },
      { en: 'Let\'s ignore it and go to lunch.', why: 'Users are affected — we need to act.', whyZh: '使用者受到影響，需要處理。' },
      { en: 'Delete the production database.', why: 'That would make things much worse!', whyZh: '那樣會更糟！' },
    ], { skills: ['business', 'tech'], item: 'roll_back' });
    I.drawScreen('deploy', { done: true });
    await c.say('alex', "OK, I rolled back to version 2.2. The service is running normally again.", '好，我已經回滾到 2.2 版，服務恢復正常了。');
    await c.say('mia', 'Thanks! Could you send a short email to the team about what happened?', '謝謝！可以寄一封簡短郵件跟團隊說明發生了什麼嗎？');
    await c.write({
      title: { en: 'Email the team', zh: '寫一封工作郵件' },
      intro: el('div', { class: 'email' }, el('div', { class: 'eh' }, 'To: dev-team@bytewood.example · Subject: Release 2.3 update')),
      model: 'Hi team,\n\nThe deployment of version 2.3 is complete, but we found an issue on the cart page. We rolled back to version 2.2, and the service is running normally now.\n\nWe will fix the issue and plan a new release tomorrow. I will follow up after the fix.\n\nBest regards,\n' + c.state.nickname,
      starter: 'Hi team,\n\n',
      checks: [
        { en: 'Greeting (Hi team / Hello)', zh: '開頭問候', test: (t) => /\b(hi|hello|dear)\b/i.test(t) },
        { en: 'Say what happened (issue / problem / error)', zh: '說明發生了什麼', test: (t) => has(t, 'issue', 'problem', 'error', 'bug') },
        { en: 'Mention the rollback', zh: '提到回滾', test: (t) => has(t, 'roll back', 'rolled back', 'rollback') },
        { en: 'Next step (will / plan)', zh: '下一步（will / plan）', test: (t) => /\b(will|plan|going to)\b/i.test(t) },
        { en: 'Closing (Best regards / Thanks)', zh: '結尾敬語', test: (t) => /(regards|thanks|thank you|best|cheers)/i.test(t) },
      ],
      hints: ['The deployment is complete, but ', 'We found an issue on the cart page.', 'We rolled back to version 2.2.', 'The service is running normally now.', 'I will follow up ', 'Best regards,'],
    });
    c.learn('email'); c.learn('follow_up'); c.learn('roll_back');
    await c.say('mia', 'Clear and calm — perfect. Great job today!', '清楚又冷靜，非常好。今天辛苦了！');
    I.drawScreen('home');
  },
});
