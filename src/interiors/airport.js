// Maple Airport：報到櫃台與行李磅秤、班機資訊看板、安檢（X 光輸送帶、置物籃、金屬探測門）、登機門與窗外的紙飛機
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere, windowMat, lampMat, screenTexture } from './base.js';
import { FONT_EN } from '../engine/paper.js';

export const FLIGHTS = [
  { time: '13:20', to: 'Tokyo', no: 'MA 118', gate: 'A3', status: 'Boarding' },
  { time: '14:30', to: 'Harbor City', no: 'MA 205', gate: 'B12', status: 'On time' },
  { time: '15:05', to: 'Sydney', no: 'MA 330', gate: 'C7', status: 'Delayed' },
  { time: '15:40', to: 'Vancouver', no: 'MA 412', gate: 'B4', status: 'On time' },
];

export function flightBoard(rows = FLIGHTS) {
  return screenTexture((g, w, h) => {
    g.fillStyle = '#14202e'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffc93c'; g.font = `900 28px ${FONT_EN}`; g.fillText('✈ DEPARTURES', 16, 38);
    g.font = `700 18px ${FONT_EN}`; g.fillStyle = '#9fb3c8';
    ['TIME', 'TO', 'FLIGHT', 'GATE', 'STATUS'].forEach((t, i) => g.fillText(t, [16, 96, 270, 380, 450][i], 72));
    rows.forEach((r, i) => {
      const y = 108 + i * 44;
      g.fillStyle = i % 2 ? '#1b2a3b' : '#14202e'; g.fillRect(0, y - 30, w, 44);
      g.font = `800 22px ${FONT_EN}`; g.fillStyle = '#fff';
      g.fillText(r.time, 16, y); g.fillText(r.to, 96, y); g.fillText(r.no, 270, y);
      g.fillStyle = r.changed ? '#ff8a7a' : '#fff'; g.fillText(r.gate, 380, y);
      g.font = `700 18px ${FONT_EN}`; g.fillStyle = /Delay|Gate change|Cancel/.test(r.status) ? '#ff8a7a' : r.status === 'Boarding' ? '#ffc93c' : '#7ff0a0'; g.fillText(r.status, 450, y);
    });
  }, 640, 300);
}

export function suitcaseMesh(color = '#4f8fd0', tag = '#ffc93c', s = 1) {
  const g = new THREE.Group();
  g.add(box(1.0 * s, 1.3 * s, 0.5 * s, color, 0, 0.1 * s, 0, { round: 0.1 }));
  g.add(box(0.4 * s, 0.08 * s, 0.1 * s, '#3b3f46', 0, 1.45 * s, 0));
  for (const x of [-0.35, 0.35]) g.add(cyl(0.07 * s, 0.07 * s, 0.1 * s, '#3b3f46', x * s, 0, 0.18 * s, 8));
  if (tag) g.add(box(0.2 * s, 0.3 * s, 0.04 * s, tag, 0.3 * s, 1.1 * s, 0.27 * s));
  return g;
}

export function buildAirport() {
  const I = new Interior('airport', { w: 28, d: 14, h: 7.5, floor: '#dcdfe3', wall: '#eef3f6', bg: '#d7e6ef', cam: { dist: 27, pitch: 0.62, target: new THREE.Vector3(0, 2, 0.5), yawRange: 0.5 } });
  const Y = I.FLOOR;
  for (let x = -13; x <= 13; x += 2) I.root.add(box(0.04, 0.02, 14, '#c6cbd1', x, Y, 0));
  // 大片落地窗 + 窗外飛機
  I.parts[1].obj.visible = false; // 背牆換成大片玻璃
  const glassMat = new THREE.MeshStandardMaterial({ color: '#cfeaf5', transparent: true, opacity: 0.22, roughness: 0.05 });
  I.add(box(28, 7.5, 0.1, glassMat, 0, Y, -6.8), 0.3, 'rise');
  for (let k = 0; k <= 7; k++) I.add(box(0.2, 7.5, 0.2, '#b0b8c0', -14 + k * 4, Y, -6.8), 0.35, 'rise');
  I.root.add(box(44, 0.2, 9, '#8f969e', 0, -0.8, -12));
  for (let k = -5; k <= 5; k++) I.root.add(box(2.0, 0.02, 0.3, '#ffffff', k * 4, -0.6, -12));
  const plane = new THREE.Group();
  plane.add(cyl(0.9, 0.9, 9, '#ffffff', 0, 0, 0, 14)); plane.children[0].rotation.z = Math.PI / 2; plane.children[0].position.set(0, 1.5, 0);
  const nose = mesh(new THREE.SphereGeometry(0.9, 12, 10), paperMat('#ffffff')); nose.scale.x = 1.6; nose.position.set(4.6, 1.5, 0); plane.add(nose);
  const wing = box(2.6, 0.12, 8, '#4f9fcf', 0, 1.2, 0); plane.add(wing);
  const fin = box(1.6, 2.0, 0.12, '#ffc93c', -4.2, 2.0, 0); plane.add(fin);
  for (let k = 0; k < 6; k++) plane.add(box(0.3, 0.3, 0.05, '#2f3b4c', 3 - k * 1.1, 1.8, 0.9));
  plane.position.set(4, Y - 0.6, -10.5); I.root.add(plane); I.hot(plane, 'plane'); I.plane = plane;
  I.planeTakeoff = () => I.tween(2.4, (t) => { plane.position.x = 4 + t * 30; plane.position.y = Y - 0.6 + Math.max(0, t - 0.4) * 10; plane.rotation.z = Math.max(0, t - 0.4) * 0.3; });
  // 報到櫃台（左）
  I.add(box(7, 1.8, 1.4, '#2f4f7f', -8.6, Y, -2.0), 0.5, 'rise');
  I.add(box(7.2, 0.12, 1.5, '#efe6d6', -8.6, Y + 1.8, -2.0), 0.55, 'rise');
  I.hot(I.parts[I.parts.length - 2].obj, 'checkin_counter', { word: 'counter' });
  const sign = I.poster(['CHECK-IN', 'Maple Air'], 3.0, 1.0, -8.6, Y + 5.0, -6.3, { bg: '#2f4f7f', fg: '#fff', border: null }); I.add(sign, 0.7, 'flip');
  // 行李磅秤與輸送帶
  const scale = new THREE.Group(); scale.add(box(1.6, 0.5, 1.4, '#7a8088', 0, 0, 0)); scale.add(box(1.4, 0.06, 1.2, '#3b3f46', 0, 0.5, 0));
  const disp = F.screen(0.9, 0.45, screenTexture((g) => { g.fillStyle = '#0f1a14'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#7fff9f'; g.font = `800 130px ${FONT_EN}`; g.fillText('0.0 kg', 30, 210); }));
  disp.position.set(0, 1.2, -0.6); scale.add(disp);
  scale.position.set(-5.6, Y, -0.6); I.add(scale, 0.8, 'pop'); I.hot(scale, 'scale');
  I.setWeight = (kg) => { disp.userData.screen.material.map = screenTexture((g) => { g.fillStyle = '#0f1a14'; g.fillRect(0, 0, 512, 320); g.fillStyle = kg > 23 ? '#ff8a7a' : '#7fff9f'; g.font = `800 130px ${FONT_EN}`; g.fillText(kg.toFixed(1) + ' kg', 30, 210); }); disp.userData.screen.material.needsUpdate = true; };
  const belt = new THREE.Group(); belt.add(box(4.0, 0.7, 1.0, '#4a5560', 0, 0, 0)); for (let k = 0; k < 8; k++) belt.add(box(0.45, 0.04, 0.9, '#2b3138', -1.75 + k * 0.5, 0.7, 0));
  belt.position.set(-10.2, Y, -4.6); I.add(belt, 0.6, 'rise');
  // 你的行李（可以放上磅秤）
  I.bag = suitcaseMesh('#4f8fd0', '#ffc93c'); I.bag.position.set(-4.0, Y, 1.4); I.root.add(I.bag); I.hot(I.bag, 'my_suitcase', { word: 'suitcase' });
  I.bagHome = I.bag.position.clone();
  I.bagToScale = () => { const from = I.bag.position.clone(), to = new THREE.Vector3(-5.6, Y + 0.56, -0.6); return I.tween(0.6, (t) => { I.bag.position.lerpVectors(from, to, t); I.bag.position.y += Math.sin(t * Math.PI) * 1.2; }); };
  I.bagToBelt = () => { const from = I.bag.position.clone(), to = new THREE.Vector3(-11.8, Y + 0.75, -4.6); return I.tween(1.0, (t) => { I.bag.position.lerpVectors(from, to, t); }).then(() => { I.bag.visible = false; }); };
  I.resetBag = () => { I.bag.visible = true; I.bag.position.copy(I.bagHome); I.setWeight(0); };
  // 護照與登機證（櫃台上）
  const pp = new THREE.Group(); pp.add(box(0.5, 0.06, 0.7, '#2f3b4c', 0, 0, 0)); pp.add(box(0.25, 0.01, 0.25, '#ffc93c', 0, 0.06, 0)); pp.position.set(-7.2, Y + 1.93, -1.6);
  I.add(pp, 1.0, 'pop'); I.hot(pp, 'passport');
  const bp = new THREE.Group(); bp.add(box(0.9, 0.03, 0.4, '#ffffff', 0, 0, 0)); bp.add(box(0.2, 0.01, 0.4, '#4f9fcf', 0.35, 0.03, 0)); bp.position.set(-9.6, Y + 1.93, -1.6);
  I.add(bp, 1.05, 'pop'); I.hot(bp, 'boarding_pass'); I.bpObj = bp;
  // 班機資訊看板（中央）
  const board = F.screen(5.4, 2.6, flightBoard()); board.position.set(0, Y + 5.2, -1.0); I.add(board, 0.8, 'drop'); I.hot(board, 'departures_board');
  I.setBoard = (rows) => { board.userData.screen.material.map = flightBoard(rows); board.userData.screen.material.needsUpdate = true; };
  // 安檢（中右）：X 光機、置物籃、金屬探測門
  const xr = new THREE.Group(); xr.add(box(5.0, 0.9, 1.2, '#7a8088', 0, 0, 0)); xr.add(box(1.8, 1.4, 1.4, '#b0b8c0', 0, 0.9, 0, { round: 0.1 }));
  xr.add(box(1.4, 1.0, 0.05, '#2b3138', 0, 1.0, 0.71)); xr.position.set(2.4, Y, 1.6); I.add(xr, 0.6, 'rise'); I.hot(xr, 'xray', { word: 'security' });
  I.trays = {};
  ['laptop', 'liquids', 'jacket'].forEach((k, i) => {
    const tr = new THREE.Group(); tr.add(box(1.0, 0.25, 0.8, '#5b6b78', 0, 0, 0));
    tr.position.set(-0.4 + i * 1.1, Y + 0.9, 1.6); I.root.add(tr); I.trays[k] = { obj: tr, items: [] };
    I.hot(tr, 'tray_' + i, { word: 'tray_bin' });
  });
  const det = new THREE.Group(); for (const s of [-1, 1]) det.add(box(0.3, 3.0, 0.8, '#b0b8c0', s * 0.9, 0, 0)); det.add(box(2.1, 0.3, 0.8, '#b0b8c0', 0, 3.0, 0));
  const light = sphere(0.12, new THREE.MeshStandardMaterial({ color: '#4cd07a', emissive: '#4cd07a', emissiveIntensity: 0.6 }), 0, 3.45, 0); det.add(light);
  det.position.set(6.2, Y, 1.4); I.add(det, 0.7, 'rise'); I.hot(det, 'metal_detector', { word: 'security' });
  // 安檢要放的東西（任務用）：筆電、液體袋、外套
  I.secItems = {};
  const mk = { laptop: () => { const g = new THREE.Group(); g.add(box(0.8, 0.06, 0.55, '#b0b8c0', 0, 0, 0)); const s = box(0.8, 0.5, 0.04, '#3b3f46', 0, 0.06, -0.27); s.rotation.x = -0.3; g.add(s); return g; },
    liquids: () => { const g = new THREE.Group(); g.add(box(0.6, 0.5, 0.2, new THREE.MeshStandardMaterial({ color: '#dff3fb', transparent: true, opacity: 0.6 }), 0, 0, 0)); for (let k = 0; k < 3; k++) g.add(cyl(0.06, 0.06, 0.35, ['#4f9fcf', '#e86a9a', '#ffc93c'][k], -0.15 + k * 0.15, 0.05, 0, 8)); return g; },
    jacket: () => { const g = new THREE.Group(); g.add(box(0.9, 0.18, 0.7, '#3a3f46', 0, 0, 0)); return g; },
    shoes: () => { const g = new THREE.Group(); for (const s of [-1, 1]) g.add(box(0.25, 0.2, 0.55, '#8b5a2b', s * 0.18, 0, 0)); return g; } };
  I.resetSecurity = () => {
    for (const o of Object.values(I.secItems)) I.root.remove(o.obj);
    I.secItems = {};
    ['laptop', 'liquids', 'jacket', 'shoes'].forEach((k, i) => {
      const o = mk[k](); o.position.set(-1.6 + i * 0.9, Y + 1.42, 4.2); I.root.add(o);
      I.hot(o, 'sec_' + k, { word: { laptop: 'laptop', liquids: 'liquids', jacket: 'jacket', shoes: 'shoes' }[k] });
      I.secItems[k] = { obj: o, home: o.position.clone() };
    });
  };
  const st = F.table(4.2, 1.0, '#b0b8c0', 1.4); st.position.set(-0.2, Y, 4.2); I.add(st, 0.6, 'rise');
  I.resetSecurity();
  I.moveToTray = (k, trayIdx) => {
    const o = I.secItems[k]; if (!o) return Promise.resolve();
    const tr = Object.values(I.trays)[trayIdx]; const from = o.obj.position.clone();
    const to = tr.obj.position.clone().add(new THREE.Vector3(0, 0.3 + tr.items.length * 0.15, 0)); tr.items.push(k);
    return I.tween(0.5, (t) => { o.obj.position.lerpVectors(from, to, t); o.obj.position.y += Math.sin(t * Math.PI) * 0.8; });
  };
  I.scanTrays = () => I.tween(1.4, (t) => { Object.values(I.trays).forEach((tr, i) => { tr.obj.position.x = -0.4 + i * 1.1 + t * 2.6; tr.items.forEach((k) => { I.secItems[k].obj.position.x = tr.obj.position.x; }); }); });
  I.resetTrays = () => { Object.values(I.trays).forEach((tr, i) => { tr.obj.position.x = -0.4 + i * 1.1; tr.items = []; }); };
  // 登機門（右）
  const gate = new THREE.Group(); gate.add(box(2.6, 1.4, 1.0, '#2f4f7f', 0, 0, 0)); gate.add(box(2.8, 0.1, 1.1, '#efe6d6', 0, 1.4, 0));
  const gsign = I.poster(['GATE B12', 'MA 205 → Harbor City'], 2.8, 1.0, 0, 3.6, 0, { bg: '#1d2733', fg: '#ffc93c', border: null }); gate.add(gsign); gate.add(box(0.1, 2.2, 0.1, '#4a5560', 0, 1.4, 0));
  gate.position.set(10.6, Y, -2.6); I.add(gate, 0.6, 'rise'); I.hot(gate, 'gate_b12', { word: 'gate' }); I.gateSign = gsign;
  I.setGateSign = (lines) => { gate.remove(I.gateSign); I.gateSign = I.poster(lines, 2.8, 1.0, 0, 3.6, 0, { bg: '#1d2733', fg: '#ffc93c', border: null }); gate.add(I.gateSign); };
  const gate2 = new THREE.Group(); gate2.add(box(2.0, 1.2, 0.8, '#5b6b78', 0, 0, 0)); gate2.add(I.poster(['GATE B14'], 2.0, 0.6, 0, 2.6, 0, { bg: '#1d2733', fg: '#ffffff', border: null })); gate2.add(box(0.1, 1.4, 0.1, '#4a5560', 0, 1.2, 0));
  gate2.position.set(7.0, Y, -4.6); I.add(gate2, 0.65, 'rise'); I.hot(gate2, 'gate_b14', { word: 'gate' });
  for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { const c = F.chair('#4f8fd0'); c.position.set(9.0 + k * 1.0, Y, 0.4 + r * 1.6); c.rotation.y = Math.PI; I.add(c, 0.8, 'rise'); I.hot(c, `seat${r}${k}`, { word: 'chair' }); }
  // 植物、吊燈、咖啡亭
  const p = F.plant(1.4); p.position.set(-12.6, Y, 5.4); I.add(p, 1.1, 'pop'); I.hot(p, 'plant_a', { word: 'plant' });
  for (const x of [-9, -3, 3, 9]) { const l = new THREE.Group(); l.add(cyl(0.02, 0.02, 0.8, '#333', 0, 0, 0, 4)); const s2 = box(2.0, 0.15, 0.5, lampMat('#ffffff'), 0, -0.1, 0); l.add(s2); l.position.set(x, Y + 6.6, 2); I.add(l, 1.2, 'drop'); }
  I.npc('ava', -8.6, -3.6);
  I.npc('ray', 4.4, 3.4, { delay: 1.3 });
  I.npc('customer1', 11.0, 3.6, { scale: 2.1, delay: 1.4 });
  I.warm.intensity = 4;
  return I;
}
