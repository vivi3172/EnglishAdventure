// FreshMart Supermarket：四條走道、貨架標示、冷藏區、結帳櫃台
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere, lampMat } from './base.js';

export const AISLES = [
  { n: 1, en: 'Fruit & Vegetables', zh: '蔬果', x: -9.2, items: ['apple', 'banana', 'orange', 'tomato', 'carrot', 'onion', 'lettuce'] },
  { n: 2, en: 'Bakery & Breakfast', zh: '麵包早餐', x: -3.05, items: ['bread', 'cereal', 'coffee_beans'] },
  { n: 3, en: 'Dairy & Eggs', zh: '乳製品與蛋', x: 3.05, items: ['milk', 'eggs', 'cheese', 'butter', 'yogurt'] },
  { n: 4, en: 'Drinks & Home', zh: '飲料與居家', x: 9.2, items: ['juice', 'water', 'rice', 'umbrella'] },
];
export const PRICES = { apple: 0.5, banana: 0.25, orange: 0.6, tomato: 0.4, carrot: 0.3, onion: 0.5, lettuce: 1.5, bread: 2.5, cereal: 3.5, coffee_beans: 7.0, milk: 2.0, eggs: 0.25, cheese: 4.0, butter: 3.0, yogurt: 1.25, juice: 3.0, water: 1.0, rice: 4.5, umbrella: 8.0 };
// 常見量詞
export const UNITS = {
  milk: ['a bottle of milk', 'bottles of milk'], bread: ['a loaf of bread', 'loaves of bread'], coffee_beans: ['a bag of coffee beans', 'bags of coffee beans'],
  rice: ['a bag of rice', 'bags of rice'], juice: ['a bottle of juice', 'bottles of juice'], water: ['a bottle of water', 'bottles of water'], cheese: ['a piece of cheese', 'pieces of cheese'],
  cereal: ['a box of cereal', 'boxes of cereal'], butter: ['a stick of butter', 'sticks of butter'], yogurt: ['a cup of yogurt', 'cups of yogurt'], lettuce: ['a head of lettuce', 'heads of lettuce'],
};

export function productMesh(id) {
  const g = new THREE.Group();
  const row = (fn, n = 5, dz = 0.4) => { for (let i = 0; i < n; i++) { const m = fn(i); m.position.z += -((n - 1) * dz) / 2 + i * dz; g.add(m); } };
  switch (id) {
    case 'apple': row((i) => sphere(0.2, i % 2 ? '#e53935' : '#c62828', 0, 0.2, 0)); break;
    case 'banana': row(() => { const b = mesh(new THREE.TorusGeometry(0.3, 0.08, 6, 10, Math.PI * 0.8), paperMat('#ffd54f')); b.rotation.set(0, Math.PI / 2, 2.2); b.position.y = 0.25; return b; }, 4, 0.5); break;
    case 'orange': row(() => sphere(0.21, '#ff9800', 0, 0.21, 0)); break;
    case 'tomato': row(() => { const t = new THREE.Group(); t.add(sphere(0.18, '#e53935', 0, 0.18, 0)); t.add(sphere(0.05, '#4caf50', 0, 0.36, 0)); return t; }); break;
    case 'carrot': row(() => { const c = mesh(new THREE.ConeGeometry(0.1, 0.7, 8), paperMat('#ff8f00')); c.rotation.z = Math.PI / 2; c.position.y = 0.12; return c; }, 6, 0.3); break;
    case 'onion': row(() => { const o = sphere(0.2, '#c9905a', 0, 0.2, 0); o.scale.y = 0.9; return o; }); break;
    case 'lettuce': row(() => { const l = sphere(0.3, '#8bc34a', 0, 0.28, 0, { seg: 8 }); l.scale.y = 0.8; return l; }, 3, 0.7); break;
    case 'bread': row(() => { const b = mesh(new THREE.CapsuleGeometry(0.2, 0.5, 4, 8), paperMat('#d9a05b')); b.rotation.x = Math.PI / 2; b.position.y = 0.22; return b; }, 3, 0.75); break;
    case 'cereal': row((i) => box(0.25, 0.8, 0.55, i % 2 ? '#ffc93c' : '#e5574c', 0, 0, 0), 3, 0.65); break;
    case 'coffee_beans': row(() => box(0.3, 0.65, 0.45, '#5d4037', 0, 0, 0, { round: 0.08 }), 4, 0.5); break;
    case 'milk': row(() => { const m = new THREE.Group(); m.add(cyl(0.15, 0.17, 0.6, '#ffffff', 0, 0, 0, 10)); m.add(cyl(0.08, 0.08, 0.15, '#4f9fcf', 0, 0.6, 0, 8)); return m; }); break;
    case 'eggs': row(() => { const e = new THREE.Group(); e.add(box(0.35, 0.2, 0.6, '#f2e0b0', 0, 0, 0)); for (let k = 0; k < 3; k++) e.add(sphere(0.09, '#ffffff', 0, 0.24, -0.18 + k * 0.18)); return e; }, 3, 0.7); break;
    case 'cheese': row(() => box(0.35, 0.3, 0.4, '#ffd54f', 0, 0, 0), 4, 0.5); break;
    case 'butter': row(() => box(0.3, 0.2, 0.45, '#fff176', 0, 0, 0), 4, 0.5); break;
    case 'yogurt': row(() => cyl(0.14, 0.12, 0.3, '#f8bbd0', 0, 0, 0, 10)); break;
    case 'juice': row((i) => { const m = new THREE.Group(); m.add(box(0.28, 0.75, 0.28, i % 2 ? '#ff9800' : '#8bc34a', 0, 0, 0)); m.add(cyl(0.06, 0.06, 0.1, '#fff', 0, 0.75, 0, 6)); return m; }); break;
    case 'water': row(() => { const m = new THREE.Group(); m.add(cyl(0.13, 0.13, 0.7, new THREE.MeshStandardMaterial({ color: '#bfe6f7', transparent: true, opacity: 0.8 }), 0, 0, 0, 10)); m.add(cyl(0.06, 0.06, 0.1, '#4f9fcf', 0, 0.7, 0, 6)); return m; }); break;
    case 'rice': row(() => box(0.3, 0.55, 0.5, '#fff8e1', 0, 0, 0, { round: 0.1 }), 3, 0.65); break;
    case 'umbrella': row((i) => cyl(0.1, 0.07, 0.9, ['#e5574c', '#4f9fcf', '#ffc93c'][i % 3], 0, 0, 0, 8), 4, 0.45); break;
  }
  return g;
}

export function buildMarket() {
  const I = new Interior('market', { w: 26, d: 16, h: 6.2, floor: '#e9ecef', wall: '#f6f1e7', bg: '#e6ecee', cam: { dist: 27, pitch: 0.92, target: new THREE.Vector3(0, 1.2, 0.5), yawRange: 0.45 } });
  const Y = I.FLOOR;
  for (let x = -12; x < 13; x += 2) for (let z = -7; z < 8; z += 2) if (((x + z) / 2) % 2 === 0) I.root.add(box(2, 0.02, 2, '#dde2e6', x + 1, Y, z + 1));
  I.slots = {};
  // 貨架：牆邊兩排＋中間三排（沿著前後方向擺放，走道一目了然）
  const shelfUnit = (x, sides, color) => {
    const g = new THREE.Group();
    g.add(box(1.6, 3.2, 9.2, color, 0, 0, 0));
    for (const s of sides) for (let l = 0; l < 3; l++) g.add(box(0.55, 0.1, 9.2, '#ffffff', s * 1.05, 0.25 + l * 1.05, 0));
    g.position.set(x, Y, -1.9);
    return g;
  };
  const units = [shelfUnit(-12.3, [1], '#4caf7a'), shelfUnit(-6.1, [-1, 1], '#4f9fcf'), shelfUnit(0, [-1, 1], '#ffc93c'), shelfUnit(6.1, [-1, 1], '#7fd1b0'), shelfUnit(12.3, [-1], '#e89aa8')];
  units.forEach((u, i) => { I.add(u, 0.3 + i * 0.1, 'rise'); I.hot(u, 'shelf' + i, { word: 'shelf' }); });
  // 商品：依走道放在兩側貨架上
  AISLES.forEach((A) => {
    const faces = [{ x: A.x - 2.1, dir: 1 }, { x: A.x + 2.1, dir: -1 }];
    A.items.forEach((id, i) => {
      const face = faces[i % 2];
      const k = Math.floor(i / 2);            // 第幾個位置
      const z = -5.6 + k * 2.5;
      const level = (i + k) % 2;              // 上層或下層
      const p = productMesh(id);
      p.position.set(face.x + face.dir * 0.08, Y + 0.35 + level * 1.05, z);
      I.add(p, 1.0 + i * 0.05, 'pop');
      I.hot(p, 'p_' + id, { word: id });
      I.slots[id] = { aisle: A.n, pos: p.position.clone() };
      const tag = I.poster([`$${PRICES[id].toFixed(2)}`], 0.9, 0.3, face.x + face.dir * 0.36, p.position.y - 0.08, z, { bg: '#fffaf0', border: null, ry: face.dir * Math.PI / 2 });
      I.root.add(tag);
    });
    // 吊掛的走道標示
    const sign = new THREE.Group();
    sign.add(I.poster([`AISLE ${A.n}`, A.en], 3.6, 1.3, 0, 0, 0, { bg: '#ffffff', border: ['#4caf7a', '#4f9fcf', '#ffc93c', '#e89aa8'][A.n - 1] }));
    sign.add(cyl(0.02, 0.02, 1.2, '#888', -1.4, 0.6, 0, 4)); sign.add(cyl(0.02, 0.02, 1.2, '#888', 1.4, 0.6, 0, 4));
    sign.position.set(A.x, Y + 4.6, -4.4);
    I.add(sign, 0.9, 'drop');
    I.hot(sign, 'aisle_' + A.n, { word: 'aisle' });
  });
  // 冷藏區的玻璃
  for (const x of [1.0, 5.1]) I.add(box(0.05, 3.1, 9.0, new THREE.MeshStandardMaterial({ color: '#dff3fb', transparent: true, opacity: 0.22 }), x, Y + 0.1, -1.9), 1.0, 'pop');
  // 特價標示
  const sale = I.poster(['SALE!', 'Apples: 2 for $0.80'], 2.6, 1.3, -9.2, Y + 0.65, 3.4, { bg: '#fff3a6', border: '#e5574c' });
  sale.rotation.x = -0.4; I.add(sale, 1.3, 'flip'); I.hot(sale, 'sale');
  // 結帳櫃台
  const co = new THREE.Group();
  co.add(box(5, 1.6, 1.6, '#c8925a', 0, 0, 0));
  co.add(box(3.6, 0.06, 1.4, '#333', -0.5, 1.6, 0));
  const reg = new THREE.Group(); reg.add(box(0.9, 0.5, 0.8, '#3b3f46', 0, 0, 0)); reg.add(box(0.8, 0.5, 0.08, '#7ff0ff', 0, 0.7, -0.1)); reg.position.set(1.9, 1.6, 0); co.add(reg);
  co.position.set(7.0, Y, 5.2);
  I.add(co, 0.8, 'rise'); I.hot(co, 'checkout');
  I.add(I.poster(['CHECKOUT'], 2.6, 0.6, 7.0, Y + 3.6, 5.2, { bg: '#4caf7a', fg: '#fff', border: null }), 1.0, 'drop');
  // 購物車
  const cart = new THREE.Group();
  cart.add(box(1.2, 0.8, 1.7, '#c9ced4', 0, 0.5, 0)); cart.add(box(1.2, 0.08, 0.08, '#8a9199', 0, 1.4, -0.95));
  for (const [x, z] of [[-0.5, -0.7], [0.5, -0.7], [-0.5, 0.7], [0.5, 0.7]]) cart.add(cyl(0.14, 0.14, 0.1, '#333', x, 0.1, z, 8));
  cart.position.set(-4.5, Y, 5.6); cart.rotation.y = 0.4;
  I.add(cart, 1.1, 'pop'); I.hot(cart, 'shopping_cart');
  I.cartItems = new THREE.Group(); cart.add(I.cartItems);
  I.addToCart = (id) => { const m = productMesh(id); m.scale.setScalar(0.4); const n = I.cartItems.children.length; m.position.set(-0.35 + (n % 3) * 0.35, 1.0 + Math.floor(n / 6) * 0.25, -0.45 + (Math.floor(n / 3) % 2) * 0.6); I.cartItems.add(m); };
  I.clearCart = () => { I.cartItems.clear(); };
  I.add(I.poster(['WELCOME to FreshMart'], 4.4, 0.8, -8, Y + 5.2, -7.75, { bg: '#fffaf0', border: '#4caf7a' }), 0.7, 'flip');
  for (const x of [-12, 12]) { const p = F.plant(1.1); p.position.set(x, Y, 6.8); I.add(p, 1.2, 'pop'); I.hot(p, 'plant' + x, { word: 'plant' }); }
  for (const x of [-8, 0, 8]) I.add(box(4, 0.15, 0.6, lampMat('#ffffff'), x, Y + 5.8, 0), 1.2, 'drop');
  I.npc('oliver', 7.0, 3.6);
  I.npc('customer3', -3.0, 1.4, { scale: 2.1, delay: 1.5 });
  return I;
}
