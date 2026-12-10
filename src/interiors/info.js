// Harbor City Tourist Information：桌上的立體城市模型（問路任務）、櫃台、行程簡介架、明信片架、紀念品、郵票
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere, windowMat, lampMat } from './base.js';

// 城市模型：Main Street 南北向（x=0），Harbor Road（z=1.0）與 Hill Street（z=-1.2）東西向。
// 「You are here」在 Main Street 南端（0, 2.2），面向北方（-z）。
export const LANDMARKS = {
  museum: { en: 'museum', zh: '博物館', word: 'museum', x: -2.4, z: 1.75, color: '#e8dcc4', dir: 'Go straight and turn left on Harbor Road. The museum is on your left, across from the bank.', dirZh: '直走，在 Harbor Road 左轉，博物館在你左手邊，在銀行對面。' },
  aquarium: { en: 'aquarium', zh: '水族館', word: 'aquarium_city', x: 2.4, z: 1.75, color: '#7fc8e8', dir: 'Go straight and turn right on Harbor Road. The aquarium is on your right.', dirZh: '直走，在 Harbor Road 右轉，水族館在你右手邊。' },
  park: { en: 'park', zh: '公園', word: 'park', x: 2.4, z: 0.2, color: '#8fc26a', dir: 'Turn right on Harbor Road. The park is on your left, across from the aquarium.', dirZh: '在 Harbor Road 右轉，公園在你左手邊，在水族館對面。' },
  bank: { en: 'bank', zh: '銀行', word: null, x: -2.4, z: 0.2, color: '#b0b8c0', dir: 'Turn left on Harbor Road. The bank is on your right.', dirZh: '在 Harbor Road 左轉，銀行在你右手邊。' },
  market: { en: 'market', zh: '老城市場', word: null, x: 2.4, z: -1.95, color: '#ffc93c', dir: 'Go straight past Harbor Road. Turn right on Hill Street. The market is on your left.', dirZh: '直走經過 Harbor Road，在 Hill Street 右轉，市場在你左手邊。' },
  pier: { en: 'ferry pier', zh: '渡輪碼頭', word: 'harbor', x: -2.4, z: -1.95, color: '#4f9fcf', dir: 'Go straight to Hill Street and turn left. The ferry pier is on your right.', dirZh: '直走到 Hill Street 左轉，渡輪碼頭在你右手邊。' },
  lighthouse: { en: 'lighthouse', zh: '燈塔', word: 'lighthouse', x: 0, z: -2.6, color: '#ffffff', dir: 'Go straight on Main Street all the way to the end. The lighthouse is by the sea.', dirZh: '沿著 Main Street 一直走到底，燈塔就在海邊。' },
};

export const TOURS = [
  { id: 'boat', en: 'Harbor Boat Tour', zh: '港灣遊船', time: '10:00 a.m.', len: '1 hour', price: 18, about: 'See the lighthouse and the city from the water.' },
  { id: 'walk', en: 'Old Town Walking Tour', zh: '老城區徒步導覽', time: '9:30 a.m.', len: '2 hours', price: 12, about: 'Learn the history of Harbor City with a local guide.' },
  { id: 'food', en: 'Night Market Food Tour', zh: '夜市美食之旅', time: '6:30 p.m.', len: '2.5 hours', price: 35, about: 'Taste 8 local dishes at the night market.' },
  { id: 'bus', en: 'City Bus Tour', zh: '城市巴士觀光', time: '1:00 p.m.', len: '3 hours', price: 25, about: 'Visit the museum, the aquarium, and the park.' },
];

function building(L) {
  const g = new THREE.Group();
  if (L === 'lighthouse') {
    g.add(cyl(0.22, 0.3, 1.4, '#ffffff', 0, 0, 0, 12)); for (let k = 0; k < 2; k++) g.add(cyl(0.25 - k * 0.03, 0.27 - k * 0.03, 0.18, '#e5574c', 0, 0.35 + k * 0.5, 0, 12));
    g.add(cyl(0.18, 0.18, 0.25, new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd27a', emissiveIntensity: 0.7 }), 0, 1.4, 0, 10)); g.add(mesh(new THREE.ConeGeometry(0.24, 0.3, 10), paperMat('#e5574c'))); g.children[g.children.length - 1].position.y = 1.8;
  } else if (L === 'park') {
    for (const [x, z] of [[-0.3, -0.2], [0.3, 0.1], [0, 0.3]]) { g.add(cyl(0.04, 0.05, 0.3, '#8b6542', x, 0, z, 5)); g.add(sphere(0.25, '#6fa659', x, 0.45, z)); }
  } else if (L === 'pier') {
    g.add(box(1.0, 0.1, 0.5, '#b07a4a', 0, 0, -0.3)); const boat = new THREE.Group(); boat.add(box(0.7, 0.2, 0.3, '#ffffff', 0, 0, 0, { round: 0.08 })); boat.add(box(0.3, 0.2, 0.25, '#4f9fcf', 0, 0.2, 0)); boat.position.set(0.2, 0, -0.6); g.add(boat);
  } else {
    const H = { museum: 0.8, aquarium: 0.6, bank: 0.9, market: 0.5 }[L] || 0.7;
    g.add(box(1.0, H, 0.8, LANDMARKS[L].color, 0, 0, 0));
    if (L === 'museum') { for (let k = 0; k < 4; k++) g.add(cyl(0.05, 0.05, H, '#ffffff', -0.36 + k * 0.24, 0, 0.42, 6)); g.add(mesh(new THREE.ConeGeometry(0.7, 0.3, 4), paperMat('#c8b89a'))); g.children[g.children.length - 1].position.y = H + 0.15; g.children[g.children.length - 1].rotation.y = Math.PI / 4; }
    if (L === 'aquarium') { const dome = sphere(0.4, '#4f9fcf', 0, H, 0); dome.scale.y = 0.6; g.add(dome); }
    if (L === 'market') { for (let k = 0; k < 3; k++) g.add(box(0.3, 0.05, 0.85, ['#e5574c', '#ffffff', '#e5574c'][k], -0.3 + k * 0.3, H, 0)); }
    if (L === 'bank') g.add(box(1.04, 0.12, 0.84, '#7a8088', 0, H, 0));
  }
  return g;
}

export function buildInfo() {
  const I = new Interior('info', { w: 24, d: 13, h: 7, floor: '#dfe6df', wall: '#eef4ef', bg: '#d9e9e2', cam: { dist: 23, pitch: 0.7, target: new THREE.Vector3(-1, 1.6, 0.5), yawRange: 0.5 } });
  const Y = I.FLOOR;
  const sign = I.poster(['i  TOURIST INFORMATION', 'Harbor City'], 6.0, 1.2, -1, Y + 5.4, -6.25, { bg: '#4caf7a', fg: '#fff', border: null }); I.add(sign, 0.6, 'flip'); I.hot(sign, 'info_sign', { word: 'tourist_info' });
  // 城市模型桌
  const tbl = F.table(8.4, 6.0, '#8b6542', 1.3); tbl.position.set(-3, Y, 1.0); I.add(tbl, 0.4, 'rise');
  const M = new THREE.Group(); M.position.set(-3, Y + 1.32, 1.0); I.root.add(M);
  M.add(box(8.2, 0.08, 5.8, '#a8d08a', 0, 0, 0));
  M.add(box(8.2, 0.09, 0.5, '#6fb8d8', 0, 0, -2.65)); // 海
  M.add(box(0.5, 0.1, 5.0, '#9aa1a8', 0, 0, 0.4)); // Main Street
  M.add(box(8.0, 0.1, 0.45, '#9aa1a8', 0, 0, 1.0)); // Harbor Road
  M.add(box(8.0, 0.1, 0.45, '#9aa1a8', 0, 0, -1.2)); // Hill Street
  const lab = (t, x, z, ry = 0) => { const p = I.poster([t], 1.5, 0.3, 0, 0, 0, { bg: '#ffffff', fg: '#2f3b4c', border: null }); p.rotation.x = -Math.PI / 2; p.rotation.z = ry; p.position.set(x, 0.12, z); M.add(p); };
  lab('Harbor Road', -3.2, 1.0); lab('Hill Street', 3.2, -1.2); lab('Main Street', 0, -0.1, Math.PI / 2);
  const here = new THREE.Group(); here.add(cyl(0.04, 0.04, 0.6, '#e5574c', 0, 0, 0, 6)); here.add(sphere(0.14, '#e5574c', 0, 0.65, 0)); here.add(I.poster(['YOU ARE HERE'], 1.2, 0.3, 0, 1.0, 0, { bg: '#e5574c', fg: '#fff', border: null }));
  here.position.set(0, 0.05, 2.4); M.add(here); I.hot(here, 'you_are_here', { word: 'map' });
  I.landmarks = {};
  for (const [id, L] of Object.entries(LANDMARKS)) {
    const b = building(id); b.position.set(L.x, 0.05, L.z); M.add(b); I.landmarks[id] = b;
    I.hot(b, 'lm_' + id, { word: L.word || 'map', label: L.en });
  }
  I.hot(M.children[0], 'city_model', { word: 'map' });
  I.mapGroup = M;
  // 櫃台（右）
  I.add(box(5.0, 1.8, 1.3, '#4c7a5c', 6.6, Y, -2.4), 0.45, 'rise');
  I.add(box(5.2, 0.12, 1.4, '#efe6d6', 6.6, Y + 1.8, -2.4), 0.5, 'rise');
  I.hot(I.parts[I.parts.length - 2].obj, 'info_desk', { word: 'counter' });
  const fmap = new THREE.Group(); fmap.add(box(0.8, 0.02, 0.6, '#fffaf0', 0, 0, 0)); for (let k = 0; k < 3; k++) fmap.add(box(0.7, 0.01, 0.04, '#9aa1a8', 0, 0.02, -0.2 + k * 0.2));
  fmap.position.set(5.4, Y + 1.93, -2.1); I.add(fmap, 1.0, 'pop'); I.hot(fmap, 'free_map', { word: 'map' });
  const comp = F.screen(1.2, 0.8, null); comp.userData.screen.material = new THREE.MeshBasicMaterial({ color: '#7ff0ff' }); comp.position.set(7.8, Y + 2.5, -2.6); I.add(comp, 1.0, 'pop'); I.hot(comp, 'computer_i', { word: 'computer' });
  // 行程簡介架
  const br = new THREE.Group(); br.add(box(2.4, 3.0, 0.5, '#8b6542', 0, 0, 0));
  TOURS.forEach((t, k) => br.add(box(0.5, 0.7, 0.04, ['#4f9fcf', '#c8925a', '#e5574c', '#ffc93c'][k], -0.85 + k * 0.57, 1.9, 0.27)));
  br.position.set(10.6, Y, 1.4); br.rotation.y = -Math.PI / 2; I.add(br, 0.7, 'rise'); I.hot(br, 'brochures', { word: 'brochure' });
  // 明信片旋轉架、郵票、紀念品
  const spin = new THREE.Group(); spin.add(cyl(0.05, 0.05, 2.6, '#7a8088', 0, 0, 0, 6)); const cards = new THREE.Group();
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const c = box(0.45, 0.32, 0.02, ['#4f9fcf', '#ffc93c', '#4caf7a', '#e86a9a'][k % 4], Math.cos(a) * 0.35, 1.6 + (k % 2) * 0.5, Math.sin(a) * 0.35); c.rotation.y = -a + Math.PI / 2; cards.add(c); }
  spin.add(cards); spin.position.set(5.6, Y, 3.4); I.add(spin, 0.8, 'rise'); I.hot(spin, 'postcards', { word: 'postcard' }); I.postcardRack = cards;
  const sv = F.table(2.4, 1.2, '#ffffff', 1.3); sv.position.set(8.6, Y, 3.6); I.add(sv, 0.6, 'rise');
  const magnet = box(0.4, 0.06, 0.3, '#e5574c', 7.9, Y + 1.32, 3.5); I.add(magnet, 0.9, 'pop'); I.hot(magnet, 'magnet', { word: 'souvenir' });
  const globe = new THREE.Group(); globe.add(cyl(0.2, 0.25, 0.15, '#8b6542', 0, 0, 0, 10)); globe.add(sphere(0.3, new THREE.MeshStandardMaterial({ color: '#dff3fb', transparent: true, opacity: 0.6 }), 0, 0.45, 0)); globe.add(sphere(0.12, '#ffffff', 0, 0.35, 0));
  globe.position.set(8.7, Y + 1.32, 3.6); I.add(globe, 0.95, 'pop'); I.hot(globe, 'snow_globe', { word: 'souvenir' });
  const stamps = new THREE.Group(); for (let k = 0; k < 3; k++) stamps.add(box(0.18, 0.02, 0.22, ['#4caf7a', '#e5574c', '#4f9fcf'][k], k * 0.22, 0, 0)); stamps.position.set(9.3, Y + 1.32, 3.6);
  I.add(stamps, 1.0, 'pop'); I.hot(stamps, 'stamps', { word: 'stamp' });
  const mailbox = new THREE.Group(); mailbox.add(box(0.9, 1.6, 0.7, '#e5574c', 0, 0, 0, { round: 0.12 })); mailbox.add(box(0.6, 0.08, 0.05, '#2b2b2b', 0, 1.2, 0.36));
  mailbox.position.set(11.2, Y, 4.8); I.add(mailbox, 0.8, 'rise'); I.hot(mailbox, 'mailbox');
  for (const z of [-2.5, 1.5]) I.add(box(0.1, 2.6, 2.6, windowMat('#bfe3f2'), -11.8, Y + 2.0, z), 0.7, 'pop');
  const wm = I.poster(['HARBOR CITY', '★ Lighthouse  ★ Museum', '★ Aquarium  ★ Old Town Market'], 3.6, 1.6, 2.6, Y + 3.6, -6.25, { bg: '#fffaf0', fg: '#2f6f9f', border: '#4caf7a' }); I.add(wm, 0.8, 'flip'); I.hot(wm, 'city_poster', { word: 'map' });
  for (const x of [-7, -2, 3, 8]) { const l = new THREE.Group(); l.add(cyl(0.02, 0.02, 1.2, '#333', 0, 0, 0, 4)); const s2 = mesh(new THREE.ConeGeometry(0.45, 0.5, 12, 1, true), lampMat('#fff0d0')); s2.position.y = -0.1; l.add(s2); l.position.set(x, Y + 5.6, 0.5); I.add(l, 1.2, 'drop'); }
  const p = F.plant(1.3); p.position.set(-11, Y, 5.2); I.add(p, 1.1, 'pop'); I.hot(p, 'plant_i', { word: 'plant' });
  I.npc('sophie', 6.6, -4.0);
  I.npc('customer3', 2.6, 4.2, { scale: 2.1, delay: 1.4 });
  I.warm.intensity = 6;
  return I;
}
