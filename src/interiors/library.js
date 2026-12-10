// Maple Library：分區書架（有書背標籤）、館藏查詢電腦、借還書櫃台、還書箱、閱覽桌、雜誌報紙架
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere, windowMat, lampMat, screenTexture } from './base.js';
import { FONT_EN } from '../engine/paper.js';

export const SECTIONS = [
  { id: 'fiction', en: 'Fiction', zh: '小說', code: 'FIC', color: '#9b7fd1' },
  { id: 'travel', en: 'Travel', zh: '旅遊', code: 'TRA', color: '#4f9fcf' },
  { id: 'cooking', en: 'Cooking', zh: '烹飪', code: 'COO', color: '#e5874c' },
  { id: 'science', en: 'Science', zh: '科學', code: 'SCI', color: '#4caf7a' },
  { id: 'children', en: "Children's Books", zh: '童書', code: 'CHI', color: '#ffc93c' },
];
// 每個分區有三本書，書背上有索書號
export const BOOKS = [
  { id: 'b_fic1', sec: 'fiction', title: 'The Last Lighthouse', call: 'FIC 210', color: '#7a5bbf' },
  { id: 'b_fic2', sec: 'fiction', title: 'Rain on Maple Street', call: 'FIC 315', color: '#c06c84' },
  { id: 'b_fic3', sec: 'fiction', title: 'The Secret Garden Café', call: 'FIC 402', color: '#5a7d9a' },
  { id: 'b_tra1', sec: 'travel', title: 'Harbor City Guide', call: 'TRA 101', color: '#2f6f9f' },
  { id: 'b_tra2', sec: 'travel', title: 'Trains Around the World', call: 'TRA 225', color: '#e5574c' },
  { id: 'b_tra3', sec: 'travel', title: 'Easy English for Travel', call: 'TRA 340', color: '#4caf7a' },
  { id: 'b_coo1', sec: 'cooking', title: 'Bread for Beginners', call: 'COO 112', color: '#c98a4b' },
  { id: 'b_coo2', sec: 'cooking', title: '30-Minute Dinners', call: 'COO 230', color: '#7fb77e' },
  { id: 'b_coo3', sec: 'cooking', title: 'Sweet Pies', call: 'COO 318', color: '#f2b134' },
  { id: 'b_sci1', sec: 'science', title: 'Our Amazing Oceans', call: 'SCI 150', color: '#2f9fbf' },
  { id: 'b_sci2', sec: 'science', title: 'The Night Sky', call: 'SCI 260', color: '#2f3b4c' },
  { id: 'b_sci3', sec: 'science', title: 'How Computers Work', call: 'SCI 375', color: '#6c7ae0' },
  { id: 'b_chi1', sec: 'children', title: 'The Little Yellow Car', call: 'CHI 105', color: '#ffc93c' },
  { id: 'b_chi2', sec: 'children', title: 'Buddy the Robot', call: 'CHI 220', color: '#7ff0ff' },
  { id: 'b_chi3', sec: 'children', title: 'Duck Goes to the Park', call: 'CHI 330', color: '#8fc26a' },
];

function catalogTex(lines = []) {
  return screenTexture((g, w, h) => {
    g.fillStyle = '#f4f8fb'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2f6f9f'; g.fillRect(0, 0, w, 54);
    g.fillStyle = '#fff'; g.font = `800 26px ${FONT_EN}`; g.fillText('📚 Library Catalog', 16, 36);
    g.fillStyle = '#3a3f46'; g.font = `600 22px ${FONT_EN}`;
    (lines.length ? lines : ['Search by title or topic…', '', 'Tip: the call number', 'shows the section.']).forEach((l, i) => g.fillText(l, 18, 96 + i * 36));
  });
}

export function buildLibrary() {
  const I = new Interior('library', { w: 24, d: 13, h: 7, floor: '#b98d68', wall: '#efe4d0', bg: '#e8dcc6', cam: { dist: 24.5, pitch: 0.62, target: new THREE.Vector3(0, 2, 0), yawRange: 0.5 } });
  const Y = I.FLOOR;
  // 地毯
  I.add(box(9, 0.04, 5, '#7a4b5c', 3.2, Y, 2.2), 0.3, 'unfold');
  // 後牆的分區書架
  I.shelves = {}; I.books = {};
  SECTIONS.forEach((S, i) => {
    const x = -9.4 + i * 3.6;
    const sh = F.shelf(3.2, 4.4, 1.0, '#8b6542', 3);
    sh.position.set(x, Y, -5.8); I.add(sh, 0.4 + i * 0.05, 'rise');
    I.hot(sh, 'shelf_' + S.id, { word: 'section' });
    I.shelves[S.id] = sh;
    const sign = I.poster([S.en.toUpperCase(), S.code], 2.6, 0.8, x, Y + 5.1, -5.75, { bg: S.color, fg: '#fff', border: null });
    I.add(sign, 0.7 + i * 0.05, 'flip'); I.hot(sign, 'sign_' + S.id, { word: S.id === 'fiction' ? 'fiction' : 'section' });
    // 背景書（裝飾）
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) {
      if (r === 1 && k >= 2 && k <= 6) continue;
      const bh = 1.0 + ((k * 7 + r * 3) % 4) * 0.08;
      I.root.add(box(0.26, bh, 0.75, ['#c06c84', '#5a7d9a', '#c8925a', '#7fb77e', '#e8dcc4', '#9b7fd1'][(k + r + i) % 6], x - 1.35 + k * 0.33, Y + 0.12 + (2 - r) * 1.43, -5.75));
    }
    // 中層三本可點的書（書背有索書號）
    BOOKS.filter((b) => b.sec === S.id).forEach((b, k) => {
      const bk = new THREE.Group();
      bk.add(box(0.55, 1.2, 0.8, b.color, 0, 0, 0));
      const lab = I.poster([b.call], 0.5, 0.32, 0, 0.35, 0.41, { bg: '#fffaf0', border: null }); bk.add(lab);
      bk.position.set(x - 0.75 + k * 0.75, Y + 0.12 + 1.43, -5.6);
      I.add(bk, 1.0 + i * 0.05 + k * 0.03, 'pop');
      I.hot(bk, b.id, { word: 'book' });
      I.books[b.id] = bk;
    });
  });
  I.pullBook = (id) => { const b = I.books[id]; if (!b) return Promise.resolve(); const z0 = b.position.z; return I.tween(0.5, (t) => { b.position.z = z0 + t * 0.9; }); };
  I.resetBooks = () => { for (const b of Object.values(I.books)) b.position.z = -5.6; };
  // 借還書櫃台（右前）
  I.add(box(5.6, 1.8, 1.4, '#8b6542', 6.6, Y, 0.0), 0.5, 'rise');
  I.add(box(5.8, 0.12, 1.5, '#efe6d6', 6.6, Y + 1.8, 0.0), 0.55, 'rise');
  I.hot(I.parts[I.parts.length - 2].obj, 'desk_l', { word: 'counter' });
  // 查詢電腦
  const tex = catalogTex();
  const scr = F.screen(1.6, 1.0, tex); scr.position.set(4.6, Y + 2.65, 0.0); scr.rotation.y = 0.3;
  const stand = box(0.15, 0.6, 0.15, '#3b3f46', 4.6, Y + 1.92, 0.0);
  I.add(stand, 0.9, 'pop'); I.add(scr, 0.95, 'pop');
  I.catalog = (lines) => { const t = catalogTex(lines); scr.userData.screen.material.map = t; scr.userData.screen.material.needsUpdate = true; };
  I.hot(scr, 'catalog');
  // 借書證、書堆、還書箱
  const card = box(0.8, 0.04, 0.5, '#4f9fcf', 7.4, Y + 1.93, 0.1); I.add(card, 1.0, 'pop'); I.hot(card, 'library_card');
  const pile = new THREE.Group(); for (let k = 0; k < 4; k++) pile.add(box(1.0 - k * 0.05, 0.22, 0.7, ['#c06c84', '#5a7d9a', '#7fb77e', '#f2b134'][k], 0, k * 0.22, 0)); pile.position.set(8.6, Y + 1.92, -0.1);
  I.add(pile, 1.05, 'pop'); I.hot(pile, 'book_pile', { word: 'book' });
  const drop = new THREE.Group(); drop.add(box(1.4, 2.2, 1.2, '#2f6f9f', 0, 0, 0, { round: 0.12 })); drop.add(box(1.0, 0.12, 0.1, '#1e3f5c', 0, 1.8, 0.6)); drop.add(I.poster(['BOOK DROP', 'Returns'], 1.1, 0.6, 0, 1.0, 0.62, { bg: '#fffaf0', border: null }));
  drop.position.set(10.6, Y, 3.6); I.add(drop, 0.8, 'rise'); I.hot(drop, 'book_drop');
  // 閱覽桌、檯燈、椅子
  const rt = F.table(4.2, 1.8, '#a8794f', 1.4); rt.position.set(2.0, Y, 2.4); I.add(rt, 0.6, 'rise'); I.hot(rt, 'reading_table', { word: 'table' });
  for (const [dx, dz, ry] of [[-1.2, -1.4, 0], [1.2, -1.4, 0], [-1.2, 1.4, Math.PI], [1.2, 1.4, Math.PI]]) { const c = F.chair('#4caf7a'); c.position.set(2.0 + dx, Y, 2.4 + dz); c.rotation.y = ry; I.add(c, 0.7, 'rise'); I.hot(c, `chair_l${dx}${dz}`, { word: 'chair' }); }
  const dl = new THREE.Group(); dl.add(cyl(0.25, 0.3, 0.1, '#2f6f4f', 0, 0, 0, 12)); dl.add(cyl(0.04, 0.04, 0.8, '#2f6f4f', 0, 0.1, 0, 6)); const sh = mesh(new THREE.ConeGeometry(0.35, 0.35, 12, 1, true), lampMat('#bfe3a8')); sh.position.y = 1.0; dl.add(sh);
  dl.position.set(2.0, Y + 1.4, 2.4); I.add(dl, 1.0, 'pop'); I.hot(dl, 'desk_lamp', { word: 'lamp' });
  const openBook = new THREE.Group(); for (const s of [-1, 1]) { const pg = box(0.5, 0.04, 0.7, '#fffaf0', s * 0.26, 0, 0); pg.rotation.z = -s * 0.12; openBook.add(pg); } openBook.position.set(0.8, Y + 1.42, 2.6);
  I.add(openBook, 1.05, 'pop'); I.hot(openBook, 'open_book', { word: 'novel' });
  // 雜誌與報紙架（左前）
  const rack = new THREE.Group(); rack.add(box(2.4, 2.4, 0.6, '#c8925a', 0, 0, 0));
  for (let k = 0; k < 3; k++) { const m = box(0.65, 0.9, 0.05, ['#e5574c', '#4f9fcf', '#ffc93c'][k], -0.75 + k * 0.75, 1.3, 0.33); m.rotation.x = -0.15; rack.add(m); }
  rack.position.set(-8.6, Y, 2.0); rack.rotation.y = 0.5; I.add(rack, 0.7, 'rise'); I.hot(rack, 'magazine');
  const news = new THREE.Group(); for (let k = 0; k < 3; k++) news.add(box(1.0, 0.04, 0.7, '#f2efe6', 0, k * 0.05, 0)); news.add(box(0.6, 0.01, 0.1, '#3a3f46', 0, 0.16, -0.15));
  news.position.set(-6.4, Y + 1.4, 2.8); const nt = F.table(1.6, 1.0, '#c8925a', 1.4); nt.position.set(-6.4, Y, 2.8); I.add(nt, 0.7, 'rise'); I.add(news, 1.0, 'pop'); I.hot(news, 'newspaper');
  // 安靜標語、窗、植物、吊燈
  const quiet = I.poster(['🤫 QUIET PLEASE'], 2.8, 0.7, 9.2, Y + 4.4, -5.75, { bg: '#2f3b4c', fg: '#fff', border: null }); I.add(quiet, 0.8, 'flip'); I.hot(quiet, 'quiet_sign', { word: 'quiet' });
  const rules = I.poster(['LIBRARY RULES', '• Borrow up to 5 books', '• Loan period: 3 weeks', '• Renew online or at the desk', '• Late fee: 25¢ a day'], 3.2, 2.2, 9.2, Y + 2.4, -5.75, { bg: '#fffaf0', fg: '#3a3f46', border: '#8b6542' });
  I.add(rules, 0.85, 'flip'); I.hot(rules, 'rules_sign', { word: 'borrow' });
  for (const z of [-2.5, 1.5]) I.add(box(0.1, 2.6, 2.6, windowMat('#cfeaf5'), -11.8, Y + 2.0, z), 0.7, 'pop');
  const p = F.plant(1.3); p.position.set(-10.8, Y, 5.0); I.add(p, 1.1, 'pop'); I.hot(p, 'plant_l', { word: 'plant' });
  for (const x of [-7, -2, 3, 8]) { const l = new THREE.Group(); l.add(cyl(0.02, 0.02, 1.4, '#333', 0, 0, 0, 4)); const s2 = mesh(new THREE.ConeGeometry(0.45, 0.5, 12, 1, true), lampMat('#ffe2a8')); s2.position.y = -0.1; l.add(s2); l.position.set(x, Y + 5.6, 0.5); I.add(l, 1.2, 'drop'); }
  I.npc('lily', 6.6, -2.0);
  I.npc('customer1', 3.2, 3.8, { scale: 2.1, delay: 1.4 });
  I.warm.intensity = 8;
  return I;
}
