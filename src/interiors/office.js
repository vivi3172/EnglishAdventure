// Bytewood Tech：開放辦公區、你的座位、任務看板、會議室（白板、視訊螢幕）、伺服器機櫃
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere, lampMat, windowMat, screenTexture } from './base.js';
import { FONT_EN } from '../engine/paper.js';

export function buildOffice() {
  const I = new Interior('office', { w: 26, d: 13, h: 6.4, floor: '#c9ced4', wall: '#eef3f6', bg: '#dde6ec', cam: { dist: 25, pitch: 0.72, target: new THREE.Vector3(-1, 1.6, 0), yawRange: 0.5 } });
  const Y = I.FLOOR;
  I.add(box(17, 0.04, 13, '#b9c4cc', -4.5, Y, 0), 0.1, 'unfold');
  // 窗
  for (const x of [-10, -6, -2]) I.add(box(3.2, 2.6, 0.12, windowMat('#cfeaf5'), x, Y + 3.0, -6.3), 0.6, 'pop');
  I.add(I.poster(['Bytewood Tech', 'Build things people love'], 4.2, 1.2, 2.0, Y + 4.8, -6.25, { bg: '#ffffff', border: '#6c7ae0' }), 0.7, 'flip');
  // 桌子與電腦
  const desk = (x, z, color = '#f2e0c0') => { const g = new THREE.Group(); g.add(box(3.0, 0.12, 1.6, color, 0, 1.55)); for (const sx of [-1, 1]) g.add(box(0.12, 1.55, 1.5, '#9aa6ad', sx * 1.4, 0, 0)); g.position.set(x, Y, z); return g; };
  const comp = (tex) => { const g = new THREE.Group(); const s = F.screen(1.7, 1.05, tex); s.position.set(0, 1.0, 0); g.add(s); g.add(box(0.15, 0.5, 0.15, '#2b3138', 0, 0, -0.05)); g.add(box(0.6, 0.05, 0.4, '#2b3138', 0, 0, 0)); const kb = box(1.2, 0.06, 0.4, '#e6e9ec', 0, 0, 0.6); g.add(kb); const mouse = box(0.18, 0.08, 0.26, '#e6e9ec', 0.9, 0, 0.6, { round: 0.06 }); g.add(mouse); g.userData = { kb, mouse }; return g; };
  // 你的座位
  I.screenTex = screenTexture((g, w, h) => { g.fillStyle = '#1e2a33'; g.fillRect(0, 0, w, h); });
  const myDesk = desk(-8.5, -2.2, '#fff1c4'); I.add(myDesk, 0.5, 'rise'); I.hot(myDesk, 'desk');
  const myPC = comp(I.screenTex); myPC.position.set(-8.5, Y + 1.67, -2.6); I.add(myPC, 0.9, 'pop');
  I.hot(myPC.children[0], 'my_computer', { word: 'computer' }); I.hot(myPC.userData.kb, 'keyboard'); I.hot(myPC.userData.mouse, 'mouse', { word: null, label: 'mouse' });
  I.add(I.poster(['YOUR DESK'], 1.6, 0.45, -8.5, Y + 1.0, -1.35, { bg: '#ffc93c', border: null }), 1.0, 'flip');
  const chair = F.chair('#33475b'); chair.position.set(-8.5, Y, -0.6); chair.rotation.y = Math.PI; I.add(chair, 0.7, 'rise');
  const myMug = F.cup('#ffc93c', 1.1); myMug.position.set(-7.3, Y + 1.67, -1.9); I.add(myMug, 1.0, 'pop'); I.hot(myMug, 'mug');
  I.drawScreen = (kind, data = {}) => {
    const g = I.screenTex.userData.g, W = 512, H = 320;
    g.fillStyle = '#1e2a33'; g.fillRect(0, 0, W, H);
    g.font = `800 22px ${FONT_EN}`;
    if (kind === 'error') {
      g.fillStyle = '#fff'; g.fillRect(40, 40, 432, 240); g.fillStyle = '#e5574c'; g.fillRect(40, 40, 432, 46);
      g.fillStyle = '#fff'; g.fillText('⚠ Error 500', 56, 72); g.fillStyle = '#333'; g.font = `700 20px ${FONT_EN}`;
      g.fillText('Something went wrong.', 56, 130); g.fillText('Could not log in.', 56, 165); g.fillStyle = '#888'; g.fillText('LoginService: timeout', 56, 220);
    } else if (kind === 'code') {
      const lines = ['function getTotal(items) {', '  let total = 0;', '  for (const i of items) {', '    total += i.price;', '  }', '  return total;', '}'];
      lines.forEach((l, i) => { g.fillStyle = i % 3 ? '#9fe6b8' : '#7ff0ff'; g.fillText(l, 24, 50 + i * 36); });
    } else if (kind === 'deploy') {
      g.fillStyle = '#4cd07a'; g.fillText('✔ Build passed', 30, 70); g.fillText('✔ Tests passed', 30, 120); g.fillStyle = data.done ? '#4cd07a' : '#ffd34d'; g.fillText(data.done ? '✔ Deployed to production' : '… Deploying', 30, 170);
    } else if (kind === 'mail') {
      g.fillStyle = '#e8f4fb'; g.fillRect(0, 0, W, H); g.fillStyle = '#4f9fcf'; g.fillRect(0, 0, W, 50); g.fillStyle = '#fff'; g.fillText('Inbox', 20, 34);
      g.fillStyle = '#333'; (data.lines || ['Ms. Rivera: Report page', 'Mia: Stand-up at 9:30']).forEach((l, i) => g.fillText(l, 20, 100 + i * 46));
    } else {
      g.fillStyle = '#6c7ae0'; g.font = `900 34px ${FONT_EN}`; g.fillText('Bytewood', 150, 150); g.fillStyle = '#9aa6ad'; g.font = `700 20px ${FONT_EN}`; g.fillText('Click to open', 190, 200);
    }
    I.screenTex.needsUpdate = true;
  };
  I.drawScreen('home');
  // 同事座位
  const others = [[-3.6, -2.2, '#6c7ae0'], [-8.5, 2.8, '#7fd1b0'], [-3.6, 2.8, '#e89aa8']];
  others.forEach(([x, z, c], i) => {
    const d = desk(x, z); I.add(d, 0.55 + i * 0.05, 'rise'); I.hot(d, 'desk' + i, { word: 'desk' });
    const t = screenTexture((g, w, h) => { g.fillStyle = '#1e2a33'; g.fillRect(0, 0, w, h); for (let k = 0; k < 8; k++) { g.fillStyle = ['#7ff0ff', '#9fe6b8', '#ffd98a'][k % 3]; g.fillRect(30 + (k % 3) * 20, 30 + k * 34, 120 + ((k * 53) % 200), 14); } });
    const pc = comp(t); pc.position.set(x, Y + 1.67, z - 0.4); I.add(pc, 0.95, 'pop'); I.hot(pc.children[0], 'monitor' + i, { word: 'monitor' });
    const ch = F.chair(c); ch.position.set(x, Y, z + 1.6); ch.rotation.y = Math.PI; I.add(ch, 0.75, 'rise');
  });
  const hp = new THREE.Group(); hp.add(mesh(new THREE.TorusGeometry(0.28, 0.05, 6, 14, Math.PI), paperMat('#333a44'))); hp.add(box(0.14, 0.24, 0.14, '#333a44', -0.28, -0.12, 0)); hp.add(box(0.14, 0.24, 0.14, '#333a44', 0.28, -0.12, 0));
  hp.position.set(-2.4, Y + 1.85, -1.9); I.add(hp, 1.1, 'pop'); I.hot(hp, 'headphones');
  // 任務看板
  const kb = new THREE.Group();
  kb.add(box(6.4, 2.8, 0.12, '#ffffff', 0, 0, 0, { center: true }));
  ['TO DO', 'IN PROGRESS', 'DONE'].forEach((t, i) => {
    kb.add(I.poster([t], 1.9, 0.38, -2.1 + i * 2.1, 1.1, 0.08, { bg: ['#fde9e6', '#fff3d6', '#e3f6ea'][i], border: null }));
    for (let k = 0; k < (3 - i % 2); k++) { const n = box(0.75, 0.55, 0.04, ['#ffd34d', '#7fd1b0', '#f7a8b8', '#9bc4e2'][(i + k) % 4], -2.45 + i * 2.1 + (k % 2) * 0.85, 0.35 - Math.floor(k / 2) * 0.7, 0.09, { center: true }); kb.add(n); }
  });
  kb.position.set(-5.8, Y + 4.5, -6.15);
  I.add(kb, 0.8, 'flip'); I.hot(kb, 'task_board');
  I.taskCard = (col) => { const n = box(0.75, 0.55, 0.06, '#ffc93c', 0, 0, 0, { center: true }); n.position.set(-2.45 + col * 2.1 + 0.85, -0.45, 0.12); kb.add(n); return n; };
  // 會議室（玻璃隔間）
  I.add(box(0.1, 4.0, 7.5, new THREE.MeshStandardMaterial({ color: '#dff3fb', transparent: true, opacity: 0.25 }), 4.2, Y, -2.4), 0.6, 'rise');
  I.add(I.poster(['Meeting Room'], 2.4, 0.5, 4.3, Y + 4.4, 1.4, { bg: '#fffaf0', border: '#6c7ae0', ry: Math.PI / 2 }), 1.0, 'flip');
  const mt = F.table(4.4, 2.2, '#ffffff', 1.5); mt.position.set(8.4, Y, -1.2); I.add(mt, 0.7, 'rise'); I.hot(mt, 'meeting', { word: 'meeting' });
  for (const [x, z, r] of [[7.2, 0.6, Math.PI], [9.6, 0.6, Math.PI], [7.2, -3.0, 0], [9.6, -3.0, 0]]) { const c = F.chair('#6c7ae0'); c.position.set(x, Y, z); c.rotation.y = r; I.add(c, 0.8, 'rise'); }
  const wb = new THREE.Group(); wb.add(box(4.4, 2.4, 0.1, '#ffffff', 0, 0, 0, { center: true })); wb.add(box(4.6, 0.12, 0.25, '#b0b8c0', 0, -1.25, 0.1, { center: true }));
  I.wbTex = screenTexture((g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); });
  const wbs = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.2), new THREE.MeshBasicMaterial({ map: I.wbTex, toneMapped: false })); wbs.position.z = 0.06; wb.add(wbs);
  wb.position.set(9.6, Y + 3.6, -6.15); I.add(wb, 0.9, 'flip'); I.hot(wb, 'whiteboard');
  I.drawBoard = (lines) => { const g = I.wbTex.userData.g; g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 320); g.font = `800 26px ${FONT_EN}`; lines.forEach((l, i) => { g.fillStyle = ['#2f6f8f', '#e5574c', '#4caf7a', '#6c7ae0'][i % 4]; g.fillText(l, 20, 44 + i * 40); }); I.wbTex.needsUpdate = true; };
  I.drawBoard(['Sprint 12', '- Login bug', '- Report page (CSV?)', '- Release on Friday']);
  // 伺服器機櫃
  const rack = new THREE.Group(); rack.add(box(1.4, 3.6, 1.2, '#2b3138', 0, 0, 0)); for (let k = 0; k < 6; k++) { rack.add(box(1.2, 0.35, 0.05, '#3b434c', 0, 0.3 + k * 0.55, 0.61)); rack.add(sphere(0.05, new THREE.MeshBasicMaterial({ color: k % 2 ? '#4cd07a' : '#7ff0ff' }), 0.45, 0.48 + k * 0.55, 0.65)); }
  rack.position.set(11.8, Y, 4.4); I.add(rack, 0.8, 'rise'); I.hot(rack, 'server');
  // 咖啡角
  const cc = new THREE.Group(); cc.add(box(2.4, 1.6, 1.0, '#c8925a', 0, 0, 0)); const machine = box(0.8, 1.0, 0.6, '#3b3f46', -0.4, 1.6, 0, { round: 0.06 }); cc.add(machine); const cm = F.cup('#ffffff', 1); cm.position.set(0.6, 1.6, 0); cc.add(cm);
  cc.position.set(0.6, Y, 5.2); I.add(cc, 0.9, 'rise'); I.hot(machine, 'office_coffee', { word: 'coffee_maker' });
  for (const [x, z] of [[-12, 5.4], [3.4, -5.6], [12, -5.6]]) { const p = F.plant(1.3); p.position.set(x, Y, z); I.add(p, 1.1, 'pop'); I.hot(p, 'plant' + x, { word: 'plant' }); }
  for (const x of [-8, -3, 8]) I.add(box(3, 0.12, 0.5, lampMat('#ffffff'), x, Y + 5.9, 0), 1.2, 'drop');
  I.npc('alex', -3.6, -0.5);
  I.npc('mia', -2.0, -4.6);
  I.npc('rivera', 8.4, -3.2, { delay: 1.4 });
  return I;
}
