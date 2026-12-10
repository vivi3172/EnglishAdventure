// Thread & Co. 服飾店：衣架上的 T 恤／外套／雨衣、傘架、鞋架、帽子圍巾、試衣間、鏡子、收銀台
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere, windowMat, lampMat } from './base.js';

export const COLORS = { red: '#e5574c', blue: '#4f8fd0', yellow: '#ffc93c', green: '#4caf7a', white: '#f7f3e8', black: '#3a3f46' };
export const CLOTHES = {
  t_shirt: { en: 'T-shirt', zh: 'T 恤', price: 15, colors: ['red', 'blue', 'green', 'white', 'black'] },
  jacket: { en: 'jacket', zh: '夾克', price: 45, colors: ['black', 'blue', 'green'] },
  raincoat: { en: 'raincoat', zh: '雨衣', price: 25, colors: ['yellow', 'blue', 'green'] },
  umbrella: { en: 'umbrella', zh: '雨傘', price: 12, colors: ['red', 'blue', 'yellow', 'black'] },
};

function garment(kind, color) {
  const c = COLORS[color] || color;
  const g = new THREE.Group();
  g.add(box(0.06, 0.06, 0.9, '#8b6542', 0, 1.62, 0)); // 衣架
  if (kind === 't_shirt') {
    g.add(box(0.12, 1.0, 0.95, c, 0, 0.55, 0));
    for (const s of [-1, 1]) { const sl = box(0.1, 0.35, 0.45, c, 0, 1.15, s * 0.6); sl.rotation.x = s * 0.7; g.add(sl); }
  } else if (kind === 'jacket') {
    g.add(box(0.14, 1.2, 1.0, c, 0, 0.35, 0));
    for (const s of [-1, 1]) g.add(box(0.12, 1.0, 0.25, c, 0, 0.45, s * 0.62));
    g.add(box(0.16, 1.1, 0.04, '#d8d8d8', 0, 0.42, 0));
  } else if (kind === 'raincoat') {
    g.add(box(0.14, 1.45, 1.0, c, 0, 0.1, 0));
    g.add(sphere(0.32, c, 0, 1.55, 0)); // 帽兜
    for (let k = 0; k < 3; k++) g.add(sphere(0.05, '#ffffff', 0.09, 1.2 - k * 0.35, 0));
  }
  return g;
}
function umbrellaMesh(color) {
  const g = new THREE.Group();
  g.add(cyl(0.03, 0.03, 1.6, '#3b3f46', 0, 0, 0, 6));
  const top = mesh(new THREE.ConeGeometry(0.22, 1.0, 8), paperMat(COLORS[color]));
  top.position.y = 1.35; g.add(top);
  const handle = mesh(new THREE.TorusGeometry(0.1, 0.03, 6, 10, Math.PI), paperMat('#3b3f46')); handle.rotation.z = Math.PI; handle.position.set(0.1, 0, 0); g.add(handle);
  return g;
}

export function buildClothing() {
  const I = new Interior('clothing', { w: 22, d: 12, h: 6.5, floor: '#e3d3c0', wall: '#f8eef0', bg: '#f1e2e6', cam: { dist: 22.5, pitch: 0.62, target: new THREE.Vector3(0, 1.8, 0), yawRange: 0.5 } });
  const Y = I.FLOOR;
  for (let x = -10.5; x < 11; x += 1.5) I.root.add(box(0.05, 0.02, 12, '#cdb9a2', x, Y, 0));
  // 招牌與告示
  const sale = I.poster(['SALE', '20% OFF', 'all jackets'], 2.6, 1.8, -1.2, Y + 4.3, -5.75, { bg: '#e5574c', fg: '#ffffff', border: null });
  I.add(sale, 0.6, 'flip'); I.hot(sale, 'sale_sign', { word: 'discount' });
  const policy = I.poster(['RETURNS & EXCHANGES', 'Within 30 days', 'with your receipt.', 'Items must be unworn.'], 2.8, 1.8, 2.0, Y + 4.3, -5.75, { bg: '#fffaf0', fg: '#3a3f46', border: '#c8925a' });
  I.add(policy, 0.65, 'flip'); I.hot(policy, 'policy_sign', { word: 'exchange' });
  // 衣架（左）：T 恤一排、外套一排
  const rail = (x, z, w) => { const g = new THREE.Group(); g.add(cyl(0.05, 0.05, w, '#b0b8c0', 0, 2.6, 0, 8)); g.children[0].rotation.x = Math.PI / 2; g.children[0].position.set(0, 2.6, 0);
    for (const s of [-1, 1]) g.add(cyl(0.05, 0.05, 2.6, '#b0b8c0', 0, 0, s * w / 2, 8)); g.position.set(x, Y, z); return g; };
  I.racks = {};
  const hang = (kind, x, z) => {
    const colors = CLOTHES[kind].colors;
    const w = colors.length * 1.05;
    I.add(rail(x, z, w + 0.4), 0.5, 'rise');
    colors.forEach((col, i) => {
      const gm = garment(kind, col);
      gm.position.set(x, Y + 0.95, z - w / 2 + 0.52 + i * 1.05);
      I.add(gm, 0.9 + i * 0.05, 'drop');
      I.hot(gm, `${kind}_${col}`, { word: kind });
      I.racks[`${kind}_${col}`] = gm;
    });
    const tag = I.poster([`${CLOTHES[kind].en.toUpperCase()}S  $${CLOTHES[kind].price}`], 2.4, 0.45, x, Y + 3.0, z, { bg: '#fffaf0', border: null }); tag.rotation.y = Math.PI / 2;
    I.add(tag, 1.1, 'flip');
  };
  hang('t_shirt', -8.6, -1.0);
  hang('jacket', -5.4, -2.6);
  hang('raincoat', -5.4, 2.6);
  // 傘架
  const stand = new THREE.Group(); stand.add(cyl(0.7, 0.6, 1.0, '#8b6542', 0, 0, 0, 14));
  stand.position.set(-1.6, Y, 3.6); I.add(stand, 0.7, 'rise');
  CLOTHES.umbrella.colors.forEach((col, i) => {
    const u = umbrellaMesh(col); const a = i / 4 * Math.PI * 2;
    u.position.set(-1.6 + Math.cos(a) * 0.3, Y + 0.6, 3.6 + Math.sin(a) * 0.3); u.rotation.set(Math.sin(a) * 0.15, 0, Math.cos(a) * 0.15);
    I.add(u, 1.0 + i * 0.05, 'rise'); I.hot(u, `umbrella_${col}`, { word: 'umbrella' });
    I.racks[`umbrella_${col}`] = u;
  });
  I.add(I.poster(['UMBRELLAS $12'], 1.8, 0.4, -1.6, Y + 2.7, 3.6, { bg: '#fffaf0', border: null }), 1.2, 'flip');
  // 帽子與圍巾展示桌
  const tbl = F.table(2.6, 1.4, '#ffffff', 1.3); tbl.position.set(-1.4, Y, -0.6); I.add(tbl, 0.6, 'rise');
  const hat = new THREE.Group(); hat.add(cyl(0.55, 0.55, 0.05, '#c9a36b', 0, 0, 0, 16)); hat.add(cyl(0.3, 0.33, 0.35, '#c9a36b', 0, 0.05, 0, 16)); hat.add(cyl(0.34, 0.34, 0.08, '#e5574c', 0, 0.08, 0, 16));
  hat.position.set(-2.1, Y + 1.32, -0.6); I.add(hat, 1.0, 'pop'); I.hot(hat, 'hat');
  const scarf = new THREE.Group(); for (let k = 0; k < 4; k++) scarf.add(box(0.9, 0.06, 0.35, k % 2 ? '#4caf7a' : '#ffffff', 0, k * 0.06, 0)); scarf.position.set(-0.8, Y + 1.32, -0.6);
  I.add(scarf, 1.05, 'pop'); I.hot(scarf, 'scarf');
  // 鞋架
  const shoeShelf = F.shelf(2.8, 2.2, 0.9, '#c8925a', 2); shoeShelf.position.set(3.6, Y, -5.2); I.add(shoeShelf, 0.5, 'rise');
  for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) {
    const sn = new THREE.Group(); for (const s of [-1, 1]) { sn.add(box(0.32, 0.25, 0.7, ['#ffffff', '#4f8fd0', '#e5574c', '#3a3f46'][r * 2 + k], s * 0.2, 0, 0, { round: 0.08 })); sn.add(box(0.33, 0.06, 0.72, '#f0f0f0', s * 0.2, 0, 0)); }
    sn.position.set(3.0 + k * 1.2, Y + 0.12 + r * 1.05, -5.1); I.add(sn, 0.9, 'pop'); I.hot(sn, `sneakers_${r}${k}`, { word: 'sneakers' });
  }
  const dressForm = new THREE.Group(); dressForm.add(cyl(0.05, 0.05, 1.2, '#3b3f46', 0, 0, 0, 6)); const dr = mesh(new THREE.CylinderGeometry(0.3, 0.8, 1.6, 10), paperMat('#9b7fd1')); dr.position.y = 1.9; dressForm.add(dr); dressForm.add(sphere(0.22, '#e8dcc4', 0, 2.9, 0));
  dressForm.position.set(6.4, Y, -4.6); I.add(dressForm, 1.0, 'rise'); I.hot(dressForm, 'dress');
  const jeans = new THREE.Group(); for (let k = 0; k < 3; k++) jeans.add(box(0.9, 0.12, 0.7, '#3f6f9f', 0, k * 0.13, 0)); jeans.position.set(-1.4, Y + 0.05, -0.6);
  I.root.add(jeans); I.hot(jeans, 'jeans');
  // 試衣間（右後）：拉簾可開關
  const fr = new THREE.Group();
  fr.add(box(2.6, 4.2, 0.12, '#e8dcc4', 0, 0, -1.2)); fr.add(box(0.12, 4.2, 2.4, '#e8dcc4', -1.25, 0, 0)); fr.add(box(0.12, 4.2, 2.4, '#e8dcc4', 1.25, 0, 0));
  fr.add(cyl(0.04, 0.04, 2.6, '#b0b8c0', 0, 4.2, 1.15, 6)); fr.children[3].rotation.z = Math.PI / 2; fr.children[3].position.set(0, 4.2, 1.15);
  const curtain = box(2.5, 3.9, 0.06, '#7a2e3a', 0, 0.3, 1.15); fr.add(curtain);
  fr.add(I.poster(['FITTING ROOM'], 2.0, 0.4, 0, 4.6, 1.2, { bg: '#3a3f46', fg: '#fff', border: null }));
  fr.position.set(8.8, Y, -3.6); I.add(fr, 0.6, 'rise');
  I.curtainOpen = false;
  I.toggleCurtain = (open = !I.curtainOpen) => { I.curtainOpen = open; const from = curtain.scale.x, to = open ? 0.25 : 1; return I.tween(0.5, (t) => { curtain.scale.x = from + (to - from) * t; curtain.position.x = (1 - curtain.scale.x) * 1.25 * 0.95; }); };
  I.hot(fr, 'fitting_room', { use: () => I.toggleCurtain() });
  const mirror = new THREE.Group(); mirror.add(box(1.4, 3.2, 0.1, '#c8925a', 0, 0, 0)); mirror.add(box(1.2, 3.0, 0.05, new THREE.MeshStandardMaterial({ color: '#dff3fb', metalness: 0.6, roughness: 0.1 }), 0, 0.1, 0.06));
  mirror.position.set(6.2, Y, -1.8); mirror.rotation.y = -0.5; I.add(mirror, 0.8, 'rise'); I.hot(mirror, 'mirror');
  // 收銀台（右前）
  I.add(box(4.2, 1.8, 1.3, '#c8925a', 7.6, Y, 2.4), 0.5, 'rise');
  I.add(box(4.4, 0.12, 1.4, '#ffffff', 7.6, Y + 1.8, 2.4), 0.55, 'rise');
  I.hot(I.parts[I.parts.length - 2].obj, 'counter_c', { word: 'counter' });
  const reg = new THREE.Group(); reg.add(box(1.0, 0.45, 0.8, '#3b3f46', 0, 0, 0)); const rs = box(0.8, 0.5, 0.08, '#7ff0ff', 0, 0.7, -0.15); rs.rotation.x = -0.4; reg.add(rs);
  reg.position.set(8.8, Y + 1.92, 2.4); I.add(reg, 1.0, 'pop'); I.hot(reg, 'cash_register');
  const shopBag = new THREE.Group(); shopBag.add(box(0.8, 0.9, 0.35, '#e86a9a', 0, 0, 0)); const hd = mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 10, Math.PI), paperMat('#3a3f46')); hd.position.y = 0.9; shopBag.add(hd);
  shopBag.position.set(6.6, Y + 1.92, 2.4); I.add(shopBag, 1.05, 'pop'); I.hot(shopBag, 'shop_bag', { word: 'bag' });
  // 放在櫃台上的商品（任務用）
  I.showOnCounter = (list) => {
    if (I.counterObjs) I.counterObjs.forEach((o) => I.root.remove(o));
    I.counterObjs = list.map(([kind, color], i) => {
      const o = kind === 'umbrella' ? umbrellaMesh(color) : garment(kind, color);
      if (kind === 'umbrella') { o.rotation.z = Math.PI / 2; o.position.set(6.6 + i * 1.0, Y + 2.1, 2.2); }
      else { o.rotation.z = Math.PI / 2; o.scale.setScalar(0.6); o.position.set(6.2 + i * 1.2, Y + 2.0, 2.6); }
      I.root.add(o); return o;
    });
  };
  for (const z of [-2.2, 1.8]) I.add(box(0.1, 2.4, 2.6, windowMat('#cfeaf5'), -10.8, Y + 1.8, z), 0.7, 'pop');
  const p = F.plant(1.2); p.position.set(10, Y, 4.8); I.add(p, 1.1, 'pop'); I.hot(p, 'plant_c', { word: 'plant' });
  for (const x of [-6, -1, 4, 8]) { const l = new THREE.Group(); l.add(cyl(0.02, 0.02, 1.2, '#333', 0, 0, 0, 4)); const sh = mesh(new THREE.ConeGeometry(0.4, 0.45, 12, 1, true), lampMat('#fff0d0')); sh.position.y = -0.1; l.add(sh); l.position.set(x, Y + 5.1, 0); I.add(l, 1.2, 'drop'); }
  I.npc('chloe', 7.6, 0.4);
  I.npc('customer2', -3.6, 0.8, { scale: 2.1, delay: 1.4 });
  I.warm.intensity = 7;
  return I;
}
