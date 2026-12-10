// Harbor City Airport 入境大廳：入境審查櫃台、行李轉盤（會轉動的行李箱）、遺失行李櫃台、歡迎看板
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere, windowMat, lampMat } from './base.js';
import { suitcaseMesh } from './airport.js';

// 轉盤上的行李：顏色、大小、吊牌、特徵
export const BAGS = [
  { id: 'bag_blue_y', color: '#4f8fd0', tag: '#ffc93c', s: 1.0, en: 'a blue suitcase with a yellow tag' },
  { id: 'bag_blue_r', color: '#4f8fd0', tag: '#e5574c', s: 1.0, en: 'a blue suitcase with a red tag' },
  { id: 'bag_red', color: '#e5574c', tag: '#ffffff', s: 1.15, en: 'a big red suitcase' },
  { id: 'bag_green', color: '#4caf7a', tag: '#ffc93c', s: 0.8, en: 'a small green suitcase with a yellow tag' },
  { id: 'bag_black', color: '#3a3f46', tag: '#7ff0ff', s: 1.1, en: 'a black suitcase with a light blue tag' },
  { id: 'bag_purple', color: '#9b7fd1', tag: null, s: 0.9, en: 'a purple suitcase' },
];

export function buildArrival() {
  const I = new Interior('arrival', { w: 26, d: 14, h: 7, floor: '#d9dde2', wall: '#eaf1f4', bg: '#d4e4ec', cam: { dist: 26, pitch: 0.64, target: new THREE.Vector3(0, 1.8, 0.5), yawRange: 0.5 } });
  const Y = I.FLOOR;
  for (let x = -12; x <= 12; x += 2) I.root.add(box(0.04, 0.02, 14, '#c6cbd1', x, Y, 0));
  const welcome = I.poster(['WELCOME TO HARBOR CITY', 'Arrivals · Immigration · Baggage Claim'], 7.0, 1.4, 0, Y + 5.4, -6.75, { bg: '#2f6f9f', fg: '#fff', border: null });
  I.add(welcome, 0.6, 'flip'); I.hot(welcome, 'welcome_sign', { word: 'arrival' });
  // 入境審查（左）
  const lane = (x) => { const g = new THREE.Group(); for (let k = 0; k < 4; k++) g.add(cyl(0.08, 0.1, 1.0, '#b0b8c0', 0, 0, k * 1.2, 8)); g.add(box(0.05, 0.12, 3.6, '#2f6f9f', 0, 0.85, 1.8)); g.position.set(x, Y, 0.6); return g; };
  I.add(lane(-10.6), 0.5, 'rise'); I.add(lane(-7.4), 0.5, 'rise');
  for (const [x, lab] of [[-10.6, 'VISITORS'], [-7.4, 'RESIDENTS']]) {
    const bth = new THREE.Group(); bth.add(box(2.2, 1.8, 1.4, '#5b6b78', 0, 0, 0)); bth.add(box(2.2, 1.6, 0.08, new THREE.MeshStandardMaterial({ color: '#dff3fb', transparent: true, opacity: 0.35 }), 0, 1.8, 0.66));
    bth.add(I.poster(['IMMIGRATION', lab], 2.2, 0.8, 0, 4.0, 0.0, { bg: '#1d2733', fg: '#ffc93c', border: null }));
    bth.position.set(x, Y, -2.2); I.add(bth, 0.6, 'rise'); I.hot(bth, 'booth_' + lab.toLowerCase(), { word: 'immigration' });
  }
  const stamp = new THREE.Group(); stamp.add(cyl(0.12, 0.15, 0.3, '#e5574c', 0, 0, 0, 10)); stamp.add(cyl(0.05, 0.05, 0.3, '#3b3f46', 0, 0.3, 0, 8));
  stamp.position.set(-11.2, Y + 1.82, -1.6); I.add(stamp, 1.0, 'pop'); I.hot(stamp, 'passport_stamp', { word: 'passport' });
  const pp = new THREE.Group(); pp.add(box(0.5, 0.06, 0.7, '#2f3b4c', 0, 0, 0)); pp.add(box(0.25, 0.01, 0.25, '#ffc93c', 0, 0.06, 0)); pp.position.set(-10.0, Y + 1.82, -1.5);
  I.add(pp, 1.05, 'pop'); I.hot(pp, 'passport'); I.passport = pp;
  I.stampPassport = () => I.tween(0.6, (t, k) => { stamp.position.y = Y + 1.82 + Math.sin(k * Math.PI) * 0.4; stamp.position.x = -11.2 + k * 1.2; });
  // 行李轉盤（中右）
  const car = new THREE.Group();
  const ring = mesh(new THREE.TorusGeometry(3.2, 0.6, 6, 40), paperMat('#7a8088')); ring.scale.y = 0.55; ring.rotation.x = -Math.PI / 2; ring.position.y = 0.7; car.add(ring);
  car.add(cyl(2.4, 2.4, 0.9, '#5b6b78', 0, 0, 0, 30));
  car.add(I.poster(['BAGGAGE CLAIM 3', 'MA 205 from Maple Airport'], 3.0, 0.8, 0, 3.6, -1.6, { bg: '#1d2733', fg: '#ffc93c', border: null })); car.add(box(0.1, 2.6, 0.1, '#4a5560', 0, 0.9, -1.6));
  car.scale.z = 0.62; car.position.set(4.0, Y, 0.8); I.add(car, 0.5, 'rise'); I.hot(car, 'carousel', { word: 'baggage_claim' });
  I.bags = {};
  I.carouselOn = true;
  I.setBags = (ids) => {
    for (const b of Object.values(I.bags)) I.root.remove(b.obj);
    I.bags = {};
    ids.forEach((id, i) => {
      const d = BAGS.find((b) => b.id === id); if (!d) return;
      const m = suitcaseMesh(d.color, d.tag, d.s * 0.85); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI / 2;
      I.root.add(m); I.bags[id] = { obj: m, a: (i / ids.length) * Math.PI * 2, taken: false };
      I.hot(m, id, { word: 'suitcase' });
    });
  };
  I.takeBag = (id) => { const b = I.bags[id]; if (!b) return Promise.resolve(); b.taken = true; const from = b.obj.position.clone(), to = new THREE.Vector3(9.4, Y, 4.6); return I.tween(0.7, (t) => { b.obj.position.lerpVectors(from, to, t); b.obj.position.y += Math.sin(t * Math.PI) * 1.2; if (t > 0.9) b.obj.rotation.set(0, 0, 0); }); };
  I.setBags(BAGS.map((b) => b.id));
  // 遺失行李櫃台（右後）
  const lf = new THREE.Group(); lf.add(box(3.6, 1.8, 1.3, '#8b6542', 0, 0, 0)); lf.add(box(3.8, 0.12, 1.4, '#efe6d6', 0, 1.8, 0));
  lf.add(I.poster(['BAGGAGE SERVICES', 'Lost & Delayed Bags'], 3.4, 0.9, 0, 4.0, -0.3, { bg: '#e5874c', fg: '#fff', border: null }));
  lf.position.set(10.0, Y, -3.4); I.add(lf, 0.6, 'rise'); I.hot(lf, 'baggage_services', { word: 'lost_and_found' });
  const form = box(0.7, 0.02, 0.9, '#ffffff', 9.4, Y + 1.93, -3.2); I.add(form, 1.0, 'pop'); I.hot(form, 'claim_form', { word: 'name_tag' });
  // 出口與計程車指示
  const exit = I.poster(['EXIT ➜', 'Taxis · Buses · City Center'], 3.6, 1.0, 12.9, Y + 3.6, 2.6, { bg: '#4caf7a', fg: '#fff', border: null, ry: -Math.PI / 2 }); I.add(exit, 0.8, 'flip'); I.hot(exit, 'exit_sign', { word: 'map' });
  const cartRow = new THREE.Group(); for (let k = 0; k < 3; k++) { const c = new THREE.Group(); c.add(box(1.0, 0.08, 1.4, '#b0b8c0', 0, 0.5, 0)); c.add(box(1.0, 1.2, 0.06, '#b0b8c0', 0, 0.5, -0.7)); for (const s of [-1, 1]) c.add(cyl(0.12, 0.12, 0.1, '#3b3f46', s * 0.4, 0, 0.5, 8)); c.position.z = k * 0.4; cartRow.add(c); }
  cartRow.position.set(-2.2, Y, 4.2); I.add(cartRow, 0.8, 'rise'); I.hot(cartRow, 'luggage_cart');
  for (const x of [-8, -2, 4, 10]) { const l = new THREE.Group(); l.add(cyl(0.02, 0.02, 0.8, '#333', 0, 0, 0, 4)); l.add(box(2.0, 0.15, 0.5, lampMat('#ffffff'), 0, -0.1, 0)); l.position.set(x, Y + 6.2, 1.5); I.add(l, 1.2, 'drop'); }
  const p = F.plant(1.4); p.position.set(-12, Y, 5.2); I.add(p, 1.1, 'pop'); I.hot(p, 'plant_ar', { word: 'plant' });
  I.npc('grant', -10.6, -3.6);
  I.npc('nina', 10.0, -4.8, { delay: 1.3 });
  I.npc('customer2', 0.6, 3.6, { scale: 2.1, delay: 1.4 });
  I.warm.intensity = 4;
  let t = 0;
  I.tick = (dt) => {
    if (I.carouselOn) t += dt * 0.25;
    for (const b of Object.values(I.bags)) {
      if (b.taken) continue;
      const a = b.a + t;
      b.obj.position.set(4.0 + Math.cos(a) * 3.2, Y + 1.05, 0.8 + Math.sin(a) * 3.2 * 0.62);
      b.obj.rotation.y = -a;
    }
  };
  return I;
}
