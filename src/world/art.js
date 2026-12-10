// 原創角色插畫（SVG）：English Buddy 機器人、小鎮居民、玩家外觀。用於對話框與 3D 紙板立牌。
const INK = '#3b2f2a';

// ---------- English Buddy：白色圓潤的 AI 機器人 ----------
// mood: happy / blink / think / wow / clap / talk
export function buddySVG(mood = 'happy') {
  const eyes = {
    happy: `<path d="M74 92 Q82 82 90 92" stroke="#7ff0ff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M110 92 Q118 82 126 92" stroke="#7ff0ff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    talk: `<ellipse cx="82" cy="90" rx="7" ry="9" fill="#7ff0ff"/><ellipse cx="118" cy="90" rx="7" ry="9" fill="#7ff0ff"/>`,
    blink: `<path d="M74 91 L90 91" stroke="#7ff0ff" stroke-width="5" stroke-linecap="round"/><path d="M110 91 L126 91" stroke="#7ff0ff" stroke-width="5" stroke-linecap="round"/>`,
    think: `<ellipse cx="84" cy="87" rx="6" ry="8" fill="#7ff0ff"/><ellipse cx="120" cy="87" rx="6" ry="8" fill="#7ff0ff"/><path d="M110 74 L128 78" stroke="#7ff0ff" stroke-width="4" stroke-linecap="round"/>`,
    wow: `<circle cx="82" cy="89" r="10" fill="none" stroke="#7ff0ff" stroke-width="5"/><circle cx="118" cy="89" r="10" fill="none" stroke="#7ff0ff" stroke-width="5"/>`,
    clap: `<path d="M74 92 Q82 82 90 92" stroke="#7ff0ff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M110 92 Q118 82 126 92" stroke="#7ff0ff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  }[mood] || '';
  const mouth = mood === 'wow' ? '<ellipse cx="100" cy="110" rx="6" ry="7" fill="#7ff0ff"/>'
    : mood === 'think' ? '<path d="M92 111 L108 109" stroke="#7ff0ff" stroke-width="4" stroke-linecap="round"/>'
    : mood === 'talk' ? '<path d="M90 106 Q100 118 110 106 Z" fill="#7ff0ff"/>'
    : '<path d="M90 106 Q100 115 110 106" stroke="#7ff0ff" stroke-width="4" fill="none" stroke-linecap="round"/>';
  const arms = mood === 'clap'
    ? `<path d="M56 168 Q70 140 92 150" stroke="${INK}" stroke-width="4" fill="#f4f6f8"/><path d="M144 168 Q130 140 108 150" stroke="${INK}" stroke-width="4" fill="#f4f6f8"/><circle cx="96" cy="148" r="10" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="104" cy="148" r="10" fill="#fff" stroke="${INK}" stroke-width="4"/>`
    : mood === 'happy' || mood === 'wow'
      ? `<path d="M58 160 Q34 140 40 116" stroke="${INK}" stroke-width="4" fill="none"/><circle cx="40" cy="112" r="10" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M142 168 Q160 184 154 198" stroke="${INK}" stroke-width="4" fill="none"/><circle cx="154" cy="200" r="10" fill="#fff" stroke="${INK}" stroke-width="4"/>`
      : `<path d="M58 168 Q40 184 46 198" stroke="${INK}" stroke-width="4" fill="none"/><circle cx="46" cy="200" r="10" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M142 168 Q160 184 154 198" stroke="${INK}" stroke-width="4" fill="none"/><circle cx="154" cy="200" r="10" fill="#fff" stroke="${INK}" stroke-width="4"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
  <ellipse cx="100" cy="230" rx="44" ry="7" fill="rgba(0,0,0,.14)"/>
  <g stroke="${INK}" stroke-width="4" stroke-linejoin="round">
    <line x1="100" y1="30" x2="100" y2="14"/>
    <circle cx="100" cy="11" r="7" fill="#ffc93c"/>
    ${arms}
    <path d="M60 150 Q58 214 100 216 Q142 214 140 150 Q100 136 60 150 Z" fill="#f7f8fa"/>
    <path d="M78 176 Q100 186 122 176" stroke="#cfd8df" stroke-width="3" fill="none"/>
    <circle cx="100" cy="166" r="7" fill="#ffc93c"/>
    <rect x="42" y="30" width="116" height="110" rx="52" fill="#ffffff"/>
    <rect x="58" y="56" width="84" height="66" rx="30" fill="#24323d"/>
    <ellipse cx="44" cy="86" rx="8" ry="16" fill="#e6ecf0"/><ellipse cx="156" cy="86" rx="8" ry="16" fill="#e6ecf0"/>
  </g>
  ${eyes}${mouth}
  <circle cx="70" cy="110" r="6" fill="#ff9aa2" opacity=".55"/><circle cx="130" cy="110" r="6" fill="#ff9aa2" opacity=".55"/>
  <path d="M64 44 Q80 36 96 38" stroke="#fff" stroke-width="5" fill="none" opacity=".9" stroke-linecap="round"/>
</svg>`;
}

// ---------- 人物 ----------
const HAIR = {
  short: (c) => `<path d="M56 84 Q54 34 100 32 Q148 34 144 84 Q138 58 118 54 Q96 66 64 60 Q58 70 56 84Z" fill="${c}"/>`,
  bun: (c) => `<circle cx="100" cy="30" r="17" fill="${c}"/><path d="M56 88 Q52 38 100 36 Q148 38 144 88 Q136 56 100 54 Q66 56 56 88Z" fill="${c}"/>`,
  long: (c) => `<path d="M52 150 Q40 60 100 34 Q160 60 148 150 L132 150 Q140 84 120 60 Q100 70 70 66 Q58 100 68 150Z" fill="${c}"/>`,
  bob: (c) => `<path d="M50 118 Q44 40 100 34 Q156 40 150 118 L136 118 Q140 70 112 58 Q92 72 66 66 Q60 90 64 118Z" fill="${c}"/>`,
  curly: (c) => `<g fill="${c}"><circle cx="66" cy="62" r="16"/><circle cx="84" cy="46" r="17"/><circle cx="106" cy="42" r="17"/><circle cx="128" cy="50" r="16"/><circle cx="140" cy="70" r="13"/><circle cx="58" cy="80" r="11"/></g>`,
  pony: (c) => `<path d="M140 64 Q172 84 156 132 Q150 100 136 86Z" fill="${c}"/><path d="M56 86 Q52 36 100 34 Q148 36 144 86 Q134 58 100 56 Q70 58 56 86Z" fill="${c}"/>`,
  bald: () => '',
  spiky: (c) => `<path d="M56 82 L60 48 L72 58 L80 36 L92 52 L102 30 L112 52 L124 36 L130 58 L142 48 L144 82 Q120 60 100 62 Q78 60 56 82Z" fill="${c}"/>`,
};
const ACC = {
  apron: (c) => `<path d="M76 158 L124 158 L128 226 L72 226Z" fill="${c}" stroke="${INK}" stroke-width="4"/><path d="M84 190 L116 190" stroke="${INK}" stroke-width="3"/>`,
  vest: (c) => `<path d="M64 152 L84 152 L92 226 L68 226Z M136 152 L116 152 L108 226 L132 226Z" fill="${c}" stroke="${INK}" stroke-width="4"/>`,
  tie: (c) => `<path d="M100 150 L108 160 L104 200 L100 206 L96 200 L92 160Z" fill="${c}" stroke="${INK}" stroke-width="3"/>`,
  headphones: (c) => `<path d="M62 150 Q100 176 138 150" stroke="${c}" stroke-width="7" fill="none"/><circle cx="64" cy="150" r="9" fill="${c}" stroke="${INK}" stroke-width="3"/><circle cx="136" cy="150" r="9" fill="${c}" stroke="${INK}" stroke-width="3"/>`,
  chefhat: () => `<path d="M64 52 Q56 18 84 22 Q96 2 116 18 Q146 14 136 52 Z" fill="#fff" stroke="${INK}" stroke-width="4"/><rect x="64" y="48" width="72" height="14" rx="4" fill="#fff" stroke="${INK}" stroke-width="4"/>`,
  scarf: (c) => `<path d="M64 146 Q100 162 136 146 L134 158 Q100 172 66 158Z" fill="${c}" stroke="${INK}" stroke-width="4"/>`,
  cap: (c) => `<path d="M58 66 Q100 24 142 66 Z" fill="${c}" stroke="${INK}" stroke-width="4"/><path d="M130 64 Q160 62 166 70 Q140 74 128 70Z" fill="${c}" stroke="${INK}" stroke-width="4"/>`,
  badge: (c) => `<rect x="110" y="168" width="18" height="12" rx="2" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`,
  tablet: () => `<rect x="126" y="176" width="26" height="34" rx="4" fill="#5b6b78" stroke="${INK}" stroke-width="3"/>`,
  umbrella: (c) => `<path d="M150 210 L150 70" stroke="${INK}" stroke-width="4"/><path d="M94 76 Q150 10 206 76 Q192 66 178 76 Q164 66 150 76 Q136 66 122 76 Q108 66 94 76Z" fill="${c}" stroke="${INK}" stroke-width="4"/>`,
  mustache: () => `<path d="M84 118 Q92 110 100 116 Q108 110 116 118 Q108 122 100 118 Q92 122 84 118Z" fill="#5a3b28"/>`,
};

export function personSVG({ skin = '#f3d0b0', hair = 'short', hairColor = '#5a3b28', top = '#6aa8d8', pants = '#4b5a6e', glasses = false, acc = [], umbrella = null } = {}) {
  const accs = acc.map(([k, c]) => (k === 'chefhat' || k === 'cap' || k === 'mustache' ? '' : ACC[k] ? ACC[k](c) : '')).join('');
  const head = acc.map(([k, c]) => (k === 'chefhat' || k === 'cap' || k === 'mustache' ? ACC[k](c) : '')).join('');
  const backHair = hair === 'long' || hair === 'pony' ? HAIR[hair](hairColor) : '';
  const frontHair = hair === 'long' || hair === 'pony' ? (hair === 'pony' ? '' : `<path d="M58 84 Q56 42 100 38 Q144 42 142 84 Q130 60 100 58 Q72 60 58 84Z" fill="${hairColor}"/>`) : (HAIR[hair] ? HAIR[hair](hairColor) : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
  <ellipse cx="100" cy="232" rx="46" ry="7" fill="rgba(0,0,0,.15)"/>
  ${umbrella ? ACC.umbrella(umbrella) : ''}
  <g stroke="${INK}" stroke-width="4" stroke-linejoin="round">
    ${backHair}
    <rect x="78" y="200" width="18" height="28" rx="6" fill="${pants}"/><rect x="104" y="200" width="18" height="28" rx="6" fill="${pants}"/>
    <path d="M62 152 Q58 212 80 214 L120 214 Q142 212 138 152 Q100 138 62 152Z" fill="${top}"/>
    <path d="M62 158 Q46 182 54 200 Q62 204 68 194" fill="${top}"/>
    <path d="M138 158 Q154 182 146 200 Q138 204 132 194" fill="${top}"/>
    <rect x="90" y="128" width="20" height="18" fill="${skin}"/>
    <ellipse cx="100" cy="94" rx="44" ry="46" fill="${skin}"/>
    <circle cx="56" cy="98" r="8" fill="${skin}"/><circle cx="144" cy="98" r="8" fill="${skin}"/>
  </g>
  ${accs ? `<g stroke-linejoin="round">${accs}</g>` : ''}
  <g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${frontHair}</g>
  ${glasses ? `<g fill="none" stroke="${INK}" stroke-width="3.5"><circle cx="82" cy="98" r="12"/><circle cx="118" cy="98" r="12"/><path d="M94 98 L106 98"/></g>` : ''}
  <ellipse cx="82" cy="99" rx="4.5" ry="5.5" fill="${INK}"/><ellipse cx="118" cy="99" rx="4.5" ry="5.5" fill="${INK}"/>
  <circle cx="70" cy="116" r="7" fill="#f28b82" opacity=".42"/><circle cx="130" cy="116" r="7" fill="#f28b82" opacity=".42"/>
  <path d="M88 120 Q100 130 112 120" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  ${head}
</svg>`;
}

// ---------- 小鎮人物 ----------
export const NPCS = {
  buddy: { name: 'Buddy', zh: '英語夥伴', role: 'Your English Buddy', svg: (m) => buddySVG(m) },
  emma: { name: 'Emma', zh: '咖啡師', role: 'Barista at Morning Bean Café', voice: 'emma', look: { skin: '#f6d5b8', hair: 'bun', hairColor: '#8a4b2a', top: '#f2e6d0', acc: [['apron', '#7a5236']] } },
  oliver: { name: 'Oliver', zh: '超市店員', role: 'Staff at FreshMart', voice: 'oliver', look: { skin: '#e2b48c', hair: 'short', hairColor: '#2e2420', top: '#ffffff', glasses: true, acc: [['vest', '#4caf7a'], ['badge', '#ffc93c']] } },
  grace: { name: 'Grace', zh: '餐廳服務生', role: 'Server at Sunny Table', voice: 'grace', look: { skin: '#c98e66', hair: 'pony', hairColor: '#2b1d16', top: '#ffffff', acc: [['vest', '#2f3b4c']] } },
  marco: { name: 'Marco', zh: '主廚', role: 'Chef at Sunny Table', voice: 'marco', look: { skin: '#f0c7a2', hair: 'short', hairColor: '#3d2a1e', top: '#ffffff', acc: [['chefhat'], ['mustache'], ['scarf', '#e5574c']] } },
  alex: { name: 'Alex', zh: '軟體工程師', role: 'Software Engineer at Bytewood Tech', voice: 'alex', look: { skin: '#d9a77f', hair: 'spiky', hairColor: '#1f1a17', top: '#6c7ae0', acc: [['headphones', '#333a44'], ['badge', '#7ff0ff']] } },
  mia: { name: 'Mia', zh: '專案經理', role: 'Project Manager at Bytewood Tech', voice: 'mia', look: { skin: '#f3d0b0', hair: 'bob', hairColor: '#3a2418', top: '#e86a5c', acc: [['tablet'], ['badge', '#7ff0ff']] } },
  rivera: { name: 'Ms. Rivera', zh: '客戶', role: 'Client from Greenleaf Books', voice: 'rivera', look: { skin: '#b97e56', hair: 'curly', hairColor: '#2a1a12', top: '#3f6f8f', acc: [['tie', '#f2c14e']] } },
  lily: { name: 'Lily', zh: '圖書館員', role: 'Librarian', voice: 'mia', look: { skin: '#f6d9c0', hair: 'long', hairColor: '#c98a3c', top: '#9b7fd1', glasses: true, acc: [] } },
  noah: { name: 'Noah', zh: '火車站站長', role: 'Station Master', voice: 'oliver', look: { skin: '#a8714f', hair: 'short', hairColor: '#1e1612', top: '#2f4f7f', acc: [['cap', '#2f4f7f'], ['tie', '#e5574c']] } },
  sophie: { name: 'Sophie', zh: '導覽員', role: 'Tour Guide at Harbor City Tourist Information', voice: 'emma', look: { skin: '#f1c9a5', hair: 'pony', hairColor: '#e0b050', top: '#ff9f43', acc: [['scarf', '#4f9fcf']] } },
  sam: { name: 'Sam', zh: '公園裡的鄰居', role: 'Your neighbor', voice: 'alex', look: { skin: '#e9b98f', hair: 'curly', hairColor: '#6b4226', top: '#8fbf6a', acc: [] } },
  ben: { name: 'Ben', zh: '麵包師傅', role: 'Baker at Golden Crust Bakery', voice: 'ben', look: { skin: '#e8b48a', hair: 'bald', hairColor: '#5a3b28', top: '#ffffff', acc: [['chefhat'], ['apron', '#e0a96a']] } },
  chloe: { name: 'Chloe', zh: '服飾店店員', role: 'Sales Assistant at Thread & Co.', voice: 'grace', look: { skin: '#f3d0b0', hair: 'long', hairColor: '#2b1d16', top: '#e86a9a', acc: [['badge', '#ffc93c']] } },
  kate: { name: 'Kate', zh: '遛狗的鄰居', role: 'Dog owner in Maple Park', voice: 'kate', look: { skin: '#c98e66', hair: 'bob', hairColor: '#d9a441', top: '#6aa8d8', acc: [['scarf', '#ffc93c']] } },
  ava: { name: 'Ava', zh: '報到櫃台人員', role: 'Check-in Agent at Maple Airport', voice: 'ava', look: { skin: '#f1c9a5', hair: 'bun', hairColor: '#3a2418', top: '#2f4f7f', acc: [['scarf', '#e5574c'], ['badge', '#ffffff']] } },
  ray: { name: 'Ray', zh: '安檢人員', role: 'Security Officer', voice: 'oliver', look: { skin: '#8a5a3c', hair: 'short', hairColor: '#1e1612', top: '#5b6b78', acc: [['cap', '#2f3b4c'], ['badge', '#ffc93c']] } },
  grant: { name: 'Officer Grant', zh: '入境審查官', role: 'Immigration Officer, Harbor City', voice: 'grant', look: { skin: '#f0c7a2', hair: 'short', hairColor: '#7a7a7a', top: '#2f3b4c', glasses: true, acc: [['tie', '#2f4f7f'], ['badge', '#ffc93c']] } },
  leo: { name: 'Leo', zh: '飯店櫃台人員', role: 'Receptionist at Harbor Inn', voice: 'leo', look: { skin: '#d9a77f', hair: 'short', hairColor: '#2e2420', top: '#2f3b4c', acc: [['vest', '#7a2e3a'], ['tie', '#ffc93c']] } },
  nina: { name: 'Nina', zh: '服務人員', role: 'Staff', voice: 'kate', look: { skin: '#e2b48c', hair: 'pony', hairColor: '#5a2e1c', top: '#4caf7a', acc: [['badge', '#ffffff']] } },
  customer1: { name: 'Customer', zh: '客人', role: '', voice: 'oliver', look: { skin: '#f0c9a0', hair: 'short', hairColor: '#7a7a7a', top: '#c0504d', glasses: true } },
  customer2: { name: 'Customer', zh: '客人', role: '', voice: 'emma', look: { skin: '#c98e66', hair: 'long', hairColor: '#1b1410', top: '#4f9fcf' } },
  customer3: { name: 'Customer', zh: '客人', role: '', voice: 'alex', look: { skin: '#f6d5b8', hair: 'spiky', hairColor: '#d9a441', top: '#7fb77e' } },
  customer4: { name: 'Customer', zh: '客人', role: '', voice: 'grace', look: { skin: '#e2b48c', hair: 'bob', hairColor: '#5a2e1c', top: '#f2b134' } },
};
for (const n of Object.values(NPCS)) if (n.look) n.svg = () => personSVG(n.look);

// 玩家外觀選項
export const PLAYER_LOOKS = [
  { skin: '#f3d0b0', hair: 'short', hairColor: '#3b2a20', top: '#ffc93c', pants: '#4b5a6e', acc: [['scarf', '#e5574c']] },
  { skin: '#f6d9c0', hair: 'long', hairColor: '#4a2e1f', top: '#7fc6a4', pants: '#55607a', acc: [] },
  { skin: '#d9a77f', hair: 'curly', hairColor: '#24180f', top: '#6c9be0', pants: '#3e4a5a', acc: [] },
  { skin: '#c98e66', hair: 'bob', hairColor: '#1c1410', top: '#f28b82', pants: '#4b5a6e', glasses: true, acc: [] },
  { skin: '#f0c7a2', hair: 'spiky', hairColor: '#8a5a2b', top: '#b39ddb', pants: '#5a4b6e', acc: [['cap', '#4f9fcf']] },
  { skin: '#e2b48c', hair: 'pony', hairColor: '#2e2420', top: '#ff9f43', pants: '#3e4a5a', acc: [] },
];
export function playerSVG(i, extra = {}) { return personSVG({ ...PLAYER_LOOKS[i % PLAYER_LOOKS.length], ...extra }); }
export function npcSVG(id, mood) {
  const n = NPCS[id];
  if (!n) return buddySVG(mood);
  return typeof n.svg === 'function' ? n.svg(mood) : n.svg;
}

// 路上散步的居民
export const RESIDENT_LOOKS = [
  { skin: '#f3d0b0', hair: 'bob', hairColor: '#6b4226', top: '#9bc4e2' },
  { skin: '#b97e56', hair: 'short', hairColor: '#1e1612', top: '#f2b134' },
  { skin: '#f6d9c0', hair: 'long', hairColor: '#d9a441', top: '#e89aa8' },
  { skin: '#e2b48c', hair: 'curly', hairColor: '#3b2a20', top: '#8fbf6a' },
  { skin: '#d9a77f', hair: 'spiky', hairColor: '#2b1d16', top: '#b39ddb' },
  { skin: '#f0c9a0', hair: 'bald', hairColor: '#000', top: '#c0504d', glasses: true },
];
