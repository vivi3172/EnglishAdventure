// Golden Crust Bakery：烤箱、麵包展示櫃、三層麵包架（介系詞任務）、收銀台、蛋糕訂購單
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere, windowMat, lampMat } from './base.js';

export const BAKERY_ITEMS = {
  loaf: { en: 'loaf of bread', plural: 'loaves of bread', zh: '吐司', price: 3.5 },
  baguette: { en: 'baguette', plural: 'baguettes', zh: '法國長棍', price: 2.75 },
  croissant: { en: 'croissant', plural: 'croissants', zh: '可頌', price: 2.25 },
  bagel: { en: 'bagel', plural: 'bagels', zh: '貝果', price: 1.5 },
  cupcake: { en: 'cupcake', plural: 'cupcakes', zh: '杯子蛋糕', price: 2.5 },
  cookie: { en: 'cookie', plural: 'cookies', zh: '餅乾', price: 1.0 },
  pie: { en: 'slice of apple pie', plural: 'slices of apple pie', zh: '蘋果派（片）', price: 3.25 },
};

// 各種麵包點心的紙模型
export function bakeryMesh(kind, s = 1) {
  const g = new THREE.Group();
  if (kind === 'loaf') {
    const b = box(0.9 * s, 0.45 * s, 0.5 * s, '#c98a4b', 0, 0, 0, { round: 0.18 }); g.add(b);
    for (let k = -1; k <= 1; k++) g.add(box(0.06 * s, 0.03, 0.4 * s, '#e8c08a', k * 0.25 * s, 0.46 * s, 0));
  } else if (kind === 'baguette') {
    const b = cyl(0.13 * s, 0.13 * s, 1.3 * s, '#d39a55', 0, 0, 0, 10); b.rotation.z = Math.PI / 2; b.position.y = 0.13 * s; g.add(b);
    for (let k = -1; k <= 1; k++) g.add(box(0.2 * s, 0.03, 0.06 * s, '#f0cf98', k * 0.35 * s, 0.26 * s, 0));
  } else if (kind === 'croissant') {
    const c = mesh(new THREE.TorusGeometry(0.22 * s, 0.11 * s, 8, 12, Math.PI * 1.3), paperMat('#e0a96a')); c.rotation.x = -Math.PI / 2; c.position.y = 0.11 * s; g.add(c);
  } else if (kind === 'bagel') {
    const c = mesh(new THREE.TorusGeometry(0.2 * s, 0.1 * s, 8, 16), paperMat('#d9a066')); c.rotation.x = -Math.PI / 2; c.position.y = 0.1 * s; g.add(c);
  } else if (kind === 'cupcake') {
    g.add(cyl(0.16 * s, 0.12 * s, 0.22 * s, '#8fc2e8', 0, 0, 0, 10));
    const top = sphere(0.2 * s, '#f6a6c1', 0, 0.28 * s, 0); top.scale.y = 0.75; g.add(top);
    g.add(sphere(0.05 * s, '#e5574c', 0, 0.45 * s, 0));
  } else if (kind === 'cookie') {
    g.add(cyl(0.2 * s, 0.2 * s, 0.06 * s, '#d9a066', 0, 0, 0, 14));
    for (const [x, z] of [[0.06, 0.05], [-0.08, -0.02], [0.02, -0.09]]) g.add(sphere(0.03 * s, '#5a3b28', x * s, 0.06 * s, z * s));
  } else if (kind === 'pie') {
    g.add(cyl(0.45 * s, 0.4 * s, 0.18 * s, '#d39a55', 0, 0, 0, 18));
    g.add(cyl(0.4 * s, 0.4 * s, 0.03, '#c7563e', 0, 0.18 * s, 0, 18));
    for (let k = -1; k <= 1; k++) { g.add(box(0.75 * s, 0.03, 0.07 * s, '#f0cf98', 0, 0.2 * s, k * 0.2 * s)); g.add(box(0.07 * s, 0.03, 0.75 * s, '#f0cf98', k * 0.2 * s, 0.21 * s, 0)); }
  } else if (kind === 'birthday_cake') {
    g.add(cyl(0.55 * s, 0.55 * s, 0.4 * s, '#fff1f4', 0, 0, 0, 20));
    g.add(cyl(0.38 * s, 0.38 * s, 0.35 * s, '#f6a6c1', 0, 0.4 * s, 0, 20));
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.add(cyl(0.025, 0.025, 0.25 * s, ['#ffc93c', '#4f9fcf', '#4caf7a'][k % 3], Math.cos(a) * 0.25 * s, 0.75 * s, Math.sin(a) * 0.25 * s, 5)); }
  }
  return g;
}

export function buildBakery() {
  const I = new Interior('bakery', { w: 22, d: 12, h: 6.5, floor: '#d8b48a', wall: '#fbe9cf', bg: '#f3dcc0', cam: { dist: 22.5, pitch: 0.62, target: new THREE.Vector3(0, 1.8, 0), yawRange: 0.5 } });
  const Y = I.FLOOR;
  // 地板磁磚
  for (let x = -10; x <= 10; x += 2) for (let z = -5; z <= 5; z += 2) if ((x + z) % 4 === 0) I.root.add(box(1.95, 0.02, 1.95, '#e9cfa8', x, Y, z));
  // 牆上的價目表
  const prices = Object.entries(BAKERY_ITEMS).map(([, v]) => `${v.en.replace('slice of apple pie', 'apple pie (slice)').replace('loaf of bread', 'bread (loaf)')}   $${v.price.toFixed(2)}`);
  const board = I.poster(['GOLDEN CRUST · PRICES', ...prices], 5.2, 4.2, 6.2, Y + 4.0, -5.75, { bg: '#3a2a20', fg: '#ffe9b0', border: '#c8925a' });
  I.add(board, 0.6, 'flip'); I.hot(board, 'price_board', { word: 'price' });
  // 三層麵包架（背牆，左側）：top / middle / bottom，每層 left / middle / right
  const rack = F.shelf(7.2, 4.2, 1.2, '#b07a4a', 3);
  rack.position.set(-5.4, Y, -5.1); I.add(rack, 0.4, 'rise');
  I.hot(rack, 'rack', { word: 'shelf' });
  const ROWS = ['top', 'middle', 'bottom'], COLS = ['left', 'middle', 'right'];
  I.slots = {};
  ROWS.forEach((r, ri) => COLS.forEach((c, ci) => {
    const pad = box(2.1, 0.06, 1.0, '#f2dcc0', 0, 0, 0);
    pad.position.set(-5.4 + (ci - 1) * 2.35, Y + 0.12 + (2 - ri) * 1.37, -5.0);
    I.root.add(pad);
    const id = `slot_${r}_${c}`;
    I.slots[id] = { row: r, col: c, obj: pad, item: null };
    I.hot(pad, id, { word: null });
  }));
  const putOnSlot = (kind, id, instant) => {
    const S = I.slots[id]; if (!S) return;
    if (S.mesh) I.root.remove(S.mesh);
    const grp = new THREE.Group();
    const offs = kind === 'pie' || kind === 'baguette' ? [0] : [-0.55, 0, 0.55];
    for (const o of offs) { const m = bakeryMesh(kind, kind === 'pie' ? 0.9 : 1); m.position.x = o; grp.add(m); }
    grp.position.copy(S.obj.position); grp.position.y += 0.05;
    I.root.add(grp); S.mesh = grp; S.item = kind;
    grp.traverse((o) => { if (o.isMesh) o.userData.hot = id; });
    if (!instant) { grp.scale.setScalar(0.01); I.tween(0.4, (t) => grp.scale.setScalar(Math.max(0.01, t))); }
  };
  I.putOnSlot = putOnSlot;
  I.clearSlots = () => { for (const S of Object.values(I.slots)) { if (S.mesh) I.root.remove(S.mesh); S.mesh = null; S.item = null; } };
  I.resetShelf = () => { I.clearSlots(); putOnSlot('cookie', 'slot_top_left', true); putOnSlot('bagel', 'slot_middle_left', true); putOnSlot('loaf', 'slot_bottom_right', true); putOnSlot('croissant', 'slot_middle_right', true); };
  I.resetShelf();
  // 工作台與烤箱（右後方）
  const oven = new THREE.Group();
  oven.add(box(3.0, 3.2, 1.4, '#8a8f96', 0, 0, 0, { round: 0.1 }));
  const door = box(2.2, 1.3, 0.08, windowMat('#3a2a20'), 0, 1.2, 0.72); oven.add(door);
  const glow = new THREE.PointLight('#ff9a3c', 0, 6, 2); glow.position.set(0, 1.8, 1.2); oven.add(glow);
  oven.add(box(2.4, 0.15, 0.2, '#d8d8d8', 0, 2.65, 0.75));
  for (let k = 0; k < 3; k++) oven.add(cyl(0.12, 0.12, 0.08, '#3b3f46', -0.7 + k * 0.7, 2.9, 0.72, 10));
  oven.position.set(1.4, Y, -5.0); I.add(oven, 0.7, 'rise');
  I.bake = () => I.tween(1.6, (t, k) => { glow.intensity = Math.sin(k * Math.PI) * 6; });
  I.hot(oven, 'oven', { use: () => I.bake() });
  const work = F.table(3.2, 1.3, '#c8925a', 1.5); work.position.set(9.0, Y, -4.6); I.add(work, 0.75, 'rise'); I.hot(work, 'worktable', { word: 'table' });
  const flourSack = new THREE.Group(); flourSack.add(box(0.9, 1.1, 0.6, '#f3ead8', 0, 0, 0, { round: 0.2 })); flourSack.add(I.poster(['FLOUR'], 0.7, 0.3, 0, 0.6, 0.31, { bg: '#f3ead8', border: null }));
  flourSack.position.set(5.6, Y, -5.0); I.add(flourSack, 0.9, 'pop'); I.hot(flourSack, 'flour');
  // 工作台上的待上架點心（任務用）
  I.stage = {};
  I.setStage = (kinds) => {
    for (const [, s] of Object.entries(I.stage)) { I.root.remove(s.obj); I.hots.delete(s.id); }
    I.stage = {};
    kinds.forEach((kind, i) => {
      const tray = new THREE.Group(); tray.add(box(1.1, 0.06, 0.8, '#b0b8c0', 0, 0, 0));
      const m = bakeryMesh(kind, 0.8); m.position.y = 0.06; tray.add(m);
      tray.position.set(7.9 + i * 1.1, Y + 1.52, -4.6);
      I.root.add(tray);
      const id = 'stage_' + kind;
      I.hot(tray, id, { word: kind === 'pie' ? 'pie' : kind });
      I.stage[kind] = { id, obj: tray };
    });
  };
  I.takeStage = (kind) => { const s = I.stage[kind]; if (!s) return; I.root.remove(s.obj); I.hots.delete(s.id); delete I.stage[kind]; };
  // 前方玻璃展示櫃（可點擊各種麵包）
  I.add(box(11, 1.6, 1.5, '#a8794f', -2.5, Y, -0.6), 0.5, 'rise');
  I.add(box(11.2, 0.12, 1.6, '#efe6d6', -2.5, Y + 1.6, -0.6), 0.55, 'rise');
  const glass = box(11, 1.0, 1.4, new THREE.MeshStandardMaterial({ color: '#dff3fb', transparent: true, opacity: 0.28, roughness: 0.05 }), -2.5, Y + 1.72, -0.6);
  I.add(glass, 0.9, 'pop');
  I.hot(I.parts[I.parts.length - 3].obj, 'counter');
  const caseKinds = ['loaf', 'baguette', 'croissant', 'bagel', 'cupcake', 'cookie', 'pie'];
  I.caseItems = {};
  caseKinds.forEach((kind, i) => {
    const grp = new THREE.Group();
    grp.add(box(1.3, 0.05, 1.0, '#fffaf0', 0, 0, 0));
    const n = kind === 'pie' || kind === 'loaf' || kind === 'baguette' ? 1 : 3;
    for (let k = 0; k < n; k++) { const m = bakeryMesh(kind, 0.8); m.position.set(n === 1 ? 0 : -0.35 + k * 0.35, 0.05, k % 2 ? 0.15 : -0.1); grp.add(m); }
    const tag = I.poster([`$${BAKERY_ITEMS[kind].price.toFixed(2)}`], 0.75, 0.3, 0, 0.12, 0.52, { bg: '#fffaf0', border: null }); tag.rotation.x = -0.6; grp.add(tag);
    grp.position.set(-7.4 + i * 1.5, Y + 1.74, -0.6);
    I.add(grp, 1.0 + i * 0.05, 'pop');
    I.hot(grp, kind, { word: kind === 'pie' ? 'pie' : kind });
    I.caseItems[kind] = grp;
  });
  // 收銀台、紙袋、夾子與托盤
  const reg = new THREE.Group(); reg.add(box(1.1, 0.5, 0.9, '#3b3f46', 0, 0, 0)); const rs = box(0.9, 0.55, 0.08, '#7ff0ff', 0, 0.75, -0.15); rs.rotation.x = -0.4; reg.add(rs);
  reg.position.set(3.4, Y + 1.72, -0.6); I.add(reg, 1.0, 'pop'); I.hot(reg, 'cash_register');
  const bags = new THREE.Group(); for (let k = 0; k < 3; k++) bags.add(box(0.7, 0.9, 0.4, '#c9a36b', k * 0.15, 0, k * 0.05));
  bags.position.set(1.6, Y + 1.72, -0.9); I.add(bags, 1.05, 'pop'); I.hot(bags, 'paper_bag');
  const toolStand = new THREE.Group(); toolStand.add(box(1.6, 1.4, 1.0, '#efe6d6', 0, 0, 0));
  const tongs = new THREE.Group(); for (const s of [-1, 1]) { const a = box(0.06, 0.04, 0.9, '#b0b8c0', s * 0.06, 0, 0); a.rotation.y = s * 0.08; tongs.add(a); } tongs.position.set(-0.3, 1.45, 0); toolStand.add(tongs);
  const trayStack = new THREE.Group(); for (let k = 0; k < 4; k++) trayStack.add(box(0.8, 0.05, 0.6, '#b0b8c0', 0, k * 0.07, 0)); trayStack.position.set(0.4, 1.4, 0); toolStand.add(trayStack);
  toolStand.position.set(7.5, Y, 1.0); I.add(toolStand, 0.8, 'rise');
  I.hot(tongs, 'tongs'); I.hot(trayStack, 'tray');
  // 打包好的紙袋（交給玩家）
  I.handBag = (kinds) => {
    if (I.bagObj) I.root.remove(I.bagObj);
    const g = new THREE.Group(); g.add(box(0.9, 1.0, 0.5, '#c9a36b', 0, 0, 0));
    kinds.slice(0, 3).forEach((k, i) => { const m = bakeryMesh(k, 0.6); m.position.set(-0.25 + i * 0.25, 1.0, 0); g.add(m); });
    g.position.set(0.3, Y + 1.72, -0.3); I.root.add(g); I.bagObj = g;
    I.hot(g, 'your_bag', { word: 'paper_bag' });
    g.scale.setScalar(0.01); return I.tween(0.45, (t) => g.scale.setScalar(Math.max(0.01, t)));
  };
  // 蛋糕訂購區
  const cakeStand = new THREE.Group(); cakeStand.add(cyl(0.5, 0.6, 1.5, '#ffffff', 0, 0, 0, 16)); const bc = bakeryMesh('birthday_cake', 1); bc.position.y = 1.5; cakeStand.add(bc);
  cakeStand.position.set(-9.4, Y, 2.6); I.add(cakeStand, 1.1, 'pop'); I.hot(cakeStand, 'birthday_cake');
  const orderSign = I.poster(['🎂 Birthday cakes', 'Order 2 days ahead!', 'Chocolate · Strawberry · Lemon'], 2.6, 1.6, -9.4, Y + 3.3, 2.6, { bg: '#fff1f4', fg: '#7a3b52', border: '#f6a6c1' });
  orderSign.rotation.y = 0.4; I.add(orderSign, 1.2, 'flip'); I.hot(orderSign, 'order_sign', { word: 'birthday_cake' });
  // 座位、窗、植物、吊燈
  const t = F.roundTable(0.8, '#ffffff', 1.5); t.position.set(5.0, Y, 3.4); I.add(t, 0.8, 'rise'); I.hot(t, 'table_b', { word: 'table' });
  for (const s of [-1, 1]) { const c = F.chair('#f2b134'); c.position.set(5.0 + s * 1.3, Y, 3.4); c.rotation.y = -s * Math.PI / 2; I.add(c, 0.85, 'rise'); I.hot(c, 'chair_b' + s, { word: 'chair' }); }
  for (const z of [-2.2, 1.8]) I.add(box(0.1, 2.4, 2.6, windowMat('#cfeaf5'), 10.8, Y + 1.8, z), 0.7, 'pop');
  const p = F.plant(1.1); p.position.set(10, Y, 4.6); I.add(p, 1.1, 'pop'); I.hot(p, 'plant_b', { word: 'plant' });
  for (const x of [-6, -1, 4]) { const l = new THREE.Group(); l.add(cyl(0.02, 0.02, 1.4, '#333', 0, 0, 0, 4)); const sh = mesh(new THREE.ConeGeometry(0.45, 0.5, 12, 1, true), lampMat('#ffe2a8')); sh.position.y = -0.1; l.add(sh); l.position.set(x, Y + 5.0, -1); I.add(l, 1.2, 'drop'); }
  I.npc('ben', -2.5, -3.0);
  I.npc('customer4', 6.4, 2.0, { scale: 2.1, delay: 1.4 });
  I.warm.intensity = 9;
  return I;
}
