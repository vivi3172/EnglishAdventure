// 紙雕建築外觀：每棟都有自己的造型、招牌與「從書頁立起」的展開順序。
import * as THREE from 'three';
import { paperMat, layerMats, mesh, box, cyl, sphere, signBoard, textCanvas, panel, windowMat, lampMat, extrude, blobShape, RoundedBoxGeometry } from '../engine/paper.js';

function maker() {
  const group = new THREE.Group();
  const parts = [];
  const add = (obj, delay, kind = 'rise', parent = group) => { parent.add(obj); parts.push({ obj, delay, kind }); return obj; };
  return { group, parts, add };
}

// 斜屋頂（兩片紙板）
function gableRoof(w, d, h, color, overhang = 0.6) {
  const g = new THREE.Group();
  const slope = Math.hypot(d / 2 + overhang, h);
  const ang = Math.atan2(h, d / 2 + overhang);
  for (const s of [-1, 1]) {
    const p = mesh(new THREE.BoxGeometry(w + overhang * 2, 0.22, slope), layerMats(color, 0.3));
    p.position.set(0, h / 2, s * (d / 4 + overhang / 2));
    p.rotation.x = s * ang;
    g.add(p);
  }
  // 山牆三角形
  const tri = new THREE.Shape();
  tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, h * 0.96); tri.closePath();
  for (const s of [-1, 1]) {
    const t = extrude(tri, 0.15, '#fff6e6');
    t.rotation.y = Math.PI / 2;
    t.position.set(s * (w / 2) - (s > 0 ? 0.15 : 0), 0, 0);
    g.add(t);
  }
  return g;
}

function windowFrame(w, h, frame = '#ffffff', glass) {
  const g = new THREE.Group();
  const C = { center: true };
  g.add(box(w + 0.24, h + 0.24, 0.1, frame, 0, 0, 0, C));
  g.add(box(w, h, 0.12, glass || windowMat(), 0, 0, 0.02, C));
  g.add(box(0.08, h, 0.16, frame, 0, 0, 0.03, C));
  g.add(box(w, 0.08, 0.16, frame, 0, 0, 0.03, C));
  g.add(box(w + 0.5, 0.12, 0.3, frame, 0, -h / 2 - 0.12, 0.1, C));
  return g;
}

function door(w, h, color = '#8b5e3c') {
  const g = new THREE.Group();
  const C = { center: true };
  g.add(box(w + 0.3, h + 0.15, 0.1, '#fff6e6', 0, 0.07, 0, C));
  g.add(box(w, h, 0.16, color, 0, 0, 0.03, C));
  g.add(box(w * 0.6, h * 0.3, 0.18, windowMat('#cfeaf5'), 0, h * 0.22, 0.03, C));
  g.add(sphere(0.08, '#ffc93c', w * 0.32, -h * 0.05, 0.14));
  return g;
}

function awning(w, depth, colors = ['#e5574c', '#fff6e6'], stripes = 8) {
  const g = new THREE.Group();
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    const s = mesh(new THREE.BoxGeometry(sw, 0.08, depth), paperMat(colors[i % 2]));
    s.position.set(-w / 2 + sw / 2 + i * sw, 0, depth / 2);
    g.add(s);
    const flap = mesh(new THREE.BoxGeometry(sw, 0.35, 0.05), paperMat(colors[i % 2]));
    flap.position.set(-w / 2 + sw / 2 + i * sw, -0.17, depth);
    g.add(flap);
  }
  g.rotation.x = 0.32;
  return g;
}

// 樹葉材質：每棵樹自己一份，季節變化時可以單獨改色（記住原本的顏色）
export const LEAF_MATS = [];
function leafMats(color, edge) {
  const ms = layerMats(color, edge).map((m) => { const k = m.clone(); k.userData.base = m.color.clone(); LEAF_MATS.push(k); return k; });
  return ms;
}
const SEASON_TINT = {
  spring: [['#f6b7c8', 0.28], null],
  summer: [null, null],
  autumn: [['#e3933a', 0.62], ['#c9643a', 0.5]],
  winter: [['#eef3f6', 0.62], ['#dfe9ee', 0.55]],
};
export function setLeafSeason(season) {
  const T = SEASON_TINT[season] || SEASON_TINT.summer;
  LEAF_MATS.forEach((m, i) => {
    const t = T[i % 3 === 0 ? 1 : 0] || T[0];
    m.color.copy(m.userData.base);
    if (t) m.color.lerp(new THREE.Color(t[0]), t[1]);
  });
}
export function tree(seed = 1, scale = 1, color) {
  const g = new THREE.Group();
  const greens = ['#7fb860', '#8fc26a', '#6fa659', '#9ccc73', '#78b06a'];
  const c = color || greens[seed % greens.length];
  g.add(cyl(0.22 * scale, 0.3 * scale, 1.6 * scale, '#8b6542', 0, 0, 0, 7));
  // 樹冠：幾片紙層
  for (let i = 0; i < 3; i++) {
    const r = (1.5 - i * 0.35) * scale;
    const layer = extrude(blobShape(r, 10, 0.25, seed * 3 + i), 0.35 * scale, leafMats(i % 2 ? c : new THREE.Color(c).offsetHSL(0, 0, 0.06).getStyle()));
    layer.rotation.x = -Math.PI / 2;
    layer.position.y = (1.5 + i * 0.75) * scale;
    g.add(layer);
  }
  // 側面的紙板剪影，讓樹從各角度都立體
  for (const a of [0, Math.PI / 2]) {
    const sh = new THREE.Shape();
    sh.moveTo(-1.3 * scale, 1.4 * scale);
    sh.quadraticCurveTo(-1.6 * scale, 3.2 * scale, 0, 4.0 * scale);
    sh.quadraticCurveTo(1.6 * scale, 3.2 * scale, 1.3 * scale, 1.4 * scale);
    sh.closePath();
    const m = extrude(sh, 0.06, leafMats(c, 0.2));
    m.rotation.y = a; m.position.set(Math.sin(a) * -0.03, 0, Math.cos(a) * -0.03);
    g.add(m);
  }
  g.userData.sway = seed;
  return g;
}

export function bush(seed = 1, s = 1) {
  const m = extrude(blobShape(0.9 * s, 9, 0.3, seed), 0.7 * s, layerMats(['#7fb860', '#6fa659', '#8fc26a'][seed % 3]));
  m.rotation.x = -Math.PI / 2;
  return m;
}

export function flowerBed(w, d, seed = 1) {
  const g = new THREE.Group();
  g.add(box(w, 0.35, d, '#8b6542'));
  g.add(box(w - 0.2, 0.08, d - 0.2, '#6b4a30', 0, 0.35));
  const cols = ['#ff7a8a', '#ffd34d', '#ffffff', '#b39ddb', '#ff9f43'];
  let k = seed;
  for (let x = -w / 2 + 0.4; x < w / 2 - 0.2; x += 0.55) {
    for (let z = -d / 2 + 0.35; z < d / 2 - 0.2; z += 0.55) {
      k++;
      g.add(cyl(0.03, 0.03, 0.4, '#5d9b4c', x, 0.35, z, 4));
      g.add(sphere(0.16, cols[k % cols.length], x, 0.8, z, { seg: 6 }));
    }
  }
  return g;
}

export function streetLamp() {
  const g = new THREE.Group();
  g.add(cyl(0.1, 0.14, 4.2, '#4a5560', 0, 0, 0, 8));
  g.add(box(0.9, 0.12, 0.2, '#4a5560', 0.35, 4.1));
  const lamp = mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.4, 10), lampMat());
  lamp.position.set(0.7, 3.95, 0);
  g.add(lamp);
  return g;
}

export function bench() {
  const g = new THREE.Group();
  g.add(box(2.2, 0.12, 0.6, '#b07a4a', 0, 0.55));
  g.add(box(2.2, 0.5, 0.1, '#b07a4a', 0, 0.75, -0.28));
  for (const x of [-0.9, 0.9]) g.add(box(0.12, 0.55, 0.5, '#4a5560', x, 0));
  return g;
}

// ================= 我的小屋 My Home =================
export function buildHome() {
  const { group, parts, add } = maker();
  add(box(14, 0.3, 11, '#9ccc73'), 0, 'unfold');
  // 小徑
  for (let i = 0; i < 4; i++) add(cyl(0.5, 0.5, 0.12, '#e9dcc3', -0.5 + (i % 2) * 0.6, 0.3, 3 + i * 0.9, 10), 0.3 + i * 0.05, 'pop');
  const walls = add(box(8, 4.2, 6, '#fff1d6', 0, 0.3, -1.5), 0.35);
  const roof = add(gableRoof(8, 6, 2.6, '#e5574c'), 0.65, 'drop'); roof.position.set(0, 4.5, -1.5);
  add(box(0.8, 2.2, 0.8, '#b5523b', 2.3, 5.2, -2.2), 0.9); // 煙囪
  const d = add(door(1.3, 2.2, '#4f9fcf'), 1.0, 'flip'); d.position.set(-1.6, 1.4, 1.56);
  for (const x of [1.4, 3.0]) { const w = add(windowFrame(1.0, 1.1), 1.05, 'pop'); w.position.set(x - 0.3, 2.5, 1.56); }
  const w2 = add(windowFrame(1.1, 0.8), 1.1, 'pop'); w2.position.set(0, 5.6, 1.5); // 閣樓窗
  w2.scale.setScalar(0.8);
  // 圍籬
  for (let i = 0; i < 13; i++) {
    const x = -6.5 + i * 1.08;
    if (Math.abs(x + 0.2) < 0.9) continue;
    add(box(0.18, 1.0, 0.12, '#ffffff', x, 0.3, 5.3), 1.2 + i * 0.03);
  }
  add(box(13, 0.14, 0.08, '#ffffff', 0, 1.0, 5.3), 1.5, 'unfold');
  // 信箱
  const mb = new THREE.Group(); mb.add(cyl(0.06, 0.06, 1.1, '#6b4a30', 0, 0, 0, 6)); mb.add(box(0.5, 0.4, 0.7, '#4f9fcf', 0, 1.1));
  add(mb, 1.6, 'pop'); mb.position.set(1.3, 0.3, 5.0);
  const t = add(tree(4, 0.9), 1.4, 'pop'); t.position.set(-5.3, 0.3, -1);
  const fb = add(flowerBed(3, 1, 2), 1.55, 'pop'); fb.position.set(3.6, 0.3, 2.8);
  const fb2 = add(flowerBed(2.2, 1, 5), 1.6, 'pop'); fb2.position.set(-4.3, 0.3, 2.8);
  const sign = add(signBoard('My Home', '我的小屋', { w: 3, h: 0.95, color: '#4f9fcf' }), 1.7, 'flip'); sign.position.set(-2.3, 1.0, 5.45);
  return { group, parts, door: new THREE.Vector3(-1.6, 0, 4.2), size: [8.5, 6.5], center: [0, -1.5], label: 'My Home' };
}

// ================= 咖啡廳 Morning Bean Café =================
export function buildCafe() {
  const { group, parts, add } = maker();
  add(box(12, 0.25, 10, '#e9dcc3'), 0, 'unfold');
  add(box(9, 4.6, 6.5, '#f7e3c6', 0, 0.25, -1.5), 0.3);
  add(box(9.4, 0.5, 6.9, '#7a5236', 0, 4.85, -1.5), 0.55, 'drop');
  // 屋頂大咖啡杯
  const cup = new THREE.Group();
  cup.add(cyl(1.1, 0.85, 1.4, '#ffffff', 0, 0, 0, 20));
  cup.add(cyl(1.0, 1.0, 0.06, '#7a5236', 0, 1.36, 0, 20));
  const handle = mesh(new THREE.TorusGeometry(0.42, 0.12, 6, 14), paperMat('#ffffff')); handle.position.set(1.15, 0.7, 0); cup.add(handle);
  for (let i = 0; i < 3; i++) { const st = mesh(new THREE.TorusGeometry(0.22, 0.05, 4, 10, Math.PI), paperMat('#ffffff')); st.position.set(-0.4 + i * 0.4, 1.9 + (i % 2) * 0.3, 0); st.rotation.z = i % 2 ? Math.PI : 0; cup.add(st); }
  add(cup, 0.85, 'pop'); cup.position.set(2.6, 5.35, -2.2);
  // 大片玻璃櫥窗
  for (const x of [-2.6, 2.3]) { const w = add(windowFrame(2.6, 2.0, '#7a5236'), 0.9, 'pop'); w.position.set(x, 2.0, 1.76); }
  const d = add(door(1.3, 2.4, '#4caf7a'), 0.95, 'flip'); d.position.set(-0.3 + 0.3, 1.45, 1.76);
  const aw = add(awning(9, 1.4, ['#4caf7a', '#fff6e6'], 10), 1.1, 'unfold'); aw.position.set(0, 3.45, 1.8);
  const sign = add(signBoard('Morning Bean Café', '晨豆咖啡', { w: 5.4, h: 1.15, color: '#4caf7a' }), 1.3, 'flip'); sign.position.set(0, 3.75, 1.9);
  sign.position.y = 3.85; sign.position.z = 2.0;
  // 戶外座位與小黑板
  for (const x of [-3.6, 3.6]) {
    const t = new THREE.Group();
    t.add(cyl(0.05, 0.05, 0.9, '#4a5560', 0, 0, 0, 6)); t.add(cyl(0.6, 0.6, 0.08, '#ffffff', 0, 0.9, 0, 16));
    t.add(cyl(0.05, 0.05, 2.2, '#ddd', 0, 0, 0, 6)); t.add(mesh(new THREE.ConeGeometry(1.2, 0.6, 12), paperMat(x < 0 ? '#ffc93c' : '#e5574c'))); t.children[3].position.y = 2.4;
    add(t, 1.4, 'pop'); t.position.set(x, 0.25, 3.4);
  }
  const board = new THREE.Group();
  const tex = textCanvas(['TODAY', 'Iced Latte $4.50', 'Muffins!'], { w: 256, h: 320, bg: '#2f3b34', fg: '#f7f3e8', border: '#a87b4f', radius: 12 });
  const bp = panel(tex, 1.0, 1.3, 0.06, '#a87b4f'); bp.position.y = 0.75; bp.rotation.x = -0.15; board.add(bp);
  add(board, 1.5, 'flip'); board.position.set(1.5, 0.25, 3.9);
  return { group, parts, door: new THREE.Vector3(0, 0, 3.6), size: [9.5, 7], center: [0, -1.5], label: 'Coffee Shop' };
}

// ================= 超級市場 FreshMart =================
export function buildMarket() {
  const { group, parts, add } = maker();
  add(box(19, 0.25, 13, '#dfe3e6'), 0, 'unfold');
  add(box(17, 5.2, 9, '#f6f1e7', 0, 0.25, -1.8), 0.3);
  add(box(17.4, 0.6, 9.4, '#4caf7a', 0, 5.45, -1.8), 0.55, 'drop');
  add(box(17.2, 1.2, 0.2, '#4caf7a', 0, 4.0, 2.75), 0.6, 'flip');
  for (let i = 0; i < 4; i++) { const w = add(windowFrame(2.8, 2.4, '#d8dde2'), 0.8 + i * 0.05, 'pop'); w.position.set(-6.3 + i * 4.2 + (i > 1 ? 0 : 0), 1.9, 2.72); if (i === 1 || i === 2) w.position.x = i === 1 ? -3.6 : 3.6; }
  const d = add(door(2.4, 2.8, '#a8dcf2'), 0.95, 'flip'); d.position.set(0, 1.65, 2.72);
  const sign = add(signBoard('FreshMart Supermarket', '鮮選超市', { w: 8, h: 1.4, color: '#4caf7a' }), 1.1, 'flip'); sign.position.set(0, 5.3, 2.9);
  // 購物車
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Group();
    c.add(box(0.9, 0.6, 1.2, '#c9ced4', 0, 0.45)); c.add(box(0.06, 0.6, 0.06, '#8a9199', 0, 0.9, -0.62));
    for (const [x, z] of [[-0.35, -0.45], [0.35, -0.45], [-0.35, 0.45], [0.35, 0.45]]) c.add(cyl(0.12, 0.12, 0.08, '#333', x, 0.12, z, 8));
    add(c, 1.3 + i * 0.08, 'pop'); c.position.set(-7 + i * 0.5, 0.25, 4.2 + i * 0.15);
  }
  // 水果攤
  const stand = new THREE.Group();
  stand.add(box(3.2, 0.9, 1.2, '#b07a4a', 0, 0));
  const fruit = [['#e53935', 0.22], ['#ff9800', 0.22], ['#ffd54f', 0.2]];
  fruit.forEach(([c, r], i) => { for (let k = 0; k < 6; k++) stand.add(sphere(r, c, -1.1 + i * 1.1 + (k % 3) * 0.28 - 0.28, 1.05, -0.25 + Math.floor(k / 3) * 0.42)); });
  stand.add(cyl(0.05, 0.05, 2.2, '#ddd', -1.5, 0, 0, 6)); stand.add(cyl(0.05, 0.05, 2.2, '#ddd', 1.5, 0, 0, 6));
  const aw = awning(3.4, 1.2, ['#ffc93c', '#fff6e6'], 6); aw.position.set(0, 2.1, -0.6); stand.add(aw);
  add(stand, 1.4, 'pop'); stand.position.set(5.5, 0.25, 4.3);
  return { group, parts, door: new THREE.Vector3(0, 0, 4.6), size: [17.5, 9.6], center: [0, -1.8], label: 'Supermarket' };
}

// ================= 餐廳 Sunny Table =================
export function buildRestaurant() {
  const { group, parts, add } = maker();
  add(box(14, 0.25, 11, '#e9dcc3'), 0, 'unfold');
  add(box(11, 4.4, 7, '#c8694f', 0, 0.25, -1.5), 0.3);   // 紅磚色
  // 磚紋
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const b = add(box(0.7, 0.25, 0.06, '#b5523b', -4.5 + c * 1.8 + (r % 2) * 0.9, 0.6 + r * 0.65, 2.02), 0.6, 'pop'); b.visible = true; }
  const roof = add(gableRoof(11, 7, 2.2, '#3f5b4a'), 0.6, 'drop'); roof.position.set(0, 4.65, -1.5);
  for (const x of [-3.3, 3.3]) { const w = add(windowFrame(1.8, 1.6, '#fff6e6'), 0.85, 'pop'); w.position.set(x, 2.2, 2.03); }
  const d = add(door(1.5, 2.5, '#5a3b28'), 0.9, 'flip'); d.position.set(0, 1.5, 2.03);
  const aw = add(awning(11, 1.3, ['#ffc93c', '#fff6e6'], 12), 1.0, 'unfold'); aw.position.set(0, 3.55, 2.05);
  const sign = add(signBoard('Sunny Table', '陽光餐桌', { w: 4.5, h: 1.1, color: '#e0a92a' }), 1.2, 'flip'); sign.position.set(0, 5.4, 2.2);
  // 串燈
  for (let i = 0; i < 9; i++) { const l = add(sphere(0.14, lampMat('#fff1b8'), -4.8 + i * 1.2, 3.2 - Math.sin((i / 8) * Math.PI) * 0.3, 2.9), 1.3 + i * 0.03, 'pop'); }
  // 菜單立牌
  const tex = textCanvas(['MENU', 'Soup of the day', 'Pasta · Salad'], { w: 256, h: 320, bg: '#fff8e8', fg: '#5a3b28', border: '#c8694f', radius: 12 });
  const mp = panel(tex, 1.0, 1.25, 0.06); mp.position.set(-2.2, 0.95, 3.9); mp.rotation.x = -0.12;
  add(mp, 1.5, 'flip');
  for (const x of [-4.5, 4.5]) { const pot = new THREE.Group(); pot.add(cyl(0.5, 0.4, 0.7, '#b5523b', 0, 0, 0, 10)); const b = bush(Math.round(x), 0.8); b.position.y = 0.7; pot.add(b); add(pot, 1.45, 'pop'); pot.position.set(x, 0.25, 3.3); }
  return { group, parts, door: new THREE.Vector3(0, 0, 3.6), size: [11.5, 7.5], center: [0, -1.5], label: 'Restaurant' };
}

// ================= 科技公司 Bytewood Tech =================
export function buildTech() {
  const { group, parts, add } = maker();
  add(box(16, 0.25, 13, '#dfe3e6'), 0, 'unfold');
  // 三層樓，往上縮
  const floors = [[13, 3.4, 8, '#e8f1f4'], [12, 3.2, 7.4, '#dfeef3'], [10.5, 3.2, 6.6, '#d6e9f0']];
  let y = 0.25;
  floors.forEach(([w, h, d, c], i) => {
    add(box(w, h, d, c, 0, y, -2), 0.3 + i * 0.25);
    // 窗帶
    const nw = Math.floor(w / 1.6);
    for (let k = 0; k < nw; k++) {
      const gl = box(1.1, h * 0.55, 0.1, windowMat('#9fd0e6', '#fff0b0'), -w / 2 + 0.95 + k * ((w - 1.9) / (nw - 1)), y + h * 0.25, -2 + d / 2 + 0.02);
      add(gl, 0.6 + i * 0.25 + k * 0.02, 'pop');
    }
    add(box(w + 0.2, 0.18, d + 0.2, '#33475b', 0, y + h - 0.05, -2), 0.5 + i * 0.25, 'unfold');
    y += h;
  });
  // 屋頂天線與招牌
  const sign = add(signBoard('Bytewood Tech', '樹位科技', { w: 6, h: 1.3, color: '#6c7ae0', bg: '#ffffff' }), 1.3, 'flip'); sign.position.set(0, y + 0.2, -0.2);
  add(cyl(0.06, 0.06, 2.4, '#888', 4.2, y, -4, 6), 1.4);
  add(sphere(0.2, lampMat('#ff8a80'), 4.2, y + 2.45, -4), 1.5, 'pop');
  // 入口雨遮與門
  add(box(5, 0.25, 2.4, '#33475b', 0, 3.0, 2.9), 1.0, 'unfold');
  for (const x of [-2.3, 2.3]) add(cyl(0.09, 0.09, 3, '#33475b', x, 0.25, 3.9, 8), 1.05);
  const d = add(door(2.6, 2.6, '#a8dcf2'), 1.05, 'flip'); d.position.set(0, 1.55, 2.05);
  // 腳踏車架與植栽
  for (let i = 0; i < 3; i++) { const b = add(bush(i + 3, 0.9), 1.2 + i * 0.05, 'pop'); b.position.set(-6 + i * 1.6, 0.25, 4.6); }
  const t = add(tree(9, 0.85), 1.3, 'pop'); t.position.set(6.2, 0.25, 4);
  return { group, parts, door: new THREE.Vector3(0, 0, 4.6), size: [13.5, 8.6], center: [0, -2], label: 'Tech Company' };
}

// ================= 小鎮其他建築（第二階段開放，現在可點擊認識英文名稱） =================
export function buildSimpleShop({ en, zh, wall, roof, accent, w = 8, d = 6, h = 4, style = 'flat', extra }) {
  const { group, parts, add } = maker();
  add(box(w + 3, 0.25, d + 4, '#e9dcc3'), 0, 'unfold');
  add(box(w, h, d, wall, 0, 0.25, -1), 0.3);
  if (style === 'gable') { const r = add(gableRoof(w, d, 2.2, roof), 0.55, 'drop'); r.position.set(0, h + 0.25, -1); }
  else add(box(w + 0.4, 0.5, d + 0.4, roof, 0, h + 0.25, -1), 0.55, 'drop');
  const dd = add(door(1.3, 2.3, accent), 0.8, 'flip'); dd.position.set(0, 1.4, d / 2 - 1 + 0.03);
  for (const x of [-w / 3.2, w / 3.2]) { const wf = add(windowFrame(1.5, 1.4), 0.85, 'pop'); wf.position.set(x, 2.2, d / 2 - 1 + 0.03); }
  const sign = add(signBoard(en, zh, { w: Math.min(w - 0.6, 5.2), h: 1.05, color: accent }), 1.0, 'flip'); sign.position.set(0, h - 0.2, d / 2 - 1 + 0.12);
  if (extra) extra(add, group);
  return { group, parts, door: new THREE.Vector3(0, 0, d / 2 + 0.8), size: [w + 0.5, d + 0.5], center: [0, -1], label: en };
}

export function buildLibrary() {
  return buildSimpleShop({ en: 'Library', zh: '圖書館', wall: '#f1e6cf', roof: '#8a7f73', accent: '#9b7fd1', w: 10, d: 6.5, h: 4.4, style: 'gable', extra: (add) => {
    for (let i = 0; i < 4; i++) add(cyl(0.3, 0.3, 3.6, '#fffaf0', -3.6 + i * 2.4, 0.25, 2.6, 12), 1.1 + i * 0.05);
    add(box(10.4, 0.4, 1.2, '#fffaf0', 0, 3.85, 2.6), 1.3, 'drop');
    for (let i = 0; i < 3; i++) add(box(10 - i, 0.25, 1.2, '#e9dcc3', 0, i * 0.25, 3.6 + i * 0), 0.2 + i * 0.05, 'unfold');
  } });
}
export function buildPostOffice() {
  return buildSimpleShop({ en: 'Post Office', zh: '郵局', wall: '#fbe3d6', roof: '#c0504d', accent: '#c0504d', w: 8, d: 6, h: 4, extra: (add) => {
    const mb = new THREE.Group(); mb.add(cyl(0.45, 0.45, 1.5, '#c0504d', 0, 0, 0, 16)); mb.add(sphere(0.45, '#c0504d', 0, 1.5, 0)); mb.add(box(0.5, 0.08, 0.1, '#333', 0, 1.2, 0.43));
    add(mb, 1.2, 'pop'); mb.position.set(3.4, 0.25, 3.2);
  } });
}
export function buildBakery() {
  return buildSimpleShop({ en: 'Bakery', zh: '麵包店', wall: '#ffe3ea', roof: '#e89aa8', accent: '#d66f86', w: 7.5, d: 6, h: 3.8, style: 'gable', extra: (add) => {
    const aw = awning(7.5, 1.2, ['#e89aa8', '#fff6e6'], 8); add(aw, 1.1, 'unfold'); aw.position.set(0, 3.0, 2.05);
    const loaf = new THREE.Group(); loaf.add(mesh(new THREE.CapsuleGeometry(0.5, 1.2, 4, 10).rotateZ(Math.PI / 2), paperMat('#d9a05b'))); loaf.position.set(-2.6, 4.6, 0); add(loaf, 1.3, 'pop');
  } });
}
export function buildClothing() {
  return buildSimpleShop({ en: 'Clothing Store', zh: '服飾店', wall: '#e3f0fb', roof: '#4f9fcf', accent: '#4f9fcf', w: 8, d: 6, h: 4, extra: (add) => {
    const shirt = new THREE.Group(); shirt.add(box(0.9, 1.0, 0.1, '#ff9f43', 0, 0)); shirt.add(box(1.6, 0.35, 0.1, '#ff9f43', 0, 0.65)); add(shirt, 1.2, 'pop'); shirt.position.set(-2.5, 2.0, 2.1);
  } });
}

export function buildStation() {
  const { group, parts, add } = maker();
  add(box(18, 0.25, 9, '#e9dcc3'), 0, 'unfold');
  add(box(12, 4.2, 5.5, '#f3e9d2', 0, 0.25, -1.2), 0.3);
  const r = add(gableRoof(12.5, 5.5, 2.0, '#5b7a99'), 0.5, 'drop'); r.position.set(0, 4.45, -1.2);
  // 鐘塔
  add(box(2.2, 3.2, 2.2, '#f3e9d2', 0, 4.45, -1.2), 0.8);
  const clock = new THREE.Group(); clock.add(cyl(0.8, 0.8, 0.12, '#ffffff', 0, 0, 0, 24)); clock.children[0].rotation.x = Math.PI / 2;
  clock.add(box(0.06, 0.6, 0.05, '#333', 0, 0.0, 0.1)); clock.add(box(0.45, 0.06, 0.05, '#333', 0.18, 0.0, 0.1));
  add(clock, 1.0, 'pop'); clock.position.set(0, 6.3, -0.04);
  add(mesh(new THREE.ConeGeometry(1.7, 1.6, 4), paperMat('#5b7a99')), 0.95, 'drop').position.set(0, 8.4, -1.2);
  group.children[group.children.length - 1].rotation.y = Math.PI / 4;
  const d = add(door(1.8, 2.5, '#5b7a99'), 0.9, 'flip'); d.position.set(0, 1.5, 1.58);
  for (const x of [-4, 4]) { const w = add(windowFrame(1.6, 1.6), 0.95, 'pop'); w.position.set(x, 2.3, 1.58); }
  const sign = add(signBoard('Train Station', '火車站', { w: 4.6, h: 1.0, color: '#5b7a99' }), 1.1, 'flip'); sign.position.set(-3.2, 3.6, 1.7);
  sign.scale.setScalar(0.8);
  // 月台
  add(box(26, 0.6, 2.6, '#c9c2b3', 0, 0, -5.0), 0.4, 'unfold');
  for (let i = 0; i < 5; i++) add(cyl(0.08, 0.08, 2.4, '#5b7a99', -10 + i * 5, 0.6, -5.0, 6), 0.6 + i * 0.05);
  add(box(26, 0.15, 2.4, '#5b7a99', 0, 3.0, -5.0), 0.9, 'unfold');
  return { group, parts, door: new THREE.Vector3(0, 0, 3.4), size: [12.5, 6], center: [0, -1.2], label: 'Train Station' };
}

export function buildPark() {
  const { group, parts, add } = maker();
  add(box(36, 0.2, 17, '#a8d08d'), 0, 'unfold');
  // 小路
  add(box(34, 0.08, 1.6, '#e9dcc3', 0, 0.2, 0), 0.2, 'unfold');
  add(box(1.6, 0.08, 15, '#e9dcc3', 0, 0.2, 0), 0.25, 'unfold');
  // 噴水池
  const f = new THREE.Group();
  f.add(cyl(2.6, 2.8, 0.7, '#d8d2c4', 0, 0, 0, 28));
  f.add(cyl(2.3, 2.3, 0.05, '#7cc6e8', 0, 0.68, 0, 28));
  f.add(cyl(0.35, 0.5, 1.6, '#d8d2c4', 0, 0.6, 0, 12));
  f.add(cyl(1.0, 0.8, 0.3, '#d8d2c4', 0, 2.1, 0, 16));
  const water = mesh(new THREE.ConeGeometry(0.5, 1.4, 12, 1, true), new THREE.MeshStandardMaterial({ color: '#bfe7f7', transparent: true, opacity: 0.7, roughness: 0.2 }));
  water.position.y = 3.0; f.add(water);
  f.userData.water = water;
  add(f, 0.5, 'pop');
  group.userData.fountain = f;
  const sign = add(signBoard('Maple Park', '楓葉公園', { w: 3.6, h: 0.9, color: '#6fae5a' }), 0.6, 'flip'); sign.position.set(-4, 0.9, 7.2);
  const seats = [[-7, -2.2, 0], [7, -2.2, 0], [-7, 2.2, Math.PI], [7, 2.2, Math.PI]];
  seats.forEach(([x, z, r], i) => { const b = add(bench(), 0.7 + i * 0.05, 'pop'); b.position.set(x, 0.2, z); b.rotation.y = r; });
  let k = 0;
  for (const [x, z] of [[-15, -6], [-12, 5.5], [-16, 2], [13, -5.8], [15.5, 3.5], [11, 6], [-6, -6.5], [5, -6.8], [6.5, 6.4]]) { const t = add(tree(k + 11, 0.95 + (k % 3) * 0.12), 0.8 + k * 0.04, 'pop'); t.position.set(x, 0.2, z); k++; }
  for (const [x, z] of [[-10, -6.5], [9, 6.8], [-3, 6.5], [3, -6.4]]) { const fb = add(flowerBed(1.8, 1, k++), 1.0, 'pop'); fb.position.set(x, 0.2, z); }
  // 池塘
  const pond = extrude(blobShape(2.4, 12, 0.3, 4, 1.4, 1), 0.05, ['#7cc6e8', '#7cc6e8'].map((c) => paperMat(c)));
  pond.rotation.x = -Math.PI / 2; pond.position.set(12, 0.22, -1.2);
  add(pond, 0.4, 'unfold');
  return { group, parts, door: new THREE.Vector3(0, 0, 0), size: [0, 0], center: [0, 0], label: 'Park', open: true };
}
