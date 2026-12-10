// 3D 紙雕英語小鎮：書桌上的立體書、道路、街區、建築、樹木、雲、火車、天氣與日夜
import * as THREE from 'three';
import { paperMat, layerMats, mesh, box, cyl, sphere, textCanvas, panel, canvasTex, roundRect, seededRandom, extrude, blobShape, setNightGlow, FONT_EN, FONT_TC } from '../engine/paper.js';
import { initParts, applyParts, finishParts, hideParts } from '../engine/popup.js';
import * as B from './buildings.js';

export const ROAD_Y = 0.12;
export const GROUND_Y = 0.45;
const ROAD_W = 7;
const LINES = [-50, 0, 50];          // 道路中心線（x 與 z 都是）
const EXT = 63;                      // 道路延伸範圍
export const PAGE = { w: 74, h: 74 }; // 每一頁半寬

// 建築位置（front 朝向：yaw 0 面向 +z，Math.PI 面向 -z）
export const PLACES = [
  { id: 'home', build: B.buildHome, x: -32, z: -19, yaw: 0, en: 'My Home', zh: '我的小屋', icon: '🏠', interior: 'home', word: 'house' },
  { id: 'cafe', build: B.buildCafe, x: -14, z: 19, yaw: Math.PI, en: 'Morning Bean Café', zh: '晨豆咖啡', icon: '☕', interior: 'cafe', word: 'coffee_shop' },
  { id: 'market', build: B.buildMarket, x: 26, z: 20, yaw: Math.PI, en: 'FreshMart Supermarket', zh: '鮮選超市', icon: '🛒', interior: 'market', word: 'supermarket' },
  { id: 'restaurant', build: B.buildRestaurant, x: 18, z: 53, yaw: Math.PI, en: 'Sunny Table Restaurant', zh: '陽光餐桌餐廳', icon: '🍝', interior: 'restaurant', word: 'restaurant' },
  { id: 'tech', build: B.buildTech, x: 30, z: -21, yaw: 0, en: 'Bytewood Tech', zh: '樹位科技公司', icon: '💻', interior: 'office', word: 'office' },
  { id: 'library', build: B.buildLibrary, x: -11, z: -20, yaw: 0, en: 'Maple Library', zh: '楓葉圖書館', icon: '📚', interior: 'library', word: 'library' },
  { id: 'post', build: B.buildPostOffice, x: 10, z: -20, yaw: 0, en: 'Post Office', zh: '郵局', icon: '📮', word: 'post_office', later: true },
  { id: 'bakery', build: B.buildBakery, x: -36, z: 19, yaw: Math.PI, en: 'Golden Crust Bakery', zh: '金色麵包坊', icon: '🥐', interior: 'bakery', word: 'bakery' },
  { id: 'clothing', build: B.buildClothing, x: 37, z: 53, yaw: Math.PI, en: 'Thread & Co.', zh: '線與布服飾店', icon: '👕', interior: 'clothing', word: 'clothing_store' },
  { id: 'station', build: B.buildStation, x: -24, z: -52, yaw: 0, en: 'Maple Station', zh: '楓葉火車站', icon: '🚉', interior: 'station', word: 'train_station' },
  { id: 'park', build: B.buildPark, x: -25, z: 54, yaw: 0, en: 'Maple Park', zh: '楓葉公園', icon: '🌳', interior: 'park', word: 'park', open: true },
];

export class Town {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.book = new THREE.Group();
    scene.add(this.book, this.root);
    this.rand = seededRandom(20261210);
    this.intro = [];             // 開場彈出零件
    this.sway = [];              // 會隨風搖動的樹
    this.colliders = [];         // { minX, maxX, minZ, maxZ }
    this.places = {};
    this.clickables = [];        // 小鎮裡可以點的東西（招牌、路燈⋯）
    this.time = 0;
    this.buildDesk();
    this.buildBook();
    this.buildGround();
    this.buildRoads();
    this.buildPlaces();
    this.buildDecor();
    this.buildTrain();
    this.buildTraffic();
    this.buildClouds();
    this.buildRain();
    this.buildSnow();
    this.buildGraph();
  }

  // ---------- 書桌與立體書 ----------
  buildDesk() {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#a8794f'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = `rgba(${90 + Math.random() * 40},${55 + Math.random() * 25},30,${0.15 + Math.random() * 0.2})`;
      g.lineWidth = 1 + Math.random() * 3;
      g.beginPath(); const y = Math.random() * 512; g.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x / 60 + i) * 6);
      g.stroke();
    }
    const tex = canvasTex(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(5, 5);
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    desk.rotation.x = -Math.PI / 2; desk.position.y = -4.2; desk.receiveShadow = true;
    this.scene.add(desk);
    // 桌上小物：鉛筆、咖啡杯、便條紙（純裝飾）
    const pencil = new THREE.Group();
    pencil.add(mesh(new THREE.CylinderGeometry(0.9, 0.9, 30, 6).rotateZ(Math.PI / 2), paperMat('#ffc93c')));
    const tip = mesh(new THREE.ConeGeometry(0.9, 3, 6).rotateZ(-Math.PI / 2), paperMat('#f1d3a6')); tip.position.x = 16.5; pencil.add(tip);
    pencil.position.set(95, -3.3, 30); pencil.rotation.y = 0.5; this.scene.add(pencil);
    const mugG = new THREE.Group();
    mugG.add(cyl(7, 6.5, 13, '#ffffff', 0, 0, 0, 28)); mugG.add(cyl(6.3, 6.3, 0.3, '#6b4226', 0, 12.4, 0, 28));
    const h = mesh(new THREE.TorusGeometry(3.4, 1, 8, 18), paperMat('#ffffff')); h.position.set(7.5, 6.5, 0); mugG.add(h);
    mugG.position.set(-102, -4.2, -40); this.scene.add(mugG);
    const note = box(24, 0.3, 24, '#ffe98a', -100, -4.2, 45); note.rotation.y = 0.3; this.scene.add(note);
    const nt = panel(textCanvas(['Learn', 'one sentence', 'a day ♥'], { w: 512, h: 512, bg: '#ffe98a', fg: '#7a5236', border: null }), 22, 22, 0.05, '#ffe98a');
    nt.rotation.x = -Math.PI / 2; nt.rotation.z = -0.3; nt.position.set(-100, -3.85, 45); this.scene.add(nt);
  }

  buildBook() {
    const W = PAGE.w, H = PAGE.h, T = 3.6;
    const coverMat = paperMat('#3f6f8f');
    // 書本身（打開後兩頁）
    const pageMat = layerMats('#fbf5e6', 0.1);
    this.leftBlock = new THREE.Group();
    const lb = mesh(new THREE.BoxGeometry(W, T, H * 2), [pageMat[1], pageMat[1], pageMat[0], pageMat[1], pageMat[1], pageMat[1]]);
    lb.position.set(-W / 2, -T / 2, 0); this.leftBlock.add(lb);
    const rb = lb.clone(); rb.position.x = W / 2;
    // 書頁邊的紙張條紋
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      const line = box(W - 1, 0.05, 0.06, '#e5dcc6', s * W / 2, -T + 0.4 + i * 0.5, H + 0.01); this.book.add(line);
    }
    const back = mesh(new THREE.BoxGeometry(W * 2 + 2, 0.8, H * 2 + 2), coverMat);
    back.position.set(0, -T - 0.4, 0);
    this.book.add(this.leftBlock, rb, back);
    // 封面（以書脊 x=0 為軸）
    this.cover = new THREE.Group();
    const cv = mesh(new THREE.BoxGeometry(W + 1, 0.8, H * 2 + 2), coverMat);
    cv.position.x = W / 2 + 0.5; this.cover.add(cv);
    const c = document.createElement('canvas'); c.width = 1024; c.height = 2048;
    const g = c.getContext('2d');
    g.fillStyle = '#3f6f8f'; g.fillRect(0, 0, 1024, 2048);
    g.strokeStyle = '#ffd98a'; g.lineWidth = 14; roundRect(g, 60, 60, 904, 1928, 40); g.stroke();
    g.lineWidth = 4; roundRect(g, 90, 90, 844, 1868, 30); g.stroke();
    // 封面插畫：小鎮剪影
    g.fillStyle = '#5d8fae';
    [[160, 1250, 170, 260], [350, 1180, 160, 330], [520, 1230, 200, 280], [740, 1150, 130, 360]].forEach(([x, y, w, h]) => { g.fillRect(x, y, w, h); });
    g.fillStyle = '#ffd98a';
    for (let i = 0; i < 18; i++) g.fillRect(190 + (i % 6) * 120, 1280 + Math.floor(i / 6) * 70, 36, 36);
    g.fillStyle = '#8fc26a'; g.beginPath(); g.ellipse(512, 1560, 520, 90, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffc93c'; roundRect(g, 430, 1440, 170, 80, 26); g.fill();
    g.fillStyle = '#2b2220'; g.beginPath(); g.arc(470, 1525, 18, 0, 7); g.arc(560, 1525, 18, 0, 7); g.fill();
    g.fillStyle = '#fffaf0'; g.textAlign = 'center';
    g.font = `900 132px ${FONT_EN}`; g.fillText('English', 512, 470);
    g.fillText('Adventure', 512, 620);
    g.font = `800 92px ${FONT_TC}`; g.fillStyle = '#ffd98a'; g.fillText('我的英語小鎮', 512, 800);
    g.font = `italic 600 44px ${FONT_EN}`; g.fillStyle = '#e9f3f8';
    g.fillText('Explore the world,', 512, 960); g.fillText('one English sentence at a time.', 512, 1020);
    g.font = `500 38px ${FONT_TC}`; g.fillText('每學會一句英文，就多探索一點世界。', 512, 1100);
    // 白色機器人小插圖
    g.fillStyle = '#ffffff'; roundRect(g, 760, 1700, 120, 110, 50); g.fill();
    g.fillStyle = '#24323d'; roundRect(g, 776, 1722, 88, 62, 28); g.fill();
    g.strokeStyle = '#7ff0ff'; g.lineWidth = 7; g.beginPath(); g.arc(800, 1758, 10, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(840, 1758, 10, Math.PI, 0); g.stroke();
    const tex = canvasTex(c);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(W - 3, H * 2 - 3), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
    art.rotation.x = -Math.PI / 2; art.position.set(W / 2 + 0.5, 0.41, 0);
    this.cover.add(art);
    this.cover.position.y = 0.4;
    this.book.add(this.cover);
    this.coverOpen = 0;
    this.setCover(0);
  }
  // 0 = 闔上（封面蓋在右頁上）；1 = 完全打開（封面翻到左邊底下）
  setCover(t) {
    this.coverOpen = t;
    this.cover.rotation.z = Math.PI * t;
    this.cover.position.y = 0.4 + Math.sin(Math.PI * t) * 2 - t * 4.8;
    this.leftBlock.scale.x = Math.max(0.001, t);
    this.leftBlock.visible = t > 0.02;
  }
  get bookCenterClosed() { return new THREE.Vector3(PAGE.w / 2, 0, 0); }

  // ---------- 地面：道路底層 + 抬高的街區紙板 ----------
  buildGround() {
    const ground = new THREE.Group();
    this.root.add(ground);
    const asphalt = box(EXT * 2 + 4, ROAD_Y, EXT * 2 + 4, '#a3a8ad', 0, 0, 0);
    ground.add(asphalt);
    this.intro.push({ obj: asphalt, delay: 0.0, kind: 'unfold', dur: 0.8 });
    // 街區
    const xs = [[-EXT - 2, -LINES[2] - ROAD_W / 2], [-LINES[2] + ROAD_W / 2, -ROAD_W / 2], [ROAD_W / 2, LINES[2] - ROAD_W / 2], [LINES[2] + ROAD_W / 2, EXT + 2]];
    this.blocks = [];
    let i = 0;
    for (const [x0, x1] of xs) for (const [z0, z1] of xs) {
      const w = x1 - x0, d = z1 - z0;
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const plate = new THREE.Group();
      plate.add(box(w, GROUND_Y - ROAD_Y, d, '#e9dcc3', 0, 0, 0, { round: 0.12 }));
      const grassColor = ['#a8d08d', '#b3d896', '#9fca85'][i % 3];
      const grass = box(w - 2.4, 0.04, d - 2.4, grassColor, 0, GROUND_Y - ROAD_Y, 0);
      grass.material = (Array.isArray(grass.material) ? grass.material : [grass.material]).map((m) => { const k = m.clone(); k.userData.base = m.color.clone(); return k; });
      if (grass.material.length === 1) grass.material = grass.material[0];
      (this.grass ||= []).push(grass);
      plate.add(grass);
      plate.position.set(cx, ROAD_Y, cz);
      ground.add(plate);
      this.intro.push({ obj: plate, delay: 0.3 + i * 0.04, kind: 'rise', dur: 0.6 });
      this.blocks.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1 });
      i++;
    }
  }

  buildRoads() {
    const g = new THREE.Group(); this.root.add(g);
    const dash = paperMat('#fff8e6');
    const dashes = [];
    for (const L of LINES) {
      for (let t = -EXT + 2; t < EXT - 1; t += 4) {
        if (LINES.some((M) => Math.abs(t - M) < ROAD_W / 2 + 1.5)) continue;
        dashes.push([L, t, 0]); dashes.push([t, L, Math.PI / 2]);
      }
    }
    const geo = new THREE.BoxGeometry(0.35, 0.04, 1.8);
    const inst = new THREE.InstancedMesh(geo, dash, dashes.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    dashes.forEach(([x, z, r], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r); m.compose(new THREE.Vector3(x, ROAD_Y + 0.02, z), q, new THREE.Vector3(1, 1, 1)); inst.setMatrixAt(i, m); });
    inst.receiveShadow = true;
    g.add(inst);
    this.intro.push({ obj: g, delay: 1.0, kind: 'pop', dur: 0.4 });
    // 斑馬線
    const zebra = new THREE.Group();
    for (const X of LINES) for (const Z of LINES) {
      for (const [dx, dz, rot] of [[0, ROAD_W / 2 + 1.3, 0], [0, -ROAD_W / 2 - 1.3, 0], [ROAD_W / 2 + 1.3, 0, 1], [-ROAD_W / 2 - 1.3, 0, 1]]) {
        for (let k = -2; k <= 2; k++) {
          const s = box(rot ? 1.6 : 0.6, 0.03, rot ? 0.6 : 1.6, '#ffffff', X + dx + (rot ? 0 : k * 1.2), ROAD_Y, Z + dz + (rot ? k * 1.2 : 0));
          s.castShadow = false; zebra.add(s);
        }
      }
    }
    this.root.add(zebra);
    this.intro.push({ obj: zebra, delay: 1.1, kind: 'pop', dur: 0.4 });
  }

  // ---------- 建築 ----------
  buildPlaces() {
    for (const def of PLACES) {
      const b = def.build();
      b.group.position.set(def.x, GROUND_Y, def.z);
      b.group.rotation.y = def.yaw;
      this.root.add(b.group);
      initParts(b.parts);
      const cos = Math.cos(def.yaw), sin = Math.sin(def.yaw);
      const toWorld = (lx, lz) => ({ x: def.x + lx * cos + lz * sin, z: def.z - lx * sin + lz * cos });
      const door = toWorld(b.door.x, b.door.z);
      // 停車點：門前的道路
      const nearest = this.nearestRoadPoint(door.x, door.z);
      const P = { def, ...b, doorW: door, park: nearest, revealed: false, popT: -1, flat: null };
      if (b.size[0]) {
        const c = toWorld(b.center[0], b.center[1]);
        const hw = (Math.abs(cos) * b.size[0] + Math.abs(sin) * b.size[1]) / 2, hd = (Math.abs(sin) * b.size[0] + Math.abs(cos) * b.size[1]) / 2;
        P.box = { minX: c.x - hw, maxX: c.x + hw, minZ: c.z - hd, maxZ: c.z + hd };
        this.colliders.push(P.box);
      }
      // 尚未展開時：地上一張摺起來的紙卡＋閃亮標記
      const flat = new THREE.Group();
      const card = panel(textCanvas([def.icon + ' ?'], { w: 256, h: 256, bg: '#fffaf0', fg: '#7a644f', border: '#ffc93c' }), 4, 4, 0.12);
      card.rotation.x = -Math.PI / 2 + 0.35; card.position.y = 1.0;
      flat.add(card);
      const spark = mesh(new THREE.OctahedronGeometry(0.5), new THREE.MeshStandardMaterial({ color: '#ffd34d', emissive: '#ffb300', emissiveIntensity: 0.6 }));
      spark.position.y = 3.2; flat.add(spark);
      flat.userData.spark = spark;
      flat.position.set(door.x * 0.4 + def.x * 0.6, GROUND_Y, door.z * 0.4 + def.z * 0.6);
      this.root.add(flat);
      P.flat = flat;
      hideParts(b.parts);
      this.places[def.id] = P;
      // 讓招牌可以點：認識地點的英文
      b.group.traverse((o) => { if (o.isMesh) o.userData.place = def.id; });
    }
  }

  revealPlace(id, instant = false) {
    const P = this.places[id];
    if (!P || P.revealed) return false;
    P.revealed = true;
    P.flat.visible = false;
    if (instant) { finishParts(P.parts); P.popT = -1; }
    else P.popT = 0;
    return true;
  }

  // ---------- 裝飾：樹、路燈、長椅、紅綠燈、公車站 ----------
  buildDecor() {
    const g = new THREE.Group(); this.root.add(g);
    const r = this.rand;
    const free = (x, z, pad = 2.5) => !this.colliders.some((c) => x > c.minX - pad && x < c.maxX + pad && z > c.minZ - pad && z < c.maxZ + pad)
      && !LINES.some((L) => Math.abs(x - L) < ROAD_W / 2 + 1.2 || Math.abs(z - L) < ROAD_W / 2 + 1.2)
      && Math.abs(x) < EXT - 1 && Math.abs(z) < EXT - 1 && !(z < -55 && z > -66) && !this.inPark(x, z);
    let k = 0, tries = 0;
    while (k < 95 && tries < 4000) {
      tries++;
      const x = (r() * 2 - 1) * (EXT - 2), z = (r() * 2 - 1) * (EXT - 2);
      if (!free(x, z, 3)) continue;
      const t = B.tree(k, 0.8 + r() * 0.5);
      t.position.set(x, GROUND_Y, z); t.rotation.y = r() * 6;
      g.add(t); this.sway.push(t);
      this.intro.push({ obj: t, delay: 1.3 + r() * 1.2, kind: 'pop', dur: 0.5 });
      this.colliders.push({ minX: x - 0.6, maxX: x + 0.6, minZ: z - 0.6, maxZ: z + 0.6, soft: true });
      k++;
    }
    // 路燈：沿道路兩側
    this.lamps = [];
    for (const L of LINES) for (let t = -EXT + 6; t < EXT - 3; t += 14) {
      if (LINES.some((M) => Math.abs(t - M) < 7)) continue;
      for (const [x, z, ry] of [[L + ROAD_W / 2 + 0.8, t, Math.PI], [t, L - ROAD_W / 2 - 0.8, -Math.PI / 2]]) {
        if (!free(x, z, 0.5) && !this.inPark(x, z)) { /* 允許靠近建築的人行道 */ }
        const lamp = B.streetLamp(); lamp.position.set(x, GROUND_Y, z); lamp.rotation.y = ry;
        g.add(lamp); this.lamps.push(lamp);
        lamp.traverse((o) => { if (o.isMesh) o.userData.word = 'street_lamp'; });
        this.intro.push({ obj: lamp, delay: 1.6 + r() * 0.6, kind: 'rise', dur: 0.4 });
      }
    }
    // 紅綠燈（中央十字路口）
    this.trafficLights = [];
    for (const [dx, dz, ry] of [[1, 1, 0], [-1, -1, Math.PI], [1, -1, Math.PI / 2], [-1, 1, -Math.PI / 2]]) {
      const tl = new THREE.Group();
      tl.add(cyl(0.12, 0.14, 4.6, '#4a5560', 0, 0, 0, 8));
      tl.add(box(0.7, 1.9, 0.6, '#3a444e', 0, 4.4));
      const lights = ['#ff5a4e', '#ffd34d', '#4cd07a'].map((c, i) => { const m = sphere(0.22, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.1 }), 0, 5.95 - i * 0.6, 0.32); tl.add(m); return m; });
      tl.userData.lights = lights;
      tl.position.set(dx * (ROAD_W / 2 + 1), GROUND_Y, dz * (ROAD_W / 2 + 1)); tl.rotation.y = ry;
      tl.traverse((o) => { if (o.isMesh) o.userData.word = 'traffic_light'; });
      g.add(tl); this.trafficLights.push(tl);
      this.intro.push({ obj: tl, delay: 1.9, kind: 'rise', dur: 0.4 });
    }
    // 公車站
    const bs = new THREE.Group();
    bs.add(box(3.6, 0.15, 1.6, '#4f9fcf', 0, 2.6)); bs.add(box(3.6, 2.6, 0.1, new THREE.MeshStandardMaterial({ color: '#cfeaf5', transparent: true, opacity: 0.6 }), 0, 0, -0.75));
    bs.add(B.bench()); bs.children[2].position.z = -0.3;
    const sign = panel(textCanvas(['BUS STOP'], { w: 256, h: 96, bg: '#4f9fcf', fg: '#fff', border: null }), 1.6, 0.6, 0.05); sign.position.set(2.2, 2.6, 0); bs.add(sign);
    bs.add(cyl(0.06, 0.06, 2.8, '#4a5560', 2.2, 0, 0, 6));
    bs.position.set(8, GROUND_Y, -45.6); bs.rotation.y = Math.PI;
    bs.traverse((o) => { if (o.isMesh) o.userData.word = 'bus_stop'; });
    g.add(bs);
    this.intro.push({ obj: bs, delay: 2.0, kind: 'rise', dur: 0.4 });
    this.colliders.push({ minX: 6, maxX: 10, minZ: -46.5, maxZ: -44.5, soft: true });
  }
  inPark(x, z) { return x > -44 && x < -6 && z > 45 && z < 63; }

  // ---------- 火車 ----------
  buildTrain() {
    const g = new THREE.Group(); this.root.add(g);
    const TZ = -60;
    // 鐵軌
    g.add(box(EXT * 2 + 4, 0.12, 3.2, '#b8a98e', 0, GROUND_Y, TZ));
    for (let x = -EXT; x <= EXT; x += 1.6) g.add(box(0.4, 0.1, 3.0, '#8b6542', x, GROUND_Y + 0.12, TZ));
    for (const s of [-0.8, 0.8]) g.add(box(EXT * 2 + 4, 0.14, 0.15, '#7a8088', 0, GROUND_Y + 0.22, TZ + s));
    this.intro.push({ obj: g, delay: 0.9, kind: 'unfold', dur: 0.6 });
    const train = new THREE.Group();
    const cars = ['#4f9fcf', '#ffc93c', '#e5574c'];
    cars.forEach((c, i) => {
      const car = new THREE.Group();
      car.add(box(5.6, 2.4, 2.4, c, 0, 0.5, 0, { round: 0.3 }));
      car.add(box(5.7, 0.4, 2.5, '#fff6e6', 0, 2.9));
      for (let k = 0; k < 3; k++) for (const s of [-1, 1]) car.add(box(1.0, 0.8, 0.06, '#cfeaf5', -1.8 + k * 1.8, 1.5, s * 1.22));
      for (const x of [-1.8, 1.8]) for (const s of [-1, 1]) { const w = cyl(0.4, 0.4, 0.2, '#333', x, 0.3, s * 1.1, 10); w.rotation.x = Math.PI / 2; car.add(w); }
      car.position.x = -i * 6;
      train.add(car);
    });
    train.add(box(1.2, 1.0, 1.4, '#4f9fcf', 3.2, 1.1, 0));
    train.position.set(-90, GROUND_Y, TZ);
    train.traverse((o) => { if (o.isMesh) o.userData.word = 'train'; });
    this.root.add(train);
    this.train = train;
    this.trainT = 0;
  }

  // ---------- 路上行駛的其他車輛 ----------
  buildTraffic() {
    this.cars = [];
    const colors = ['#4f9fcf', '#e5574c', '#7fc6a4', '#b39ddb'];
    const loops = [
      [[-50, -40], [50, -40], [50, 40], [-50, 40]],
      [[0, -40], [0, 40], [50, 40], [50, -40]],
      [[-50, 0], [50, 0], [50, -40], [-50, -40]],
    ];
    loops.forEach((loop, i) => {
      const c = new THREE.Group();
      c.add(box(1.3, 0.7, 2.4, colors[i], 0, 0.3, 0, { round: 0.2 }));
      c.add(box(1.1, 0.55, 1.3, '#f4f8fb', 0, 1.0, -0.2, { round: 0.2 }));
      for (const [x, z] of [[-0.6, 0.8], [0.6, 0.8], [-0.6, -0.8], [0.6, -0.8]]) { const w = cyl(0.28, 0.28, 0.2, '#333', x, 0.0, z, 10); w.rotation.z = Math.PI / 2; w.position.y = 0.28; c.add(w); }
      c.traverse((o) => { if (o.isMesh) o.userData.word = 'car'; });
      this.root.add(c);
      const pts = loop.map(([x, z]) => new THREE.Vector3(x, ROAD_Y, z));
      this.cars.push({ obj: c, pts, seg: 0, t: i * 0.3, speed: 7 + i, lane: 1.6 });
      this.intro.push({ obj: c, delay: 2.4 + i * 0.2, kind: 'pop', dur: 0.4 });
    });
  }

  // ---------- 雲 ----------
  buildClouds() {
    this.clouds = [];
    for (let i = 0; i < 9; i++) {
      const cl = new THREE.Group();
      for (let k = 0; k < 3; k++) {
        const p = extrude(blobShape(3 + this.rand() * 2.5, 10, 0.3, i * 5 + k), 0.6, layerMats('#ffffff', 0.05), { cast: true, receive: false });
        p.position.set(k * 3 - 3, k % 2 * 0.6, (k - 1) * 0.4);
        cl.add(p);
      }
      cl.position.set((this.rand() * 2 - 1) * 90, 26 + this.rand() * 10, (this.rand() * 2 - 1) * 80);
      cl.userData.speed = 0.6 + this.rand() * 0.8;
      this.root.add(cl);
      this.clouds.push(cl);
    }
  }

  // ---------- 雨 ----------
  buildRain() {
    const N = 1400;
    const pos = new Float32Array(N * 6);
    this.rainData = [];
    for (let i = 0; i < N; i++) this.rainData.push({ x: (Math.random() * 2 - 1) * 45, y: Math.random() * 30, z: (Math.random() * 2 - 1) * 45, v: 28 + Math.random() * 10 });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#cfe6f5', transparent: true, opacity: 0.55 }));
    this.rain.frustumCulled = false;
    this.rain.visible = false;
    this.scene.add(this.rain);
  }

  // ---------- 雪（冬天的降水） ----------
  buildSnow() {
    const N = 900;
    this.snowData = [];
    for (let i = 0; i < N; i++) this.snowData.push({ x: (Math.random() * 2 - 1) * 45, y: Math.random() * 28, z: (Math.random() * 2 - 1) * 45, v: 2.2 + Math.random() * 1.6, p: Math.random() * 6 });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const cv = document.createElement('canvas'); cv.width = cv.height = 32;
    const g = cv.getContext('2d'); const grd = g.createRadialGradient(16, 16, 2, 16, 16, 15); grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = grd; g.beginPath(); g.arc(16, 16, 15, 0, Math.PI * 2); g.fill();
    this.snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.85, map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.95, depthWrite: false }));
    this.snow.frustumCulled = false;
    this.snow.visible = false;
    this.scene.add(this.snow);
  }
  // 季節：樹葉顏色、草地（冬天變淡、像薄雪）
  setSeason(season) {
    if (this.season === season) return;
    this.season = season;
    B.setLeafSeason(season);
    const tint = { spring: ['#c8e6a0', 0.25], summer: null, autumn: ['#d9c27a', 0.45], winter: ['#f4f7f8', 0.72] }[season];
    for (const g of this.grass || []) for (const m of [].concat(g.material)) { m.color.copy(m.userData.base); if (tint) m.color.lerp(new THREE.Color(tint[0]), tint[1]); }
  }

  // ---------- 道路網（自動導航用） ----------
  buildGraph() {
    this.nodes = [];
    const id = (x, z) => this.nodes.findIndex((n) => n.x === x && n.z === z);
    const ends = [-EXT + 3, ...LINES, EXT - 3];
    for (const X of LINES) for (const Z of ends) this.nodes.push({ x: X, z: Z, nb: [] });
    for (const Z of LINES) for (const X of ends) if (id(X, Z) < 0) this.nodes.push({ x: X, z: Z, nb: [] });
    const link = (a, b) => { if (a < 0 || b < 0) return; if (!this.nodes[a].nb.includes(b)) this.nodes[a].nb.push(b); if (!this.nodes[b].nb.includes(a)) this.nodes[b].nb.push(a); };
    for (const X of LINES) for (let i = 0; i < ends.length - 1; i++) link(id(X, ends[i]), id(X, ends[i + 1]));
    for (const Z of LINES) for (let i = 0; i < ends.length - 1; i++) link(id(ends[i], Z), id(ends[i + 1], Z));
  }

  nearestRoadPoint(x, z) {
    let best = null, bd = Infinity;
    for (const L of LINES) {
      const cands = [{ x: L, z: Math.max(-EXT + 3, Math.min(EXT - 3, z)) }, { x: Math.max(-EXT + 3, Math.min(EXT - 3, x)), z: L }];
      for (const c of cands) { const d = Math.hypot(c.x - x, c.z - z); if (d < bd) { bd = d; best = c; } }
    }
    return best;
  }

  // 沿道路從 a 到 b 的路徑點
  roadPath(from, to) {
    const a = this.nearestRoadPoint(from.x, from.z), b = this.nearestRoadPoint(to.x, to.z);
    const onSeg = (p) => {
      // 找出 p 所在的道路段兩端節點
      const res = [];
      for (let i = 0; i < this.nodes.length; i++) for (const j of this.nodes[i].nb) {
        if (j < i) continue;
        const A = this.nodes[i], Bn = this.nodes[j];
        const minx = Math.min(A.x, Bn.x) - 0.01, maxx = Math.max(A.x, Bn.x) + 0.01, minz = Math.min(A.z, Bn.z) - 0.01, maxz = Math.max(A.z, Bn.z) + 0.01;
        if (p.x >= minx && p.x <= maxx && p.z >= minz && p.z <= maxz && (Math.abs(A.x - Bn.x) < 0.01 ? Math.abs(p.x - A.x) < 0.01 : Math.abs(p.z - A.z) < 0.01)) res.push(i, j);
      }
      return [...new Set(res)];
    };
    const sa = onSeg(a), sb = onSeg(b);
    // 同一段路
    if (sa.length === 2 && sb.length === 2 && sa.every((v) => sb.includes(v))) return [a, b];
    // Dijkstra
    const n = this.nodes.length;
    const dist = new Array(n + 2).fill(Infinity), prev = new Array(n + 2).fill(-1);
    const S = n, T = n + 1;
    const pos = (i) => (i === S ? a : i === T ? b : this.nodes[i]);
    const nbr = (i) => {
      if (i === S) return sa;
      const base = i === T ? [] : [...this.nodes[i].nb];
      if (sb.includes(i)) base.push(T);
      return base;
    };
    dist[S] = 0;
    const done = new Set();
    while (true) {
      let u = -1, best = Infinity;
      for (let i = 0; i < n + 2; i++) if (!done.has(i) && dist[i] < best) { best = dist[i]; u = i; }
      if (u < 0 || u === T) break;
      done.add(u);
      for (const v of nbr(u)) {
        const d = dist[u] + Math.hypot(pos(u).x - pos(v).x, pos(u).z - pos(v).z);
        if (d < dist[v]) { dist[v] = d; prev[v] = u; }
      }
    }
    const path = [];
    let cur = T;
    while (cur !== -1) { path.unshift({ x: pos(cur).x, z: pos(cur).z }); cur = prev[cur]; }
    return path;
  }

  // ---------- 地形與碰撞 ----------
  groundY(x, z) {
    for (const b of this.blocks) if (x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ) return GROUND_Y;
    return ROAD_Y;
  }
  onRoad(x, z, margin = 0) {
    if (Math.abs(x) > EXT + 1 || Math.abs(z) > EXT + 1) return false;
    return LINES.some((L) => Math.abs(x - L) < ROAD_W / 2 - margin || Math.abs(z - L) < ROAD_W / 2 - margin);
  }
  blocked(x, z, r = 0.6, { ignoreSoft = false } = {}) {
    if (Math.abs(x) > EXT + 0.5 || Math.abs(z) > EXT + 0.5) return true;
    for (const c of this.colliders) {
      if (ignoreSoft && c.soft) continue;
      if (x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r) return true;
    }
    return false;
  }

  // ---------- 時間與天氣 ----------
  // hour: 0~24；rain: bool
  applySky(hour, rain, lights) {
    const { scene } = this;
    const keys = [
      [0, '#1d2a44', 0.25, '#8fa3c8', 0.35, 1],
      [5.5, '#3b4a6b', 0.4, '#b7a6c8', 0.5, 0.9],
      [7, '#f4c99a', 1.0, '#ffe2b8', 1.6, 0.1],
      [10, '#bfe0f0', 1.25, '#fff6e4', 2.3, 0],
      [16, '#c6e2ee', 1.2, '#fff1d6', 2.1, 0],
      [18, '#f2a97e', 0.9, '#ffc08a', 1.5, 0.35],
      [19.5, '#3b3f66', 0.45, '#9aa6d6', 0.6, 0.9],
      [24, '#1d2a44', 0.25, '#8fa3c8', 0.35, 1],
    ];
    let i = 0; while (i < keys.length - 2 && hour >= keys[i + 1][0]) i++;
    const A = keys[i], Bk = keys[i + 1];
    const t = (hour - A[0]) / (Bk[0] - A[0]);
    const col = new THREE.Color(A[1]).lerp(new THREE.Color(Bk[1]), t);
    let hemiI = A[2] + (Bk[2] - A[2]) * t;
    const sunCol = new THREE.Color(A[3]).lerp(new THREE.Color(Bk[3]), t);
    let sunI = A[4] + (Bk[4] - A[4]) * t;
    const night = A[5] + (Bk[5] - A[5]) * t;
    if (rain) { col.lerp(new THREE.Color('#8f9aa6'), 0.55); sunI *= 0.45; hemiI *= 0.85; }
    scene.background = col;
    if (scene.fog) scene.fog.color = col;
    lights.hemi.intensity = hemiI;
    lights.hemi.color.set('#fff6e4').lerp(sunCol, 0.3);
    lights.sun.intensity = sunI;
    lights.sun.color.copy(sunCol);
    setNightGlow(Math.max(night, rain ? 0.35 : 0));
    const snowing = rain && (this.season === 'winter' || !!lights.snow);
    this.rain.visible = rain && !snowing;
    if (this.snow) this.snow.visible = snowing;
    if (lights.cloudy && !rain) { col.lerp(new THREE.Color('#aab4bd'), 0.4); scene.background = col; if (scene.fog) scene.fog.color = col; lights.sun.intensity *= 0.6; }
    this.night = night;
    return { night };
  }

  // ---------- 每幀更新 ----------
  update(dt, camera, opts = {}) {
    this.time += dt;
    const T = this.time;
    for (const t of this.sway) t.rotation.z = Math.sin(T * 1.3 + t.userData.sway) * 0.025;
    for (const c of this.clouds) { c.position.x += c.userData.speed * dt; if (c.position.x > 110) c.position.x = -110; }
    // 建築展開
    for (const P of Object.values(this.places)) {
      if (P.popT >= 0) { P.popT += dt * (opts.fast ? 3 : 1); if (applyParts(P.parts, P.popT)) P.popT = -1; }
      if (!P.revealed && P.flat) { const s = P.flat.userData.spark; s.rotation.y += dt * 2; s.position.y = 3.2 + Math.sin(T * 3) * 0.3; }
      const f = P.group.userData.fountain;
      if (f && P.revealed) f.userData.water.scale.y = 1 + Math.sin(T * 6) * 0.08;
    }
    // 火車：每 50 秒經過一次
    this.trainT += dt;
    const cyc = this.trainT % 50;
    const tx = cyc < 18 ? -95 + (cyc / 18) * 200 : 200;
    this.train.position.x = tx;
    this.train.visible = cyc < 18;
    if (Math.abs(cyc - 2) < dt) opts.onTrain?.();
    // 紅綠燈
    const phase = Math.floor(T / 5) % 2;
    this.trafficLights.forEach((tl, i) => { const ns = i < 2; const go = (phase === 0) === ns; tl.userData.lights[0].material.emissiveIntensity = go ? 0.1 : 1.4; tl.userData.lights[2].material.emissiveIntensity = go ? 1.4 : 0.1; });
    // 車輛
    for (const c of this.cars) {
      const a = c.pts[c.seg], b = c.pts[(c.seg + 1) % c.pts.length];
      const len = a.distanceTo(b);
      c.t += (c.speed * dt) / len;
      if (c.t >= 1) { c.t = 0; c.seg = (c.seg + 1) % c.pts.length; continue; }
      const dx = b.x - a.x, dz = b.z - a.z;
      const nx = -dz / len, nz = dx / len; // 靠右行駛
      c.obj.position.set(a.x + dx * c.t + nx * -c.lane, ROAD_Y, a.z + dz * c.t + nz * -c.lane);
      c.obj.rotation.y = Math.atan2(dx, dz);
      // 不要撞到玩家
      if (opts.avoid && c.obj.position.distanceTo(opts.avoid) < 4) c.t -= (c.speed * dt) / len;
    }
    // 雪：慢慢飄落、左右搖擺
    if (this.snow?.visible && camera) {
      const p = this.snow.geometry.attributes.position.array;
      const cx = opts.center?.x ?? 0, cz = opts.center?.z ?? 0;
      this.snowData.forEach((d, i) => {
        d.y -= d.v * dt; d.p += dt;
        if (d.y < 0) { d.y = 24 + Math.random() * 6; d.x = cx + (Math.random() * 2 - 1) * 45; d.z = cz + (Math.random() * 2 - 1) * 45; }
        p[i * 3] = d.x + Math.sin(d.p) * 0.6; p[i * 3 + 1] = d.y; p[i * 3 + 2] = d.z + Math.cos(d.p * 0.7) * 0.4;
      });
      this.snow.geometry.attributes.position.needsUpdate = true;
    }
    // 雨
    if (this.rain.visible && camera) {
      const p = this.rain.geometry.attributes.position.array;
      const cx = opts.center?.x ?? 0, cz = opts.center?.z ?? 0;
      this.rainData.forEach((d, i) => {
        d.y -= d.v * dt;
        if (d.y < 0) { d.y = 26 + Math.random() * 6; d.x = cx + (Math.random() * 2 - 1) * 45; d.z = cz + (Math.random() * 2 - 1) * 45; }
        p[i * 6] = d.x; p[i * 6 + 1] = d.y; p[i * 6 + 2] = d.z;
        p[i * 6 + 3] = d.x + 0.1; p[i * 6 + 4] = d.y + 0.9; p[i * 6 + 5] = d.z;
      });
      this.rain.geometry.attributes.position.needsUpdate = true;
    }
  }
}
