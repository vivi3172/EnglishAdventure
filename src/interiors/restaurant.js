// Sunny Table Restaurant：用餐區（桌號 1~4）、出餐台、廚房（爐子、砧板、食材、食譜）
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere, lampMat, windowMat } from './base.js';

export const RESTAURANT_MENU = [
  { id: 'soup', en: 'Tomato Soup', zh: '番茄湯', price: 5.5, desc: 'Fresh tomatoes, onion and basil. Served hot.', word: 'soup' },
  { id: 'salad', en: 'Green Salad', zh: '蔬菜沙拉', price: 6.0, desc: 'Lettuce, tomatoes, carrots and onions.', word: 'salad', hasOnion: true },
  { id: 'pasta', en: 'Pasta with Tomato Sauce', zh: '番茄醬汁義大利麵', price: 9.5, desc: 'Pasta, tomato sauce and cheese.', word: 'pasta' },
  { id: 'sandwich', en: 'Chicken Sandwich', zh: '雞肉三明治', price: 8.0, desc: 'Chicken, cheese and lettuce on toasted bread.', word: 'sandwich' },
  { id: 'omelet', en: 'Cheese Omelet', zh: '起司歐姆蛋', price: 7.5, desc: 'Eggs, milk, tomatoes and cheese.', word: 'omelet' },
  { id: 'dessert', en: 'Apple Pie', zh: '蘋果派', price: 4.5, desc: 'Our dessert of the day. Sweet and warm.', word: 'dessert' },
];
export const RESTAURANT_DRINKS = [
  { id: 'water', en: 'Water', zh: '水', price: 0 },
  { id: 'juice', en: 'Orange Juice', zh: '柳橙汁', price: 3.0 },
  { id: 'tea', en: 'Iced Tea', zh: '冰茶', price: 2.5 },
];

export function dishMesh(id) {
  const g = new THREE.Group();
  g.add(cyl(0.55, 0.45, 0.08, '#ffffff', 0, 0, 0, 20));
  switch (id) {
    case 'soup': g.add(cyl(0.42, 0.3, 0.35, '#ffffff', 0, 0.08, 0, 16)); g.add(cyl(0.38, 0.38, 0.03, '#e5574c', 0, 0.38, 0, 16)); break;
    case 'salad': for (let k = 0; k < 7; k++) g.add(sphere(0.13, k % 3 ? '#8bc34a' : '#e53935', Math.cos(k) * 0.25, 0.15, Math.sin(k) * 0.25)); break;
    case 'pasta': { const p = sphere(0.35, '#f2d16b', 0, 0.1, 0); p.scale.y = 0.45; g.add(p); g.add(sphere(0.18, '#e5574c', 0, 0.25, 0)); break; }
    case 'sandwich': g.add(box(0.6, 0.12, 0.5, '#e0a96a', 0, 0.08, 0)); g.add(box(0.62, 0.06, 0.52, '#8bc34a', 0, 0.2, 0)); g.add(box(0.6, 0.12, 0.5, '#e0a96a', 0, 0.26, 0)); break;
    case 'omelet': { const o = sphere(0.36, '#ffd54f', 0, 0.06, 0); o.scale.set(1.2, 0.35, 0.8); g.add(o); g.add(sphere(0.06, '#e53935', 0.1, 0.18, 0)); break; }
    case 'dessert': { const pie = cyl(0.3, 0.3, 0.2, '#d9a05b', 0, 0.08, 0, 3); pie.rotation.y = 0.5; g.add(pie); break; }
    case 'juice': g.children[0].visible = false; g.add(cyl(0.16, 0.13, 0.55, '#ff9800', 0, 0, 0, 12)); break;
    case 'water': g.children[0].visible = false; g.add(cyl(0.16, 0.13, 0.55, new THREE.MeshStandardMaterial({ color: '#cfeaf5', transparent: true, opacity: 0.75 }), 0, 0, 0, 12)); break;
    case 'tea': g.children[0].visible = false; g.add(cyl(0.16, 0.13, 0.55, '#b5651d', 0, 0, 0, 12)); break;
  }
  return g;
}

export function buildRestaurant() {
  const I = new Interior('restaurant', { w: 24, d: 13, h: 6.4, floor: '#b5835a', wall: '#f3e1c7', bg: '#ecd6bb', cam: { dist: 24, pitch: 0.72, target: new THREE.Vector3(0, 1.6, 0.3), yawRange: 0.5 } });
  const Y = I.FLOOR;
  for (let x = -11.5; x < 12; x += 1.2) I.root.add(box(0.05, 0.02, 13, '#9e7049', x, Y, 0));
  // 廚房地板
  I.add(box(8.2, 0.04, 13, '#e9ecef', 7.9, Y, 0), 0.1, 'unfold');
  for (let x = 4; x < 12; x += 1) for (let z = -6; z < 6.5; z += 1) if ((x + Math.round(z)) % 2 === 0) I.root.add(box(1, 0.03, 1, '#dfe3e6', x + 0.5, Y + 0.02, z + 0.5));
  // 牆上裝飾與窗
  for (const x of [-9, -4]) I.add(box(2.6, 2.2, 0.12, windowMat('#cfeaf5'), x, Y + 2.6, -6.3), 0.6, 'pop');
  I.add(I.poster(['Sunny Table', 'Good food · Good friends'], 4.2, 1.3, -6.5, Y + 4.7, -6.25, { bg: '#fff8e8', border: '#e0a92a' }), 0.7, 'flip');
  // 出餐台（隔開廚房）
  const pass = new THREE.Group();
  pass.add(box(1.4, 1.8, 8.5, '#c8694f', 0, 0, 0));
  pass.add(box(1.7, 0.14, 8.7, '#efe6d6', 0, 1.8, 0));
  pass.add(box(1.7, 0.2, 8.7, '#3b3f46', 0, 4.4, 0));
  for (const z of [-3, 0, 3]) { const l = mesh(new THREE.CylinderGeometry(0.15, 0.4, 0.4, 10), lampMat('#ffd9a0')); l.position.set(0, 4.1, z); pass.add(l); }
  pass.position.set(3.4, Y, -1.3);
  I.add(pass, 0.4, 'rise'); I.hot(pass, 'pass', { word: 'counter' });
  I.passSpot = (i) => new THREE.Vector3(3.4, Y + 1.95, -4.2 + i * 1.5);
  I.add(I.poster(['ORDER UP!'], 2.2, 0.5, 2.6, Y + 4.4, 3.1, { bg: '#fff3a6', border: null, ry: -Math.PI / 2 }), 1.0, 'flip');
  // 用餐區：4 張桌子
  I.tables = {};
  const pos = [[-9, -3.2], [-3.6, -3.2], [-9, 2.4], [-3.6, 2.4]];
  pos.forEach(([x, z], i) => {
    const n = i + 1;
    const t = F.table(2.6, 1.8, '#ffffff', 1.5);
    t.add(box(2.7, 0.05, 1.9, '#f7c8c2', 0, 1.5, 0));
    t.position.set(x, Y, z);
    I.add(t, 0.6 + i * 0.06, 'rise');
    const num = new THREE.Group(); num.add(I.poster([String(n)], 0.6, 0.6, 0, 0.35, 0, { bg: '#ffc93c', border: '#ffffff' })); num.position.set(x + 0.8, Y + 1.55, z - 0.5);
    I.add(num, 1.2, 'flip');
    for (const s of [-1, 1]) { const c = F.chair('#7a5236'); c.position.set(x + s * 1.75, Y, z); c.rotation.y = -s * Math.PI / 2; I.add(c, 0.7, 'rise'); I.hot(c, `rchair${n}${s}`, { word: 'chair' }); }
    I.hot(t, 'rtable_' + n, { word: 'table' });
    I.tables[n] = { x, z, top: new THREE.Vector3(x - 0.3, Y + 1.56, z + 0.2) };
  });
  // 擺好的餐具（第一桌）
  const setting = new THREE.Group();
  const plate = cyl(0.5, 0.4, 0.06, '#ffffff', 0, 0, 0, 18); setting.add(plate);
  const fork = box(0.08, 0.03, 0.8, '#b0b8c0', -0.7, 0, 0); setting.add(fork);
  const knife = box(0.1, 0.03, 0.85, '#b0b8c0', 0.7, 0, 0); setting.add(knife);
  const spoon = new THREE.Group(); spoon.add(box(0.06, 0.03, 0.6, '#b0b8c0', 0, 0, 0.15)); spoon.add(sphere(0.12, '#b0b8c0', 0, 0.02, -0.25)); spoon.children[1].scale.y = 0.3; spoon.position.x = 0.95; setting.add(spoon);
  const glass = cyl(0.15, 0.13, 0.45, new THREE.MeshStandardMaterial({ color: '#dff3fb', transparent: true, opacity: 0.7 }), 0.75, 0, -0.65, 12); setting.add(glass);
  setting.position.set(-3.6 + 0.2, Y + 1.56, -3.2 + 0.1);
  I.add(setting, 1.3, 'pop');
  I.hot(fork, 'fork'); I.hot(knife, 'knife'); I.hot(spoon, 'spoon'); I.hot(plate, 'plate'); I.hot(glass, 'glass');
  // 菜單立牌與帶位台
  const host = new THREE.Group(); host.add(box(1.4, 2.1, 1.0, '#7a5236', 0, 0, 0)); host.add(I.poster(['Please wait', 'to be seated'], 1.4, 0.8, 0, 2.6, 0.2, { bg: '#fffaf0', border: '#7a5236' }));
  const menuBook = new THREE.Group(); menuBook.add(box(0.9, 0.08, 1.2, '#3f5b4a', 0, 0, 0)); menuBook.add(I.poster(['MENU'], 0.8, 0.5, 0, 0.1, 0, { bg: '#3f5b4a', fg: '#ffd98a', border: null })); menuBook.children[1].rotation.x = -Math.PI / 2;
  menuBook.position.set(0, 2.12, 0); host.add(menuBook);
  host.position.set(0.2, Y, 4.6);
  I.add(host, 0.9, 'rise'); I.hot(menuBook, 'menu'); I.hot(host.children[0], 'host_stand', { word: 'reservation' });
  // 廚房
  I.add(box(7.6, 1.7, 1.4, '#dfe3e6', 7.9, Y, -5.6), 0.5, 'rise');
  I.add(box(7.8, 0.12, 1.5, '#b0b8c0', 7.9, Y + 1.7, -5.6), 0.55, 'rise');
  const stove = new THREE.Group(); stove.add(box(2.2, 0.1, 1.3, '#3b3f46', 0, 0, 0)); for (const x of [-0.55, 0.55]) stove.add(cyl(0.35, 0.35, 0.04, '#555', x, 0.1, 0, 14));
  const flame = cyl(0.3, 0.3, 0.03, new THREE.MeshBasicMaterial({ color: '#ff8a3d', transparent: true, opacity: 0 }), 0.55, 0.14, 0, 14); stove.add(flame);
  stove.position.set(10.0, Y + 1.82, -5.6); I.add(stove, 0.8, 'pop'); I.hot(stove, 'stove');
  const pan = new THREE.Group(); pan.add(cyl(0.5, 0.42, 0.15, '#2f3338', 0, 0, 0, 16)); pan.add(box(1.0, 0.06, 0.12, '#2f3338', 0.9, 0.08, 0));
  const panFood = sphere(0.36, '#ffd54f', 0, 0.12, 0); panFood.scale.set(1.1, 0.25, 0.9); panFood.visible = false; pan.add(panFood);
  pan.position.set(10.55, Y + 1.96, -5.6); I.add(pan, 0.95, 'pop'); I.hot(pan, 'frying_pan');
  const board = new THREE.Group(); board.add(box(1.6, 0.1, 1.0, '#d9a96a', 0, 0, 0, { round: 0.04 }));
  const knife2 = new THREE.Group(); knife2.add(box(0.7, 0.03, 0.14, '#cfd6dc', 0, 0, 0)); knife2.add(box(0.4, 0.06, 0.1, '#3b3f46', 0.55, 0, 0)); knife2.position.set(0.2, 0.12, 0.35); board.add(knife2);
  board.position.set(6.2, Y + 1.82, -5.5); I.add(board, 0.9, 'pop'); I.hot(board, 'cutting_board');
  const bowl = new THREE.Group(); bowl.add(cyl(0.5, 0.3, 0.4, '#ffffff', 0, 0, 0, 16)); const bowlFill = cyl(0.42, 0.42, 0.03, '#ffd54f', 0, 0.36, 0, 16); bowlFill.visible = false; bowl.add(bowlFill);
  bowl.position.set(8.2, Y + 1.82, -5.5); I.add(bowl, 1.0, 'pop'); I.hot(bowl, 'k_bowl', { word: 'bowl' });
  // 食材
  const ing = {};
  const mk = (id, obj, x, z = -5.4) => { obj.position.set(x, Y + 1.82, z); I.add(obj, 1.05, 'pop'); I.hot(obj, 'k_' + id, { word: id }); ing[id] = obj; };
  const tom = new THREE.Group(); for (let k = 0; k < 3; k++) tom.add(sphere(0.17, '#e53935', k * 0.32 - 0.32, 0.17, 0)); mk('tomato', tom, 5.0, -4.7);
  const eggs = new THREE.Group(); eggs.add(box(0.7, 0.15, 0.45, '#f2e0b0', 0, 0, 0)); for (let k = 0; k < 3; k++) eggs.add(sphere(0.1, '#fff', -0.2 + k * 0.2, 0.2, 0)); mk('eggs', eggs, 7.3, -4.7);
  const milk = new THREE.Group(); milk.add(box(0.35, 0.8, 0.35, '#ffffff', 0, 0, 0)); milk.add(box(0.36, 0.2, 0.36, '#4f9fcf', 0, 0.8, 0)); mk('milk', milk, 9.0, -5.0);
  const cheese = box(0.45, 0.25, 0.35, '#ffd54f', 0, 0, 0); mk('cheese', cheese, 8.4, -4.6);
  const onion = new THREE.Group(); onion.add(sphere(0.2, '#c9905a', 0, 0.2, 0)); onion.add(sphere(0.2, '#c9905a', 0.35, 0.2, 0.1)); mk('onion', onion, 4.8, -5.8);
  // 食譜
  const recipe = I.poster(['RECIPE: Cheese Omelet', '1 Cut the tomatoes', '2 Add two eggs', '3 Pour in the milk', '4 Add the cheese', '5 Mix everything together'], 3.6, 2.6, 7.9, Y + 4.0, -6.25, { bg: '#fffaf0', border: '#e5574c', align: 'left', pad: 36 });
  I.add(recipe, 0.9, 'flip'); I.hot(recipe, 'recipe');
  // 廚師動作
  I.kitchen = {
    chop: () => { const t0 = ing.tomato.position.clone(); return I.tween(0.9, (t, k) => { ing.tomato.position.lerpVectors(t0, new THREE.Vector3(6.0, Y + 1.92, -5.5), Math.min(1, k * 2)); knife2.position.y = 0.12 + Math.abs(Math.sin(k * 20)) * 0.25; if (k > 0.6) ing.tomato.children.forEach((c) => c.scale.set(1, 0.5, 1)); }); },
    toBowl: (id) => { const o = ing[id]; const p0 = o.position.clone(); const p1 = new THREE.Vector3(8.2, Y + 2.5, -5.5); return I.tween(0.7, (t) => { o.position.lerpVectors(p0, p1, t); o.scale.setScalar(1 - t * 0.7); }).then(() => { o.visible = false; bowlFill.visible = true; }); },
    tomatoToBowl: () => I.kitchen.toBowl('tomato'),
    mix: () => I.tween(1.0, (t, k) => { bowl.rotation.y = k * 12; bowlFill.material = paperMat('#f7c86a'); }),
    cook: () => { panFood.visible = true; return I.tween(1.2, (t) => { flame.material.opacity = Math.min(1, t * 3); bowlFill.visible = t < 0.3; panFood.scale.set(1.1 * t + 0.1, 0.25, 0.9 * t + 0.1); }); },
    reset: () => { Object.values(ing).forEach((o) => { o.visible = true; o.scale.setScalar(1); }); ing.tomato.position.set(5.0, Y + 1.82, -4.7); ing.tomato.children.forEach((c) => c.scale.set(1, 1, 1)); ing.eggs.position.set(7.3, Y + 1.82, -4.7); ing.milk.position.set(9.0, Y + 1.82, -5.0); ing.cheese.position.set(8.4, Y + 1.82, -4.6); bowlFill.visible = false; panFood.visible = false; flame.material.opacity = 0; },
  };
  // 送出的餐點
  I.dishes = [];
  I.putDish = (id, i) => { const d = dishMesh(id); d.position.copy(I.passSpot(i)); I.root.add(d); I.hot(d, 'dish_' + i, { word: RESTAURANT_MENU.find((m) => m.id === id)?.word || id }); I.dishes.push(d); d.scale.setScalar(0.01); I.tween(0.4, (t) => d.scale.setScalar(Math.max(0.01, t))); return d; };
  I.moveDish = (d, to) => { const p0 = d.position.clone(); return I.tween(0.6, (t, k) => { d.position.lerpVectors(p0, to, t); d.position.y += Math.sin(k * Math.PI) * 1.2; }); };
  I.clearDishes = () => { I.dishes.forEach((d) => I.root.remove(d)); [...I.hots.keys()].filter((k) => k.startsWith('dish_')).forEach((k) => I.hots.delete(k)); I.dishes = []; };
  for (const [x, z] of [[-11, 5.5], [1.5, -5.6]]) { const p = F.plant(1.2); p.position.set(x, Y, z); I.add(p, 1.1, 'pop'); }
  for (const x of [-9, -3.6]) for (const z of [-3.2, 2.4]) { const l = new THREE.Group(); l.add(cyl(0.02, 0.02, 1.2, '#333', 0, 0, 0, 4)); const s = sphere(0.3, lampMat('#ffe2a8'), 0, -0.1, 0); l.add(s); l.position.set(x, Y + 5.0, z); I.add(l, 1.2, 'drop'); }
  I.npc('grace', -0.6, 0.4);
  I.npc('marco', 7.6, -3.2);
  I.warm.intensity = 6;
  return I;
}
