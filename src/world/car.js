// 小黃車（延續台灣大冒險的造型）與可解鎖裝飾
import * as THREE from 'three';
import { paperMat, mesh, box, cyl, sphere, RoundedBoxGeometry } from '../engine/paper.js';

export const CAR_COLORS = {
  yellow: { hex: '#ffc93c', en: 'yellow', zh: '黃色', price: 0 },
  mint: { hex: '#7fd1b0', en: 'mint green', zh: '薄荷綠', price: 40 },
  sky: { hex: '#7db9e8', en: 'sky blue', zh: '天空藍', price: 40 },
  coral: { hex: '#ff8a7a', en: 'coral', zh: '珊瑚紅', price: 40 },
  lavender: { hex: '#b9a3e3', en: 'lavender', zh: '薰衣草紫', price: 40 },
};
export const CAR_DECOR = {
  roofbox: { en: 'roof box', zh: '車頂行李箱', icon: '🧳', price: 30 },
  flag: { en: 'little flag', zh: '小旗子', icon: '🚩', price: 15 },
  stickers: { en: 'star stickers', zh: '星星貼紙', icon: '⭐', price: 15 },
  antenna: { en: 'buddy antenna', zh: '機器人天線', icon: '📡', price: 20 },
  surfboard: { en: 'surfboard', zh: '衝浪板', icon: '🏄', price: 35 },
  travel_stickers: { en: 'travel stickers', zh: '旅行貼紙', icon: '🌍', price: 20 },
};

export function buildCar() {
  const car = new THREE.Group();
  const body = new THREE.Group();
  car.add(body);
  const paint = new THREE.MeshStandardMaterial({ color: '#ffc93c', roughness: 0.9, map: paperMat('#ffffff').map });
  const cream = paperMat('#fff1b8');
  const glass = new THREE.MeshStandardMaterial({ color: '#a8dcf2', roughness: 0.3, metalness: 0.1 });
  const lower = mesh(new RoundedBoxGeometry(1.4, 0.6, 2.4, 3, 0.22), paint); lower.position.y = 0.58; body.add(lower);
  const cabin = mesh(new RoundedBoxGeometry(1.22, 0.6, 1.4, 3, 0.24), cream); cabin.position.set(0, 1.1, -0.18); body.add(cabin);
  const stripe = mesh(new RoundedBoxGeometry(1.24, 0.1, 1.2, 2, 0.04), paint); stripe.position.set(0, 1.42, -0.18); body.add(stripe);
  const ws = mesh(new THREE.BoxGeometry(1.0, 0.38, 0.05), glass, { cast: false }); ws.position.set(0, 1.14, 0.53); ws.rotation.x = -0.25; body.add(ws);
  const rw = ws.clone(); rw.position.z = -0.89; rw.rotation.x = 0.25; body.add(rw);
  for (const sx of [-1, 1]) for (const z of [0.12, -0.5]) { const w = mesh(new THREE.BoxGeometry(0.05, 0.34, 0.5), glass, { cast: false }); w.position.set(sx * 0.615, 1.14, z); body.add(w); }
  for (const sx of [-1, 1]) {
    const hl = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 14).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#fffbe8', emissive: '#fff2b0', emissiveIntensity: 0.5 }));
    hl.position.set(sx * 0.4, 0.66, 1.2); body.add(hl);
    const pupil = mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 10).rotateX(Math.PI / 2), paperMat('#2b2220'), { cast: false });
    pupil.position.set(sx * 0.4, 0.67, 1.24); body.add(pupil);
    const tl = mesh(new THREE.BoxGeometry(0.22, 0.12, 0.05), new THREE.MeshStandardMaterial({ color: '#ff6b5b', emissive: '#c0261c', emissiveIntensity: 0.4 }));
    tl.position.set(sx * 0.46, 0.7, -1.2); body.add(tl);
  }
  const smile = mesh(new THREE.TorusGeometry(0.17, 0.03, 4, 12, Math.PI), paperMat('#2b2220'), { cast: false });
  smile.rotation.z = Math.PI; smile.position.set(0, 0.5, 1.21); body.add(smile);
  const bumper = mesh(new RoundedBoxGeometry(1.45, 0.16, 0.2, 2, 0.07), paperMat('#f4f1ea')); bumper.position.set(0, 0.31, 1.2); body.add(bumper);
  const b2 = bumper.clone(); b2.position.z = -1.2; body.add(b2);
  const plate = mesh(new THREE.BoxGeometry(0.6, 0.2, 0.03), paperMat('#ffffff')); plate.position.set(0, 0.48, -1.22); body.add(plate);
  const wheels = [];
  for (const [x, z] of [[-0.66, 0.75], [0.66, 0.75], [-0.66, -0.75], [0.66, -0.75]]) {
    const w = new THREE.Group();
    w.add(mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.24, 16).rotateZ(Math.PI / 2), paperMat('#3b3b3b')));
    w.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 10).rotateZ(Math.PI / 2), paperMat('#ffffff')));
    w.add(mesh(new THREE.BoxGeometry(0.27, 0.06, 0.06), paperMat('#ffc93c')));
    w.position.set(x, 0.31, z);
    car.add(w); wheels.push(w);
  }
  // 裝飾
  const decor = {};
  const rb = new THREE.Group(); rb.add(box(0.9, 0.35, 1.0, '#c8553d', 0, 1.47, -0.2, { round: 0.08 })); rb.add(box(0.95, 0.05, 0.1, '#f2cf7a', 0, 1.6, -0.2)); decor.roofbox = rb;
  const flag = new THREE.Group(); flag.add(cyl(0.025, 0.025, 1.2, '#7a5534', -0.5, 0.8, -1.05, 5));
  const pen = new THREE.Shape(); pen.moveTo(0, 0); pen.lineTo(0.6, -0.17); pen.lineTo(0, -0.34);
  const pm = mesh(new THREE.ExtrudeGeometry(pen, { depth: 0.02, bevelEnabled: false }), paperMat('#4caf7a')); pm.position.set(-0.5, 2.0, -1.05); flag.add(pm); decor.flag = flag;
  const st = new THREE.Group(); const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.09 : 0.22, a = (i / 10) * Math.PI * 2 + Math.PI / 2; i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  for (const sx of [-1, 1]) { const m = mesh(new THREE.ExtrudeGeometry(star, { depth: 0.02, bevelEnabled: false }), paperMat('#ff8a65'), { cast: false }); m.rotation.y = sx * Math.PI / 2; m.position.set(sx * 0.71, 0.62, 0.4); st.add(m); }
  decor.stickers = st;
  const ant = new THREE.Group(); ant.add(cyl(0.02, 0.02, 0.5, '#888', 0.3, 1.47, -0.5, 5)); ant.add(sphere(0.09, '#7ff0ff', 0.3, 2.0, -0.5)); decor.antenna = ant;
  const sb = new THREE.Group(); const board = mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.2, 12), paperMat('#7fd1c8')); board.scale.set(1, 1, 0.2); board.rotation.x = Math.PI / 2; board.position.set(0, 1.55, -0.1); sb.add(board); sb.add(box(0.06, 0.05, 2.0, '#ff8a65', 0, 1.6, -0.1)); decor.surfboard = sb;
  const ts = new THREE.Group();
  [['#4f9fcf', 0.5], ['#e5574c', -0.2], ['#4caf7a', 0.9]].forEach(([c, z], i) => { for (const sx of [-1, 1]) { const d = cyl(0.13, 0.13, 0.02, c, 0, 0, 0, 14); d.rotation.z = Math.PI / 2; d.position.set(sx * 0.71, 0.55 + (i % 2) * 0.12, -0.6 + z * 0.4); ts.add(d); } });
  decor.travel_stickers = ts;
  for (const d of Object.values(decor)) { d.visible = false; car.add(d); }
  car.userData = { body, wheels, decor, paint };
  return car;
}

export function applyCarLook(car, carDecor) {
  car.userData.paint.color.set(CAR_COLORS[carDecor.color]?.hex || '#ffc93c');
  for (const [k, obj] of Object.entries(car.userData.decor)) obj.visible = carDecor.on.includes(k);
  // 車頂行李箱和衝浪板同時裝時，衝浪板疊在行李箱上
  const sb = car.userData.decor.surfboard; if (sb) sb.position.y = carDecor.on.includes('roofbox') ? 0.42 : 0;
}

// English Buddy：白色圓潤的 3D 機器人（漂浮跟隨玩家）
export function buildBuddy() {
  const g = new THREE.Group();
  const white = paperMat('#fbfcfd');
  const head = mesh(new RoundedBoxGeometry(1.2, 1.0, 1.0, 4, 0.42), white); head.position.y = 1.35; g.add(head);
  const face = mesh(new RoundedBoxGeometry(0.88, 0.6, 0.1, 3, 0.2), paperMat('#24323d')); face.position.set(0, 1.35, 0.47); g.add(face);
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#7ff0ff', emissive: '#7ff0ff', emissiveIntensity: 0.9 });
  const eyes = [];
  for (const sx of [-1, 1]) { const e = mesh(new THREE.CapsuleGeometry(0.06, 0.08, 4, 8), eyeMat, { cast: false }); e.position.set(sx * 0.2, 1.38, 0.53); g.add(e); eyes.push(e); }
  const mouth = mesh(new THREE.TorusGeometry(0.08, 0.02, 4, 10, Math.PI), eyeMat, { cast: false }); mouth.rotation.z = Math.PI; mouth.position.set(0, 1.24, 0.53); g.add(mouth);
  const body = mesh(new THREE.SphereGeometry(0.48, 18, 14), white); body.scale.set(1, 0.85, 0.9); body.position.y = 0.55; g.add(body);
  g.add(sphere(0.1, '#ffc93c', 0, 0.62, 0.42));
  for (const sx of [-1, 1]) { const ear = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 14).rotateZ(Math.PI / 2), paperMat('#e6ecf0')); ear.position.set(sx * 0.62, 1.35, 0); g.add(ear); }
  const ant = cyl(0.025, 0.025, 0.3, '#9aa6ad', 0, 1.82, 0, 5); g.add(ant);
  const bulb = sphere(0.08, new THREE.MeshStandardMaterial({ color: '#ffc93c', emissive: '#ffb300', emissiveIntensity: 0.6 }), 0, 2.16, 0); g.add(bulb);
  const arms = [];
  for (const sx of [-1, 1]) { const a = sphere(0.15, white, sx * 0.55, 0.6, 0.05); g.add(a); arms.push(a); }
  g.userData = { eyes, arms, head, bulb };
  g.scale.setScalar(0.85);
  return g;
}
