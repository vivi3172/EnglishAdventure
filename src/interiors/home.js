// My Home：臥室、浴室、廚房、客廳書房與小花園（剖面娃娃屋）
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere, textCanvas, panel, windowMat, lampMat, screenTexture } from './base.js';
import { makeStandee } from '../engine/popup.js';
import { playerSVG } from '../world/art.js';
import { flowerBed } from '../world/buildings.js';

export const DECOR_SLOTS = {
  armchair: { x: 11.2, z: -1.2 }, painting: { x: 14, y: 4.3, z: -5.25, wall: true }, floor_lamp: { x: 16.2, z: -3.8 },
  globe: { x: 9.6, z: -4.1, onDesk: true }, guitar: { x: -16.2, z: 2.5 }, aquarium: { x: 6.8, z: 4.3 }, cushion: { x: 13.2, z: -3.3 }, poster: { x: -9, y: 4.2, z: -5.25, wall: true },
  bean_bag: { x: 12.6, z: 1.8 }, world_map: { x: 4.4, y: 4.4, z: -5.25, wall: true }, snow_globe: { x: -8.6, z: 3.4 }, telescope: { x: 10.2, z: 3.4 },
};

export function buildHome(state) {
  const I = new Interior('home', { w: 34, d: 11, h: 6, floor: '#e8c99a', wall: '#fff3dc', bg: '#f3dfc3', cam: { dist: 24, pitch: 0.7, panRange: 11, target: new THREE.Vector3(-12, 1.6, 0) } });
  const Y = I.FLOOR;
  const BZ = -5.3; // 後牆前方
  // 房間地板顏色與隔間
  I.add(box(10, 0.04, 11, '#d7b48a', -12, Y, 0), 0.1, 'unfold');
  I.add(box(6, 0.04, 11, '#d6ecf2', -4, Y, 0), 0.1, 'unfold');
  for (let x = -1; x < 9; x += 1) for (let z = -5; z < 5.5; z += 1) if ((Math.round(x) + Math.round(z)) % 2 === 0) I.root.add(box(1, 0.03, 1, '#f1e2c8', x + 0.5, Y + 0.02, z + 0.5));
  for (const x of [-7, -1, 9]) { I.add(box(0.3, 2.4, 6.5, '#fff3dc', x, Y, -2.2), 0.3, 'rise'); }
  const labels = [['Bedroom', -12], ['Bathroom', -4], ['Kitchen', 4], ['Living Room', 13]];
  labels.forEach(([t, x]) => I.add(I.poster([t], 2.6, 0.6, x, 5.5, BZ + 0.05, { bg: '#fffaf0', border: '#e8c79a' }), 0.6, 'flip'));

  // ---------- 臥室 ----------
  const bed = new THREE.Group();
  bed.add(box(3.4, 0.7, 5, '#c8925a', 0, 0, 0));
  bed.add(box(3.4, 1.8, 0.3, '#c8925a', 0, 0, -2.4));
  bed.add(box(3.2, 0.4, 4.6, '#ffffff', 0, 0.7, 0.1));
  bed.add(box(1.4, 0.35, 0.8, '#ffffff', -0.8, 1.1, -1.8, { round: 0.15 })); bed.add(box(1.4, 0.35, 0.8, '#ffffff', 0.8, 1.1, -1.8, { round: 0.15 }));
  const blanket = box(3.3, 0.18, 3.2, '#7fb7e0', 0, 1.1, 0.8);
  bed.add(blanket);
  bed.position.set(-13, Y, -2.6);
  I.add(bed, 0.5, 'rise');
  I.hot(bed, 'bed', { use: () => I.tween(0.6, (t) => { blanket.scale.z = 1 - t * 0.55; blanket.position.z = 0.8 - t * 0.7; }) });
  const ns = new THREE.Group(); ns.add(box(1.2, 1.2, 1.1, '#b07a4a', 0, 0, 0)); ns.position.set(-10.4, Y, -4.4); I.add(ns, 0.6, 'rise');
  const clock = new THREE.Group();
  clock.add(box(0.7, 0.55, 0.3, '#e5574c', 0, 0, 0, { round: 0.12 }));
  const face = cyl(0.2, 0.2, 0.04, '#ffffff', 0, 0.27, 0.16, 16); face.rotation.x = Math.PI / 2; clock.add(face);
  clock.add(sphere(0.1, '#ffc93c', -0.2, 0.62, 0)); clock.add(sphere(0.1, '#ffc93c', 0.2, 0.62, 0));
  clock.position.set(-10.6, Y + 1.2, -4.3);
  I.add(clock, 0.9, 'pop');
  I.hot(clock, 'alarm_clock', { use: () => I.tween(0.8, (t, k) => { clock.rotation.z = Math.sin(k * 40) * 0.12 * (1 - k); }) });
  const nlamp = new THREE.Group(); nlamp.add(cyl(0.06, 0.1, 0.7, '#4a5560', 0, 0, 0, 8)); const shade = mesh(new THREE.CylinderGeometry(0.25, 0.4, 0.45, 12), lampMat('#fff1c4')); shade.position.y = 0.85; nlamp.add(shade);
  nlamp.position.set(-10.0, Y + 1.2, -4.6); I.add(nlamp, 0.95, 'pop');
  const bedLight = new THREE.PointLight('#ffd27a', 0, 8, 1.5); bedLight.position.set(-10, Y + 2.6, -3.8); I.root.add(bedLight);
  I.hot(nlamp, 'lamp', { use: () => { const on = bedLight.intensity < 1; return I.tween(0.3, (t) => { bedLight.intensity = on ? t * 6 : (1 - t) * 6; shade.material.emissiveIntensity = on ? t * 1.2 : (1 - t) * 1.2; }); } });
  // 窗戶與窗簾
  const win = new THREE.Group();
  win.add(box(3.2, 2.4, 0.1, '#ffffff', 0, 0, 0, { center: true }));
  const glass = box(2.9, 2.1, 0.12, new THREE.MeshBasicMaterial({ color: '#bfe6f7' }), 0, 0, 0.03, { center: true }); win.add(glass);
  const sunDisk = sphere(0.4, new THREE.MeshBasicMaterial({ color: '#ffd34d' }), 0.6, 0.4, 0.1); win.add(sunDisk);
  win.position.set(-14.5, Y + 3.6, BZ + 0.1);
  I.add(win, 0.7, 'pop');
  I.hot(win, 'window');
  const curtains = [];
  for (const sx of [-1, 1]) {
    const c = new THREE.Group();
    for (let k = 0; k < 4; k++) c.add(box(0.42, 2.6, 0.1, k % 2 ? '#f2a6a0' : '#f7bdb7', sx * (0.2 + k * 0.38), 0, 0, { center: true }));
    c.position.set(-14.5 + sx * -0.05, Y + 3.5, BZ + 0.35);
    c.userData.sx = sx;
    I.add(c, 0.8, 'rise');
    curtains.push(c);
  }
  // 一開始窗簾是關的
  curtains.forEach((c) => { c.children.forEach((p, k) => { p.position.x = c.userData.sx * (-0.6 + k * 0.38) * -1; }); });
  const curtainGroup = new THREE.Group(); I.root.add(curtainGroup);
  I.curtainsOpen = false;
  const openCurtains = () => {
    if (I.curtainsOpen) return Promise.resolve();
    I.curtainsOpen = true;
    return I.tween(1.0, (t) => {
      curtains.forEach((c) => c.children.forEach((p, k) => { const closed = c.userData.sx * (-0.6 + k * 0.38) * -1; const open = c.userData.sx * (1.3 + k * 0.15); p.position.x = closed + (open - closed) * t; }));
      I.sun.intensity = 1.2 + t * 1.2; I.hemi.intensity = 1.0 + t * 0.45;
    });
  };
  curtains.forEach((c) => I.hot(c, 'curtains', { use: openCurtains }));
  I.openCurtains = openCurtains;
  const wardrobe = new THREE.Group();
  wardrobe.add(box(2.2, 4.4, 1.4, '#c8925a', 0, 0, 0));
  wardrobe.add(box(0.06, 4.0, 0.05, '#8b6542', 0, 0.2, 0.72));
  wardrobe.add(sphere(0.08, '#ffc93c', -0.2, 2.2, 0.74)); wardrobe.add(sphere(0.08, '#ffc93c', 0.2, 2.2, 0.74));
  wardrobe.position.set(-15.6, Y, 1.4); wardrobe.rotation.y = Math.PI / 2;
  I.add(wardrobe, 0.55, 'rise'); I.hot(wardrobe, 'wardrobe');
  const rug = box(3.4, 0.05, 2.2, '#b39ddb', -12.6, Y, 2.6, { round: 0.02 }); I.add(rug, 0.4, 'unfold'); I.hot(rug, 'rug');
  const p1 = F.plant(1); p1.position.set(-8, Y, -4.6); I.add(p1, 1.0, 'pop'); I.hot(p1, 'plant');

  // ---------- 浴室 ----------
  const sink = new THREE.Group();
  sink.add(box(2.4, 1.6, 1.2, '#ffffff', 0, 0, 0));
  sink.add(cyl(0.6, 0.4, 0.15, '#d6ecf2', 0, 1.5, 0.05, 18));
  sink.add(cyl(0.05, 0.05, 0.4, '#b0b8c0', 0, 1.6, -0.4, 8));
  sink.position.set(-4.8, Y, -4.5);
  I.add(sink, 0.5, 'rise'); I.hot(sink, 'sink');
  const mirror = new THREE.Group(); mirror.add(box(2.0, 2.0, 0.1, '#ffffff', 0, 0, 0, { center: true })); mirror.add(box(1.8, 1.8, 0.12, new THREE.MeshStandardMaterial({ color: '#dff3fb', roughness: 0.1, metalness: 0.4 }), 0, 0, 0.02, { center: true }));
  mirror.position.set(-4.8, Y + 3.3, BZ + 0.1); I.add(mirror, 0.7, 'pop'); I.hot(mirror, 'mirror');
  const tcup = new THREE.Group(); tcup.add(cyl(0.18, 0.15, 0.4, '#7fd1b0', 0, 0, 0, 12));
  const brush = new THREE.Group(); brush.add(box(0.07, 0.8, 0.07, '#4f9fcf', 0, 0, 0)); brush.add(box(0.12, 0.18, 0.1, '#ffffff', 0, 0.8, 0.02)); brush.position.set(0.04, 0.15, 0); brush.rotation.z = 0.15; tcup.add(brush);
  tcup.position.set(-5.7, Y + 1.6, -4.4);
  I.add(tcup, 0.95, 'pop');
  I.hot(tcup, 'toothbrush', { use: () => I.tween(1.0, (t, k) => { brush.position.y = 0.15 + Math.abs(Math.sin(k * 18)) * 0.25; }) });
  const paste = new THREE.Group(); const tube = mesh(new THREE.CapsuleGeometry(0.1, 0.5, 4, 8), paperMat('#ffffff')); tube.rotation.z = Math.PI / 2; tube.position.y = 0.1; paste.add(tube); paste.add(box(0.12, 0.12, 0.12, '#e5574c', 0.38, 0.04, 0));
  paste.position.set(-4.0, Y + 1.6, -4.3); I.add(paste, 1.0, 'pop'); I.hot(paste, 'toothpaste');
  const towelRack = new THREE.Group(); towelRack.add(box(1.4, 0.08, 0.08, '#b0b8c0', 0, 0, 0)); const towel = box(1.1, 1.3, 0.1, '#ffd34d', 0, -1.3, 0.05); towelRack.add(towel);
  towelRack.position.set(-6.75, Y + 3.0, -1.0); towelRack.rotation.y = Math.PI / 2; I.add(towelRack, 0.9, 'pop'); I.hot(towelRack, 'towel');
  const shower = new THREE.Group();
  shower.add(box(2.4, 0.2, 2.4, '#ffffff', 0, 0, 0));
  shower.add(cyl(0.05, 0.05, 4.2, '#b0b8c0', 0.9, 0.2, -1.0, 8));
  const head = cyl(0.3, 0.15, 0.2, '#b0b8c0', 0.6, 4.1, -0.8, 12); head.rotation.x = 0.4; shower.add(head);
  for (let k = 0; k < 5; k++) shower.add(box(0.45, 3.4, 0.05, k % 2 ? '#bfe6f7' : '#d6f0fa', -1.0 + k * 0.45, 0.9, 1.15));
  shower.position.set(-2.4, Y, -3.6);
  I.add(shower, 0.65, 'rise'); I.hot(shower, 'shower');

  // ---------- 廚房 ----------
  I.add(box(8.6, 1.6, 1.4, '#ffffff', 3.4, Y, -4.5), 0.45, 'rise');
  I.add(box(8.6, 0.12, 1.5, '#c8925a', 3.4, Y + 1.6, -4.5), 0.55, 'rise');
  const fridge = new THREE.Group();
  fridge.add(box(1.9, 4.2, 1.6, '#eef3f6', 0, 0, 0));
  const inside = box(1.6, 3.8, 0.1, '#cfe6f0', 0, 0.2, 0.75); fridge.add(inside);
  const fdoorPivot = new THREE.Group(); fdoorPivot.position.set(-0.95, 0, 0.82); fridge.add(fdoorPivot);
  const fdoor = box(1.9, 4.2, 0.18, '#f7fbfd', 0.95, 0, 0); fdoorPivot.add(fdoor);
  fdoorPivot.add(box(0.1, 1.2, 0.12, '#b0b8c0', 1.7, 1.8, 0.14));
  fdoorPivot.add(I.poster(['Shopping list'], 0.8, 0.6, 0.9, 3.0, 0.12, { bg: '#fff3a6', border: null }));
  fridge.position.set(-0.1, Y, -4.4);
  I.add(fridge, 0.6, 'rise');
  I.fridgeOpen = false;
  const toggleFridge = (open = !I.fridgeOpen) => { I.fridgeOpen = open; const a = fdoorPivot.rotation.y; return I.tween(0.5, (t) => { fdoorPivot.rotation.y = a + ((open ? -1.9 : 0) - a) * t; }); };
  I.hot(fridge, 'fridge', { use: () => toggleFridge(), pos: new THREE.Vector3(0, 2, 1) });
  I.toggleFridge = toggleFridge;
  I.fridgeShelf = (i) => new THREE.Vector3(-0.1 + (i % 3) * 0.5 - 0.5, Y + 1.0 + Math.floor(i / 3) * 1.1, -4.0);
  const stove = new THREE.Group();
  stove.add(box(1.8, 0.08, 1.2, '#3b3f46', 0, 0, 0));
  for (const x of [-0.45, 0.45]) { const b = cyl(0.3, 0.3, 0.04, '#555', x, 0.08, 0, 14); stove.add(b); }
  const fire = cyl(0.28, 0.28, 0.03, new THREE.MeshBasicMaterial({ color: '#ff8a3d', transparent: true, opacity: 0 }), -0.45, 0.12, 0, 14); stove.add(fire);
  stove.position.set(2.4, Y + 1.72, -4.5);
  I.add(stove, 0.8, 'pop'); I.hot(stove, 'stove', { use: () => I.tween(0.4, (t) => { fire.material.opacity = I.stoveOn ? 1 - t : t; }).then(() => { I.stoveOn = !I.stoveOn; }) });
  const pan = new THREE.Group(); pan.add(cyl(0.45, 0.38, 0.14, '#2f3338', 0, 0, 0, 16)); pan.add(box(0.9, 0.06, 0.12, '#2f3338', 0.85, 0.08, 0));
  const egg = new THREE.Group(); egg.add(cyl(0.3, 0.3, 0.03, '#ffffff', 0, 0.12, 0, 14)); egg.add(sphere(0.1, '#ffc93c', 0, 0.16, 0)); egg.visible = false; pan.add(egg);
  pan.position.set(1.95, Y + 1.85, -4.5);
  I.add(pan, 0.95, 'pop');
  I.hot(pan, 'frying_pan', { use: () => { egg.visible = true; egg.scale.setScalar(0.01); return I.tween(0.7, (t) => egg.scale.setScalar(Math.max(0.01, t))); } });
  const toaster = new THREE.Group();
  toaster.add(box(0.9, 0.65, 0.6, '#e5574c', 0, 0, 0, { round: 0.12 }));
  const toast = new THREE.Group(); toast.add(box(0.3, 0.45, 0.08, '#e0a96a', -0.15, 0, 0)); toast.add(box(0.3, 0.45, 0.08, '#e0a96a', 0.15, 0, 0)); toast.position.y = 0.3; toaster.add(toast);
  toaster.position.set(4.3, Y + 1.72, -4.5);
  I.add(toaster, 1.0, 'pop');
  I.hot(toaster, 'toaster', { use: () => I.tween(0.6, (t, k) => { toast.position.y = 0.3 + Math.sin(k * Math.PI) * 0.6 + k * 0.2; }) });
  const cm = new THREE.Group();
  cm.add(box(0.8, 1.2, 0.7, '#3b3f46', 0, 0, 0, { round: 0.08 }));
  cm.add(box(0.6, 0.12, 0.3, '#3b3f46', 0, 1.0, 0.45));
  const steam = new THREE.Group(); for (let k = 0; k < 3; k++) { const s = sphere(0.1 + k * 0.03, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 }), 0, 0.6 + k * 0.25, 0.5); steam.add(s); } cm.add(steam);
  cm.position.set(5.6, Y + 1.72, -4.6);
  I.add(cm, 1.05, 'pop');
  const mug = F.cup('#4f9fcf', 1.2); const handle = mesh(new THREE.TorusGeometry(0.12, 0.04, 5, 10), paperMat('#4f9fcf')); handle.position.set(0.22, 0.25, 0); mug.add(handle);
  const coffeeTop = cyl(0.17, 0.17, 0.02, '#6b4226', 0, 0.46, 0, 14); coffeeTop.visible = false; mug.add(coffeeTop);
  mug.position.set(5.6, Y + 1.72, -3.95);
  I.add(mug, 1.1, 'pop');
  I.hot(cm, 'coffee_maker', { use: () => I.tween(1.4, (t, k) => { steam.children.forEach((s, i) => { s.material.opacity = Math.sin(k * Math.PI) * 0.8; s.position.y = 0.6 + i * 0.25 + k * 0.6; }); coffeeTop.visible = k > 0.5; }) });
  I.hot(mug, 'mug', { use: () => I.tween(0.8, (t, k) => { mug.position.y = Y + 1.72 + Math.sin(k * Math.PI) * 0.6; mug.rotation.z = Math.sin(k * Math.PI) * 0.6; }) });
  I.mugFill = () => { coffeeTop.visible = true; };
  const kettle = new THREE.Group(); kettle.add(cyl(0.35, 0.42, 0.7, '#ffc93c', 0, 0, 0, 14)); kettle.add(box(0.5, 0.08, 0.12, '#3b3f46', 0, 0.82, 0)); const spout = cyl(0.06, 0.09, 0.4, '#ffc93c', -0.45, 0.4, 0, 8); spout.rotation.z = 0.9; kettle.add(spout);
  kettle.position.set(6.9, Y + 1.72, -4.5); I.add(kettle, 1.1, 'pop'); I.hot(kettle, 'kettle');
  // 果盤與麵包架（收納任務用）
  const bowl = new THREE.Group(); bowl.add(cyl(0.6, 0.35, 0.35, '#b39ddb', 0, 0, 0, 16)); bowl.position.set(7.6, Y + 1.72, -4.0);
  I.add(bowl, 1.15, 'pop'); I.hot(bowl, 'fruit_bowl', { word: 'bowl' });
  const breadBox = new THREE.Group(); breadBox.add(box(1.0, 0.6, 0.7, '#c8925a', 0, 0, 0, { round: 0.1 })); breadBox.add(box(1.02, 0.1, 0.5, '#a8794f', 0, 0.45, 0.12));
  breadBox.position.set(3.4, Y + 1.72, -4.6); I.add(breadBox, 1.12, 'pop'); I.hot(breadBox, 'bread_box', { word: null, label: 'bread box' });
  const table = F.table(3, 2, '#c8925a', 1.5); table.position.set(4, Y, 2.2); I.add(table, 0.7, 'rise'); I.hot(table, 'table');
  for (const [x, z, r] of [[2.2, 2.2, Math.PI / 2], [5.8, 2.2, -Math.PI / 2]]) { const c = F.chair('#7fd1b0'); c.position.set(x, Y, z); c.rotation.y = r; I.add(c, 0.8, 'rise'); I.hot(c, 'chair' + x, { word: 'chair' }); }
  I.tableSpot = (i) => new THREE.Vector3(3.0 + (i % 4) * 0.65, Y + 1.5, 1.8 + Math.floor(i / 4) * 0.7);

  // ---------- 客廳與書房 ----------
  const sofa = new THREE.Group();
  sofa.add(box(4.2, 0.9, 1.8, '#4caf7a', 0, 0.2, 0, { round: 0.2 }));
  sofa.add(box(4.2, 1.6, 0.5, '#4caf7a', 0, 0.4, -0.7, { round: 0.2 }));
  for (const sx of [-1, 1]) sofa.add(box(0.5, 1.2, 1.8, '#3f9a6a', sx * 2.0, 0.2, 0, { round: 0.2 }));
  sofa.add(box(0.8, 0.2, 1.6, '#3b3b3b', -1.6, 0, 0)); sofa.add(box(0.8, 0.2, 1.6, '#3b3b3b', 1.6, 0, 0));
  sofa.position.set(13.5, Y, -4.0);
  I.add(sofa, 0.6, 'rise'); I.hot(sofa, 'sofa');
  const desk = new THREE.Group(); desk.add(box(2.6, 0.12, 1.3, '#f2e0c0', 0, 1.6)); for (const sx of [-1, 1]) desk.add(box(0.12, 1.6, 1.2, '#f2e0c0', sx * 1.2, 0, 0));
  desk.position.set(10.4, Y, -4.4); I.add(desk, 0.55, 'rise'); I.hot(desk, 'desk');
  const lapTex = screenTexture((g, w, h) => { g.fillStyle = '#24323d'; g.fillRect(0, 0, w, h); });
  const laptop = new THREE.Group(); laptop.add(box(1.2, 0.06, 0.8, '#c9ced4', 0, 0, 0)); const lscr = F.screen(1.1, 0.7, lapTex); lscr.position.set(0, 0.45, -0.38); lscr.rotation.x = -0.2; laptop.add(lscr);
  laptop.position.set(10.6, Y + 1.72, -4.4); I.add(laptop, 1.0, 'pop');
  const drawLap = (on) => { const g = lapTex.userData.g; g.fillStyle = on ? '#e8f4fb' : '#24323d'; g.fillRect(0, 0, 512, 320); if (on) { g.fillStyle = '#4f9fcf'; g.fillRect(0, 0, 512, 50); g.fillStyle = '#fff'; g.font = '800 28px sans-serif'; g.fillText('Inbox (2)', 20, 35); g.fillStyle = '#4a3626'; g.font = '700 24px sans-serif'; g.fillText('Mia: Stand-up at 9:30', 20, 110); g.fillText('Emma: New muffins today!', 20, 160); } lapTex.needsUpdate = true; };
  I.hot(laptop, 'laptop', { use: () => { I.lapOn = !I.lapOn; drawLap(I.lapOn); return Promise.resolve(); } });
  const shelf = F.shelf(3.2, 4.2, 1.2, '#c8925a', 4); shelf.position.set(16.2, Y, -1.4); shelf.rotation.y = -Math.PI / 2;
  const bookCols = ['#e5574c', '#4f9fcf', '#ffc93c', '#4caf7a', '#b39ddb', '#ff9f43'];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) shelf.add(box(0.36, 0.7 + ((r + k) % 3) * 0.06, 0.85, bookCols[(r * 3 + k) % 6], -1.2 + k * 0.48, r * 1.03 + 0.1, 0.05));
  I.add(shelf, 0.65, 'rise'); I.hot(shelf, 'bookshelf');
  const cal = I.poster(['DECEMBER', 'Today: ✔'], 1.4, 1.5, 10.4, 4.0, BZ + 0.06, { bg: '#ffffff', border: '#e5574c' }); I.add(cal, 0.9, 'flip'); I.hot(cal, 'calendar');
  // 牆上的時鐘（日常作息任務會轉動指針）
  const wclock = new THREE.Group();
  const wf = cyl(0.75, 0.75, 0.12, '#ffffff', 0, 0, 0, 28); wf.rotation.x = Math.PI / 2; wclock.add(wf);
  const ring = mesh(new THREE.TorusGeometry(0.75, 0.08, 6, 28), paperMat('#c8925a')); wclock.add(ring);
  const hourH = box(0.07, 0.4, 0.04, '#333', 0, 0, 0.1); hourH.geometry.translate(0, 0.2, 0); hourH.position.y = 0;
  const minH = box(0.05, 0.6, 0.04, '#333', 0, 0, 0.12); minH.geometry.translate(0, 0.3, 0); minH.position.y = 0;
  wclock.add(hourH, minH);
  wclock.position.set(13.5, Y + 4.6, BZ + 0.1);
  I.add(wclock, 0.95, 'pop'); I.hot(wclock, 'clock');
  I.setClock = (h, m = 0) => { hourH.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; minH.rotation.z = -m / 60 * Math.PI * 2; };
  I.setClock(7, 0);
  const lamp2 = new THREE.Group(); lamp2.add(cyl(0.06, 0.06, 0.6, '#333', 0, 0, 0, 6)); const sh2 = mesh(new THREE.ConeGeometry(0.35, 0.4, 12, 1, true), lampMat()); sh2.position.y = 0.75; lamp2.add(sh2);
  lamp2.position.set(11.4, Y + 1.72, -4.6); I.add(lamp2, 1.05, 'pop');
  // 門口：門、鑰匙、鞋、背包
  const fdoor2 = new THREE.Group(); fdoor2.add(box(0.2, 4.0, 2.0, '#4f9fcf', 0, 0, 0)); fdoor2.add(sphere(0.1, '#ffc93c', -0.15, 2.0, 0.7));
  fdoor2.position.set(16.75, Y, 3.2);
  const doorPivot = new THREE.Group(); doorPivot.position.set(16.75, Y, 2.2); fdoor2.position.set(0, 0, 1.0); doorPivot.add(fdoor2);
  I.add(doorPivot, 0.7, 'rise');
  I.hot(doorPivot, 'door', { use: () => I.tween(0.6, (t) => { doorPivot.rotation.y = t * 1.2; }) });
  I.closeDoor = () => { doorPivot.rotation.y = 0; };
  const hook = new THREE.Group(); hook.add(box(0.1, 0.5, 1.2, '#c8925a', 0, 0, 0)); const keys = new THREE.Group(); keys.add(mesh(new THREE.TorusGeometry(0.1, 0.03, 5, 10), paperMat('#ffc93c'))); keys.add(box(0.06, 0.3, 0.03, '#d4af37', 0, -0.2, 0)); keys.position.set(-0.1, -0.1, 0.2); hook.add(keys);
  hook.position.set(16.7, Y + 2.8, 0.3); I.add(hook, 1.0, 'pop'); I.hot(hook, 'keys');
  const shoes = new THREE.Group(); for (const z of [0, 0.5]) { shoes.add(box(0.9, 0.35, 0.4, '#ff8a7a', 0, 0, z, { round: 0.12 })); }
  shoes.position.set(15.4, Y, 4.0); I.add(shoes, 1.05, 'pop'); I.hot(shoes, 'shoes');
  const bag = new THREE.Group(); bag.add(box(1.0, 1.2, 0.6, '#ff9f43', 0, 0, 0, { round: 0.25 })); bag.add(box(0.7, 0.4, 0.15, '#e0862a', 0, 0.3, 0.33, { round: 0.06 }));
  bag.position.set(14.0, Y, 4.3); I.add(bag, 1.1, 'pop'); I.hot(bag, 'backpack');
  const plant2 = F.plant(1.2); plant2.position.set(16, Y, -4.6); I.add(plant2, 1.0, 'pop'); I.hot(plant2, 'plant2', { word: 'plant' });
  // 小花園（屋前）
  I.add(box(7, 0.3, 2.4, '#9ccc73', 13, -0.3, 7.0), 0.3, 'unfold');
  const fb = flowerBed(4, 1.2, 3); fb.position.set(12.5, 0, 7.0); I.add(fb, 1.1, 'pop'); I.hot(fb, 'flowers');
  const wc = new THREE.Group(); wc.add(cyl(0.35, 0.4, 0.6, '#4f9fcf', 0, 0, 0, 12)); const sp = cyl(0.05, 0.08, 0.8, '#4f9fcf', 0.5, 0.4, 0, 6); sp.rotation.z = -0.9; wc.add(sp);
  wc.position.set(15.6, 0, 7.0); I.add(wc, 1.15, 'pop'); I.hot(wc, 'watering_can');
  I.add(I.poster(['Garden'], 1.6, 0.5, 10.3, 0.7, 7.6, { bg: '#fffaf0', border: '#6fae5a' }), 1.2, 'flip');

  // 玩家立牌（日常作息時移動）
  I.player = makeStandee(playerSVG(state.look || 0), 2.3);
  I.player.position.set(-11, Y, 1.5);
  I.player.visible = false;
  I.root.add(I.player);
  I.npcs.player = I.player;

  // 裝飾品位置
  I.decorObjs = {};
  I.focusRoom = (x) => { I.cam.target.x = x; };
  return I;
}

// 小屋裝飾品的 3D 模型
export function buildDecorItem(id) {
  const g = new THREE.Group();
  switch (id) {
    case 'armchair': g.add(box(1.8, 0.8, 1.6, '#e89aa8', 0, 0.2, 0, { round: 0.2 })); g.add(box(1.8, 1.5, 0.4, '#e89aa8', 0, 0.4, -0.65, { round: 0.2 })); for (const s of [-1, 1]) g.add(box(0.35, 1.1, 1.6, '#d6798a', s * 0.85, 0.2, 0, { round: 0.15 })); break;
    case 'painting': g.add(box(2.2, 1.6, 0.1, '#c8925a', 0, 0, 0, { center: true })); g.add(panel(textCanvas(['☀️ 🌳 🏡'], { w: 256, h: 192, bg: '#cfe8f5', border: null }), 1.9, 1.3, 0.05)); g.children[1].position.z = 0.06; break;
    case 'floor_lamp': g.add(cyl(0.3, 0.35, 0.1, '#333', 0, 0, 0, 12)); g.add(cyl(0.05, 0.05, 3.4, '#333', 0, 0, 0, 6)); { const s = mesh(new THREE.CylinderGeometry(0.4, 0.6, 0.6, 14), lampMat('#fff1c4')); s.position.y = 3.5; g.add(s); } break;
    case 'globe': g.add(cyl(0.2, 0.25, 0.1, '#c8925a', 0, 0, 0, 10)); g.add(sphere(0.4, '#4f9fcf', 0, 0.6, 0)); g.add(sphere(0.25, '#7fb860', 0.15, 0.75, 0.2)); break;
    case 'guitar': { const b = mesh(new THREE.SphereGeometry(0.55, 14, 10), paperMat('#d9a05b')); b.scale.set(1, 1.2, 0.4); b.position.y = 0.7; g.add(b); g.add(box(0.15, 1.6, 0.1, '#7a5236', 0, 1.2, 0)); g.rotation.z = 0.2; break; }
    case 'aquarium': g.add(box(1.8, 0.8, 0.9, '#c8925a', 0, 0, 0)); g.add(box(1.7, 1.1, 0.8, new THREE.MeshStandardMaterial({ color: '#a8dcf2', transparent: true, opacity: 0.55 }), 0, 0.8, 0)); g.add(sphere(0.12, '#ff9f43', -0.3, 1.3, 0)); g.add(sphere(0.1, '#ffd34d', 0.3, 1.1, 0.1)); break;
    case 'cushion': g.add(box(0.8, 0.8, 0.3, '#ffd34d', 0, 0, 0, { round: 0.15 })); g.rotation.x = -0.3; break;
    case 'bean_bag': { const b = mesh(new THREE.SphereGeometry(0.9, 14, 10), paperMat('#4f9fcf')); b.scale.set(1, 0.7, 1); b.position.y = 0.55; g.add(b); break; }
    case 'world_map': g.add(box(2.6, 1.5, 0.08, '#8b6542', 0, 0, 0, { center: true })); { const m = panel(textCanvas(['🌍 WORLD MAP', '★ English Town  ✈  ★ Harbor City'], { w: 512, h: 290, bg: '#d6ecf2', fg: '#2f4f7f', border: null }), 2.4, 1.3, 0.04); m.position.z = 0.06; g.add(m); } break;
    case 'snow_globe': g.add(box(0.7, 1.0, 0.7, '#c8925a', 0, 0, 0)); g.add(cyl(0.3, 0.35, 0.18, '#8b6542', 0, 1.0, 0, 12)); g.add(mesh(new THREE.SphereGeometry(0.42, 16, 12), new THREE.MeshStandardMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.55 }))); g.children[2].position.y = 1.55; g.add(box(0.12, 0.4, 0.12, '#ffffff', 0, 1.2, 0)); g.add(box(0.14, 0.08, 0.14, '#e5574c', 0, 1.6, 0)); break;
    case 'telescope': for (const a of [0, 2.1, 4.2]) { const l = box(0.06, 1.6, 0.06, '#5a4636', Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35); l.rotation.z = -Math.sin(a) * 0.2; l.rotation.x = Math.cos(a) * 0.2; g.add(l); } { const t = cyl(0.14, 0.2, 1.4, '#2f4f7f', 0, 0, 0, 12); t.rotation.z = 1.0; t.position.set(-0.3, 1.8, 0); g.add(t); } break;
    case 'poster': g.add(panel(textCanvas(['Keep', 'Exploring!'], { w: 256, h: 340, bg: '#fff3a6', border: '#4f9fcf' }), 1.4, 1.85, 0.05)); break;
  }
  return g;
}
