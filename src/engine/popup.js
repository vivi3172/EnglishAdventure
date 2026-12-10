// 立體書彈出動畫：每個零件依序立起、彈出、展開
import * as THREE from 'three';
import { ease } from './paper.js';

// part = { obj, delay, dur, kind: 'rise'|'pop'|'unfold'|'flip'|'drop'|'fold' }
export function initParts(parts) {
  for (const p of parts) {
    p.base = { y: p.obj.position.y, rx: p.obj.rotation.x, rz: p.obj.rotation.z, s: p.obj.scale.clone() };
    p.dur = p.dur ?? 0.7;
  }
  return parts;
}

export function applyParts(parts, time) {
  let done = true;
  for (const p of parts) {
    const raw = (time - p.delay) / p.dur;
    const t = Math.max(0, Math.min(1, raw));
    if (raw < 1) done = false;
    const o = p.obj;
    o.visible = raw > 0;
    const b = p.base;
    switch (p.kind) {
      case 'rise': o.scale.set(b.s.x, Math.max(0.001, b.s.y * ease.outBack(t)), b.s.z); break;
      case 'pop': { const k = Math.max(0.001, ease.outBack(t)); o.scale.set(b.s.x * k, b.s.y * k, b.s.z * k); break; }
      case 'unfold': { const k = Math.max(0.001, ease.outCubic(t)); o.scale.set(b.s.x * k, b.s.y, b.s.z * k); break; }
      case 'flip': o.rotation.x = b.rx - (Math.PI / 2) * (1 - ease.outBack(t)); break;
      case 'flipz': o.rotation.z = b.rz - (Math.PI / 2) * (1 - ease.outBack(t)); break;
      case 'drop': o.position.y = b.y + 5 * (1 - ease.outCubic(t)); break;
      case 'custom': p.fn(t); break;
    }
  }
  return done;
}
export function finishParts(parts) { applyParts(parts, 1e6); }
export function hideParts(parts) { applyParts(parts, -1e6); for (const p of parts) p.obj.visible = false; }

// 把群組的子物件自動編成彈出順序（由下往上、由後往前）
export function autoParts(group, { start = 0, step = 0.06, kind = 'rise', skip = () => false } = {}) {
  const kids = group.children.filter((c) => !skip(c));
  kids.sort((a, b) => a.position.y - b.position.y || a.position.z - b.position.z);
  return kids.map((obj, i) => ({ obj, delay: start + i * step, kind: obj.userData.popKind || kind, dur: obj.userData.popDur }));
}

// SVG → 紙板立牌（角色、居民）
const imgCache = new Map();
export function svgToImage(svg) {
  if (imgCache.has(svg)) return imgCache.get(svg);
  const p = new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
  imgCache.set(svg, p);
  return p;
}

export function makeStandee(svg, height = 2.0, { base = true } = {}) {
  const grp = new THREE.Group();
  const holder = new THREE.Group();
  grp.add(holder);
  if (base) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.1, 16), new THREE.MeshStandardMaterial({ color: '#cdb892', roughness: 0.95 }));
    b.position.y = 0.05; b.castShadow = true; b.receiveShadow = true;
    grp.add(b);
  }
  const w = height * (200 / 240);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide, alphaTest: 0.5, transparent: false });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, height), mat);
  front.position.y = height / 2 + 0.06;
  front.castShadow = true;
  holder.add(front);
  grp.userData.billboard = holder;
  grp.userData.setSVG = (s) => {
    svgToImage(s).then((img) => {
      if (!img) return;
      const c = document.createElement('canvas');
      c.width = 400; c.height = 480;
      const g = c.getContext('2d');
      g.shadowColor = '#ffffff';
      for (let i = 0; i < 8; i++) { g.shadowBlur = 0; g.shadowOffsetX = Math.cos(i * 0.8) * 9; g.shadowOffsetY = Math.sin(i * 0.8) * 9; g.drawImage(img, 0, 0, 400, 480); }
      g.shadowColor = 'transparent';
      g.drawImage(img, 0, 0, 400, 480);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      if (mat.map) mat.map.dispose();
      mat.map = tex; mat.needsUpdate = true;
      front.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
    });
  };
  grp.userData.setSVG(svg);
  return grp;
}

// 立牌永遠面向鏡頭（只轉 Y 軸）
const tmpV = new THREE.Vector3();
export function faceCamera(obj, camera) {
  const h = obj.userData.billboard;
  if (!h) return;
  obj.getWorldPosition(tmpV);
  const parentRot = obj.parent ? new THREE.Euler().setFromQuaternion(obj.parent.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y : 0;
  h.rotation.y = Math.atan2(camera.position.x - tmpV.x, camera.position.z - tmpV.z) - parentRot - obj.rotation.y;
}
