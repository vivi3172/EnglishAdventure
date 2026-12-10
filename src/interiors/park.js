// Maple Park（戶外立體書頁）：池塘與鴨子、噴水池、樹、長椅、鞦韆、風箏、野餐墊、冰淇淋車、狗、公告欄
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere } from './base.js';
import { tree, bench } from '../world/buildings.js';

export const DOGS = {
  max: { en: 'a big brown dog with a red collar', zh: '戴紅色項圈的大棕狗', size: 1.25, color: '#8b5a2b', collar: '#e5574c', spots: null },
  coco: { en: 'a small white dog with a blue collar', zh: '戴藍色項圈的小白狗', size: 0.8, color: '#f7f3e8', collar: '#4f8fd0', spots: null },
  pepper: { en: 'a black and white dog with spots', zh: '有斑點的黑白狗', size: 1.0, color: '#f7f3e8', collar: '#ffc93c', spots: '#2b2b2b' },
};
// 三個可以藏狗的地點（介系詞任務）
export const SPOTS = {
  tree: { en: 'under the big tree', zh: '在大樹下', x: -7.2, z: -3.4 },
  fountain: { en: 'next to the fountain', zh: '在噴水池旁邊', x: 1.6, z: -1.2 },
  pond: { en: 'by the pond', zh: '在池塘邊', x: 6.4, z: 2.6 },
  bench: { en: 'behind the bench', zh: '在長椅後面', x: -2.8, z: -4.4 },
};

export function dogMesh(d) {
  const g = new THREE.Group(); const s = d.size;
  g.add(box(1.0 * s, 0.5 * s, 0.45 * s, d.color, 0, 0.4 * s, 0, { round: 0.12 }));
  g.add(box(0.45 * s, 0.42 * s, 0.4 * s, d.color, 0.55 * s, 0.75 * s, 0, { round: 0.1 }));
  g.add(box(0.22 * s, 0.16 * s, 0.22 * s, d.color, 0.82 * s, 0.78 * s, 0, { round: 0.05 }));
  g.add(sphere(0.05 * s, '#2b2b2b', 0.94 * s, 0.9 * s, 0));
  for (const z of [-0.12, 0.12]) { g.add(sphere(0.035 * s, '#2b2b2b', 0.72 * s, 1.0 * s, z * s)); g.add(box(0.1 * s, 0.22 * s, 0.08 * s, d.spots || d.color, 0.45 * s, 1.05 * s, z * 1.6 * s)); }
  for (const [x, z] of [[-0.35, -0.15], [-0.35, 0.15], [0.35, -0.15], [0.35, 0.15]]) g.add(box(0.12 * s, 0.4 * s, 0.12 * s, d.color, x * s, 0, z * s));
  const tail = box(0.08 * s, 0.35 * s, 0.08 * s, d.color, -0.55 * s, 0.6 * s, 0); tail.rotation.z = 0.6; g.add(tail);
  g.add(box(0.06 * s, 0.1 * s, 0.44 * s, d.collar, 0.4 * s, 0.85 * s, 0));
  if (d.spots) for (const [x, z] of [[-0.2, 0.2], [0.15, -0.2], [-0.3, -0.18]]) g.add(sphere(0.12 * s, d.spots, x * s, 0.62 * s, z * s));
  g.userData.tail = tail;
  return g;
}

export function buildPark() {
  const I = new Interior('park', { w: 24, d: 14, outdoor: true, floor: '#93c56e', bg: '#cfe9f5', cam: { dist: 25, pitch: 0.7, target: new THREE.Vector3(0, 1.2, 0), yawRange: 0.7 } });
  const Y = I.FLOOR;
  // 步道
  const path = box(24, 0.03, 2.0, '#e9d9b8', 0, Y, 0.6); I.add(path, 0.2, 'unfold');
  I.add(box(2.0, 0.03, 14, '#e9d9b8', 1.6, Y, 0), 0.25, 'unfold');
  // 圍籬
  for (let x = -11.5; x <= 11.5; x += 1) I.add(box(0.15, 0.8, 0.15, '#fffaf0', x, Y, -6.8), 0.3, 'rise');
  I.add(box(23.4, 0.1, 0.1, '#fffaf0', 0, Y + 0.6, -6.8), 0.35, 'rise');
  // 大樹
  const big = tree(3, 2.2); big.position.set(-7.6, Y, -4.6); I.add(big, 0.5, 'pop'); I.hot(big, 'big_tree', { word: 'tree' });
  for (const [x, z, s, k] of [[10.6, -5.4, 1.4, 1], [-11, 4.8, 1.3, 2], [9.8, 5.6, 1.2, 4], [-3.4, -6.0, 1.1, 5]]) { const t = tree(k, s); t.position.set(x, Y, z); I.add(t, 0.6, 'pop'); I.hot(t, 'tree' + k, { word: 'tree' }); }
  // 噴水池
  const fo = new THREE.Group(); fo.add(cyl(1.6, 1.7, 0.6, '#d8d0c4', 0, 0, 0, 24)); fo.add(cyl(1.4, 1.4, 0.05, new THREE.MeshStandardMaterial({ color: '#7fc8e8', roughness: 0.15 }), 0, 0.56, 0, 24));
  fo.add(cyl(0.2, 0.25, 1.4, '#d8d0c4', 0, 0.6, 0, 12)); fo.add(cyl(0.7, 0.5, 0.2, '#d8d0c4', 0, 2.0, 0, 16));
  const jet = new THREE.Group(); for (let k = 0; k < 6; k++) jet.add(sphere(0.08, new THREE.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.8 }), 0, 2.3, 0)); fo.add(jet);
  fo.position.set(1.6, Y, -2.6); I.add(fo, 0.6, 'rise'); I.hot(fo, 'fountain');
  // 池塘與鴨子
  const pond = mesh(new THREE.CylinderGeometry(3.0, 3.0, 0.08, 28), new THREE.MeshStandardMaterial({ color: '#6fb8d8', roughness: 0.2 })); pond.scale.z = 0.6; pond.position.set(7.8, Y + 0.02, 1.0);
  I.add(pond, 0.4, 'unfold'); I.hot(pond, 'pond');
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; I.root.add(sphere(0.25, '#bfb5a8', 7.8 + Math.cos(a) * 3.0, Y + 0.1, 1.0 + Math.sin(a) * 1.8)); }
  I.ducks = [];
  for (let k = 0; k < 3; k++) {
    const d = new THREE.Group(); d.add(box(0.5, 0.28, 0.3, k ? '#fffaf0' : '#ffc93c', 0, 0, 0, { round: 0.1 })); d.add(sphere(0.15, k ? '#fffaf0' : '#ffc93c', 0.22, 0.35, 0)); d.add(box(0.14, 0.06, 0.1, '#ff9a3c', 0.38, 0.32, 0));
    d.position.set(7.8, Y + 0.08, 1.0); I.root.add(d); I.ducks.push(d); I.hot(d, 'duck' + k, { word: 'duck' });
  }
  // 長椅
  for (const [x, z, ry] of [[-2.8, -3.2, 0], [5.0, -4.2, 0]]) { const b = bench(); b.scale.setScalar(1.3); b.position.set(x, Y, z); b.rotation.y = ry; I.add(b, 0.7, 'rise'); I.hot(b, 'bench' + x, { word: 'bench' }); }
  // 鞦韆
  const sw = new THREE.Group();
  for (const s of [-1, 1]) { const leg = box(0.12, 3.2, 0.12, '#e5574c', s * 1.6, 0, 0); leg.rotation.z = s * 0.12; sw.add(leg); }
  sw.add(box(3.6, 0.12, 0.12, '#e5574c', 0, 3.1, 0));
  const seat = new THREE.Group(); for (const s of [-0.35, 0.35]) seat.add(box(0.03, 2.2, 0.03, '#3b3f46', s, -2.2, 0)); seat.add(box(0.9, 0.08, 0.4, '#ffc93c', 0, -2.25, 0)); seat.position.y = 3.1; sw.add(seat);
  sw.position.set(-9.8, Y, 0.2); sw.rotation.y = Math.PI / 2; I.add(sw, 0.8, 'rise'); I.hot(sw, 'swing');
  I.swingSeat = seat;
  // 風箏
  const kite = new THREE.Group(); const kt = mesh(new THREE.CircleGeometry(0.6, 4), paperMat('#e86a9a')); kite.add(kt); kite.add(box(0.03, 1.2, 0.03, '#ffffff', 0, -1.4, 0));
  kite.position.set(-4, Y + 8, -3); I.add(kite, 1.4, 'pop'); I.hot(kite, 'kite'); I.kite = kite;
  // 野餐墊與籃子
  const blanket = new THREE.Group(); blanket.add(box(3.0, 0.05, 2.2, '#e5574c', 0, 0, 0));
  for (let k = -1; k <= 1; k++) { blanket.add(box(3.0, 0.06, 0.25, '#ffffff', 0, 0, k * 0.7)); blanket.add(box(0.25, 0.06, 2.2, '#ffffff', k * 1.0, 0, 0)); }
  blanket.position.set(-4.4, Y, 3.4); I.add(blanket, 0.6, 'unfold'); I.hot(blanket, 'blanket');
  const basket = new THREE.Group(); basket.add(box(1.0, 0.6, 0.7, '#c8925a', 0, 0, 0, { round: 0.08 })); const bh = mesh(new THREE.TorusGeometry(0.4, 0.04, 6, 12, Math.PI), paperMat('#8b6542')); bh.position.y = 0.6; basket.add(bh);
  basket.position.set(-8.0, Y, 4.6); I.add(basket, 0.9, 'pop'); I.hot(basket, 'basket');
  // 野餐食物（任務：放到野餐墊上）
  I.picnic = {};
  const food = { sandwiches: ['#f0d6a0', 'box'], apples: ['#e5574c', 'ball'], juice: ['#ff9a3c', 'bottle'], cookies: ['#d9a066', 'disc'] };
  I.setPicnic = () => {
    for (const p of Object.values(I.picnic)) I.root.remove(p.obj);
    I.picnic = {};
    Object.entries(food).forEach(([id, [c, shape]], i) => {
      const g = new THREE.Group();
      if (shape === 'box') { for (let k = 0; k < 2; k++) { const t = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.18, 3), paperMat(c)); t.position.set(k * 0.35, 0.09, 0); g.add(t); } }
      else if (shape === 'ball') { for (let k = 0; k < 3; k++) g.add(sphere(0.18, c, k * 0.3 - 0.3, 0.18, 0)); }
      else if (shape === 'bottle') { g.add(cyl(0.15, 0.15, 0.6, c, 0, 0, 0, 10)); g.add(cyl(0.07, 0.07, 0.15, '#ffffff', 0, 0.6, 0, 8)); }
      else { for (let k = 0; k < 3; k++) g.add(cyl(0.18, 0.18, 0.05, c, k * 0.25, k * 0.05, 0, 12)); }
      g.position.set(-9.0 + (i % 2) * 0.9, Y + 0.02, 3.2 + Math.floor(i / 2) * 0.8);
      I.root.add(g);
      const word = { sandwiches: 'sandwich', apples: 'apple', juice: 'juice', cookies: 'cookie' }[id];
      I.hot(g, 'food_' + id, { word });
      I.picnic[id] = { obj: g, placed: false };
    });
  };
  I.placeFood = (id) => {
    const p = I.picnic[id]; if (!p || p.placed) return Promise.resolve();
    p.placed = true; const n = Object.values(I.picnic).filter((x) => x.placed).length - 1;
    const from = p.obj.position.clone(), to = new THREE.Vector3(-5.2 + (n % 2) * 1.4, Y + 0.08, 2.9 + Math.floor(n / 2) * 0.9);
    return I.tween(0.5, (t) => { p.obj.position.lerpVectors(from, to, t); p.obj.position.y += Math.sin(t * Math.PI) * 1.0; });
  };
  I.setPicnic();
  // 冰淇淋車
  const cart = new THREE.Group(); cart.add(box(2.4, 1.5, 1.2, '#fff1f4', 0, 0.4, 0, { round: 0.1 }));
  for (const s of [-1, 1]) { const w = cyl(0.35, 0.35, 0.15, '#3b3f46', s * 0.8, 0.35, 0.65, 12); w.rotation.x = Math.PI / 2; w.position.set(s * 0.8, 0.35, 0.65); cart.add(w); }
  const um = mesh(new THREE.ConeGeometry(1.6, 0.8, 12), paperMat('#f6a6c1')); um.position.y = 3.6; cart.add(um); cart.add(cyl(0.04, 0.04, 1.8, '#fffaf0', 0, 1.9, 0, 6));
  for (let k = 0; k < 3; k++) cart.add(sphere(0.18, ['#f6a6c1', '#fff1c4', '#7a5236'][k], -0.6 + k * 0.6, 2.05, 0.2));
  cart.add(I.poster(['ICE CREAM', '1 scoop $2 · 2 scoops $3.50'], 2.0, 0.7, 0, 1.2, 0.62, { bg: '#fffaf0', fg: '#7a3b52', border: null }));
  cart.position.set(8.6, Y, -4.6); I.add(cart, 0.9, 'rise'); I.hot(cart, 'ice_cream');
  const cone = new THREE.Group(); const cn = mesh(new THREE.ConeGeometry(0.18, 0.5, 10), paperMat('#e0a96a')); cn.rotation.x = Math.PI; cn.position.y = 0.25; cone.add(cn); cone.add(sphere(0.2, '#f6a6c1', 0, 0.55, 0));
  cone.position.set(7.6, Y + 1.9, -3.9); I.add(cone, 1.2, 'pop'); I.hot(cone, 'cone');
  // 公告欄、垃圾桶、腳踏車、花圃
  const nb = new THREE.Group(); for (const s of [-1, 1]) nb.add(box(0.15, 3.0, 0.15, '#8b6542', s * 1.4, 0, 0)); nb.add(box(3.0, 2.0, 0.12, '#c8925a', 0, 1.2, 0));
  nb.add(I.poster(['THIS WEEKEND', 'Sat 10:00 Picnic Concert', 'Sat 3:00 Kite Day', 'Sun 9:00 Park Run (5 km)', 'Sun 2:00 Farmers Market'], 2.7, 1.7, 0, 2.2, 0.08, { bg: '#fffaf0', fg: '#3a3f46', border: null }));
  nb.position.set(-1.2, Y, -5.8); I.add(nb, 0.8, 'rise'); I.hot(nb, 'notice_board');
  const bin = new THREE.Group(); bin.add(cyl(0.4, 0.35, 1.1, '#4caf7a', 0, 0, 0, 12)); bin.add(cyl(0.42, 0.42, 0.08, '#2f6f4f', 0, 1.1, 0, 12));
  bin.position.set(3.8, Y, 4.6); I.add(bin, 0.9, 'pop'); I.hot(bin, 'trash_can');
  const bike = new THREE.Group(); for (const x of [-0.6, 0.6]) { const w = mesh(new THREE.TorusGeometry(0.4, 0.05, 6, 16), paperMat('#3b3f46')); w.position.set(x, 0.45, 0); bike.add(w); }
  const fr = box(1.2, 0.06, 0.06, '#4f9fcf', 0, 0.85, 0); bike.add(fr); bike.add(box(0.06, 0.5, 0.06, '#4f9fcf', -0.3, 0.6, 0)); bike.add(box(0.35, 0.06, 0.15, '#3b3f46', -0.3, 1.1, 0));
  bike.position.set(-0.8, Y, 4.8); I.add(bike, 0.9, 'pop'); I.hot(bike, 'bicycle');
  for (let k = 0; k < 8; k++) { const f = new THREE.Group(); f.add(cyl(0.03, 0.03, 0.5, '#4caf7a', 0, 0, 0, 4)); f.add(sphere(0.15, ['#e5574c', '#ffc93c', '#f6a6c1', '#9b7fd1'][k % 4], 0, 0.55, 0)); f.position.set(-11 + (k % 4) * 0.6, Y, -1.6 - Math.floor(k / 4) * 0.6); I.add(f, 1.0, 'pop'); I.hot(f, 'flower' + k, { word: 'flowers' }); }
  // 狗（迷路的狗任務會重新擺放）
  I.dogs = {};
  for (const [id, d] of Object.entries(DOGS)) { const m = dogMesh(d); I.root.add(m); I.dogs[id] = m; I.hot(m, 'dog_' + id, { word: 'dog' }); }
  I.placeDogs = (where) => { for (const [id, spot] of Object.entries(where)) { const S = SPOTS[spot]; const m = I.dogs[id]; m.visible = !!S; if (S) { m.position.set(S.x, Y, S.z); m.rotation.y = -0.4; } } };
  I.placeDogs({ max: 'tree', coco: 'pond', pepper: 'fountain' });
  I.npc('sam', -3.0, 1.8);
  I.npc('kate', 3.6, 2.6, { delay: 1.3 });
  I.npc('nina', 10.2, -3.4, { scale: 2.1, delay: 1.4 });
  I.hemi.intensity = 1.6;
  let t = 0;
  I.tick = (dt) => {
    t += dt;
    I.ducks.forEach((d, k) => { const a = t * 0.3 + k * 2.1; d.position.x = 7.8 + Math.cos(a) * 1.8; d.position.z = 1.0 + Math.sin(a) * 0.9; d.rotation.y = -a - Math.PI / 2; });
    jet.children.forEach((s, k) => { const p = ((t * 0.8 + k / 6) % 1); s.position.set(Math.cos(k) * p * 0.9, 2.3 + Math.sin(p * Math.PI) * 0.8, Math.sin(k) * p * 0.9); });
    kite.position.x = -4 + Math.sin(t * 0.5) * 1.5; kite.rotation.z = Math.sin(t * 0.8) * 0.3;
    seat.rotation.x = Math.sin(t * 1.4) * 0.3;
    for (const m of Object.values(I.dogs)) m.userData.tail.rotation.x = Math.sin(t * 9) * 0.5;
  };
  return I;
}
