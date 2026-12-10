// Maple Library 任務：Library Card／Find a Book／Book Club
import { defineMission, pick } from './engine.js';
import { el } from '../engine/ui.js';
import { BOOKS, SECTIONS } from '../interiors/library.js';

const secOf = (b) => SECTIONS.find((s) => s.id === b.sec);

// ---------------- 1. Library Card（A1：填表、讀規則） ----------------
defineMission({
  id: 'library_card', scene: 'library', order: 1, level: 'A1', icon: '🪪',
  title: { en: 'My First Library Card', zh: '辦一張借書證' },
  goal: { en: 'Fill out a form, read the library rules and borrow a book.', zh: '填申請表、看懂借書規則並借一本書。' },
  skills: ['reading', 'writing', 'daily'], domainSkills: ['daily'],
  reward: { xp: 35, coins: 18 }, card: { icon: '🪪', en: 'Book Friend', zh: '書友卡' },
  async run(c) {
    await c.say('lily', pick(["Hello! Welcome to Maple Library. Please keep your voice down — people are reading.", "Hi there! Welcome. We're a quiet library, so let's whisper."]), '你好！歡迎來到楓葉圖書館。請小聲一點，大家在看書。');
    c.learn('quiet');
    await c.ask('lily', 'How can I help you today?', '今天需要什麼幫忙？', {
      answers: ["I'd like to get a library card, please.", 'Can I get a library card?', 'I want to borrow books. Do I need a library card?', "I'd like to borrow some books."],
      need: [['card', 'borrow']], polite: true,
      options: [{ en: "I'd like to get a library card, please.", ok: true }, { en: 'Can I get a library card?', ok: true }, { en: 'Card.', ok: 'meh', why: 'Use a full sentence: "I\'d like a library card, please."', whyZh: '說完整句子：I\'d like a library card, please.' }],
      item: 'id_like', words: ['library_card'],
    });
    await c.say('lily', 'Sure! Please fill out this form.', '好的，請填這張表格。');
    c.learn('fill_out');
    const r = await c.write({
      title: { en: 'Library card application', zh: '借書證申請表' },
      intro: el('div', { class: 'doc' }, el('b', {}, 'MAPLE LIBRARY · Application'), el('div', {}, 'First name / Address (in English Town) / Favorite kind of book'), el('div', { class: 'zh' }, '名字、地址（只要寫小鎮裡的家就好）、喜歡的書種')),
      model: `First name: ${c.state.nickname || 'Alex'}\nAddress: 1 Sunny Lane, English Town\nFavorite books: travel and cooking`,
      starter: 'First name: \nAddress: \nFavorite books: ',
      checks: [
        { en: 'First name', zh: '名字', test: (t) => /first name:\s*\S+/i.test(t) },
        { en: 'Address with a street word (Lane / Street / Road)', zh: '地址含街道', test: (t) => /address:.*\b(lane|street|st\.?|road|rd\.?|avenue|ave)\b/i.test(t) },
        { en: 'A kind of book (travel, fiction, science…)', zh: '寫一種書', test: (t) => /favou?rite books?:.*\b(fiction|travel|cooking|science|children|novel|history|comic|mystery|romance)/i.test(t) },
      ],
      hints: ['1 Sunny Lane, English Town', 'travel', 'fiction', 'science', 'cooking'],
    });
    c.result.total++; if (r?.complete) c.result.ok++;
    await c.say('lily', "Thank you! Here's your library card. Please read the rules on the wall.", '謝謝！這是你的借書證，請看看牆上的規則。');
    await c.listenDo({ who: 'lily', en: 'Please read the library rules.', zh: '請看圖書館規則。', targets: 'rules_sign', item: 'due_date' });
    await c.choose('buddy', 'How many books can you borrow at one time?', '一次可以借幾本？', [{ en: 'Five', ok: true }, { en: 'Three', why: '"3 weeks" is the time. You can borrow 5 books.', whyZh: '3 是「三週」，可以借 5 本。' }, { en: 'Twenty-five', why: '25¢ is the late fee.', whyZh: '25¢ 是逾期費用。' }], { skills: ['reading'] });
    await c.choose('buddy', "You borrow a book today. When is it due?", '今天借書，什麼時候要還？', [{ en: 'In three weeks', ok: true }, { en: 'Tomorrow', why: 'You can keep books for 3 weeks.', whyZh: '可以借三週。' }, { en: 'In five days', why: 'Look again — 3 weeks.', whyZh: '再看一次，是三週。' }], { skills: ['reading'], item: 'due_date' });
    await c.choose('buddy', 'Your book is two days late. How much do you pay?', '書逾期兩天，要付多少？', [{ en: '50¢ (two days × 25¢)', ok: true }, { en: '25¢', why: '25¢ is for ONE day.', whyZh: '25¢ 是一天的費用。' }, { en: '$5', why: 'Too much! 25¢ a day.', whyZh: '太多了！一天 25¢。' }], { skills: ['reading'] });
    c.learn('due_date'); c.learn('borrow'); c.learn('return');
    const b = BOOKS.find((x) => x.id === 'b_chi1');
    await c.listenDo({ who: 'lily', en: `Now let's borrow your first book. Find "${b.title}" in the Children's Books section.`, zh: `在童書區找到《${b.title}》。`, targets: b.id, hideText: false, item: 'book' });
    c.I.pullBook(b.id);
    await c.ask('lily', 'Would you like to borrow this one?', '要借這本嗎？', {
      answers: ["Yes, I'd like to borrow this book, please.", 'Yes, please. Can I borrow it?', 'Yes, I\'ll borrow this one.'],
      need: [['borrow', 'yes', 'please']], options: [{ en: "Yes, I'd like to borrow this book, please.", ok: true }], words: ['borrow'],
    });
    await c.say('lily', "All done! It's due in three weeks. You can return it at the desk or in the book drop.", '好了！三週後到期，可以到櫃台或還書箱還書。');
    await c.listenDo({ en: 'Where is the book drop? Tap it.', zh: '還書箱在哪？點它。', targets: 'book_drop', item: 'book_drop' });
  },
});

// ---------------- 2. Find a Book（A2：館藏查詢、索書號、分區） ----------------
const REQUESTS = [
  { book: 'b_tra3', en: "I'm going on a trip soon. I need a book about travel English.", query: 'travel english' },
  { book: 'b_coo1', en: 'I want to learn how to make bread at home.', query: 'bread' },
  { book: 'b_sci1', en: 'My son loves the sea. Do you have a science book about the ocean?', query: 'ocean' },
  { book: 'b_sci3', en: "I'm curious about how computers work.", query: 'computers' },
];
defineMission({
  id: 'find_a_book', scene: 'library', order: 2, level: 'A2', icon: '🔎',
  title: { en: 'Find the Right Book', zh: '找到對的書' },
  goal: { en: 'Use the catalog, read the call number and find the book on the shelf.', zh: '用館藏電腦查書、看懂索書號、在書架上找到書。' },
  skills: ['reading', 'listening', 'daily'], domainSkills: ['daily'],
  reward: { xp: 38, coins: 20 }, card: { icon: '🔎', en: 'Book Detective', zh: '找書偵探卡' },
  async run(c) {
    const I = c.I;
    I.resetBooks();
    await c.say('lily', "Could you help me today? Lots of people are asking for books, and I'm busy at the desk.", '今天可以幫我嗎？好多人在找書，我在櫃台忙不過來。');
    await c.buddy('Each book has a call number. The letters show the section: FIC = Fiction, TRA = Travel, COO = Cooking, SCI = Science, CHI = Children.', '每本書都有索書號，前面的字母代表分區。', 'think');
    c.learn('section'); c.learn('catalog');
    const reqs = [REQUESTS[0], pick(REQUESTS.slice(1))];
    for (const q of reqs) {
      const b = BOOKS.find((x) => x.id === q.book);
      await c.say('customer1', q.en, '（讀者的需求）');
      await c.listenDo({ en: 'Search on the catalog computer.', zh: '用館藏查詢電腦搜尋。', targets: 'catalog', hideText: false, item: 'catalog' });
      const res = BOOKS.filter((x) => x.sec === b.sec).map((x) => `${x.call}  ${x.title}`);
      I.catalog([`Search: "${q.query}"`, '', ...res.map((x) => (x.includes(b.title) ? '▶ ' : '   ') + x)]);
      await c.choose('buddy', `Which book is best for this reader?`, '哪一本最適合這位讀者？', BOOKS.filter((x) => x.sec === b.sec).map((x) => ({ en: `${x.title} (${x.call})`, ok: x.id === b.id, why: 'Read the request again.', whyZh: '再看一下讀者的需求。' })), { skills: ['reading'] });
      await c.listenDo({ en: `Go to the ${secOf(b).en} section and find ${b.call}.`, zh: `到${secOf(b).zh}區找 ${b.call}。`, targets: b.id, hideText: false, item: 'section',
        wrong: (id) => { const x = BOOKS.find((y) => y.id === id); return x ? `That's ${x.call}, "${x.title}". Look for ${b.call}.` : null; } });
      await I.pullBook(b.id);
      await c.ask('customer1', 'Oh, you found it! Thank you so much.', '你找到了！太謝謝你了。', {
        answers: ["You're welcome!", 'No problem!', 'My pleasure.', 'Happy reading!'],
        need: [['welcome', 'problem', 'pleasure', 'enjoy', 'happy']], options: [{ en: "You're welcome!", ok: true }, { en: 'My pleasure.', ok: true }],
      });
      I.resetBooks();
    }
    await c.say('lily', "Last one, and this one's on the phone. Listen carefully!", '最後一個，是電話裡的讀者，仔細聽！');
    const b = pick(BOOKS.filter((x) => !reqs.some((q) => q.book === x.id)));
    await c.listenDo({ who: 'lily', en: `The reader wants ${b.call}. Please find it.`, zh: `（聽索書號）`, targets: b.id, item: 'section',
      wrong: (id) => { const x = BOOKS.find((y) => y.id === id); return x ? `That's ${x.call}. Listen again!` : null; } });
    await I.pullBook(b.id);
    await c.say('lily', `"${b.title}" — perfect! You'd be a great librarian.`, '完全正確！你會是很棒的圖書館員。');
  },
});

// ---------------- 3. Book Club（B1：表達意見、過去式、I think… because…） ----------------
defineMission({
  id: 'book_club', scene: 'library', order: 3, level: 'B1', icon: '💬',
  title: { en: 'Book Club Chat', zh: '讀書會聊天' },
  goal: { en: 'Talk about a book: what happened, what you liked, and why.', zh: '聊一本書：發生了什麼、喜歡哪裡、為什麼。' },
  skills: ['speaking', 'grammar', 'reading'], domainSkills: ['daily'],
  reward: { xp: 45, coins: 24 }, card: { icon: '💬', en: 'Book Club Member', zh: '讀書會成員卡' },
  async run(c) {
    await c.say('lily', "Welcome to our little book club! This week we read a short story. Let's read it together first.", '歡迎來到讀書會！這週讀的是一篇短篇故事，先一起讀。');
    c.learn('novel');
    await c.sheet((b, done) => b.append(
      el('h2', {}, '📖 The Last Lighthouse (short version)'),
      el('div', { class: 'doc', style: 'white-space:pre-wrap' }, 'Mo lived alone in an old lighthouse by the sea. Every night, he turned on the big light for the ships.\n\nOne stormy night, the light stopped working. Mo climbed to the top and fixed it with an old radio part. A small fishing boat saw the light and came home safely.\n\nThe next morning, the fishermen brought Mo fresh fish and a new lamp. Mo was not alone anymore.'),
      el('p', { class: 'sub' }, 'Tip: the story uses the past simple — lived, turned, stopped, climbed, fixed, saw, came, brought.'),
      el('div', { class: 'center-actions' }, el('button', { class: 'btn', onclick: () => done() }, 'I read it ✓')),
    ));
    c.learn('past_simple');
    await c.ask('lily', 'So, what happened in the story?', '故事裡發生了什麼？', {
      answers: ['The light stopped working, and Mo fixed it.', 'Mo fixed the light on a stormy night, and a boat came home safely.', 'The lighthouse light broke and Mo fixed it.'],
      need: [['fixed', 'stopped', 'broke', 'saw', 'came']],
      options: [{ en: 'The light stopped working, and Mo fixed it.', ok: true }, { en: 'Mo fix the light.', ok: 'meh', why: 'Past: "Mo fixed the light."', whyZh: '故事是過去的事：fixed。' }, { en: 'Mo buys a boat.', ok: false, why: 'Read the story again — the light broke.', whyZh: '再讀一次，燈壞了。' }],
      rules: [{ test: /\bmo (fix|climb|turn|see|come)\b/, kind: 'grammar', tip: 'Telling a story → past simple: fixed, climbed, saw.', tipZh: '說故事用過去式：fixed、climbed、saw。' }],
      item: 'past_simple', skills: ['speaking', 'grammar'],
    });
    await c.say('customer4', "I loved the ending. I think it was very warm because Mo found new friends.", '我很喜歡結局，我覺得很溫暖，因為 Mo 交到新朋友。');
    c.learn('i_think_because');
    await c.ask('lily', 'What did you think of it? Did you like it?', '你覺得如何？喜歡嗎？', {
      answers: ['I liked it because it was short and warm.', 'I think it was a little sad, but the ending was happy.', "I didn't like it much because it was too short.", 'I really liked it because Mo was brave.'],
      need: [['liked', 'like', 'think', 'loved', "didn't", 'enjoyed']], minWords: 5,
      options: [{ en: 'I liked it because Mo was brave.', ok: true }, { en: "I think it was a bit sad, but the ending was happy.", ok: true }, { en: 'Good.', ok: 'meh', why: 'Say more! "I liked it because…"', whyZh: '多說一點！I liked it because…' }],
      item: 'i_think_because', skills: ['speaking'],
    });
    await c.ask('customer4', 'Which part did you like best?', '你最喜歡哪一段？', {
      answers: ['I liked the part when Mo fixed the light.', 'My favorite part was when the boat came home.', 'I liked the ending best, when the fishermen brought fish.'],
      need: [['part', 'ending', 'when', 'favorite', 'best', 'liked']],
      options: [{ en: 'My favorite part was when the boat came home safely.', ok: true }, { en: 'I liked the part when Mo fixed the light.', ok: true }],
      item: 'past_simple', skills: ['speaking'],
    });
    await c.ask('lily', 'Would you recommend it to a friend?', '你會推薦給朋友嗎？', {
      answers: ["Yes, I'd recommend it because it's easy to read.", "Yes, I think my friends would like it.", "Maybe. It's good for people who like quiet stories."],
      need: [['yes', 'no', 'maybe', 'recommend', 'would']], minWords: 4,
      options: [{ en: "Yes, I'd recommend it because it's easy to read.", ok: true }, { en: "Maybe. It's good for people who like quiet stories.", ok: true }],
      item: 'i_think_because',
    });
    await c.say('lily', "Great ideas! Next week we're reading 'Rain on Maple Street'. See you then!", '很棒的想法！下週讀《Rain on Maple Street》，到時見！');
    await c.buddy('You gave opinions with reasons — "I think… because…" is super useful in meetings too!', '你說出了意見和理由，「I think… because…」開會時也超好用！', 'clap');
  },
});
