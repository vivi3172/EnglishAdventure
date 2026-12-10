// 英文回答判斷：接受多種合理說法，區分「意思是否清楚」「文法」「自然度」「禮貌語氣」，不只說 Wrong。
const CONTRACTIONS = [
  [/\bi'd\b/g, 'i would'], [/\bi'm\b/g, 'i am'], [/\bit's\b/g, 'it is'], [/\bthat's\b/g, 'that is'], [/\bthat'll\b/g, 'that will'],
  [/\bcan't\b/g, 'cannot'], [/\bdon't\b/g, 'do not'], [/\bdoesn't\b/g, 'does not'], [/\bisn't\b/g, 'is not'], [/\baren't\b/g, 'are not'],
  [/\bi've\b/g, 'i have'], [/\bi'll\b/g, 'i will'], [/\bwe'll\b/g, 'we will'], [/\bwe're\b/g, 'we are'], [/\bthere's\b/g, 'there is'],
  [/\bwhat's\b/g, 'what is'], [/\bwhere's\b/g, 'where is'], [/\blet's\b/g, 'let us'], [/\bwon't\b/g, 'will not'], [/\bdidn't\b/g, 'did not'],
  [/\byou're\b/g, 'you are'], [/\bhe's\b/g, 'he is'], [/\bshe's\b/g, 'she is'], [/\bwasn't\b/g, 'was not'],
];
const NUM = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12' };

export function normalize(s) {
  let t = String(s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[“”]/g, '"');
  for (const [re, rep] of CONTRACTIONS) t = t.replace(re, rep);
  t = t.replace(/[^a-z0-9'\s-]/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
  t = t.split(' ').map((w) => NUM[w] || w).join(' ');
  return t;
}
export function words(s) { return normalize(s).split(' ').filter(Boolean); }

function lev(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  const d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
// 單字層級相似度（容許小拼字錯誤）
function wordEq(a, b) { return a === b || (a.length > 4 && lev(a, b) <= 1) || (a.length > 7 && lev(a, b) <= 2) || a === b + 's' || b === a + 's'; }
export function similarity(a, b) {
  const A = words(a), B = words(b);
  if (!A.length || !B.length) return 0;
  const d = (() => {
    const m = A.length, n = B.length;
    const t = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) t[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) t[i][j] = Math.min(t[i - 1][j] + 1, t[i][j - 1] + 1, t[i - 1][j - 1] + (wordEq(A[i - 1], B[j - 1]) ? 0 : 1));
    return t[m][n];
  })();
  return 1 - d / Math.max(A.length, B.length);
}
function hasPhrase(normText, phrase) {
  const P = words(phrase), T = normText.split(' ');
  outer: for (let i = 0; i <= T.length - P.length; i++) {
    for (let j = 0; j < P.length; j++) if (!wordEq(T[i + j], P[j])) continue outer;
    return true;
  }
  return false;
}

/*
 spec = {
   answers: ['I\'d like an iced latte, please.', ...],     // 標準且自然的說法（全部都算對）
   need: [['iced', 'ice'], ['latte']],                    // 意思要素：每組至少出現一個
   polite: true,                                          // 情境需要禮貌語氣
   rules: [{ test: /regex on normalized/, tip, tipZh, kind:'grammar'|'natural'|'polite' }],
   wrongMeaning: [{ has: ['hot'], tip, tipZh }],           // 意思錯了（例如點錯飲料）
 }
 回傳 { level: 'perfect'|'good'|'meaning'|'unclear', tips: [...], best }
*/
// 通用的小文法提醒（不影響是否過關）
const GLOBAL_RULES = [
  { test: /\ba (a|e|i|o)[a-z]/, kind: 'grammar', tip: 'Use "an" before a vowel sound: an iced latte, an apple.', tipZh: '母音開頭的字前面用 an：an iced latte、an apple。' },
  { test: /\bice (latte|coffee|tea|americano)\b/, kind: 'natural', tip: 'For cold drinks we say "iced": an iced latte.', tipZh: '冰飲料要說 iced（不是 ice）：iced latte。' },
  { test: /\bi am agree\b/, kind: 'grammar', tip: 'Say "I agree" (not "I am agree").', tipZh: '要說 I agree，不需要 am。' },
];
GLOBAL_RULES.push(
  { test: /\b(i|we|you|they) (usually |always |often |sometimes |never )?(goes|drinks|wakes|works|eats|has|gets|makes|reads|watches|takes|likes|brushes)\b/, kind: 'grammar', tip: 'With I / we / you / they, the verb has no -s: I go, I drink.', tipZh: '主詞是 I/we/you/they 時，動詞不加 -s：I go、I drink。' },
  { test: /\b(he|she|it) (go|drink|wake|work|eat|have) /, kind: 'grammar', tip: 'With he / she / it, add -s: she goes, he works.', tipZh: '主詞是 he/she/it 時，動詞要加 -s。' },
);
const POLITE = ['please', 'could', 'can i', 'may i', 'i would like', 'would you', 'thank', 'thanks', 'excuse me', 'can you', 'could you', 'sorry'];
export function evaluate(text, spec) {
  const n = normalize(text);
  const tips = [];
  if (!n) return { level: 'unclear', tips: [{ kind: 'meaning', tip: 'Try saying something!', tipZh: '說說看吧！' }], best: spec.answers[0] };
  if (spec.free) {
    const W = n.split(' ');
    const subj = spec.subject || ['i', 'we', 'my'];
    if (W.length < (spec.minWords || 3) || !W.some((w) => subj.includes(w))) return { level: 'unclear', tips: [{ kind: 'meaning', tip: spec.freeTip || 'Try a full sentence, like: ' + spec.answers[0], tipZh: spec.freeTipZh || '試著說一個完整的句子，例如：' + spec.answers[0] }], best: spec.answers[0] };
    for (const r of [...(spec.rules || []), ...GLOBAL_RULES]) if (r.test.test(n)) tips.push({ kind: r.kind || 'grammar', tip: r.tip, tipZh: r.tipZh });
    return { level: tips.some((t) => t.kind === 'grammar') ? 'meaning' : 'good', tips, best: spec.answers[0] };
  }
  let best = spec.answers[0], bestSim = 0;
  for (const a of spec.answers) {
    const s = similarity(n, a);
    if (s > bestSim) { bestSim = s; best = a; }
  }
  if (spec.wrongMeaning) {
    for (const w of spec.wrongMeaning) {
      if (w.has.some((p) => hasPhrase(n, p))) return { level: 'unclear', tips: [{ kind: 'meaning', tip: w.tip, tipZh: w.tipZh }], best };
    }
  }
  const needOk = (spec.need || []).every((group) => group.some((p) => hasPhrase(n, p)));
  if (bestSim >= 0.92 && needOk) return { level: 'perfect', tips, best };
  if (!needOk) {
    const missing = (spec.need || []).filter((g) => !g.some((p) => hasPhrase(n, p))).map((g) => g[0]);
    return { level: 'unclear', tips: [{ kind: 'meaning', tip: `I didn't catch the key part${missing.length ? `: "${missing.join('", "')}"` : ''}.`, tipZh: `少了重要的資訊${missing.length ? `（${missing.join('、')}）` : ''}，對方可能聽不懂。` }], best };
  }
  for (const r of [...(spec.rules || []), ...GLOBAL_RULES]) {
    if (tips.some((t) => t.tip === r.tip)) continue;
    if (r.test.test(n)) tips.push({ kind: r.kind || 'grammar', tip: r.tip, tipZh: r.tipZh });
  }
  if (spec.polite && !POLITE.some((p) => n.includes(p))) {
    tips.push({ kind: 'polite', tip: `Your meaning is clear! A more polite way: "${spec.answers[0]}"`, tipZh: '意思很清楚！加上 please 或用 Could I... / I\'d like... 會更有禮貌。' });
  }
  if (bestSim < 0.6 && !tips.length) tips.push({ kind: 'natural', tip: `Good! People also often say: "${best}"`, tipZh: '很好！母語人士也常這樣說。' });
  return { level: tips.some((t) => t.kind === 'grammar' || t.kind === 'polite') ? 'meaning' : 'good', tips, best };
}

// 跟讀：比對說出的句子和目標句
export function shadowScore(heard, target) {
  const s = similarity(heard, target);
  const T = words(target), H = words(heard);
  const missed = T.filter((w) => !H.some((h) => wordEq(h, w)));
  return { s, missed };
}

export function shuffle(arr, rand = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function pick(arr, rand = Math.random) { return arr[Math.floor(rand() * arr.length)]; }

// 句子拆成可拖曳的字卡（保留標點在最後一張）
export function tiles(sentence) {
  return sentence.replace(/([.?!,])$/, '').split(/\s+/).filter(Boolean);
}
export function tileAnswerOk(built, answers) {
  const b = normalize(built.join(' '));
  return answers.some((a) => normalize(a) === b);
}
