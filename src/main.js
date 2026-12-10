// English Adventure — 我的英語小鎮：主程式（場景、移動、鏡頭、室內、開場、HUD）
import * as THREE from 'three';
import { $, el, UI } from './engine/ui.js';
import { Sound } from './engine/audio.js';
import { Speech } from './engine/speech.js';
import * as Save from './engine/save.js';
import { initParts, applyParts, finishParts, makeStandee, faceCamera } from './engine/popup.js';
import { Town, PLACES, GROUND_Y, ROAD_Y } from './world/town.js';
import { buildCar, applyCarLook, buildBuddy } from './world/car.js';
import { playerSVG, buddySVG, personSVG, RESIDENT_LOOKS, NPCS } from './world/art.js';
import { buildHome, buildDecorItem, DECOR_SLOTS } from './interiors/home.js';
import { buildCafe } from './interiors/cafe.js';
import { buildMarket } from './interiors/market.js';
import { buildRestaurant } from './interiors/restaurant.js';
import { buildOffice } from './interiors/office.js';
import { buildBakery } from './interiors/bakery.js';
import { buildClothing } from './interiors/clothing.js';
import { buildLibrary } from './interiors/library.js';
import { buildPark } from './interiors/park.js';
import { buildStation } from './interiors/station.js';
import { buildAirport } from './interiors/airport.js';
import { buildArrival } from './interiors/arrival.js';
import { buildHotel } from './interiors/hotel.js';
import { buildInfo } from './interiors/info.js';
import * as SRS from './learn/srs.js';
import { bindProgress, practice, addTime, noteNew, noteMission, dayLog } from './learn/progress.js';
import { MISSIONS, makeCtx } from './missions/index.js';
import { VOCAB } from './learn/vocab.js';
import * as Events from './game/events.js';
import * as Panels from './game/panels.js';
import { shadow } from './learn/activities.js';

const params = new URLSearchParams(location.search);
const TEST = params.has('test');
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

// ======================= 基本設定 =======================
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !TEST, powerPreference: 'high-performance', preserveDrawingBuffer: TEST });
renderer.setPixelRatio(Math.min(devicePixelRatio, TEST ? 1 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#bfe0f0', 160, 380);
const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 1400);
const hemi = new THREE.HemisphereLight('#fff6e4', '#b59b7a', 1.2);
const sun = new THREE.DirectionalLight('#fff1d6', 2.1);
sun.position.set(-40, 80, 50);
sun.castShadow = true;
sun.shadow.mapSize.set(TEST ? 1024 : 2048, TEST ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 260 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
scene.add(hemi, sun, sun.target);

let state = Save.load();
const sound = new Sound();
const G = {
  get state() { return state; },
  sound, phase: 'loading', interior: null, mission: null, clickHandler: null, tipSink: null,
  still: () => !!state.settings.reduceMotion,
  save: () => { savePos(); Save.save(state); },
  practice,
  learnExpose: (id, ctx) => SRS.expose(id, ctx),
  mastery: (id) => SRS.mastery(id),
  collectTip: (t) => G.tipSink?.push(t),
  recordMistake: (m) => SRS.addMistake(m),
  onHint: (kind, info) => { const L = dayLog(); L.acts.hint = (L.acts.hint || 0) + 1; if (kind === 'zh') L.acts.zh = (L.acts.zh || 0) + 1; if (info?.item && SRS.lookup(info.item)) state.learn.items[info.item] && state.learn.items[info.item].hints++; },
  onReplay: () => { const L = dayLog(); L.acts.replay = (L.acts.replay || 0) + 1; },
  buddyMood: (m) => setBuddyMood(m),
};
const ui = new UI(G);
G.ui = ui;
function bindState() {
  SRS.bindLearn(state.learn, (ev, id) => { if (ev === 'new') noteNew(id); });
  bindProgress(state);
}
bindState();

// ======================= 世界 =======================
const town = new Town(scene);
town.root.visible = false;
const car = buildCar();
scene.add(car);
const player = makeStandee(playerSVG(state.look || 0), 2.2);
scene.add(player);
const buddy = buildBuddy();
scene.add(buddy);
buddy.visible = false;
const P = { x: 0, z: 0, heading: 0, inCar: false };
const C = { x: 0, z: 0, heading: 0, speed: 0 };
const homeP = town.places.home;
function homeSpot() { return { x: homeP.doorW.x, z: homeP.doorW.z + 3.2 }; }

// 路上的居民（會依天氣撐傘）
const residents = [];
const loops = [[-45.6, -4.4, 4.4, 45.6], [4.4, 45.6, -45.6, -4.4], [4.4, 45.6, 4.4, 45.6], [-45.6, -4.4, -45.6, -4.4]];
loops.forEach((L, i) => {
  const look = RESIDENT_LOOKS[i % RESIDENT_LOOKS.length];
  const s = makeStandee(personSVG(look), 2.0);
  s.userData.resident = { i, look, L, t: Math.random() * 4, speed: 0.018 + Math.random() * 0.01, umbrella: false };
  s.traverse((o) => { if (o.isMesh) o.userData.resident = i; });
  scene.add(s); residents.push(s);
});
// 站在店門口的鎮民（第二章場景的主人）
const townNpcs = [];
for (const [id, placeId, dx, dz] of [['sophie', 'park', 6, -5], ['sam', 'park', -4, -6]]) {
  const p = town.places[placeId];
  const s = makeStandee(personSVG(NPCS[id].look), 2.1);
  const base = placeId === 'park' ? { x: p.def.x, z: p.def.z } : p.doorW;
  s.position.set(base.x + dx, GROUND_Y, base.z + dz);
  s.traverse((o) => { if (o.isMesh) o.userData.townNpc = id; });
  s.visible = false;
  s.userData.place = placeId;
  scene.add(s); townNpcs.push(s);
}

// ======================= 室內 =======================
const BUILDERS = { home: () => buildHome(state), cafe: buildCafe, market: buildMarket, restaurant: buildRestaurant, office: buildOffice, bakery: buildBakery, clothing: buildClothing, library: buildLibrary, park: buildPark, station: buildStation, airport: buildAirport, arrival: buildArrival, hotel: buildHotel, info: buildInfo };
const interiors = {};
function getInterior(id) {
  if (!interiors[id]) {
    const I = BUILDERS[id]();
    I.id = id;
    if (id === 'home') placeDecor(I);
    I.startPop(true);
    interiors[id] = I;
  }
  return interiors[id];
}
G.sceneWords = (sid) => getInterior(sid).wordsHere();
function placeDecor(I) {
  for (const [id, o] of Object.entries(I.decorObjs)) { I.root.remove(o); I.hots.delete('decor_' + id); }
  I.decorObjs = {};
  for (const id of state.decor.placed) {
    const s = DECOR_SLOTS[id]; if (!s) continue;
    const o = buildDecorItem(id);
    o.position.set(s.x, s.wall ? s.y : s.onDesk ? I.FLOOR + 1.72 : I.FLOOR, s.z);
    I.root.add(o); I.decorObjs[id] = o;
    I.hot(o, 'decor_' + id, { word: id });
  }
}
G.applyDecor = () => { if (interiors.home) placeDecor(interiors.home); };
G.applyCarLook = () => applyCarLook(car, state.carDecor);
const SCENE_HOST = { home: 'buddy', cafe: 'emma', market: 'oliver', restaurant: 'grace', office: 'mia', bakery: 'ben', clothing: 'chloe', library: 'lily', park: 'sam', station: 'noah', airport: 'ava', arrival: 'grant', hotel: 'leo', info: 'sophie' };
const PLACE_OF_SCENE = { home: 'home', cafe: 'cafe', market: 'market', restaurant: 'restaurant', office: 'tech', bakery: 'bakery', clothing: 'clothing', library: 'library', park: 'park', station: 'station', airport: 'airport', arrival: 'arrival', hotel: 'hotel', info: 'info' };
const AMB = { home: 'home', cafe: 'cafe', market: 'market', restaurant: 'restaurant', office: 'office', bakery: 'bakery', clothing: 'market', library: 'library', park: 'park', station: 'station', airport: 'airport', arrival: 'airport', hotel: 'hotel', info: 'cafe' };
const MUSIC = { office: 'office', park: 'town', station: 'town', airport: 'town', arrival: 'town' };
// 旅行世界：不在小鎮地圖上，要搭火車／飛機前往
const TRAVEL = {
  airport: { id: 'airport', interior: 'airport', en: 'Maple Airport', zh: '楓葉機場', icon: '✈️', word: 'airport', world: 'airport' },
  arrival: { id: 'arrival', interior: 'arrival', en: 'Harbor City Airport', zh: '港灣市機場（入境）', icon: '🛬', word: 'arrival', world: 'harbor' },
  hotel: { id: 'hotel', interior: 'hotel', en: 'Harbor Inn', zh: '港灣旅館', icon: '🏨', word: 'hotel', world: 'harbor' },
  info: { id: 'info', interior: 'info', en: 'Tourist Information', zh: '旅遊服務中心', icon: 'ℹ️', word: 'tourist_info', world: 'harbor' },
};
G.TRAVEL = TRAVEL;
const placeDef = (id) => town.places[id]?.def || TRAVEL[id];
const worldOf = (id) => TRAVEL[id]?.world || 'town';
const doneM = (id) => !!state.missions[id]?.done;
const doneCount = () => Object.values(state.missions).filter((m) => m.done).length;
// 解鎖條件：完成 6 個生活任務後可以去機場；買好車票才能搭火車；通過安檢登機後才能到港灣市
const TRAVEL_READY = 6;
function travelLock(id) {
  const w = worldOf(id);
  if (w === 'town') return null;
  if (doneCount() < TRAVEL_READY) return { en: `Complete ${TRAVEL_READY - doneCount()} more missions in English Town to unlock travel.`, zh: `在小鎮再完成 ${TRAVEL_READY - doneCount()} 個任務，就能解鎖旅行。` };
  if (!doneM('train_ticket')) return { en: 'First, buy a train ticket to the airport at the Train Station.', zh: '先到火車站買一張去機場的車票。' };
  if (w === 'harbor' && !doneM('security_gate')) return { en: 'Check in and board your flight at Maple Airport first.', zh: '先在楓葉機場報到、通過安檢並登機。' };
  return null;
}
G.travelLock = travelLock;
function missionLock(m) {
  return m.requires?.(state, { doneCount: doneCount() }) || travelLock(PLACE_OF_SCENE[m.scene]) || null;
}
G.missionLock = missionLock;

// ======================= 鏡頭 =======================
const cam = { mode: 'follow', yaw: 0, pitch: 0.82, dist: 26, target: new THREE.Vector3(), pos: new THREE.Vector3(), occl: 0 };
const camGoal = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
const lookAt = new THREE.Vector3();
function sphericalPos(target, yaw, pitch, dist) {
  return new THREE.Vector3(target.x + Math.sin(yaw) * Math.cos(pitch) * dist, target.y + Math.sin(pitch) * dist, target.z + Math.cos(yaw) * Math.cos(pitch) * dist);
}
const coverView = () => ({ pos: new THREE.Vector3(37, 120, 125), look: new THREE.Vector3(37, -4, 2) });

// ======================= 輸入 =======================
const keys = new Set();
const joy = { x: 0, y: 0, active: false };
let lastInput = performance.now();
const typing = () => ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
addEventListener('keydown', (e) => {
  if (typing()) return;
  lastInput = performance.now();
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'escape') { if (!$('wordpop').classList.contains('hidden')) ui.closeWordPop(); else if (ui.modalOpen && !$('modal-close').classList.contains('hidden')) ui.closeModal(true); return; }
  if ((k === 'enter' || k === ' ') && ui.talkOpen && !ui.modalOpen) { ui.pressNext(); return; }
  if (ui.modalOpen) return;
  keys.add(k);
  if (k === 'e') { const b = $('ctx-action'); if (!b.classList.contains('hidden')) b.click(); }
  if (k === 'f' && G.phase === 'town') toggleRide();
  if (k === 'c' && G.phase === 'town') toggleCam();
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

// 搖桿（觸控）
const joyEl = $('joystick'), stick = joyEl.querySelector('.stick');
let joyId = null, joyC = { x: 0, y: 0 };
joyEl.addEventListener('pointerdown', (e) => { joyId = e.pointerId; joyEl.setPointerCapture(e.pointerId); const r = joyEl.getBoundingClientRect(); joyC = { x: r.left + r.width / 2, y: r.top + r.height / 2, R: r.width / 2 }; joyMove(e); joy.active = true; });
joyEl.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) joyMove(e); });
const joyEnd = (e) => { if (e.pointerId !== joyId) return; joyId = null; joy.x = joy.y = 0; joy.active = false; stick.style.transform = ''; };
joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
function joyMove(e) {
  let dx = e.clientX - joyC.x, dy = e.clientY - joyC.y;
  const d = Math.hypot(dx, dy), m = joyC.R * 0.75;
  if (d > m) { dx *= m / d; dy *= m / d; }
  joy.x = dx / m; joy.y = dy / m;
  stick.style.transform = `translate(${dx}px, ${dy}px)`;
  lastInput = performance.now();
}

// 畫面拖曳（旋轉）、滾輪／雙指（縮放）、點擊（互動）
const pointers = new Map();
let drag = null, pinch0 = 0;
canvas.addEventListener('pointerdown', (e) => {
  sound.init();
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  canvas.setPointerCapture(e.pointerId);
  if (pointers.size === 1) drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: false };
  else if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); drag = null; }
});
canvas.addEventListener('pointermove', (e) => {
  lastInput = performance.now();
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinch0) zoom(pinch0 / d); pinch0 = d; return;
  }
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 7) drag.moved = true;
    drag.x = e.clientX; drag.y = e.clientY;
    if (drag.moved) rotateCam(dx, dy);
  } else if (e.pointerType === 'mouse') hoverAt(e.clientX, e.clientY);
});
const endPtr = (e) => {
  pointers.delete(e.pointerId);
  if (drag && !drag.moved && performance.now() - drag.t < 600 && pointers.size === 0) clickAt(e.clientX, e.clientY);
  if (pointers.size === 0) drag = null;
  if (pointers.size < 2) pinch0 = 0;
};
canvas.addEventListener('pointerup', endPtr);
canvas.addEventListener('pointercancel', (e) => { pointers.delete(e.pointerId); drag = null; });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });

function rotateCam(dx, dy) {
  if (G.phase === 'inside' && G.interior) {
    const I = G.interior, c = I.cam;
    if (c.panRange) { c.target.x = THREE.MathUtils.clamp(c.target.x - dx * 0.03, -c.panRange - 1, c.panRange + 1); }
    else c.yaw = THREE.MathUtils.clamp(c.yaw - dx * 0.004, -c.yawRange, c.yawRange);
    c.pitch = THREE.MathUtils.clamp(c.pitch + dy * 0.003, 0.35, 1.2);
  } else if (G.phase === 'town') {
    cam.yaw -= dx * 0.005;
    cam.pitch = THREE.MathUtils.clamp(cam.pitch + dy * 0.003, 0.45, 1.3);
    cam.userTurn = performance.now();
  }
}
function zoom(f) {
  if (G.phase === 'inside' && G.interior) { const c = G.interior.cam; c.zoom = THREE.MathUtils.clamp((c.zoom || 1) * f, 0.6, 1.4); }
  else if (G.phase === 'town') { if (cam.mode === 'overview') cam.ovDist = THREE.MathUtils.clamp((cam.ovDist || 165) * f, 90, 230); else cam.dist = THREE.MathUtils.clamp(cam.dist * f, 12, 60); }
}

// ======================= 點擊與滑過 =======================
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function pickAt(x, y, root) {
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.intersectObject(root, true).filter((h) => h.object.visible && isVisible(h.object));
}
function isVisible(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
let hoverT = 0;
function hoverAt(x, y) {
  if (performance.now() - hoverT < 60) return; hoverT = performance.now();
  if (G.phase !== 'inside' || !G.interior) { canvas.style.cursor = ''; return; }
  const h = pickAt(x, y, G.interior.root).find((h) => h.object.userData.hot);
  G.interior.setHover(h?.object.userData.hot || null);
  canvas.style.cursor = h ? 'pointer' : '';
}
function clickAt(x, y) {
  sound.init();
  if (ui.modalOpen) return;
  if (G.phase === 'inside' && G.interior) {
    const h = pickAt(x, y, G.interior.root).find((h) => h.object.userData.hot);
    if (!h) return;
    const id = h.object.userData.hot;
    if (G.clickHandler) { const r = G.clickHandler(id); if (r) return; }
    insideClick(id);
  } else if (G.phase === 'town') {
    const hits = [...pickAt(x, y, town.root), ...residents.flatMap((r) => pickAt(x, y, r)), ...townNpcs.flatMap((r) => pickAt(x, y, r)), ...pickAt(x, y, car)].sort((a, b) => a.distance - b.distance);
    const h = hits[0]; if (!h) return;
    const o = h.object;
    if (o.userData.resident !== undefined) return residentChat(residents[o.userData.resident]);
    if (o.userData.townNpc) return townNpcChat(o.userData.townNpc);
    if (hits.some((x) => car.children.includes(x.object) || isChildOf(x.object, car)) && isChildOf(o, car)) return ui.wordPop('car', { context: 'town', actions: P.inCar ? [] : [{ label: '🚕 Get in 上車', fn: () => toggleRide() }] });
    if (o.userData.place) return placeCard(o.userData.place);
    if (o.userData.word) { G.learnExpose(o.userData.word, 'town'); return ui.wordPop(o.userData.word, { context: 'town' }); }
  }
}
const isChildOf = (o, root) => { while (o) { if (o === root) return true; o = o.parent; } return false; };

function placeCard(id) {
  const p = town.places[id], def = p.def;
  if (!p.revealed) { ui.toast('Get closer to discover this place! 靠近一點就能發現這個地點'); return; }
  G.learnExpose(def.word, 'town');
  const acts = [];
  if (def.interior || def.open) acts.push({ label: '🚗 Go there 前往', fn: () => goTo(id) });
  ui.wordPop(def.word, { context: 'town', actions: acts });
  if (def.later) ui.toast(`${def.en} is closed today. 今天休息中`);
}

// ======================= 室內點擊：認識單字、操作物品、和 NPC 聊天 =======================
async function insideClick(id) {
  const I = G.interior;
  const h = I.hots.get(id);
  if (!h) return;
  if (id.startsWith('npc:')) { if (!G.mission && !ui.talkOpen) npcChat(id.slice(4)); return; }
  if (h.use && !G.mission) h.use();
  if (!h.word) { sound.click(); return; }
  const sid = I.id;
  const list = (state.discovered[sid] = state.discovered[sid] || []);
  if (!list.includes(h.word)) {
    list.push(h.word);
    const L = dayLog(); L.found = L.found || {}; L.found[sid] = (L.found[sid] || 0) + 1;
    practice(['vocabulary'], true, 0.5);
    const total = I.wordsHere().length;
    ui.toast(`📔 New word 新單字: ${VOCAB[h.word]?.en} (${list.length}/${total})`);
    if (list.length === total) { grant({ xp: 15, coins: 10 }, 'Explorer bonus 探索獎勵'); ui.stamp('🔍', 'Explorer!', `Found everything in ${Panels.SCENES[sid].en}`); }
    updateInside();
  }
  ui.wordPop(h.word, { context: sid, actions: h.use && G.mission ? [] : h.use ? [{ label: '✋ Use 使用', fn: () => h.use() }] : [] });
  G.save();
}

// NPC 記得你：依見面次數、上一次的任務、時間給不同的招呼
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function greetLine(id) {
  const mem = (state.npc[id] = state.npc[id] || { met: 0, last: null, missions: [] });
  const name = state.nickname || 'friend';
  const pod = partOfDay();
  const hi = pod === 'morning' ? 'Good morning' : pod === 'afternoon' ? 'Good afternoon' : 'Good evening';
  let en, zh;
  if (!mem.met) { en = `${hi}! I'm ${NPCS[id].name}. You must be ${name}, the new neighbor!`; zh = `${pod === 'morning' ? '早安' : '你好'}！我是 ${NPCS[id].name}，你一定是新搬來的 ${name}！`; }
  else {
    const lastM = MISSIONS[mem.missions[mem.missions.length - 1]];
    const opts = [[`${hi}, ${name}! Nice to see you again.`, `${name}，又見面了！`], [`Hey ${name}! How's your day going?`, `嗨 ${name}！今天過得如何？`], [`Welcome back, ${name}!`, `歡迎回來，${name}！`]];
    if (lastM && id === 'emma') opts.push([`Hi ${name}! Did you enjoy your drink last time?`, `嗨 ${name}！上次的飲料好喝嗎？`]);
    if (lastM && id === 'oliver') opts.push([`Hi ${name}! Did you find everything for breakfast last time?`, `上次的早餐材料都買齊了嗎？`]);
    if (lastM && id === 'mia') opts.push([`Morning, ${name}! Thanks again for your help with “${lastM.title.en}”.`, `再次謝謝你幫忙「${lastM.title.zh}」。`]);
    if (lastM && id === 'grace') opts.push([`Hi ${name}! Back for more? The soup is great today.`, `又來啦？今天的湯很棒喔。`]);
    if (isRaining()) opts.push([`Hi ${name}! It's raining outside, isn't it? Come in and stay dry.`, '外面在下雨吧？快進來別淋濕了。']);
    [en, zh] = pick(opts);
  }
  mem.met++; mem.lastSeen = Save.today();
  return { en, zh };
}
async function npcChat(id) {
  const g = greetLine(id);
  const name = state.nickname || 'friend';
  const pod = partOfDay();
  const choice = await ui.line({ who: id, ...g, actions: [
    { label: pod === 'morning' ? 'Good morning! 😊' : 'Hi! Nice to see you.', value: 'hi' },
    { label: "How's it going?", value: 'how', alt: true },
    { label: '🎯 Missions here 這裡的任務', value: 'todo', alt: true },
  ] });
  state.speakCount = (state.speakCount || 0) + 1;
  if (choice === 'how') await ui.line({ who: id, en: pick(["Pretty good, thanks! It's a busy day.", "Not bad! Thanks for asking. How about you?", "Great, thanks! I love this time of day."]), zh: '還不錯，謝謝你問！' , actions: [{ label: "I'm good, thanks!", value: 1 }, { label: 'A little tired, but OK.', value: 2, alt: true }] });
  else if (choice === 'hi') await ui.line({ who: id, en: pick([`Nice to see you too, ${name}!`, 'Have a great day!', 'Let me know if you need anything.']), zh: '很高興見到你！' });
  ui.hideTalk();
  if (choice === 'todo') { $('todo').classList.remove('hidden'); $('todo').animate?.([{ transform: 'scale(1.05)' }, { transform: 'scale(1)' }], 300); }
  G.save();
}
async function residentChat(r) {
  const d = r.userData.resident;
  const lines = isRaining()
    ? [["It's raining! Don't forget your umbrella.", '下雨了！別忘了帶傘。', "Thanks! I'll be careful.", 'umbrella'], ['What a rainy day!', '真是個下雨天！', 'Yes, it is. Stay dry!', 'umbrella']]
    : partOfDay() === 'night' ? [["It's getting late. Good night!", '時間不早了，晚安！', 'Good night! See you tomorrow.', null]]
      : [["Lovely weather today, isn't it?", '今天天氣真好，對吧？', 'Yes, it is!', null], ['Hi! Are you new in town?', '嗨！你是新搬來的嗎？', "Yes, I am. Nice to meet you!", null], ['Have you tried the coffee at Morning Bean?', '你喝過晨豆咖啡的咖啡嗎？', 'Not yet. Is it good?', 'coffee'], ['I love walking in this town.', '我喜歡在這個小鎮散步。', 'Me too!', null]];
  const [en, zh, reply, w] = pick(lines);
  if (w) G.learnExpose(w, 'town');
  await ui.line({ who: 'customer' + ((d.i % 4) + 1), name: 'Neighbor', role: 'English Town resident', en, zh, actions: [{ label: reply, value: 1 }, { label: 'Hi! 👋', value: 2, alt: true }] });
  state.speakCount = (state.speakCount || 0) + 1;
  ui.hideTalk();
}
async function townNpcChat(id) {
  const P0 = { lily: ['Hi! I\'m Lily, the librarian. Come inside — we have thousands of books! Do you like reading?', '我是圖書館員 Lily，進來看看吧，我們有好幾千本書！你喜歡閱讀嗎？'],
    noah: ['Hello! I\'m Noah, the station master. Trains to Maple Airport leave from platform 2. Come in and check the timetable!', '我是站長 Noah，往楓葉機場的火車從第二月台出發，進來看看時刻表吧！'],
    sophie: ['Hi there! I\'m Sophie, a tour guide. I work at the tourist information center in Harbor City. Come and visit me one day!', '我是導覽員 Sophie，在港灣市的旅遊服務中心工作，有空來找我玩！'],
    sam: ['Hey, neighbor! I\'m Sam. I come to Maple Park every day. Want to chat?', '嘿，鄰居！我是 Sam，每天都來楓葉公園，要聊聊天嗎？'] }[id];
  const r = await ui.line({ who: id, en: P0[0], zh: P0[1], actions: id === 'sam' ? [{ label: '💬 Sure, let\'s chat!', value: 'chat' }, { label: 'Maybe later. Bye!', value: 0, alt: true }] : [{ label: 'Nice to meet you!', value: 1 }, { label: 'See you later!', value: 2, alt: true }] });
  ui.hideTalk();
  if (r === 'chat') Panels.conversationMode(G);
}

// ======================= 移動 =======================
function inputVec() {
  let x = 0, y = 0;
  if (keys.has('w') || keys.has('arrowup')) y -= 1;
  if (keys.has('s') || keys.has('arrowdown')) y += 1;
  if (keys.has('a') || keys.has('arrowleft')) x -= 1;
  if (keys.has('d') || keys.has('arrowright')) x += 1;
  if (joy.active) { x += joy.x; y += joy.y; }
  return { x: THREE.MathUtils.clamp(x, -1, 1), y: THREE.MathUtils.clamp(y, -1, 1) };
}
function canControl() { return G.phase === 'town' && !ui.modalOpen && !(ui.talkOpen && G.lockTalk) && !G.cinematic; }
function updateMovement(dt) {
  const v = canControl() ? inputVec() : { x: 0, y: 0 };
  if ((v.x || v.y) && G.auto) { G.auto = null; ui.toast('Auto-drive off 已切換為手動駕駛'); }
  if (G.auto) { autoDrive(dt); return; }
  if (P.inCar) {
    const throttle = -v.y, steer = -v.x;
    const max = 20;
    C.speed += throttle * 22 * dt;
    if (!throttle) C.speed *= Math.pow(0.18, dt);
    C.speed = THREE.MathUtils.clamp(C.speed, -7, max);
    if (Math.abs(C.speed) > 0.3) C.heading += steer * 1.9 * dt * Math.sign(C.speed) * Math.min(1, Math.abs(C.speed) / 6);
    moveCar(dt);
  } else {
    if (!v.x && !v.y) { P.walking = false; return; }
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    const rx = -fz, rz = fx;
    let mx = fx * -v.y + rx * v.x, mz = fz * -v.y + rz * v.x;
    const len = Math.hypot(mx, mz); mx /= len; mz /= len;
    const sp = 8 * Math.min(1, Math.hypot(v.x, v.y));
    const nx = P.x + mx * sp * dt, nz = P.z + mz * sp * dt;
    if (!town.blocked(nx, P.z, 0.5)) P.x = nx;
    if (!town.blocked(P.x, nz, 0.5)) P.z = nz;
    P.heading = Math.atan2(mx, mz);
    P.walking = true;
  }
}
function moveCar(dt) {
  const nx = C.x + Math.sin(C.heading) * C.speed * dt, nz = C.z + Math.cos(C.heading) * C.speed * dt;
  if (town.blocked(nx, nz, 1.3)) { if (Math.abs(C.speed) > 6) sound.gentle(); C.speed *= -0.25; }
  else { C.x = nx; C.z = nz; }
  P.x = C.x; P.z = C.z;
  sound.setEngine(Math.abs(C.speed) / 20);
}
// 自動導航：沿道路行駛到目的地
function autoDrive(dt) {
  const A = G.auto;
  const tgt = A.path[A.i];
  if (!tgt) { arrive(); return; }
  const dx = tgt.x - C.x, dz = tgt.z - C.z, d = Math.hypot(dx, dz);
  const want = Math.atan2(dx, dz);
  let diff = want - C.heading; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
  C.heading += diff * Math.min(1, dt * 5);
  const last = A.i === A.path.length - 1;
  const sp = (A.fast ? 30 : 17) * (Math.abs(diff) > 0.6 ? 0.45 : 1) * (last ? Math.min(1, d / 6 + 0.25) : 1);
  C.speed += (sp - C.speed) * Math.min(1, dt * 3);
  const step = Math.min(d, C.speed * dt);
  C.x += (dx / (d || 1)) * step; C.z += (dz / (d || 1)) * step;
  P.x = C.x; P.z = C.z;
  sound.setEngine(C.speed / 20);
  if (d < 0.8) { A.i++; if (A.i >= A.path.length) arrive(); }
}
function arrive() {
  const A = G.auto; G.auto = null;
  C.speed = 0; sound.setEngine(0);
  const p = town.places[A.place];
  if (!p) { A.done?.(); return; }
  // 停在門前，下車
  getOut(p.doorW);
  A.done?.();
}
function getOut(near) {
  P.inCar = false;
  const side = { x: C.x + Math.cos(C.heading) * 2.2, z: C.z - Math.sin(C.heading) * 2.2 };
  const spot = near && Math.hypot(near.x - C.x, near.z - C.z) < 14 ? { x: near.x + (C.x - near.x) * 0.35, z: near.z + (C.z - near.z) * 0.35 } : side;
  P.x = spot.x; P.z = spot.z;
  if (town.blocked(P.x, P.z, 0.4)) { P.x = side.x; P.z = side.z; }
  sound.door();
  updateRideBtn();
}
function toggleRide() {
  if (G.phase !== 'town' || G.auto || G.cinematic) return;
  if (P.inCar) { if (Math.abs(C.speed) > 2) { ui.toast('Slow down first! 先慢下來'); return; } getOut(); return; }
  const d = Math.hypot(C.x - P.x, C.z - P.z);
  if (d > 6) { callCar(); ui.toast('🚕 Your car is here! 小黃車來接你了'); }
  P.inCar = true; C.speed = 0; P.x = C.x; P.z = C.z;
  sound.door(); sound.startEngine(); G.learnExpose('car', 'town');
  updateRideBtn();
}
function callCar() {
  const r = town.nearestRoadPoint(P.x, P.z);
  C.x = r.x; C.z = r.z;
  C.heading = Math.atan2(P.x - r.x, P.z - r.z) + Math.PI / 2;
  sound.whoosh();
}
function updateRideBtn() {
  $('ride-ico').textContent = P.inCar ? '🚶' : '🚕';
  $('ride-label').textContent = P.inCar ? 'Walk' : 'Drive';
}

// 前往某地（自動導航）
function goTo(placeId, done) {
  if (TRAVEL[placeId] || (G.phase === 'inside' && TRAVEL[G.place])) { travelTo(placeId, done); return; }
  const p = town.places[placeId];
  if (!p) return;
  if (G.phase === 'inside') { exitInterior().then(() => goTo(placeId, done)); return; }
  if (G.phase !== 'town') return;
  ui.hideTalk(); ui.closeWordPop();
  if (!P.inCar) { const d = Math.hypot(C.x - P.x, C.z - P.z); if (d > 6) callCar(); P.inCar = true; sound.door(); sound.startEngine(); updateRideBtn(); }
  const path = town.roadPath({ x: C.x, z: C.z }, p.park);
  path.push({ x: p.park.x, z: p.park.z });
  const enter = () => { if (p.def.interior) setTimeout(() => enterPlace(placeId).then(() => done?.()), 350); else { if (!p.revealed) revealPlace(placeId); done?.(); } };
  if (Math.hypot(p.park.x - C.x, p.park.z - C.z) < 3) { getOut(p.doorW); enter(); return; }
  G.auto = { path, i: 0, place: placeId, done: enter };
  ui.toast(`🚕 Driving to ${p.def.en}… 自動導航中（移動即可改為手動）`);
}
G.goTo = goTo;
G.playerPos = () => ({ x: P.x, z: P.z });

// ======================= 建築展開與進出 =======================
function revealPlace(id, instant = false) {
  if (!town.revealPlace(id, instant || G.still())) return;
  if (!state.revealed.includes(id)) state.revealed.push(id);
  for (const n of townNpcs) if (n.userData.place === id) n.visible = true;
  if (instant) return;
  sound.pageFlip(); setTimeout(() => sound.pop(), 400);
  const def = town.places[id].def;
  G.learnExpose(def.word, 'town');
  ui.toast(`✨ New place 新地點: ${def.icon} ${def.en}`);
  G.save();
}
function checkReveal() {
  for (const p of Object.values(town.places)) {
    if (p.revealed) continue;
    const cx = p.box ? (p.box.minX + p.box.maxX) / 2 : p.def.x, cz = p.box ? (p.box.minZ + p.box.maxZ) / 2 : p.def.z;
    if (Math.hypot(P.x - cx, P.z - cz) < 22) revealPlace(p.def.id);
  }
}
// 附近可進入的地點
function nearbyPlace() {
  let best = null, bd = 9;
  for (const p of Object.values(town.places)) {
    if (!p.revealed) continue;
    const d = Math.hypot(P.x - p.doorW.x, P.z - p.doorW.z);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}
async function enterPlace(placeId, { viaTravel = false } = {}) {
  const p = town.places[placeId];
  const def = placeDef(placeId);
  const sid = def?.interior;
  if (!sid) return;
  if (!viaTravel && G.phase !== 'town') return;
  if (p) {
    if (!p.revealed) revealPlace(placeId, true);
    G.auto = null;
    if (P.inCar) { C.speed = 0; getOut(p.doorW); }
  }
  sound.door();
  if (!viaTravel) await ui.fade();
  ui.hideTalk(); ui.closeWordPop();
  const I = getInterior(sid);
  const first = !state.interiorsSeen.includes(sid);
  I.startPop(!first || G.still());
  if (first) sound.pageFlip();
  I.cam.zoom = 1;
  I.camYaw = I.cam.yaw;
  G.interior = I;
  G.phase = 'inside';
  G.place = placeId;
  state.travelPlace = TRAVEL[placeId] ? placeId : null;
  sound.setEngine(0);
  sound.setAmbience(AMB[sid]);
  sound.setMusicStyle(MUSIC[sid] || 'inside');
  snapInsideCam();
  setHUD();
  updateInside();
  G.learnExpose(def.word, sid);
  if (first) {
    state.interiorsSeen.push(sid);
    const stampTxt = `${def.icon} ${def.en}`;
    if (!state.stamps.includes(stampTxt)) state.stamps.push(stampTxt);
    setTimeout(() => ui.stamp(def.icon, def.en, 'New stamp! 獲得探索印章'), G.still() ? 50 : 1500);
    Panels.checkAchievements(G).forEach((a) => setTimeout(() => ui.toast(`🏅 ${a.en}!`), 3200));
  }
  G.save();
  // 主人打招呼（任務進行中或教學中不打擾）
  if (!G.pendingMission && state.tutorial >= 9 && state.mode !== 'relax') {
    setTimeout(() => { if (G.phase === 'inside' && !G.mission && !ui.talkOpen && G.interior === I && SCENE_HOST[sid] !== 'buddy') npcChat(SCENE_HOST[sid]); }, first && !G.still() ? 2600 : 500);
  }
}
async function exitInterior() {
  if (G.phase !== 'inside') return;
  if (G.mission) { const ok = await confirmLeaveMission(); if (!ok) return false; }
  // 旅行世界裡沒有小鎮可以走出去：改開旅行地圖
  if (TRAVEL[G.place]) { const r = await travelHub(); return r; }
  await ui.fade();
  leaveToTown(G.place);
  return true;
}
// 回到小鎮，站在某個地點門口
function leaveToTown(placeId) {
  ui.hideTalk(); ui.closeWordPop(); ui.hint(null);
  const p = town.places[placeId] || town.places.station;
  G.phase = 'town';
  G.interior = null;
  G.place = p.def.id;
  state.travelPlace = null;
  const out = { x: p.doorW.x + (p.doorW.x - p.def.x) * 0.12, z: p.doorW.z + (p.doorW.z - p.def.z) * 0.12 };
  const dir = Math.atan2(p.doorW.x - p.def.x, p.doorW.z - p.def.z);
  P.x = p.doorW.x + Math.sin(dir) * 2.5; P.z = p.doorW.z + Math.cos(dir) * 2.5;
  if (town.blocked(P.x, P.z, 0.4)) { P.x = out.x; P.z = out.z; }
  P.inCar = false; updateRideBtn();
  if (Math.hypot(C.x - P.x, C.z - P.z) > 30) callCar();
  cam.yaw = dir; cam.pitch = 0.82;
  snapTownCam();
  sound.setAmbience(isRaining() ? 'rain' : 'town');
  sound.setMusicStyle(partOfDay() === 'night' ? 'night' : 'town');
  setHUD();
  G.save();
}

// ======================= 旅行：火車、飛機、計程車 =======================
// 旅程動畫：一張紙地圖上，交通工具沿著虛線移動（可跳過；降低動畫時很短）
function journey(steps) {
  return new Promise((resolve) => {
    const ov = el('div', { class: 'journey' });
    const card = el('div', { class: 'journey-card' });
    const route = el('div', { class: 'journey-route' });
    steps.forEach((st, i) => { if (i) route.append(el('span', { class: 'journey-dash' }, '· · ·')); route.append(el('span', { class: 'journey-stop', 'data-i': i }, el('b', {}, st.icon), el('small', {}, st.en), el('small', { class: 'zh' }, st.zh))); });
    const line = el('div', { class: 'journey-line' }, steps[0].say);
    const skip = el('button', { class: 'btn ghost', onclick: () => end() }, 'Skip ⏭');
    card.append(el('h2', {}, '🧳 On the way 旅途中'), route, line, el('div', { class: 'center-actions' }, skip));
    ov.append(card); document.body.append(ov);
    let i = 0, done = false;
    const mark = () => { route.querySelectorAll('.journey-stop').forEach((e) => e.classList.toggle('on', +e.dataset.i <= i)); line.textContent = ''; line.append(steps[i].say, el('small', { class: 'zh' }, ' ' + (steps[i].sayZh || ''))); if (steps[i].sfx) steps[i].sfx(); };
    mark();
    const per = G.still() ? 500 : 1700;
    const timer = setInterval(() => { i++; if (i >= steps.length) { end(); return; } mark(); }, per);
    function end() { if (done) return; done = true; clearInterval(timer); ov.classList.add('out'); setTimeout(() => { ov.remove(); resolve(); }, 300); }
  });
}
const STEP = {
  car: { icon: '🚕', en: 'Drive', zh: '開車', say: 'Driving to the station…', sayZh: '開車去火車站⋯', sfx: () => sound.whoosh() },
  train: { icon: '🚆', en: 'Train', zh: '火車', say: 'The train is leaving from platform 2.', sayZh: '火車從第二月台出發。', sfx: () => sound.noise?.(1.6, { freq: 120, q: 0.6, vol: 0.12, type: 'lowpass' }) },
  plane: { icon: '✈️', en: 'Flight MA 205', zh: '班機', say: 'Ladies and gentlemen, we are now taking off.', sayZh: '各位旅客，我們即將起飛。', sfx: () => sound.whoosh() },
  planeHome: { icon: '✈️', en: 'Flight MA 206', zh: '回程班機', say: 'Welcome aboard! We will land in about an hour.', sayZh: '歡迎搭乘！大約一小時後降落。', sfx: () => sound.whoosh() },
  taxi: { icon: '🚕', en: 'Taxi', zh: '計程車', say: 'Taxi! Could you take me there, please?', sayZh: '計程車！麻煩載我過去。', sfx: () => sound.whoosh() },
};
const STOP = {
  town: { icon: '🏡', en: 'English Town', zh: '英語小鎮', say: 'Welcome home to English Town!', sayZh: '歡迎回到英語小鎮！' },
  airport: { icon: '🛫', en: 'Maple Airport', zh: '楓葉機場', say: 'This is Maple Airport. Please take all your bags.', sayZh: '楓葉機場到了，請帶好隨身行李。' },
  harbor: { icon: '🏙️', en: 'Harbor City', zh: '港灣市', say: 'Welcome to Harbor City!', sayZh: '歡迎來到港灣市！' },
};
async function travelTo(placeId, done) {
  const def = TRAVEL[placeId] || placeDef(placeId);
  if (!def) return;
  if (G.mission) { ui.toast('Finish your current mission first. 先完成目前的任務'); return; }
  const lock = travelLock(placeId);
  if (lock) { await ui.line({ who: 'buddy', mood: 'think', en: lock.en, zh: lock.zh }); ui.hideTalk(); return; }
  const from = G.phase === 'inside' && TRAVEL[G.place] ? worldOf(G.place) : 'town';
  const to = worldOf(placeId);
  if (from === to && to !== 'town' && G.place === placeId && G.phase === 'inside') { done?.(); return; }
  const steps = [from === 'town' ? STOP.town : from === 'airport' ? STOP.airport : STOP.harbor];
  if (from === 'town') steps.push(STEP.car, STEP.train, STOP.airport);
  if (to === 'harbor') steps.push(...(from === 'harbor' ? [STEP.taxi] : [STEP.plane, STOP.harbor]));
  if (to !== 'harbor' && from === 'harbor') steps.push(STEP.planeHome, STOP.airport);
  if (to === 'town') steps.push(STEP.train, STOP.town);
  ui.hideTalk(); ui.closeWordPop(); G.auto = null;
  if (G.phase === 'town' && P.inCar) { C.speed = 0; getOut(); }
  await ui.fade();
  sound.setEngine(0);
  await journey(steps);
  if (to === 'town') { leaveToTown('station'); if (placeId !== 'station') goTo(placeId, done); else done?.(); return; }
  await enterPlace(placeId, { viaTravel: true });
  if (!state.travelLog) state.travelLog = [];
  if (!state.travelLog.includes(to)) state.travelLog.push(to);
  done?.();
}
G.travelTo = travelTo;
// 旅行世界的「出口」：選擇下一站
function travelHub() {
  const here = worldOf(G.place);
  return ui.sheet((b, finish) => {
    const go = (id) => { finish(true); travelTo(id); };
    b.append(el('h2', {}, here === 'airport' ? '✈️ Maple Airport' : '🏙️ Harbor City'), el('p', { class: 'sub' }, 'Where would you like to go? 想去哪裡？'));
    const list = el('div', { class: 'opts' });
    const row = (icon, en, zh, fn, lock) => list.append(el('button', { class: 'opt' + (lock ? ' locked' : ''), onclick: fn }, el('span', {}, `${icon} ${en}`, el('small', {}, ' ' + zh + (lock ? ' 🔒 ' + lock.zh : '')))));
    if (here === 'airport') {
      row('🚆', 'Take the train home', '搭火車回英語小鎮', () => go('station'));
      const lk = travelLock('arrival');
      row('🛫', 'Fly to Harbor City', '搭飛機去港灣市', () => (lk ? G.ui.toast(lk.en + ' ' + lk.zh) : go('arrival')), lk);
    } else {
      for (const id of ['arrival', 'hotel', 'info']) if (id !== G.place) row(TRAVEL[id].icon, TRAVEL[id].en, TRAVEL[id].zh, () => go(id));
      row('✈️', 'Fly home', '搭飛機回家（經楓葉機場）', () => go('station'));
    }
    b.append(list, el('div', { class: 'center-actions' }, el('button', { class: 'btn ghost', onclick: () => finish(false) }, 'Stay here 留在這裡')));
  }, { cancelValue: false });
}
function confirmLeaveMission() {
  return ui.sheet((b, done) => {
    b.append(el('h2', {}, '🚪 Leave this mission?'), el('p', { class: 'sub' }, '要離開目前的任務嗎？這次任務的進度不會保存，學過的單字仍會留在手帳裡。'),
      el('div', { class: 'center-actions' }, el('button', { class: 'btn ghost', onclick: () => done(false) }, 'Stay 繼續任務'), el('button', { class: 'btn', onclick: () => { abortMission(); done(true); } }, 'Leave 離開')));
  }, { cancelValue: false });
}

// ======================= 任務 =======================
let missionToken = 0;
async function startMission(id) {
  const m = MISSIONS[id];
  if (!m || G.mission || G.wrapping) return;
  const lock = missionLock(m);
  if (lock) { ui.line({ who: 'buddy', mood: 'think', en: lock.en, zh: lock.zh }).then(() => ui.hideTalk()); return; }
  const sid = m.scene;
  if (G.phase !== 'inside' || G.interior?.id !== sid) { goToMission(id); return; }
  ui.closeModal(); ui.closeWordPop(); ui.hideTalk();
  const token = ++missionToken;
  G.mission = m;
  $('todo').classList.add('hidden');
  setHUD();
  ui.hint('🎯 ' + m.goal.en, m.goal.zh);
  const ctx = makeCtx(G, m);
  try {
    await m.run(ctx);
  } catch (err) {
    console.error('mission error', err);
    if (token !== missionToken) return;
    ui.toast('Oops — something went wrong. Let\'s try again later. 發生小問題，請稍後再試。');
    abortMission();
    return;
  }
  if (token !== missionToken) return;
  G.clickHandler = null;
  ui.hideTalk(); ui.hint(null);
  await finishMission(m, ctx.result);
}
function abortMission() {
  missionToken++;
  const sid = G.mission?.scene;
  G.mission = null; G.clickHandler = null; G.tipSink = null;
  ui.hideTalk(); ui.hint(null);
  // 重建場景，避免停在任務中途的狀態
  if (sid && interiors[sid]) {
    const was = G.interior === interiors[sid];
    delete interiors[sid];
    if (was) { G.interior = getInterior(sid); snapInsideCam(); }
  }
  setHUD(); updateInside();
}
function goToMission(id) {
  const m = MISSIONS[id];
  if (!m) return;
  if (G.mission || G.wrapping) { ui.toast('Finish your current mission first. 先完成目前的任務'); return; }
  const lock = missionLock(m);
  if (lock) { ui.line({ who: 'buddy', mood: 'think', en: lock.en, zh: lock.zh }).then(() => ui.hideTalk()); return; }
  if (G.phase === 'inside' && G.interior?.id === m.scene) { startMission(id); return; }
  G.pendingMission = id;
  goTo(PLACE_OF_SCENE[m.scene], () => { const pm = G.pendingMission; G.pendingMission = null; if (pm && G.phase === 'inside') setTimeout(() => startMission(pm), G.still() ? 100 : 1800); });
}
G.goToMission = goToMission;
G.startMission = startMission;
function grant({ xp = 0, coins = 0 }, why) {
  const lv0 = Panels.levelOf(state.xp);
  state.xp += xp; state.coins += coins;
  if (why) ui.toast(`${why}: +${xp} XP · +${coins} 🪙`);
  sound.coin();
  updateHUD();
  const lv = Panels.levelOf(state.xp);
  return lv > lv0 ? lv : 0;
}
G.grant = grant;
async function finishMission(m, res) {
  const rec = state.missions[m.id] || { done: false, plays: 0, best: 0 };
  const first = !rec.done;
  const score = res.total ? res.ok / res.total : 1;
  // 重玩可以複習，但獎勵較少，避免重複刷分
  const xp = first ? m.reward.xp : Math.max(5, Math.round(m.reward.xp / 3));
  const coins = first ? m.reward.coins : Math.max(2, Math.round(m.reward.coins / 4));
  rec.done = true; rec.plays++; rec.best = Math.max(rec.best, score); rec.last = Save.today();
  state.missions[m.id] = rec;
  noteMission(m.id);
  const host = SCENE_HOST[m.scene];
  const mem = (state.npc[host] = state.npc[host] || { met: 1, missions: [] });
  mem.missions.push(m.id); mem.missions = mem.missions.slice(-5);
  let card = null;
  if (first && m.card && !state.cards.some((c) => c.en === m.card.en)) { card = m.card; state.cards.push(m.card); }
  // 今天的生活事件：完成後多一點獎勵
  const ev = Events.onMissionDone(G, m.id);
  const levelUp = grant({ xp: xp + (ev ? 20 : 0), coins: coins + (ev ? 15 : 0) });
  if (ev) setTimeout(() => ui.toast(`${ev.icon} Life event done! +20 XP +15 🪙 生活事件完成`), 600);
  const achievements = Panels.checkAchievements(G);
  G.mission = null; G.tipSink = null;
  G.wrapping = true; // 印章與成果頁播完前，不開始新任務
  if (state.tutorial < 9) state.tutorial = 9;
  G.save();
  sound.success();
  setBuddyMood('clap');
  if (first) await ui.stamp(m.icon, m.title.en, 'Mission complete! 任務完成');
  let r;
  try { r = await Panels.missionSummary(G, m, res, { xp, coins, card, repeat: !first, achievements, levelUp }); }
  finally { G.wrapping = false; }
  setHUD(); updateInside();
  if (r === 'again') startMission(m.id);
  else afterMissionTip(m);
}
// 完成後，Buddy 建議下一步（故事模式）
function afterMissionTip(m) {
  if (state.mode === 'relax') return;
  // 旅行主線：買好車票 → 搭火車到機場；登機 → 飛到港灣市
  const hop = { train_ticket: ['airport', '🚆 Take the train to the airport', '搭火車去機場'], security_gate: ['arrival', '✈️ Fly to Harbor City', '飛往港灣市'], immigration: ['arrival', null], hotel_checkin: ['info', 'ℹ️ Visit Tourist Information', '去旅遊服務中心'] }[m.id];
  if (hop && hop[1]) {
    ui.line({ who: 'buddy', mood: 'happy', en: m.id === 'security_gate' ? "We're landing in Harbor City soon. Ready?" : m.id === 'hotel_checkin' ? 'Let\'s get a map and some ideas at Tourist Information!' : 'Our train is here. Shall we go to the airport?', zh: hop[2] + '？', actions: [{ label: hop[1], value: 'go' }, { label: 'Later 等一下', value: 0, alt: true }] })
      .then((v) => { ui.hideTalk(); if (v === 'go') travelTo(hop[0]); });
    return;
  }
  const next = nextTask();
  if (!next) return;
  const nm = MISSIONS[next];
  if (m.id === 'good_morning') {
    ui.line({ who: 'buddy', en: `Next, let's go to ${Panels.SCENES[nm.scene].en}! Tap the task at the top left, or use the map.`, zh: `接下來去「${Panels.SCENES[nm.scene].zh}」吧！點左上角的任務，或打開地圖。`, mood: 'happy', actions: [{ label: `🚗 ${nm.title.en}`, value: 'go' }, { label: 'Later 等一下', value: 0, alt: true }] })
      .then((v) => { ui.hideTalk(); if (v === 'go') goToMission(next); });
  }
}

// ======================= HUD =======================
function nextTask() {
  const S = state;
  const undone = (list) => list.find((id) => !S.missions[id]?.done);
  if (S.mode === 'career') return undone(Panels.CAREER) || Panels.CAREER[0];
  if (S.mode === 'travel') return Panels.TRAVEL_LIST.find((id) => !S.missions[id]?.done && !missionLock(MISSIONS[id])) || undone(Panels.TRAVEL_LIST) || Panels.TRAVEL_LIST[0];
  if (S.mode === 'relax') return null;
  if (S.mode === 'free') return null;
  return undone(Panels.STORY) || null;
}
function setHUD() {
  const inside = G.phase === 'inside';
  const town_ = G.phase === 'town';
  $('hud').classList.toggle('hidden', !(inside || town_));
  $('inside-bar').classList.toggle('hidden', !inside);
  $('btn-camera').classList.toggle('hidden', !town_);
  $('btn-ride').classList.toggle('hidden', !town_);
  $('joystick').classList.toggle('hidden', !(town_ && isTouch));
  $('key-hint').classList.toggle('hidden', !(town_ && !isTouch));
  $('key-hint').textContent = 'WASD / ↑↓←→ move 移動 · F drive 開車 · E enter 進入 · C camera 視角 · drag 旋轉 · wheel 縮放';
  $('todo').classList.toggle('hidden', !inside || !!G.mission);
  const id = G.mission ? null : nextTask();
  const t = $('hud-task');
  if (G.mission) { t.classList.remove('hidden'); $('task-en').textContent = G.mission.title.en; $('task-zh').textContent = G.mission.title.zh; $('task-go').textContent = '▶'; t.onclick = null; }
  else if (id) { const m = MISSIONS[id]; t.classList.remove('hidden'); $('task-en').textContent = m.title.en; $('task-zh').textContent = m.title.zh + (state.mode === 'career' ? ' · 職場模式' : state.mode === 'travel' ? ' · 旅行模式' : ''); $('task-go').textContent = 'Go ▶'; t.onclick = () => goToMission(id); }
  else if (state.mode === 'free') { t.classList.remove('hidden'); $('task-en').textContent = 'Free exploration'; $('task-zh').textContent = '自由探索：點地圖或建築'; $('task-go').textContent = '🗺️'; t.onclick = () => Panels.openMap(G); }
  else t.classList.add('hidden');
  updateHUD();
}
function updateHUD() {
  $('st-level').textContent = `⭐ Lv.${Panels.levelOf(state.xp)}`;
  $('st-coins').textContent = `🪙 ${state.coins}`;
  let en = 'Daily Life Town', zh = '生活小鎮';
  if (G.phase === 'inside') { const d = placeDef(G.place); en = d.en; zh = d.zh; }
  else { const n = nearbyPlace(); if (n) { en = n.def.en; zh = n.def.zh; } }
  if ($('loc-en').textContent !== en) { $('loc-en').textContent = en; $('loc-zh').textContent = zh; }
}
G.updateHUD = updateHUD;
function updateInside() {
  const I = G.interior;
  if (!I || G.phase !== 'inside') return;
  const words = I.wordsHere(), found = (state.discovered[I.id] || []).filter((w) => words.includes(w)).length;
  $('inside-words').textContent = `🔤 Words found 已認識 ${found}/${words.length}`;
  const todo = $('todo');
  todo.innerHTML = '';
  todo.append(el('h3', {}, '📋 Things to do here', el('small', { class: 'zh' }, ' 這裡可以做的事')));
  for (const m of Panels.missionsOf(I.id)) {
    const r = state.missions[m.id];
    const lock = missionLock(m);
    todo.append(el('button', { class: 'list-row' + (r?.done ? ' done' : '') + (lock ? ' locked' : ''), style: 'width:100%;cursor:pointer;text-align:left', title: lock ? lock.en : '', onclick: () => startMission(m.id) },
      el('span', {}, `${lock ? '🔒' : r?.done ? '✅' : m.icon} ${m.title.en}`, el('small', { class: 'zh' }, ' ' + m.title.zh), el('span', { class: 'tag ' + m.level.toLowerCase() }, m.level), lock ? el('small', { class: 'zh', style: 'display:block' }, lock.zh) : null),
      el('b', {}, lock ? '🔒' : r?.done ? '🔁' : '▶')));
  }
  todo.append(el('div', { class: 'sub', style: 'margin-top:6px' }, `🔍 Tap things to learn their names (${found}/${words.length}) 點擊物品認識英文`));
  if (I.id === 'station') { const lk = travelLock('airport'); todo.append(el('div', { class: 'row-actions' }, el('button', { class: 'btn' + (lk ? ' ghost' : ''), onclick: () => travelTo('airport') }, '🚆 Train to Maple Airport 搭火車去機場' + (lk ? ' 🔒' : '')))); }
  if (TRAVEL[I.id]) todo.append(el('div', { class: 'row-actions' }, el('button', { class: 'btn alt', onclick: () => travelHub() }, '🧭 Go somewhere else 前往其他地方')));
  if (I.id === 'home') todo.append(el('div', { class: 'row-actions' }, el('button', { class: 'btn alt', onclick: () => Panels.openShop(G, 'decor') }, '🛋️ Decorate 裝飾'), el('button', { class: 'btn alt', onclick: () => Panels.openShop(G, 'car') }, '🚗 Garage 車庫')));
  todo.classList.toggle('hidden', !!G.mission);
}

function setBuddyMood(m) {
  $('btn-buddy').querySelector('.buddy-ico').innerHTML = buddySVG(m === 'talk' ? 'happy' : m);
  buddyAnim = { m, t: 0 };
}
let buddyAnim = { m: 'happy', t: 0 };

// Buddy 選單：今日建議、複習、操作說明、天氣英文
async function buddyMenu() {
  if (G.mission) { const I = G.interior; ui.toast('💡 Use 🔊 to replay, 🐢 for slow, 中 for Chinese. 可用 🔊 重播、🐢 慢速、中 看中文'); I && G.clickHandler && I.flash; return; }
  if (ui.talkOpen) { ui.hideTalk(); return; }
  sound.init();
  const pod = partOfDay();
  const next = nextTask();
  const weatherLine = isRaining() ? ["It's raining. Don't forget your umbrella!", '下雨了，別忘了帶傘！'] : isSnowing() ? ["It's snowing! Wear a warm scarf.", '下雪了！圍上暖和的圍巾吧。'] : pod === 'night' ? ["It's getting late. The town lights are on!", '天色晚了，小鎮的燈都亮了！'] : pod === 'morning' ? ["It's a beautiful morning!", '今天早上天氣真好！'] : ["It's a nice day in English Town.", '英語小鎮今天天氣不錯。'];
  const acts = [];
  if (next) acts.push({ label: `🎯 ${MISSIONS[next].title.en}`, value: 'next' });
  const evr = state.mode === 'relax' ? null : Events.todaysEvent(G);
  if (evr && !evr.done) acts.push({ label: `${evr.ev.icon} Today: ${MISSIONS[evr.ev.mission].title.en}`, value: 'event', alt: true });
  acts.push({ label: '📅 Daily Adventure', value: 'daily', alt: true }, { label: '🔁 Quick review', value: 'review', alt: true });
  if (G.phase === 'inside') acts.push({ label: '🔍 What can I find?', value: 'find', alt: true });
  acts.push({ label: '🗣️ Say it with me', value: 'shadow', alt: true }, { label: '❓ How to play', value: 'help', alt: true });
  const v = await ui.line({ who: 'buddy', en: `${weatherLine[0]} What would you like to do, ${state.nickname || 'friend'}?`, zh: weatherLine[1] + ' 想做什麼呢？', mood: 'happy', actions: acts });
  ui.hideTalk();
  if (v === 'next') goToMission(next);
  else if (v === 'event') { await ui.line({ who: 'buddy', mood: 'wow', en: Events.eventText(evr.ev, evr.ctx), zh: evr.ev.zh }); ui.hideTalk(); goToMission(evr.ev.mission); }
  else if (v === 'daily') Panels.openToday(G);
  else if (v === 'review') { const ids = Panels.reviewPool(5); if (!ids.length) ui.toast('Nothing to review yet — tap things to learn words! 還沒有可複習的內容'); else { await Panels.reviewQuiz(G, ids, { title: 'Quick review', zh: '快速複習' }); G.save(); } }
  else if (v === 'find') {
    const I = G.interior; const found = state.discovered[I.id] || [];
    const left = [...I.hots.values()].filter((h) => h.word && !found.includes(h.word) && !h.id.startsWith('npc:'));
    if (!left.length) ui.toast('You found everything here! 這裡的東西都認識了！');
    else { const h = pick(left); I.flash(h.id); ui.toast(`✨ ${left.length} things left. Look at the one that's wiggling! 還有 ${left.length} 個，看看正在晃動的那個！`); }
  } else if (v === 'shadow') {
    const S2 = isRaining() ? ["It's raining. Take an umbrella with you.", '下雨了，帶把傘吧。'] : pod === 'night' ? ["It's getting late. See you tomorrow!", '時間晚了，明天見！'] : pod === 'morning' ? ["Good morning! Let's have a great day.", '早安！祝我們有美好的一天。'] : ['Could you help me, please?', '可以請你幫我嗎？'];
    ui.showLine({ who: 'buddy', en: S2[0], zh: S2[1], speak: false });
    await shadow(G, S2[0], { zh: S2[1] });
    ui.hideTalk(); G.save();
  } else if (v === 'help') helpSheet();
}
function helpSheet() {
  ui.openModal((b) => b.append(el('h2', {}, '❓ How to play 怎麼玩'),
    el('ul', { class: 'tip-list' },
      el('li', {}, el('b', {}, '🚶 Move 移動：'), isTouch ? '左下角搖桿' : 'WASD 或方向鍵；拖曳畫面可旋轉、滾輪可縮放'),
      el('li', {}, el('b', {}, '🚕 Drive 開車：'), '按右下 Drive（或 F 鍵）上車；在地圖選目的地會自動導航'),
      el('li', {}, el('b', {}, '🚪 Enter 進入：'), '走到建築門口，按 Enter（或 E 鍵）'),
      el('li', {}, el('b', {}, '👆 Learn 認識單字：'), '點擊室內的物品或人物；點對話中有底線的字也能查詢'),
      el('li', {}, el('b', {}, '🔊 🐢 中：'), '對話框右上角可以重播、慢速、看中文提示'),
      el('li', {}, el('b', {}, '🧩 Answer 作答：'), '可切換「選擇／拼句／輸入／口說」，沒有唯一標準答案'),
      el('li', {}, el('b', {}, '📔 Journal 手帳：'), '收藏的單字、片語、句型、錯誤筆記和成長紀錄'),
      el('li', {}, el('b', {}, '☀️ Today 今日冒險：'), '約 15 分鐘的個人化學習流程，也可以切換遊戲模式'))));
}

// ======================= 時間與天氣 =======================
function gameHour() {
  const m = state.settings.timeMode;
  if (m === 'morning') return 8; if (m === 'day') return 13; if (m === 'evening') return 18.4; if (m === 'night') return 21.5;
  const d = new Date(); return d.getHours() + d.getMinutes() / 60;
}
function partOfDay(h = gameHour()) { return h >= 5 && h < 12 ? 'morning' : h < 17 && h >= 12 ? 'afternoon' : h >= 17 && h < 20 ? 'evening' : 'night'; }
G.partOfDay = partOfDay;
// 天氣與季節：自動模式依日期計算（每 3 小時變化一次），也可以在設定中固定
function seasonNow() {
  const v = state.settings.season || 'auto';
  if (v !== 'auto') return v;
  const m = new Date().getMonth() + 1;
  return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
}
G.seasonNow = seasonNow;
function weatherNow() {
  const w = state.settings.weather || 'auto';
  if (w === 'rain') return seasonNow() === 'winter' ? 'snow' : 'rain';
  if (w !== 'auto') return w;
  const d = new Date(); const seed = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate() + Math.floor(d.getHours() / 3) * 7;
  const r = ((Math.sin(seed * 12.9898) * 43758.5453) % 1 + 1) % 1;
  if (r < 0.2) return seasonNow() === 'winter' ? 'snow' : 'rain';
  return r < 0.38 ? 'cloudy' : 'sunny';
}
G.weatherNow = weatherNow;
function isRaining() { return weatherNow() === 'rain'; }
function isSnowing() { return weatherNow() === 'snow'; }
G.isRaining = isRaining;
let skyT = 99, lastRain = null, lastSnow = null;
function updateSky(dt) {
  skyT += dt;
  if (skyT < 2) return;
  skyT = 0;
  const w = weatherNow(), rain = w === 'rain', snow = w === 'snow';
  town.setSeason(seasonNow());
  town.applySky(gameHour(), rain || snow, { hemi, sun, cloudy: w === 'cloudy', snow });
  if (snow !== lastSnow) {
    lastSnow = snow;
    if (snow && G.phase === 'town' && state.tutorial >= 9 && !G.mission) {
      const L = dayLog(); if (!L.snowTalk) { L.snowTalk = true; G.learnExpose('snow', 'weather'); G.learnExpose('winter', 'weather'); setTimeout(() => { if (!ui.talkOpen && !ui.modalOpen) ui.line({ who: 'buddy', en: "Look, it's snowing! The weather is getting colder. Wear a warm jacket! ❄️", zh: '你看，下雪了！天氣越來越冷，記得穿暖和的外套！', mood: 'wow' }).then(() => ui.hideTalk()); }, 1500); }
    }
  }
  if (rain !== lastRain) {
    lastRain = rain;
    sound.setRain(rain);
    if (G.phase === 'town') sound.setAmbience(rain ? 'rain' : 'town');
    residents.forEach((r) => { r.userData.setSVG(personSVG({ ...r.userData.resident.look, umbrella: rain })); });
    if (rain && G.phase === 'town' && state.tutorial >= 9 && !G.mission) {
      const L = dayLog(); if (!L.rainTalk) { L.rainTalk = true; G.learnExpose('umbrella', 'weather'); setTimeout(() => { if (!ui.talkOpen && !ui.modalOpen) ui.line({ who: 'buddy', en: "Oh, it's raining! Don't forget your umbrella. ☔", zh: '下雨了！別忘了帶傘。', mood: 'wow' }).then(() => ui.hideTalk()); }, 1500); }
    }
  }
}

// ======================= 設定套用 =======================
function applySettings() {
  const s = state.settings;
  sound.setVolumes({ music: s.music, sfx: s.sfx });
  Speech.volume = s.voice; Speech.rate = s.voiceRate;
  document.body.classList.toggle('reduce-motion', !!s.reduceMotion);
  skyT = 99;
}
G.applySettings = applySettings;
G.setMode = (m) => {
  state.mode = m; G.save(); setHUD();
  if (m === 'conversation') Panels.conversationMode(G);
  else if (m === 'review') { const ids = Panels.reviewPool(8); if (ids.length) Panels.reviewQuiz(G, ids, { title: 'Review', zh: '複習模式' }).then(() => G.save()); else ui.toast('Learn some words first! 先去認識一些單字吧'); }
  else if (m === 'relax') { ui.toast('🌿 Relax mode: no tasks, just enjoy the town. 療癒模式：不出任務，慢慢逛'); sound.setMusicStyle('town'); }
  else if (m === 'career') ui.toast('💼 Career mode: tasks focus on Bytewood Tech. 職場模式');
  else if (m === 'travel') ui.toast('✈️ Travel mode: trains, airports, hotels and city trips. 旅行模式');
  else if (m === 'story') ui.toast('📖 Story mode 故事模式');
  else if (m === 'free') ui.toast('🧭 Free exploration 自由探索');
};
G.restart = async () => {
  const ok = await ui.sheet((b, done) => {
    b.append(el('h2', {}, '🗑️ Restart the game?'), el('p', { class: 'sub' }, '確定要重新開始嗎？所有進度（單字收藏、任務、金幣、裝飾）都會被刪除，且無法復原。'),
      el('div', { class: 'center-actions' }, el('button', { class: 'btn ghost', onclick: () => done(false) }, 'Cancel 取消'), el('button', { class: 'btn', style: 'background:#e5574c', onclick: () => done(true) }, 'Yes, delete everything 確定刪除')));
  }, { cancelValue: false });
  if (!ok) return;
  const ok2 = await ui.sheet((b, done) => {
    const inp = el('input', { class: 'field', placeholder: 'RESTART' });
    inp.addEventListener('keydown', (e) => e.stopPropagation());
    b.append(el('h2', {}, 'Type RESTART to confirm'), el('p', { class: 'sub' }, '請輸入 RESTART 再次確認'), inp, el('div', { class: 'center-actions' }, el('button', { class: 'btn', onclick: () => done(inp.value.trim().toUpperCase() === 'RESTART') }, 'Confirm 確認')));
  }, { cancelValue: false });
  if (!ok2) { ui.toast('Cancelled 已取消'); return; }
  Save.reset();
  location.reload();
};

// ======================= 保存位置 =======================
function savePos() {
  if (G.phase !== 'town' && G.phase !== 'inside') return;
  state.pos = { x: P.x, z: P.z, heading: P.heading, inCar: P.inCar, car: { x: C.x, z: C.z, heading: C.heading } };
}
setInterval(() => { if (G.phase === 'town' || G.phase === 'inside') Save.save((savePos(), state)); }, 8000);
document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(); });

// ======================= 開場 =======================
function placeAtHome() {
  const h = homeSpot();
  P.x = h.x; P.z = h.z; P.heading = 0; P.inCar = false;
  C.x = homeP.park.x + 2.5; C.z = homeP.park.z; C.heading = Math.PI / 2;
}
function restoreWorld() {
  initParts(town.intro); finishParts(town.intro);
  town.root.visible = true;
  town.setCover(1);
  for (const id of state.revealed) revealPlace(id, true);
  revealPlace('home', true);
  if (state.pos && !town.blocked(state.pos.x, state.pos.z, 0.3)) {
    Object.assign(P, { x: state.pos.x, z: state.pos.z, heading: state.pos.heading || 0, inCar: !!state.pos.inCar });
    Object.assign(C, { x: state.pos.car?.x ?? P.x, z: state.pos.car?.z ?? P.z, heading: state.pos.car?.heading || 0 });
    if (P.inCar) { C.x = P.x; C.z = P.z; }
  } else placeAtHome();
  updateRideBtn();
}
function enterTown() {
  G.phase = 'town';
  G.cinematic = false;
  $('btn-skip').classList.add('hidden');
  $('cover-ui').classList.add('hidden');
  buddy.visible = true;
  cam.mode = 'follow'; cam.yaw = 0.35; cam.pitch = 0.82;
  snapTownCam();
  sound.setAmbience(isRaining() ? 'rain' : 'town');
  sound.setMusicStyle(partOfDay() === 'night' ? 'night' : 'town');
  sound.startMusic();
  setHUD();
}
let skipIntro = null;
async function playIntro() {
  G.phase = 'intro'; G.cinematic = true; skyT = 99;
  $('cover-ui').classList.add('hidden');
  $('btn-skip').classList.remove('hidden');
  let skipped = false;
  const skipP = new Promise((r) => { skipIntro = () => { skipped = true; r(); }; });
  const anim = (dur, fn) => new Promise((res) => { const t0 = performance.now(); const tick = () => { if (skipped) return res(); const k = Math.min(1, (performance.now() - t0) / (dur * 1000)); fn(k); if (k < 1) requestAnimationFrame(tick); else res(); }; tick(); });
  const step = (p) => Promise.race([p, skipP]);
  // 1. 書本打開
  sound.pageFlip();
  await step(anim(2.4, (k) => { town.setCover(easeIO(k)); }));
  // 2. 小鎮從書頁中立起
  town.root.visible = true;
  initParts(town.intro);
  sound.whoosh();
  await step(anim(3.2, (k) => { applyParts(town.intro, k * 3.4); camGoal.pos.copy(coverView().pos).lerp(new THREE.Vector3(-10, 70, 70), easeIO(k)); camGoal.look.copy(coverView().look).lerp(new THREE.Vector3(-25, 0, -10), easeIO(k)); }));
  finishParts(town.intro);
  revealPlace('home');
  // 3. 小黃車開到小屋
  placeAtHome();
  const start = { x: -50, z: 58 };
  C.x = start.x; C.z = start.z; C.heading = Math.PI;
  P.inCar = true;
  const path = town.roadPath({ x: C.x, z: C.z }, homeP.park);
  G.auto = { path, i: 0, place: 'home', fast: true, done: () => {} };
  G.cinematic = 'car';
  sound.startEngine();
  await step(new Promise((res) => { const iv = setInterval(() => { if (!G.auto) { clearInterval(iv); res(); } }, 100); }));
  G.auto = null;
  if (skipped) return finishIntro();
  getOut(homeP.doorW);
  return finishIntro(true);
}
function easeIO(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
async function finishIntro(animated) {
  skipIntro = null;
  restoreWorldAfterIntro();
  enterTown();
  state.introSeen = true;
  // 4. Buddy 登場
  buddy.position.set(P.x + 1.5, 6, P.z + 1.5);
  setBuddyMood('wow');
  await wait(animated ? 600 : 100);
  G.lockTalk = true;
  await ui.say([
    { who: 'buddy', en: 'Hi there! Welcome to English Town!', zh: '嗨！歡迎來到英語小鎮！', mood: 'wow' },
    { who: 'buddy', en: "I'm Buddy, your English buddy. I'll help you live, explore and learn here.", zh: '我是 Buddy，你的英文學習夥伴。我會陪你在這裡生活、探索和學習。', mood: 'happy' },
  ]);
  ui.hideTalk();
  if (!state.nickname) await Panels.setupSheet(G);
  player.userData.setSVG(playerSVG(state.look));
  bindState();
  await ui.say([
    { who: 'buddy', en: `Nice to meet you, ${state.nickname || 'friend'}! This is your new home.`, zh: `很高興認識你，${state.nickname || 'friend'}！這是你的新家。`, mood: 'clap' },
    { who: 'buddy', en: isTouch ? 'Use the joystick to walk. Tap things to learn their English names.' : 'Use WASD or the arrow keys to walk. Drag to look around. Click things to learn their English names.', zh: isTouch ? '用左下角的搖桿走路，點擊東西可以學它的英文。' : '用 WASD 或方向鍵走路，拖曳畫面可以轉動視角，點擊東西可以學它的英文。', mood: 'happy' },
    { who: 'buddy', en: "Let's go inside. Walk to the door, or just tap “Enter”.", zh: '我們進去吧！走到門口，或直接按「Enter」。', mood: 'happy' },
  ]);
  ui.hideTalk();
  G.lockTalk = false;
  state.tutorial = Math.max(state.tutorial, 1);
  G.save();
}
function restoreWorldAfterIntro() {
  initParts(town.intro); finishParts(town.intro);
  town.root.visible = true; town.setCover(1);
  revealPlace('home', true);
  if (Math.hypot(P.x - homeSpot().x, P.z - homeSpot().z) > 6) placeAtHome();
  P.inCar = false; updateRideBtn();
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
$('btn-skip').addEventListener('click', () => { sound.click(); skipIntro?.(); });
$('btn-start').addEventListener('click', async () => {
  sound.init(); sound.click();
  if (Save.hasSave() && state.introSeen) {
    const ok = await ui.sheet((b, done) => { b.append(el('h2', {}, 'Start a new adventure?'), el('p', { class: 'sub' }, '你已經有進度了。要開始新的冒險嗎？（舊進度會被刪除）'), el('div', { class: 'center-actions' }, el('button', { class: 'btn ghost', onclick: () => done(false) }, 'No 取消'), el('button', { class: 'btn', onclick: () => done(true) }, 'Yes 開始新冒險'))); }, { cancelValue: false });
    if (!ok) return;
    Save.reset(); state = Save.defaultState(); bindState();
  }
  applySettings();
  playIntro();
});
$('btn-continue').addEventListener('click', async () => {
  sound.init(); sound.click();
  applySettings();
  $('cover-ui').classList.add('hidden');
  player.userData.setSVG(playerSVG(state.look || 0));
  applyCarLook(car, state.carDecor);
  G.phase = 'intro';
  sound.pageFlip();
  if (!G.still()) await new Promise((res) => { const t0 = performance.now(); const tick = () => { const k = Math.min(1, (performance.now() - t0) / 1200); town.setCover(easeIO(k)); if (k < 1) requestAnimationFrame(tick); else res(); }; tick(); });
  restoreWorld();
  enterTown();
  if (state.travelPlace && TRAVEL[state.travelPlace] && !travelLock(state.travelPlace)) await enterPlace(state.travelPlace, { viaTravel: true });
  if (!state.nickname) await Panels.setupSheet(G);
  const L = dayLog();
  const first = !L.greeted; L.greeted = true;
  await wait(400);
  const pod = partOfDay();
  const hi = pod === 'morning' ? 'Good morning' : pod === 'afternoon' ? 'Good afternoon' : pod === 'evening' ? 'Good evening' : 'Hi';
  const due = SRS.dueItems(99).length;
  if (state.mode !== 'relax') {
    const v = await ui.line({ who: 'buddy', mood: 'happy', en: `${hi}, ${state.nickname || 'friend'}! Welcome back to English Town.${first && due ? ` You have ${due} things to review today.` : ''}`, zh: `${state.nickname || 'friend'}，歡迎回到英語小鎮！${first && due ? `今天有 ${due} 個內容可以複習。` : ''}`,
      actions: [{ label: '📅 Daily Adventure 今日冒險', value: 'daily' }, { label: '🧭 Explore freely 自由探索', value: 0, alt: true }] });
    ui.hideTalk();
    if (v === 'daily') Panels.openToday(G);
  }
  G.save();
});

// ======================= HUD 按鈕 =======================
$('btn-today').addEventListener('click', () => { sound.click(); Panels.openToday(G); });
$('btn-map').addEventListener('click', () => { sound.click(); if (G.mission) { ui.toast('Finish or leave your mission first. 請先完成或離開任務'); return; } Panels.openMap(G); });
$('btn-journal').addEventListener('click', () => { sound.click(); Panels.openJournal(G); });
$('btn-settings').addEventListener('click', () => { sound.click(); Panels.openSettings(G); });
$('btn-buddy').addEventListener('click', () => { sound.click(); buddyMenu(); });
$('btn-camera').addEventListener('click', () => { sound.click(); toggleCam(); });
$('btn-ride').addEventListener('click', () => { sound.click(); toggleRide(); });
$('btn-exit').addEventListener('click', () => { sound.click(); exitInterior(); });
$('ctx-action').addEventListener('click', () => {
  sound.click();
  const p = nearbyPlace(); if (!p) return;
  if (p.def.interior) {
    if (G.auto) return;
    enterPlace(p.def.id).then(() => {
      if (p.def.id === 'home' && state.tutorial < 9 && !state.missions.good_morning?.done) setTimeout(() => startMission('good_morning'), G.still() ? 200 : 2600);
    });
  } else if (p.def.id === 'park') townNpcChat('sam');
  else { const n = { library: 'lily', station: 'noah' }[p.def.id]; if (n) townNpcChat(n); else placeCard(p.def.id); }
});
function toggleCam() {
  cam.mode = cam.mode === 'follow' ? 'overview' : 'follow';
  $('cam-label').textContent = cam.mode === 'follow' ? 'Follow' : 'Overview';
}
function updateCtx() {
  const b = $('ctx-action');
  if (G.phase !== 'town' || G.cinematic || G.auto) { b.classList.add('hidden'); return; }
  const p = nearbyPlace();
  if (!p) { b.classList.add('hidden'); return; }
  const def = p.def;
  const label = def.interior ? `${def.id === 'park' ? '🌳' : '🚪'} Enter ${def.en}` : `${def.icon} ${def.en}`;
  const sub = def.interior ? `進入${def.zh}（E）` : def.later ? '今天休息 · 點擊認識單字' : '和鎮民聊聊';
  if (b.dataset.k !== def.id) { b.dataset.k = def.id; b.innerHTML = ''; b.append(label, el('small', {}, sub)); }
  b.classList.remove('hidden');
}

// ======================= 鏡頭更新 =======================
function snapTownCam() { updateTownCam(1, true); }
function updateTownCam(dt, snap) {
  const target = new THREE.Vector3(P.x, (P.inCar ? ROAD_Y : town.groundY(P.x, P.z)) + 1.6, P.z);
  if (cam.mode === 'overview') {
    const d = cam.ovDist || 165;
    camGoal.look.set(THREE.MathUtils.clamp(P.x * 0.3, -20, 20), 0, THREE.MathUtils.clamp(P.z * 0.3, -20, 20));
    camGoal.pos.set(camGoal.look.x, d * 0.82, camGoal.look.z + d * 0.6);
  } else {
    // 開車時鏡頭慢慢轉到車後方（避免突然大幅旋轉）
    if (P.inCar && Math.abs(C.speed) > 3 && performance.now() - (cam.userTurn || 0) > 2500) {
      let want = C.heading + Math.PI, diff = want - cam.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
      cam.yaw += diff * Math.min(1, dt * 0.9);
    }
    // 避免建築擋住玩家：被擋時鏡頭升高
    const pitch = THREE.MathUtils.clamp(cam.pitch + cam.occl * 0.45, 0.45, 1.35);
    camGoal.pos.copy(sphericalPos(target, cam.yaw, pitch, cam.dist));
    camGoal.look.copy(target);
  }
  if (snap) { camera.position.copy(camGoal.pos); lookAt.copy(camGoal.look); }
}
let occlT = 0;
function checkOcclusion(dt) {
  occlT += dt; if (occlT < 0.25) return; occlT = 0;
  const tp = new THREE.Vector3(P.x, 1.5, P.z);
  const dir = tp.clone().sub(camera.position); const len = dir.length(); dir.normalize();
  ray.set(camera.position, dir); ray.far = len - 1.5;
  const hit = ray.intersectObject(town.root, true).some((h) => h.object.userData.place && isVisible(h.object));
  ray.far = Infinity;
  cam.occlGoal = hit ? 1 : 0;
}
function snapInsideCam() { updateInsideCam(1, true); }
function updateInsideCam(dt, snap) {
  const I = G.interior; const c = I.cam;
  c.cur = c.cur || c.target.clone();
  if (snap) c.cur.copy(c.target); else c.cur.lerp(c.target, Math.min(1, dt * 2.5));
  const portrait = innerHeight > innerWidth;
  const dist = c.dist * (c.zoom || 1) * (portrait ? 1.45 : 1);
  camGoal.look.copy(c.cur);
  camGoal.pos.copy(sphericalPos(c.cur, c.yaw, c.pitch, dist));
  camera.fov = c.fov || 40;
  if (snap) { camera.position.copy(camGoal.pos); lookAt.copy(camGoal.look); }
}

// ======================= 主迴圈 =======================
let lastT = performance.now();
let timeAcc = 0, hudT = 0;
function frame() {
  requestAnimationFrame(frame);
  const now = performance.now();
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  if (G.phase === 'town' || G.phase === 'intro') {
    updateMovement(dt);
    if (G.phase === 'town') { checkReveal(); updateCtx(); checkOcclusion(dt); } else $('ctx-action').classList.add('hidden');
    cam.occl += ((cam.occlGoal || 0) - cam.occl) * Math.min(1, dt * 2);
    if (G.phase === 'town') updateTownCam(dt);
    camera.fov = 42;
    // 角色、車子、Buddy
    const gy = town.groundY(P.x, P.z);
    player.visible = !P.inCar && G.phase === 'town';
    player.position.set(P.x, gy, P.z);
    if (P.walking) player.userData.billboard.position.y = Math.abs(Math.sin(now / 110)) * 0.12; else player.userData.billboard.position.y = 0;
    faceCamera(player, camera);
    car.position.set(C.x, THREE.MathUtils.lerp(car.position.y, town.groundY(C.x, C.z) - (town.groundY(C.x, C.z) > ROAD_Y ? 0.02 : 0), Math.min(1, dt * 8)), C.z);
    car.rotation.y = C.heading;
    car.userData.wheels?.forEach((w) => { w.rotation.x += C.speed * dt * 1.8; });
    car.userData.body.position.y = Math.abs(C.speed) > 1 ? Math.sin(now / 70) * 0.025 : 0;
    // Buddy 跟在旁邊飄浮
    if (buddy.visible) {
      const bx = P.inCar ? C.x - Math.sin(C.heading) * 0.2 : P.x - Math.sin(P.heading) * 1.6 + Math.cos(P.heading) * 1.2;
      const bz = P.inCar ? C.z - Math.cos(C.heading) * 0.2 : P.z - Math.cos(P.heading) * 1.6 - Math.sin(P.heading) * 1.2;
      const by = gy + (P.inCar ? 2.3 : 1.4) + Math.sin(now / 500) * 0.25;
      buddy.position.lerp(new THREE.Vector3(bx, by, bz), Math.min(1, dt * 3));
      buddy.scale.setScalar(P.inCar ? 0.45 : 0.85);
      buddy.lookAt(camera.position.x, buddy.position.y, camera.position.z);
      buddyAnim.t += dt;
      const blink = (now % 3400) < 140;
      buddy.userData.eyes.forEach((e) => { e.scale.y = blink ? 0.15 : 1; });
      buddy.userData.arms.forEach((a, i) => { a.position.y = 0.6 + (buddyAnim.m === 'clap' && buddyAnim.t < 2 ? Math.abs(Math.sin(buddyAnim.t * 12)) * 0.35 : buddyAnim.m === 'wow' && buddyAnim.t < 1.5 ? 0.45 : 0); a.position.x = (i ? 1 : -1) * (buddyAnim.m === 'clap' && buddyAnim.t < 2 ? 0.45 + Math.cos(buddyAnim.t * 12) * 0.1 : 0.55); });
      buddy.userData.head.rotation.z = buddyAnim.m === 'think' && buddyAnim.t < 3 ? Math.sin(buddyAnim.t * 2) * 0.15 : 0;
      buddy.userData.head.rotation.x = buddyAnim.m === 'happy' && buddyAnim.t < 0.8 ? Math.sin(buddyAnim.t * 8) * 0.15 : 0;
    }
    // 居民散步
    for (const r of residents) {
      const d = r.userData.resident, [x0, x1, z0, z1] = d.L;
      d.t = (d.t + d.speed * dt * (G.phase === 'town' ? 1 : 0)) % 4;
      const s = d.t % 1, seg = Math.floor(d.t);
      const pts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
      const a = pts[seg], b = pts[(seg + 1) % 4];
      r.position.set(a[0] + (b[0] - a[0]) * s, GROUND_Y, a[1] + (b[1] - a[1]) * s);
      r.userData.billboard.position.y = Math.abs(Math.sin(now / 160 + d.i)) * 0.1;
      faceCamera(r, camera);
    }
    townNpcs.forEach((n) => faceCamera(n, camera));
    town.update(dt, camera, { fast: G.still(), avoid: car.position, center: { x: P.x, z: P.z }, onTrain: () => { if (G.phase === 'town' && Math.abs(P.z + 59) < 30) { sound.train(); sound.bell(); } } });
    sun.position.set(P.x - 40, 80, P.z + 50); sun.target.position.set(P.x, 0, P.z);
    updateSky(dt);
    camera.position.lerp(camGoal.pos, Math.min(1, dt * (G.cinematic ? 2.2 : 4)));
    lookAt.lerp(camGoal.look, Math.min(1, dt * (G.cinematic ? 2.2 : 5)));
    if (G.cinematic === 'car') { camGoal.look.set(C.x, 1, C.z); camGoal.pos.set(C.x + 18, 34, C.z + 32); }
    camera.lookAt(lookAt);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  } else if (G.phase === 'inside' && G.interior) {
    G.interior.update(dt, camera);
    updateInsideCam(dt);
    camera.position.lerp(camGoal.pos, Math.min(1, dt * 4));
    lookAt.lerp(camGoal.look, Math.min(1, dt * 5));
    camera.lookAt(lookAt);
    camera.updateProjectionMatrix();
    renderer.render(G.interior.scene, camera);
  } else {
    // 封面：書本放在木桌上
    town.update(dt, camera, { fast: true });
    if (!G.coverLit) { G.coverLit = true; town.applySky(10, false, { hemi, sun }); }
    camGoal.pos.copy(coverView().pos); camGoal.look.copy(coverView().look);
    camera.position.lerp(camGoal.pos, Math.min(1, dt * 3)); lookAt.lerp(camGoal.look, Math.min(1, dt * 3));
    camera.lookAt(lookAt); camera.fov = 42; camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  // 學習時間（閒置超過 2 分鐘不計）
  if ((G.phase === 'town' || G.phase === 'inside') && !document.hidden && now - lastInput < 120000) { timeAcc += dt; if (timeAcc > 5) { addTime(timeAcc); timeAcc = 0; } }
  hudT += dt;
  if (hudT > 0.5) { hudT = 0; updateHUD(); }
}
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
// 文字輸入時也算有在學習
addEventListener('input', () => { lastInput = performance.now(); }, true);
addEventListener('pointerdown', () => { lastInput = performance.now(); sound.init(); }, true);
Speech.onStart = () => sound.duck(true);
Speech.onEnd = () => sound.duck(false);

// ======================= 啟動 =======================
resize();
applySettings();
applyCarLook(car, state.carDecor);
placeAtHome();
camera.position.copy(coverView().pos); lookAt.copy(coverView().look);
G.phase = 'cover';
setBuddyMood('happy');
requestAnimationFrame(frame);
setTimeout(() => {
  $('loading').classList.add('hidden');
  $('cover-ui').classList.remove('hidden');
  if (Save.hasSave() && state.introSeen) $('btn-continue').classList.remove('hidden');
}, 300);
// 測試用
if (TEST) window.__G = { G, P, C, town, state: () => state, goTo, enterPlace, exitInterior, startMission, MISSIONS, interiors, getInterior, cam };
