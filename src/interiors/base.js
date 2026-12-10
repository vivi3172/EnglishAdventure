// 室內場景（立體娃娃屋／剖面模型）共用基礎：房間、可點擊的物品、NPC 立牌、展開動畫
import * as THREE from 'three';
import { paperMat, layerMats, mesh, box, cyl, sphere, textCanvas, panel, canvasTex, windowMat, lampMat, ease } from '../engine/paper.js';
import { initParts, applyParts, finishParts, makeStandee, faceCamera } from '../engine/popup.js';
import { npcSVG } from '../world/art.js';

export class Interior {
  constructor(id, { w = 20, d = 12, h = 6, floor = '#d9b98f', wall = '#f6ead2', bg = '#f2dcc0', cam = {}, outdoor = false } = {}) {
    this.outdoor = outdoor;
    this.id = id;
    this.w = w; this.d = d; this.h = h;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(bg);
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.parts = [];
    this.hots = new Map();       // id -> { id, obj, word, label, use }
    this.npcs = {};
    this.anims = [];
    this.popT = -1;
    this.cam = { target: new THREE.Vector3(0, 1.5, 0), dist: 25, pitch: 0.72, yaw: 0, yawRange: 0.55, panRange: 0, fov: 40, ...cam };
    // 燈光
    this.hemi = new THREE.HemisphereLight('#fff6e4', '#c9a27e', 1.35);
    this.sun = new THREE.DirectionalLight('#fff1d6', 1.9);
    this.sun.position.set(-8, 18, 12);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const s = Math.max(w, d) * 0.75;
    Object.assign(this.sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 60 });
    this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.hemi, this.sun);
    this.warm = new THREE.PointLight('#ffd9a0', 0, 30, 1.6);
    this.warm.position.set(0, h + 1, 2);
    this.scene.add(this.warm);
    this.buildShell(floor, wall);
  }

  add(obj, delay = 0.5, kind = 'pop', parent = this.root) { parent.add(obj); this.parts.push({ obj, delay, kind }); return obj; }

  buildShell(floorColor, wallColor) {
    const { w, d, h } = this;
    // 書頁底座
    const base = box(w + 3, 0.6, d + 3, '#fbf5e6', 0, -0.6, 0);
    this.root.add(base);
    this.add(box(w, 0.3, d, floorColor, 0, 0, 0), 0, 'unfold');
    this.FLOOR = 0.3;
    if (this.outdoor) return;
    const wm = layerMats(wallColor, 0.25);
    const back = mesh(new THREE.BoxGeometry(w, h, 0.4), wm); back.position.set(0, h / 2 + 0.3, -d / 2 + 0.2);
    this.add(back, 0.15, 'rise');
    for (const sx of [-1, 1]) {
      const side = mesh(new THREE.BoxGeometry(0.4, h, d), wm); side.position.set(sx * (w / 2 - 0.2), h / 2 + 0.3, 0);
      this.add(side, 0.2, 'rise');
    }
    // 牆腳線
    this.add(box(w, 0.4, 0.5, '#ffffff', 0, 0.3, -d / 2 + 0.45), 0.3, 'rise');
    this.FLOOR = 0.3;
  }

  // 可以點擊的物品：word = 單字 id；use = 互動動畫
  hot(obj, id, { word = id, label, use, pos } = {}) {
    obj.traverse((o) => { if (o.isMesh) o.userData.hot = id; });
    this.hots.set(id, { id, obj, word, label, use, baseY: obj.position.y, pos });
    return obj;
  }
  hotWorldPos(id) {
    const h = this.hots.get(id);
    if (!h) return new THREE.Vector3();
    return h.pos ? h.obj.localToWorld(h.pos.clone()) : h.obj.getWorldPosition(new THREE.Vector3());
  }
  wordsHere() { return [...new Set([...this.hots.values()].map((h) => h.word).filter(Boolean))]; }

  npc(id, x, z, { scale = 2.3, delay = 1.2 } = {}) {
    const s = makeStandee(npcSVG(id), scale);
    s.position.set(x, this.FLOOR, z);
    this.add(s, delay, 'flip');
    this.npcs[id] = s;
    this.hot(s, 'npc:' + id, { word: null, label: id });
    return s;
  }

  // 招牌、菜單、海報等貼圖板
  poster(lines, w, h, x, y, z, opts = {}) {
    const p = panel(textCanvas(lines, { w: 512, h: Math.round(512 * h / w), ...opts }), w, h, 0.08);
    p.position.set(x, y, z);
    if (opts.ry) p.rotation.y = opts.ry;
    return p;
  }

  startPop(instant) {
    initParts(this.parts);
    if (instant) { finishParts(this.parts); this.popT = -1; }
    else { applyParts(this.parts, 0); this.popT = 0; }
  }

  // 補間動畫小工具
  tween(dur, fn) {
    return new Promise((res) => { this.anims.push({ t: 0, dur, fn, res }); });
  }

  update(dt, camera) {
    if (this.popT >= 0) { this.popT += dt; if (applyParts(this.parts, this.popT)) this.popT = -1; }
    for (const a of [...this.anims]) {
      a.t += dt;
      const k = Math.min(1, a.t / a.dur);
      a.fn(ease.inOut(k), k);
      if (k >= 1) { this.anims.splice(this.anims.indexOf(a), 1); a.res(); }
    }
    for (const s of Object.values(this.npcs)) faceCamera(s, camera);
    this.tick?.(dt);
  }

  // 被滑過的物品輕輕抬起
  setHover(id) {
    if (this.hoverId === id) return;
    if (this.hoverId && this.hots.get(this.hoverId)) { const h = this.hots.get(this.hoverId); h.obj.position.y = h.baseY; }
    this.hoverId = id;
    if (id && this.hots.get(id) && !id.startsWith('npc:')) { const h = this.hots.get(id); h.baseY = h.obj.position.y; h.obj.position.y += 0.12; }
  }

  // 閃一下（提示位置）
  flash(id) {
    const h = this.hots.get(id); if (!h) return Promise.resolve();
    const s0 = h.obj.scale.clone();
    return this.tween(0.9, (t, k) => { const s = 1 + Math.sin(k * Math.PI * 3) * 0.12; h.obj.scale.set(s0.x * s, s0.y * s, s0.z * s); if (k >= 1) h.obj.scale.copy(s0); });
  }
}

// ---------- 共用家具 ----------
export const F = {
  table(w = 2.4, d = 1.4, color = '#c8925a', h = 1.4) {
    const g = new THREE.Group();
    g.add(box(w, 0.14, d, color, 0, h - 0.14));
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(box(0.14, h - 0.14, 0.14, color, x * (w / 2 - 0.15), 0, z * (d / 2 - 0.15)));
    return g;
  },
  roundTable(r = 0.9, color = '#ffffff', h = 1.4) {
    const g = new THREE.Group();
    g.add(cyl(r, r, 0.12, color, 0, h - 0.12, 0, 22));
    g.add(cyl(0.08, 0.1, h - 0.12, '#4a5560', 0, 0, 0, 8));
    g.add(cyl(0.45, 0.5, 0.08, '#4a5560', 0, 0, 0, 14));
    return g;
  },
  chair(color = '#e5574c') {
    const g = new THREE.Group();
    g.add(box(0.9, 0.12, 0.9, color, 0, 0.85));
    g.add(box(0.9, 1.0, 0.12, color, 0, 0.95, -0.4));
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(box(0.1, 0.85, 0.1, '#6b4a30', x * 0.36, 0, z * 0.36));
    return g;
  },
  shelf(w, h, d, color = '#c8925a', rows = 3) {
    const g = new THREE.Group();
    g.add(box(w, h, 0.1, color, 0, 0, -d / 2 + 0.05));
    for (const sx of [-1, 1]) g.add(box(0.12, h, d, color, sx * (w / 2 - 0.06), 0, 0));
    for (let i = 0; i <= rows; i++) g.add(box(w, 0.1, d, color, 0, (i * (h - 0.1)) / rows, 0));
    return g;
  },
  plant(s = 1) {
    const g = new THREE.Group();
    g.add(cyl(0.35 * s, 0.28 * s, 0.6 * s, '#c8694f', 0, 0, 0, 12));
    for (let i = 0; i < 6; i++) {
      const leaf = mesh(new THREE.SphereGeometry(0.32 * s, 8, 6), paperMat(i % 2 ? '#6fa659' : '#86b862'));
      leaf.scale.set(0.5, 1.4, 0.2);
      const a = (i / 6) * Math.PI * 2;
      leaf.position.set(Math.cos(a) * 0.2 * s, 1.0 * s, Math.sin(a) * 0.2 * s);
      leaf.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5);
      g.add(leaf);
    }
    return g;
  },
  cup(color = '#ffffff', s = 1, lid = false) {
    const g = new THREE.Group();
    g.add(cyl(0.16 * s, 0.12 * s, 0.4 * s, color, 0, 0, 0, 14));
    if (lid) g.add(cyl(0.17 * s, 0.17 * s, 0.06 * s, '#ffffff', 0, 0.4 * s, 0, 14));
    return g;
  },
  screen(w, h, tex) {
    const g = new THREE.Group();
    g.add(box(w + 0.15, h + 0.15, 0.12, '#2b3138', 0, 0, 0, { center: true }));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    scr.position.z = 0.07; g.add(scr);
    g.userData.screen = scr;
    return g;
  },
};

export function screenTexture(draw, w = 512, h = 320) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = canvasTex(c);
  t.userData = { c, g };
  return t;
}
export { THREE, paperMat, layerMats, mesh, box, cyl, sphere, textCanvas, panel, windowMat, lampMat };
