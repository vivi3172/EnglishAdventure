// Morning Bean Café：櫃台、咖啡機、菜單黑板、蛋糕櫃、座位區
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere, panel, windowMat, lampMat, screenTexture } from './base.js';
import { canvasTex, roundRect, FONT_EN } from '../engine/paper.js';

export const CAFE_MENU = {
  drinks: [
    { id: 'americano', en: 'Americano', zh: '美式咖啡', price: [3.0, 3.5, 4.0] },
    { id: 'latte', en: 'Latte', zh: '拿鐵', price: [4.0, 4.5, 5.0] },
    { id: 'cappuccino', en: 'Cappuccino', zh: '卡布奇諾', price: [4.0, 4.5, 5.0] },
    { id: 'tea', en: 'Green Tea', zh: '綠茶', price: [2.5, 3.0, 3.5] },
    { id: 'hot_chocolate', en: 'Hot Chocolate', zh: '熱可可', price: [3.5, 4.0, 4.5] },
  ],
  extras: [
    { id: 'iced', en: 'Iced', zh: '冰的', price: 0.5 },
    { id: 'oat_milk', en: 'Oat milk', zh: '燕麥奶', price: 0.5 },
  ],
  food: [
    { id: 'cake', en: 'Chocolate Cake', zh: '巧克力蛋糕', price: 4.5 },
    { id: 'muffin', en: 'Blueberry Muffin', zh: '藍莓瑪芬', price: 3.0 },
    { id: 'croissant', en: 'Croissant', zh: '可頌', price: 3.5 },
  ],
};
export const SIZES = ['small', 'medium', 'large'];
export const money = (n) => '$' + n.toFixed(2);

function menuTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640;
  const g = c.getContext('2d');
  g.fillStyle = '#2f3b34'; roundRect(g, 0, 0, 1024, 640, 30); g.fill();
  g.strokeStyle = '#a87b4f'; g.lineWidth = 22; roundRect(g, 11, 11, 1002, 618, 26); g.stroke();
  g.fillStyle = '#ffd98a'; g.font = `900 54px ${FONT_EN}`; g.textAlign = 'center'; g.fillText('MENU', 512, 82);
  g.textAlign = 'left'; g.font = `800 30px ${FONT_EN}`; g.fillStyle = '#f7f3e8';
  g.fillText('DRINKS', 60, 140); g.textAlign = 'right'; g.fillText('S       M       L', 640, 140); g.textAlign = 'left';
  CAFE_MENU.drinks.forEach((d, i) => {
    const y = 192 + i * 56;
    g.font = `700 32px ${FONT_EN}`; g.fillStyle = '#ffffff'; g.fillText(d.en, 60, y);
    g.textAlign = 'right'; g.fillStyle = '#ffe9b0'; g.fillText(d.price.map((p) => p.toFixed(2)).join('   '), 640, y); g.textAlign = 'left';
  });
  g.font = `700 26px ${FONT_EN}`; g.fillStyle = '#bfe6c8';
  g.fillText('Iced +$0.50   ·   Oat milk +$0.50', 60, 500);
  g.fillStyle = '#ffd98a'; g.font = `800 30px ${FONT_EN}`; g.fillText('BAKERY', 700, 140);
  CAFE_MENU.food.forEach((f, i) => {
    const y = 192 + i * 56;
    g.font = `700 28px ${FONT_EN}`; g.fillStyle = '#ffffff'; g.fillText(f.en.replace('Blueberry ', ''), 700, y);
    g.textAlign = 'right'; g.fillStyle = '#ffe9b0'; g.fillText(f.price.toFixed(2), 980, y); g.textAlign = 'left';
  });
  g.fillStyle = '#f7f3e8'; g.font = 'italic 700 26px ' + FONT_EN; g.fillText('Order here · Pick up at the end of the counter ☕', 60, 590);
  return canvasTex(c);
}

export function cupMesh({ size = 'medium', iced = false, color }) {
  const s = { small: 0.8, medium: 1, large: 1.2 }[size];
  const g = new THREE.Group();
  const mat = iced ? new THREE.MeshStandardMaterial({ color: '#e8f4fb', transparent: true, opacity: 0.75, roughness: 0.2 }) : paperMat('#ffffff');
  g.add(cyl(0.3 * s, 0.22 * s, 0.85 * s, mat, 0, 0, 0, 16));
  g.add(cyl(0.27 * s, 0.2 * s, 0.6 * s, color || (iced ? '#c9a07a' : '#ffffff'), 0, 0.05, 0, 14));
  if (!iced) g.add(cyl(0.24 * s, 0.24 * s, 0.24 * s, '#7fb7a0', 0, 0.3 * s, 0, 14)); // 杯套
  g.add(cyl(0.32 * s, 0.32 * s, 0.08 * s, '#ffffff', 0, 0.85 * s, 0, 16));
  if (iced) { for (let k = 0; k < 3; k++) g.add(box(0.12, 0.12, 0.12, new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }), -0.1 + k * 0.1, 0.55 * s, 0)); g.add(cyl(0.03, 0.03, 0.8, '#4caf7a', 0.08, 0.7 * s, 0, 6)); }
  return g;
}

export function buildCafe() {
  const I = new Interior('cafe', { w: 22, d: 12, h: 6.5, floor: '#c9a27e', wall: '#f7e3c6', bg: '#efd9bd', cam: { dist: 22.5, pitch: 0.62, target: new THREE.Vector3(-1, 1.8, 0), yawRange: 0.5 } });
  const Y = I.FLOOR;
  // 地板木紋條
  for (let x = -10.5; x < 11; x += 1.5) I.root.add(box(0.05, 0.02, 12, '#b48a63', x, Y, 0));
  // 後牆磚與菜單
  for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) I.root.add(box(1.0, 0.4, 0.05, '#f0d3b0', -10 + k * 1.15 + (r % 2) * 0.5, Y + 0.6 + r * 0.55, -5.78));
  const menu = panel(menuTexture(), 7.6, 4.75, 0.15, '#a87b4f'); menu.position.set(-4.4, Y + 4.0, -5.75);
  I.add(menu, 0.6, 'flip'); I.hot(menu, 'menu');
  // 後檯與咖啡機
  I.add(box(11, 1.8, 1.3, '#7a5236', -4.5, Y, -5.0), 0.4, 'rise');
  I.add(box(11.2, 0.12, 1.4, '#efe6d6', -4.5, Y + 1.8, -5.0), 0.45, 'rise');
  const em = new THREE.Group();
  em.add(box(2.2, 1.4, 1.0, '#c0504d', 0, 0, 0, { round: 0.12 }));
  em.add(box(2.4, 0.2, 1.1, '#3b3f46', 0, 1.4, 0));
  for (const x of [-0.5, 0.5]) { em.add(cyl(0.12, 0.12, 0.3, '#b0b8c0', x, 0.45, 0.55, 8)); }
  const steam = new THREE.Group(); for (let k = 0; k < 4; k++) steam.add(sphere(0.12 + k * 0.03, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 }), 0.8, 1.7 + k * 0.3, 0.3));
  em.add(steam);
  em.position.set(-7, Y + 1.92, -5.0);
  I.add(em, 0.8, 'pop');
  I.brew = () => I.tween(2.0, (t, k) => { steam.children.forEach((s, i) => { s.material.opacity = Math.sin(k * Math.PI) * 0.75; s.position.y = 1.7 + i * 0.3 + (k * 2 % 1) * 0.5; }); });
  I.hot(em, 'espresso_machine', { use: () => I.brew() });
  const grinder = new THREE.Group(); grinder.add(box(0.6, 1.0, 0.6, '#3b3f46', 0, 0, 0)); grinder.add(mesh(new THREE.ConeGeometry(0.35, 0.6, 10).rotateX(Math.PI), paperMat('#c9a07a'))); grinder.children[1].position.y = 1.3;
  grinder.position.set(-4.8, Y + 1.92, -5.1); I.add(grinder, 0.9, 'pop'); I.hot(grinder, 'coffee_beans');
  // 茶罐、可可罐、燕麥奶、糖、冰塊
  const tin = (c, x, label) => { const t = new THREE.Group(); t.add(cyl(0.28, 0.28, 0.7, c, 0, 0, 0, 12)); t.add(I.poster([label], 0.5, 0.3, 0, 0.4, 0.29, { bg: '#fffaf0', border: null })); t.position.set(x, Y + 1.92, -5.2); return t; };
  const teaT = tin('#4caf7a', -3.2, 'TEA'); I.add(teaT, 0.95, 'pop'); I.hot(teaT, 'tea');
  const chocT = tin('#7a5236', -2.4, 'COCOA'); I.add(chocT, 1.0, 'pop'); I.hot(chocT, 'hot_chocolate');
  const oat = new THREE.Group(); oat.add(box(0.5, 0.9, 0.4, '#f2e0b0', 0, 0, 0)); oat.add(I.poster(['OAT'], 0.42, 0.3, 0, 0.55, 0.21, { bg: '#fff', border: null }));
  oat.position.set(-1.5, Y + 1.92, -5.1); I.add(oat, 1.05, 'pop'); I.hot(oat, 'oat_milk');
  const iceBin = new THREE.Group(); iceBin.add(box(1.0, 0.5, 0.8, '#b0b8c0', 0, 0, 0)); for (let k = 0; k < 5; k++) iceBin.add(box(0.18, 0.18, 0.18, new THREE.MeshStandardMaterial({ color: '#e8f8ff', transparent: true, opacity: 0.85 }), -0.3 + k * 0.15, 0.5, (k % 2) * 0.2 - 0.1));
  iceBin.position.set(-9.4, Y + 1.92, -5.0); I.add(iceBin, 1.1, 'pop'); I.hot(iceBin, 'ice');
  // 前櫃台
  I.add(box(12, 1.9, 1.4, '#a8794f', -4, Y, -0.8), 0.5, 'rise');
  I.add(box(12.2, 0.14, 1.6, '#efe6d6', -4, Y + 1.9, -0.8), 0.55, 'rise');
  for (let k = 0; k < 6; k++) I.root.add(box(1.7, 1.5, 0.05, '#946a44', -9 + k * 2, Y + 0.2, -0.08));
  I.hot(I.parts[I.parts.length - 2].obj, 'counter');
  const reg = new THREE.Group(); reg.add(box(1.1, 0.5, 0.9, '#3b3f46', 0, 0, 0)); const rs = box(0.9, 0.55, 0.08, '#7ff0ff', 0, 0.75, -0.15); rs.rotation.x = -0.4; reg.add(rs); reg.add(box(0.8, 0.15, 0.6, '#d8d8d8', 0, 0.5, 0.1));
  reg.position.set(-8.6, Y + 2.04, -0.8); I.add(reg, 1.0, 'pop'); I.hot(reg, 'cash_register');
  // 杯子（三種尺寸）
  ['small', 'medium', 'large'].forEach((sz, i) => {
    const stack = new THREE.Group();
    for (let k = 0; k < 3; k++) { const c = cupMesh({ size: sz }); c.position.y = k * 0.25; stack.add(c); }
    stack.position.set(-6.6 + i * 0.9, Y + 2.04, -0.7);
    I.add(stack, 1.05 + i * 0.05, 'pop'); I.hot(stack, 'cup_' + sz, { word: sz });
  });
  I.add(I.poster(['S  M  L'], 2.6, 0.45, -5.7, Y + 2.3, -0.0, { bg: '#fffaf0', border: null }), 1.2, 'flip');
  // 蛋糕櫃
  const caseG = new THREE.Group();
  caseG.add(box(3.4, 0.2, 1.3, '#efe6d6', 0, 0, 0));
  caseG.add(box(3.4, 1.5, 1.3, new THREE.MeshStandardMaterial({ color: '#dff3fb', transparent: true, opacity: 0.35, roughness: 0.05 }), 0, 0.2, 0));
  caseG.position.set(-2.2, Y + 2.04, -0.8); I.add(caseG, 1.0, 'pop');
  const cake = new THREE.Group(); cake.add(cyl(0.45, 0.45, 0.4, '#6b4226', 0, 0, 0, 16)); cake.add(cyl(0.46, 0.46, 0.08, '#ffffff', 0, 0.4, 0, 16)); cake.add(sphere(0.08, '#e5574c', 0, 0.55, 0));
  cake.position.set(-3.2, Y + 2.3, -0.8); I.add(cake, 1.2, 'pop'); I.hot(cake, 'cake');
  const muffin = new THREE.Group(); for (const x of [-0.2, 0.2]) { muffin.add(cyl(0.18, 0.14, 0.25, '#f2b134', x, 0, 0, 10)); const top = sphere(0.22, '#8b6ad1', x, 0.3, 0); top.scale.y = 0.7; muffin.add(top); }
  muffin.position.set(-2.2, Y + 2.3, -0.8); I.add(muffin, 1.25, 'pop'); I.hot(muffin, 'muffin');
  const crois = new THREE.Group(); const cr = mesh(new THREE.TorusGeometry(0.28, 0.14, 8, 12, Math.PI * 1.3), paperMat('#e0a96a')); cr.rotation.x = -Math.PI / 2; cr.position.y = 0.15; crois.add(cr);
  crois.position.set(-1.2, Y + 2.3, -0.8); I.add(crois, 1.3, 'pop'); I.hot(crois, 'croissant');
  // 取餐區
  I.add(I.poster(['PICK UP HERE'], 2.2, 0.5, 0.9, Y + 2.25, -0.05, { bg: '#4caf7a', fg: '#fff', border: null }), 1.25, 'flip');
  I.pickup = [];
  I.serve = (list) => {
    I.pickup.forEach((p) => { I.root.remove(p.obj); I.hots.delete(p.id); });
    I.pickup = list.map((d, i) => {
      const obj = cupMesh(d);
      const label = I.poster([d.label], 0.9, 0.35, 0, 0.45, 0.35, { bg: '#fffaf0', border: null });
      obj.add(label);
      obj.position.set(0.0 + i * 1.0, Y + 2.04, -0.85);
      I.root.add(obj);
      const id = 'pickup_' + i;
      I.hot(obj, id, { word: d.iced ? 'iced' : 'cup' });
      obj.scale.setScalar(0.01);
      I.tween(0.5, (t) => obj.scale.setScalar(Math.max(0.01, t)));
      return { id, obj, d };
    });
  };
  // 吸管與餐巾紙
  const station = new THREE.Group(); station.add(box(1.8, 1.5, 0.9, '#efe6d6', 0, 0, 0));
  const straws = new THREE.Group(); straws.add(cyl(0.18, 0.18, 0.5, '#ffffff', 0, 0, 0, 10)); for (let k = 0; k < 5; k++) straws.add(cyl(0.025, 0.025, 0.8, k % 2 ? '#4caf7a' : '#e5574c', -0.1 + k * 0.05, 0.1, 0, 5)); straws.position.set(-0.4, 1.5, 0);
  const naps = new THREE.Group(); naps.add(box(0.6, 0.35, 0.5, '#c8925a', 0, 0, 0)); naps.add(box(0.5, 0.1, 0.4, '#ffffff', 0, 0.35, 0)); naps.position.set(0.4, 1.5, 0);
  station.add(straws, naps); station.position.set(9.6, Y, -4.8);
  I.add(station, 0.9, 'rise'); I.hot(straws, 'straw'); I.hot(naps, 'napkin');
  // 座位區
  const seats = [[3.5, -3.2], [7.0, -1.0], [4.0, 2.6], [8.4, 3.2]];
  seats.forEach(([x, z], i) => {
    const t = F.roundTable(0.9, '#ffffff', 1.5); t.position.set(x, Y, z); I.add(t, 0.7 + i * 0.05, 'rise'); I.hot(t, 'table' + i, { word: 'table' });
    for (const s of [-1, 1]) { const c = F.chair(['#4caf7a', '#ffc93c'][i % 2]); c.position.set(x + s * 1.4, Y, z); c.rotation.y = -s * Math.PI / 2; I.add(c, 0.8 + i * 0.05, 'rise'); I.hot(c, `chair${i}${s}`, { word: 'chair' }); }
    if (i === 1) { const m = F.cup('#ffffff', 1.2); m.position.set(x, Y + 1.5, z); I.add(m, 1.3); }
  });
  // 窗與植物、吊燈
  for (const z of [-2.5, 1.5]) { const w = box(0.1, 2.4, 2.6, windowMat('#cfeaf5'), 10.8, Y + 1.8, z); I.add(w, 0.7, 'pop'); }
  for (const [x, z] of [[10, 4.6], [1.6, -5.0]]) { const p = F.plant(1.2); p.position.set(x, Y, z); I.add(p, 1.1, 'pop'); I.hot(p, 'plant' + x, { word: 'plant' }); }
  for (const x of [-7, -3, 3, 7]) { const l = new THREE.Group(); l.add(cyl(0.02, 0.02, 1.4, '#333', 0, 0, 0, 4)); const s = mesh(new THREE.ConeGeometry(0.45, 0.5, 12, 1, true), lampMat('#ffe2a8')); s.position.y = -0.1; l.add(s); l.position.set(x, Y + 5.0, x < 0 ? -2.5 : 0.5); I.add(l, 1.2, 'drop'); }
  // 人物
  I.npc('emma', -4.4, -3.0);
  I.npc('customer1', 3.5 + 1.4, -3.2, { scale: 2.1, delay: 1.4 });
  I.npc('customer2', 4.0 - 1.4, 2.6, { scale: 2.1, delay: 1.5 });
  I.warm.intensity = 8;
  return I;
}
