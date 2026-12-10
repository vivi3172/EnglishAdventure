// Harbor Inn 飯店：左邊是大廳（櫃台、服務鈴、房卡、早餐與 Wi-Fi 資訊卡、電梯、行李推車），右邊是剖面客房（床、毛巾、冷氣、遙控器、電話、迷你吧）
import { Interior, F, THREE, paperMat, mesh, box, cyl, sphere, windowMat, lampMat } from './base.js';

export const HOTEL = { wifi: 'Harbor2026', room: 512, floor: 5, breakfast: '7:00 to 10:00', checkout: '11:00 a.m.' };

export function buildHotel() {
  const I = new Interior('hotel', { w: 28, d: 13, h: 7, floor: '#c9a27e', wall: '#f3e6d4', bg: '#e9d9c4', cam: { dist: 27, pitch: 0.62, target: new THREE.Vector3(0, 2, 0.3), yawRange: 0.5 } });
  const Y = I.FLOOR;
  // 大廳地毯與隔間牆
  I.add(box(12, 0.04, 8, '#7a2e3a', -7, Y, 0.6), 0.3, 'unfold');
  I.add(box(0.4, 7, 9, '#e8d6bf', 1.6, Y, -2.0), 0.3, 'rise');
  I.add(box(12, 0.03, 12.6, '#d8c3a4', 8, Y, 0), 0.3, 'unfold');
  // 櫃台
  I.add(box(6.4, 1.8, 1.4, '#6b4226', -7.4, Y, -2.8), 0.45, 'rise');
  I.add(box(6.6, 0.12, 1.5, '#efe6d6', -7.4, Y + 1.8, -2.8), 0.5, 'rise');
  I.hot(I.parts[I.parts.length - 2].obj, 'front_desk', { word: 'reception' });
  const logo = I.poster(['HARBOR INN', 'Reception'], 3.6, 1.1, -7.4, Y + 4.6, -6.25, { bg: '#2f3b4c', fg: '#ffd98a', border: null }); I.add(logo, 0.6, 'flip');
  const bell = new THREE.Group(); bell.add(cyl(0.25, 0.28, 0.06, '#c8a040', 0, 0, 0, 14)); const dome = sphere(0.22, '#d9b250', 0, 0.06, 0); dome.scale.y = 0.8; bell.add(dome); bell.add(sphere(0.05, '#c8a040', 0, 0.28, 0));
  bell.position.set(-5.2, Y + 1.93, -2.4); I.add(bell, 1.0, 'pop'); I.hot(bell, 'bell', { word: 'reception', use: () => I.tween(0.3, (t) => { bell.position.y = Y + 1.93 - Math.sin(t * Math.PI) * 0.06; }) });
  const kc = new THREE.Group(); kc.add(box(0.55, 0.03, 0.35, '#2f6f9f', 0, 0, 0)); kc.add(box(0.2, 0.01, 0.1, '#ffd98a', 0.1, 0.03, 0)); kc.position.set(-6.6, Y + 1.93, -2.3);
  I.add(kc, 1.05, 'pop'); I.hot(kc, 'key_card'); I.keyCard = kc;
  const info = I.poster(['WELCOME', `Breakfast: ${HOTEL.breakfast}`, '2nd floor · Sea View Room', `Wi-Fi: HarborInn_Guest`, `Password: ${HOTEL.wifi}`, `Check-out: ${HOTEL.checkout}`], 1.5, 1.3, -8.4, Y + 1.94, -2.4, { bg: '#fffaf0', fg: '#2f3b4c', border: '#c8925a' });
  info.rotation.x = -1.2; I.add(info, 1.1, 'pop'); I.hot(info, 'info_card', { word: 'wifi_password' });
  const brochures = new THREE.Group(); brochures.add(box(1.4, 1.8, 0.5, '#8b6542', 0, 0, 0)); for (let k = 0; k < 3; k++) brochures.add(box(0.35, 0.5, 0.04, ['#4f9fcf', '#ffc93c', '#4caf7a'][k], -0.45 + k * 0.45, 1.2, 0.27));
  brochures.position.set(-12.2, Y, -1.0); I.add(brochures, 0.7, 'rise'); I.hot(brochures, 'brochure_rack', { word: 'brochure' });
  // 電梯
  const elev = new THREE.Group(); elev.add(box(3.0, 4.4, 0.3, '#b0b8c0', 0, 0, 0)); const dl = box(1.2, 3.6, 0.1, '#d8dde2', -0.62, 0.2, 0.16); const dr = box(1.2, 3.6, 0.1, '#d8dde2', 0.62, 0.2, 0.16); elev.add(dl, dr);
  elev.add(I.poster(['▲ ▼  1 2 3 4 5'], 2.4, 0.4, 0, 4.0, 0.18, { bg: '#1d2733', fg: '#ffc93c', border: null }));
  elev.position.set(-2.0, Y, -5.9); I.add(elev, 0.5, 'rise');
  I.openElevator = () => I.tween(0.8, (t, k) => { const o = Math.sin(k * Math.PI) * 0.95; dl.position.x = -0.62 - o; dr.position.x = 0.62 + o; });
  I.hot(elev, 'elevator', { use: () => I.openElevator() });
  const cart = new THREE.Group(); cart.add(box(1.4, 0.1, 0.9, '#c8a040', 0, 0.3, 0)); for (const s of [-1, 1]) cart.add(cyl(0.05, 0.05, 2.4, '#c8a040', s * 0.65, 0.3, 0, 6)); cart.add(box(1.4, 0.08, 0.08, '#c8a040', 0, 2.7, 0));
  cart.position.set(-11.6, Y, 3.0); I.add(cart, 0.8, 'rise'); I.hot(cart, 'luggage_cart');
  const sofa = new THREE.Group(); sofa.add(box(3.0, 0.8, 1.2, '#2f6f7a', 0, 0, 0, { round: 0.15 })); sofa.add(box(3.0, 1.0, 0.3, '#2f6f7a', 0, 0.6, -0.45, { round: 0.12 }));
  sofa.position.set(-5.6, Y, 3.4); I.add(sofa, 0.7, 'rise'); I.hot(sofa, 'sofa_h', { word: 'sofa' });
  const pl = F.plant(1.5); pl.position.set(-0.4, Y, 4.6); I.add(pl, 1.0, 'pop'); I.hot(pl, 'plant_h', { word: 'plant' });
  // ===== 客房（右半邊剖面） =====
  const rn = I.poster([`ROOM ${HOTEL.room}`], 1.8, 0.5, 4.2, Y + 5.6, -6.25, { bg: '#2f3b4c', fg: '#ffd98a', border: null }); I.add(rn, 0.7, 'flip');
  const bed = new THREE.Group(); bed.add(box(3.4, 0.8, 4.2, '#8b6542', 0, 0, 0)); bed.add(box(3.3, 0.45, 4.0, '#ffffff', 0, 0.8, 0.05)); bed.add(box(3.4, 1.6, 0.25, '#8b6542', 0, 0.8, -2.0));
  bed.add(box(3.32, 0.15, 2.2, '#4f8fd0', 0, 1.25, 0.9)); for (const x of [-0.8, 0.8]) bed.add(box(1.2, 0.3, 0.7, '#f7f3e8', x, 1.25, -1.4, { round: 0.12 }));
  bed.position.set(8.4, Y, -2.6); I.add(bed, 0.6, 'rise'); I.hot(bed, 'bed_h', { word: 'bed' });
  I.towels = new THREE.Group(); for (let k = 0; k < 2; k++) I.towels.add(box(0.9, 0.18, 0.6, '#ffffff', 0, k * 0.18, 0, { round: 0.06 }));
  I.towels.position.set(8.4, Y + 1.4, -0.2); I.root.add(I.towels); I.towels.visible = false; I.hot(I.towels, 'towels', { word: 'towel' });
  I.deliverTowels = () => { I.towels.visible = true; I.towels.scale.setScalar(0.01); return I.tween(0.5, (t) => I.towels.scale.setScalar(Math.max(0.01, t))); };
  // 冷氣（會壞掉）與遙控器
  const ac = new THREE.Group(); ac.add(box(2.6, 0.8, 0.6, '#f7f7f7', 0, 0, 0, { round: 0.12 })); ac.add(box(2.2, 0.06, 0.05, '#c6cbd1', 0, 0.12, 0.31));
  const acLight = sphere(0.06, new THREE.MeshStandardMaterial({ color: '#e5574c', emissive: '#e5574c', emissiveIntensity: 0.8 }), 1.0, 0.6, 0.31); ac.add(acLight);
  const wind = new THREE.Group(); for (let k = 0; k < 3; k++) wind.add(box(1.6, 0.03, 0.03, new THREE.MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: 0 }), 0, -0.3 - k * 0.3, 0.6)); ac.add(wind);
  ac.position.set(8.0, Y + 5.0, -6.3); I.add(ac, 0.9, 'drop');
  I.acBroken = true;
  I.acWorks = () => { I.acBroken = false; acLight.material.color.set('#4cd07a'); acLight.material.emissive.set('#4cd07a'); };
  I.acBreak = () => { I.acBroken = true; acLight.material.color.set('#e5574c'); acLight.material.emissive.set('#e5574c'); };
  I.blowAC = () => I.tween(1.2, (t, k) => { wind.children.forEach((w, i) => { w.material.opacity = I.acBroken ? 0 : Math.sin(k * Math.PI) * 0.7; w.position.z = 0.6 + k * (1 + i * 0.3); }); });
  I.hot(ac, 'air_conditioner', { use: () => I.blowAC() });
  const remote = new THREE.Group(); remote.add(box(0.25, 0.08, 0.6, '#f7f7f7', 0, 0, 0, { round: 0.03 })); remote.add(box(0.12, 0.02, 0.12, '#4f8fd0', 0, 0.08, -0.15));
  const nightstand = F.table(1.2, 1.0, '#8b6542', 1.2); nightstand.position.set(5.8, Y, -4.2); I.add(nightstand, 0.7, 'rise');
  remote.position.set(5.6, Y + 1.22, -4.0); I.add(remote, 1.0, 'pop'); I.hot(remote, 'remote', { use: () => I.blowAC() });
  const phone = new THREE.Group(); phone.add(box(0.5, 0.2, 0.4, '#2f3b4c', 0, 0, 0)); phone.add(box(0.55, 0.12, 0.15, '#2f3b4c', 0, 0.22, 0)); phone.position.set(6.1, Y + 1.22, -4.4);
  I.add(phone, 1.05, 'pop'); I.hot(phone, 'telephone');
  // 迷你吧、書桌、窗
  const mb = new THREE.Group(); mb.add(box(1.2, 1.2, 1.0, '#6b4226', 0, 0, 0)); mb.add(box(1.0, 0.9, 0.05, '#4a3020', 0, 0.15, 0.52));
  mb.position.set(12.4, Y, -1.4); I.add(mb, 0.7, 'rise'); I.hot(mb, 'minibar');
  const desk = F.table(2.2, 1.0, '#8b6542', 1.4); desk.position.set(12.0, Y, 2.4); desk.rotation.y = Math.PI / 2; I.add(desk, 0.7, 'rise'); I.hot(desk, 'desk_h', { word: 'desk' });
  const tv = F.screen(2.2, 1.2, null); tv.userData.screen.material = new THREE.MeshBasicMaterial({ color: '#1d2733' }); tv.position.set(13.6, Y + 2.6, 2.4); tv.rotation.y = -Math.PI / 2; I.add(tv, 0.9, 'pop'); I.hot(tv, 'tv', { word: 'monitor' });
  I.add(box(0.1, 2.6, 3.2, windowMat('#9fd0ea'), 13.8, Y + 1.8, -3.2), 0.7, 'pop');
  const curtainL = box(0.12, 3.2, 0.8, '#c06c84', 13.6, Y + 1.5, -5.0); I.add(curtainL, 0.8, 'drop'); I.hot(curtainL, 'curtains_h', { word: 'curtains' });
  for (const x of [-9, -4, 6, 11]) { const l = new THREE.Group(); l.add(cyl(0.02, 0.02, 1.2, '#333', 0, 0, 0, 4)); const s2 = mesh(new THREE.ConeGeometry(0.45, 0.5, 12, 1, true), lampMat('#ffe2a8')); s2.position.y = -0.1; l.add(s2); l.position.set(x, Y + 5.6, x < 0 ? 0 : 1.5); I.add(l, 1.2, 'drop'); }
  I.npc('leo', -7.4, -4.4);
  I.npc('customer4', -3.4, 2.4, { scale: 2.1, delay: 1.4 });
  I.warm.intensity = 8;
  return I;
}
