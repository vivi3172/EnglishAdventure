// 教材內容檢查：單字／片語／句型欄位完整、沒有重複，答案判斷的回歸測試
import { VOCAB_LIST } from '../src/learn/vocab.js';
import { PHRASES, PATTERNS } from '../src/learn/phrases.js';
import { evaluate } from '../src/learn/matcher.js';

let fail = 0;
const bad = (msg) => { fail++; console.error('✗ ' + msg); };
const ids = new Set();
for (const w of VOCAB_LIST) {
  if (ids.has(w.id)) bad('duplicate word id ' + w.id);
  ids.add(w.id);
  for (const k of ['en', 'zh', 'pos', 'icon', 'def', 'ex', 'exZh']) if (!w[k]) bad(`word ${w.id} missing ${k}`);
  if (w.ex && !/[.!?]$/.test(w.ex)) bad(`word ${w.id} example should end with punctuation`);
  if (!['A1', 'A2', 'B1', 'B2'].includes(w.level)) bad(`word ${w.id} bad level ${w.level}`);
}
for (const p of Object.values(PHRASES)) for (const k of ['en', 'zh', 'def', 'ex', 'exZh']) if (!p[k]) bad(`phrase ${p.id} missing ${k}`);
for (const p of Object.values(PATTERNS)) { if (!p.examples?.length) bad(`pattern ${p.id} has no examples`); for (const k of ['en', 'zh', 'def']) if (!p[k]) bad(`pattern ${p.id} missing ${k}`); }

// 答案判斷：多種合理說法都要接受，意思錯誤要指出
const latte = { answers: ["I'd like an iced latte, please.", 'Can I have an iced latte, please?'], need: [['iced', 'ice', 'cold'], ['latte']], polite: true, wrongMeaning: [{ has: ['hot'], tip: 'iced' }] };
const cases = [
  [latte, "I'd like an iced latte, please.", ['perfect', 'good']],
  [latte, 'Could I get an iced latte?', ['perfect', 'good']],
  [latte, 'Can I have a iced latte please', ['good', 'meaning']],
  [latte, 'I want ice latte.', ['meaning']],
  [latte, 'I would like a hot latte please', ['unclear']],
  [latte, 'banana', ['unclear']],
  [{ free: true, answers: ['I usually drink coffee.'] }, 'I usually drinks coffee in the morning', ['meaning']],
  [{ free: true, answers: ['I usually drink coffee.'] }, 'I usually go jogging in the park', ['good']],
  [{ free: true, answers: ['I usually drink coffee.'] }, 'coffee', ['unclear']],
];
for (const [spec, text, want] of cases) {
  const r = evaluate(text, spec);
  if (!want.includes(r.level)) bad(`"${text}" → ${r.level}, expected ${want.join('/')}`);
}
console.log(`${VOCAB_LIST.length} words · ${Object.keys(PHRASES).length} phrases · ${Object.keys(PATTERNS).length} patterns · ${cases.length} matcher cases`);
if (fail) { console.error(`${fail} problem(s) found`); process.exit(1); }
console.log('✓ content OK');
