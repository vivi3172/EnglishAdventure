// Maple Station 火車站：售票窗口、售票機、時刻表看板、兩個月台與列車、時鐘、路線圖、長椅
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere, windowMat, lampMat, screenTexture } from './base.js';
import { FONT_EN, roundRect } from '../engine/paper.js';

export const TRAINS = [
  { time: '9:40', to: 'Riverside', plat: 1, status: 'On time' },
  { time: '10:15', to: 'Maple Airport', plat: 2, status: 'On time' },
  { time: '10:30', to: 'Green Hills', plat: 1, status: 'Delayed 10 min' },
  { time: '10:45', to: 'Maple Airport', plat: 2, status: 'On time' },
  { time: '11:05', to: 'Old Harbor', plat: 1, status: 'On time' },
];
export const FARES = { 'Maple Airport': { oneway: 6, round: 11 }, Riverside: { oneway: 3, round: 5.5 }, 'Green Hills': { oneway: 4, round: 7.5 } };

export function boardTexture(rows = TRAINS, title = 'DEPARTURES') {
  return screenTexture((g, w, h) => {
    g.fillStyle = '#1d2733'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffc93c'; g.font = `900 30px ${FONT_EN}`; g.fillText(title, 18, 40);
    g.font = `700 20px ${FONT_EN}`; g.fillStyle = '#9fb3c8';
    g.fillText('TIME', 18, 76); g.fillText('TO', 110, 76); g.fillText('PLATFORM', 300, 76); g.fillText('STATUS', 410, 76);
    rows.forEach((r, i) => {
      const y = 112 + i * 40;
      g.fillStyle = i % 2 ? '#243242' : '#1d2733'; g.fillRect(0, y - 28, w, 40);
      g.font = `800 23px ${FONT_EN}`; g.fillStyle = '#ffffff';
      g.fillText(r.time, 18, y); g.fillText(r.to, 110, y);
      g.fillStyle = r.changed ? '#ff8a7a' : '#ffffff'; g.fillText(String(r.plat), 340, y);
      g.font = `700 19px ${FONT_EN}`; g.fillStyle = /Delayed|Changed/.test(r.status) ? '#ff8a7a' : '#7ff0a0'; g.fillText(r.status, 410, y);
    });
  }, 640, 340);
}

export function buildStation() {
  const I = new Interior('station', { w: 26, d: 14, h: 7, floor: '#cfc6b8', wall: '#e9eef2', bg: '#dce7ee', cam: { dist: 26, pitch: 0.64, target: new THREE.Vector3(0, 1.8, 0.5), yawRange: 0.5 } });
  const Y = I.FLOOR;
  for (let x = -12; x <= 12; x += 2) I.root.add(box(0.04, 0.02, 14, '#bdb4a6', x, Y, 0));
  // 月台與鐵軌（後方）
  I.add(box(26, 0.15, 4.2, '#8f8678', 0, Y - 0.1, -4.4), 0.2, 'unfold');
  for (const z of [-5.6, -3.2]) { I.root.add(box(26, 0.12, 0.12, '#7a8088', 0, Y + 0.05, z - 0.5)); I.root.add(box(26, 0.12, 0.12, '#7a8088', 0, Y + 0.05, z + 0.5)); for (let x = -12.5; x <= 12.5; x += 1.2) I.root.add(box(0.35, 0.06, 1.4, '#8b6542', x, Y, z)); }
  // 兩個月台（可點）
  I.platforms = {};
  [[1, -9, '#4f9fcf'], [2, 3, '#e5574c']].forEach(([n, x, c]) => {
    const pf = new THREE.Group();
    pf.add(box(9, 0.6, 1.6, '#d8d0c4', 0, 0, 0)); pf.add(box(9, 0.04, 0.25, '#ffc93c', 0, 0.6, 0.7));
    const sign = I.poster([`PLATFORM ${n}`], 2.6, 0.7, 0, 2.6, 0, { bg: c, fg: '#fff', border: null }); pf.add(sign); pf.add(box(0.12, 2.3, 0.12, '#4a5560', 0, 0.6, 0));
    pf.position.set(x, Y, -2.0); I.add(pf, 0.4, 'rise');
    I.hot(pf, 'platform_' + n, { word: 'platform' });
    I.platforms[n] = pf;
  });
  // 列車（停在 2 號月台旁，可以進站／出站）
  const train = new THREE.Group();
  ['#4f9fcf', '#ffc93c'].forEach((c, i) => {
    const car = new THREE.Group(); car.add(box(6.0, 2.6, 2.2, c, 0, 0.3, 0, { round: 0.3 })); car.add(box(6.1, 0.4, 2.3, '#fff6e6', 0, 2.9));
    for (let k = 0; k < 3; k++) car.add(box(1.1, 0.9, 0.06, windowMat('#cfeaf5'), -1.9 + k * 1.9, 1.4, 1.12));
    car.add(box(1.0, 1.9, 0.06, '#e8dcc4', 2.4, 0.35, 1.12));
    car.position.x = -i * 6.3; train.add(car);
  });
  train.add(I.poster(['MAPLE AIRPORT'], 2.2, 0.45, 2.2, 3.2, 1.2, { bg: '#1d2733', fg: '#ffc93c', border: null }));
  train.position.set(4, Y, -3.2); I.root.add(train); I.hot(train, 'train');
  I.train = train;
  I.trainArrive = () => { train.visible = true; return I.tween(2.2, (t) => { train.position.x = 30 - (26 * t); }); };
  I.trainDepart = () => I.tween(2.2, (t) => { train.position.x = 4 - 30 * t * t; }).then(() => { train.visible = false; });
  // 時刻表看板
  const board = F.screen(5.2, 2.8, boardTexture()); board.position.set(-1.2, Y + 4.6, 0.8); I.add(board, 0.8, 'drop');
  I.root.add(box(0.1, 1.4, 0.1, '#4a5560', -3.2, Y + 6.0, 0.8)); I.root.add(box(0.1, 1.4, 0.1, '#4a5560', 0.8, Y + 6.0, 0.8));
  I.hot(board, 'timetable');
  I.setBoard = (rows) => { board.userData.screen.material.map = boardTexture(rows); board.userData.screen.material.needsUpdate = true; };
  // 售票窗口（右）
  const booth = new THREE.Group(); booth.add(box(5.0, 2.0, 1.4, '#8b6542', 0, 0, 0)); booth.add(box(5.2, 0.12, 1.5, '#efe6d6', 0, 2.0, 0));
  booth.add(box(5.0, 2.4, 0.1, new THREE.MeshStandardMaterial({ color: '#dff3fb', transparent: true, opacity: 0.35 }), 0, 2.12, -0.3));
  booth.add(I.poster(['TICKETS'], 2.2, 0.55, 0, 4.9, -0.3, { bg: '#2f4f7f', fg: '#fff', border: null }));
  booth.position.set(8.6, Y, 2.6); I.add(booth, 0.5, 'rise'); I.hot(booth, 'ticket_office', { word: 'ticket' });
  const fares = I.poster(['FARES to Maple Airport', 'One-way  $6.00', 'Round-trip  $11.00', 'Children half price'], 2.8, 1.6, 11.9, Y + 3.2, 2.0, { bg: '#fffaf0', fg: '#2f3b4c', border: '#2f4f7f', ry: -Math.PI / 2 });
  I.add(fares, 0.9, 'flip'); I.hot(fares, 'fares', { word: 'round_trip' });
  const tk = new THREE.Group(); tk.add(box(0.9, 0.04, 0.45, '#ffc93c', 0, 0, 0)); tk.add(box(0.7, 0.01, 0.06, '#2f3b4c', 0, 0.04, 0)); tk.position.set(7.6, Y + 2.14, 2.9);
  I.add(tk, 1.1, 'pop'); I.hot(tk, 'ticket'); I.ticketObj = tk;
  // 售票機
  const tm = new THREE.Group(); tm.add(box(1.4, 2.8, 1.0, '#2f6f9f', 0, 0, 0, { round: 0.1 })); tm.add(box(0.9, 0.7, 0.05, '#7ff0ff', 0, 1.8, 0.51)); tm.add(box(0.5, 0.1, 0.05, '#1d2733', 0, 0.9, 0.51));
  tm.position.set(4.4, Y, 4.2); I.add(tm, 0.6, 'rise'); I.hot(tm, 'ticket_machine');
  // 時鐘、路線圖、長椅、閘門
  const clock = new THREE.Group(); clock.add(cyl(0.7, 0.7, 0.15, '#ffffff', 0, 0, 0, 24)); clock.children[0].rotation.x = Math.PI / 2; clock.children[0].position.set(0, 0, 0);
  const hh = box(0.06, 0.4, 0.04, '#2b2b2b', 0, 0, 0.1); hh.rotation.z = -0.9; clock.add(hh); const mh = box(0.04, 0.55, 0.04, '#2b2b2b', 0, 0, 0.12); mh.rotation.z = 0.5; clock.add(mh);
  clock.position.set(-7.2, Y + 5.6, 0.8); I.add(clock, 0.8, 'drop'); I.hot(clock, 'clock');
  const map = I.poster(['RAIL MAP', 'English Town ─ Riverside', 'English Town ─ Maple Airport', 'English Town ─ Green Hills', '★ Airport trains: Platform 2'], 3.4, 2.0, -10.8, Y + 3.4, 3.0, { bg: '#fffaf0', fg: '#2f3b4c', border: '#4f9fcf', ry: Math.PI / 2 });
  I.add(map, 0.9, 'flip'); I.hot(map, 'rail_map', { word: 'map' });
  for (const x of [-5, 0]) { const b = new THREE.Group(); b.add(box(3.0, 0.15, 0.8, '#b07a4a', 0, 0.8, 0)); b.add(box(3.0, 0.8, 0.12, '#b07a4a', 0, 0.95, -0.35)); for (const s of [-1, 1]) b.add(box(0.12, 0.8, 0.6, '#4a5560', s * 1.3, 0, 0)); b.position.set(x, Y, 4.6); I.add(b, 0.7, 'rise'); I.hot(b, 'bench_s' + x, { word: 'bench' }); }
  for (let k = 0; k < 3; k++) { const gt = new THREE.Group(); gt.add(box(0.4, 1.3, 1.4, '#b0b8c0', 0, 0, 0)); gt.add(box(0.06, 0.4, 1.0, '#e5574c', 0.25, 1.0, 0)); gt.position.set(-9 + k * 1.6, Y, 1.0); I.add(gt, 0.6, 'rise'); I.hot(gt, 'gate_s' + k, { word: 'gate' }); }
  for (const x of [-8, -2, 4, 10]) { const l = new THREE.Group(); l.add(cyl(0.02, 0.02, 1.0, '#333', 0, 0, 0, 4)); const s2 = mesh(new THREE.ConeGeometry(0.5, 0.4, 12, 1, true), lampMat('#fff0d0')); s2.position.y = -0.1; l.add(s2); l.position.set(x, Y + 6.0, 3.0); I.add(l, 1.2, 'drop'); }
  I.npc('noah', 8.6, 0.6);
  I.npc('customer3', -4.0, 3.2, { scale: 2.1, delay: 1.4 });
  I.warm.intensity = 5;
  return I;
}
