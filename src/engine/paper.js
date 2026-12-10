// 紙材質、紙紋貼圖與共用小工具（沿用「小黃車的台灣大冒險」的紙雕材質做法）
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export { RoundedBoxGeometry };

let paperTex = null;
export function paperTexture() {
  if (paperTex) return paperTex;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#f4f1ea';
  g.fillRect(0, 0, 256, 256);
  const img = g.getImageData(0, 0, 256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 16;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  g.globalAlpha = 0.07;
  for (let k = 0; k < 260; k++) {
    g.strokeStyle = Math.random() > 0.5 ? '#ffffff' : '#a39a88';
    g.lineWidth = Math.random() * 1.2;
    g.beginPath();
    const x = Math.random() * 256, y = Math.random() * 256, a = Math.random() * Math.PI;
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * 8 + 3, y + Math.sin(a) * 8, x + Math.cos(a) * 16, y + Math.sin(a) * 16);
    g.stroke();
  }
  paperTex = new THREE.CanvasTexture(c);
  paperTex.wrapS = paperTex.wrapT = THREE.RepeatWrapping;
  paperTex.repeat.set(0.35, 0.35);
  paperTex.colorSpace = THREE.SRGBColorSpace;
  paperTex.anisotropy = 4;
  return paperTex;
}

const matCache = new Map();
export function paperMat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.95,
    metalness: 0,
    map: opts.noTex ? null : paperTexture(),
    side: opts.side ?? THREE.FrontSide,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 1,
  });
  matCache.set(key, m);
  return m;
}

// 夜晚會亮的窗戶材質（共用，全部一起切換）
export const glowMats = [];
export function windowMat(color = '#bfe3f2', glow = '#ffd98a') {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.05, emissive: new THREE.Color(glow), emissiveIntensity: 0 });
  m.userData.glow = 0.85;
  glowMats.push(m);
  return m;
}
export function lampMat(color = '#fff3c4') {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, emissive: new THREE.Color('#ffd27a'), emissiveIntensity: 0 });
  m.userData.glow = 1.4;
  glowMats.push(m);
  return m;
}
export function setNightGlow(k) {
  for (const m of glowMats) m.emissiveIntensity = (m.userData.glow || 1) * k;
}

// 兩色紙：[正面, 偏淡的白色斷面]
export function layerMats(color, edgeMix = 0.45) {
  const c = new THREE.Color(color);
  const edge = c.clone().lerp(new THREE.Color('#fbf6ea'), edgeMix);
  return [paperMat('#' + c.getHexString()), paperMat('#' + edge.getHexString())];
}

export function mesh(geo, mat, { cast = true, receive = true } = {}) {
  if (Array.isArray(mat) && mat.length === 2) {
    if (geo.type === 'BoxGeometry') mat = [mat[1], mat[1], mat[0], mat[1], mat[1], mat[1]];
    else if (geo.type === 'CylinderGeometry' || geo.type === 'ConeGeometry') mat = [mat[0], mat[1], mat[1]];
    else if (geo.type === 'ExtrudeGeometry') mat = [mat[0], mat[1]];
    else mat = mat[0];
  }
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}

export function box(w, h, d, color, x = 0, y = 0, z = 0, opts = {}) {
  const geo = opts.round ? new RoundedBoxGeometry(w, h, d, 2, Math.min(opts.round, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d);
  const m = mesh(geo, typeof color === 'string' ? paperMat(color) : color, opts);
  m.position.set(x, y + (opts.center ? 0 : h / 2), z);
  return m;
}

export function cyl(rt, rb, h, color, x = 0, y = 0, z = 0, seg = 16, opts = {}) {
  const m = mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof color === 'string' ? paperMat(color) : color, opts);
  m.position.set(x, y + h / 2, z);
  return m;
}

export function sphere(r, color, x = 0, y = 0, z = 0, opts = {}) {
  const m = mesh(new THREE.SphereGeometry(r, opts.seg || 14, opts.seg ? Math.round(opts.seg * 0.7) : 10), typeof color === 'string' ? paperMat(color) : color, opts);
  m.position.set(x, y, z);
  return m;
}

export const FONT_EN = '"Nunito", "Trebuchet MS", "Segoe UI", "Helvetica Neue", Arial, sans-serif';
export const FONT_TC = '"PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif';

// 文字貼圖（招牌、菜單、螢幕）
export function textCanvas(lines, { w = 512, h = 256, bg = '#fff8e8', fg = '#5a3b22', border = '#d9534f', font, sub = null, radius = 28, align = 'center', pad = 0 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; roundRect(g, 4, 4, w - 8, h - 8, radius); g.fill(); }
  if (border) { g.lineWidth = 10; g.strokeStyle = border; roundRect(g, 14, 14, w - 28, h - 28, Math.max(4, radius - 6)); g.stroke(); }
  g.fillStyle = fg; g.textAlign = align; g.textBaseline = 'middle';
  const arr = Array.isArray(lines) ? lines : [lines];
  const fsize = Math.round(Math.min(h / (arr.length + 0.9), (w * 1.6) / Math.max(4, ...arr.map((t) => t.length))));
  g.font = font || `800 ${fsize}px ${FONT_EN}`;
  const x = align === 'center' ? w / 2 : pad || 30;
  arr.forEach((t, i) => g.fillText(t, x, h / 2 + (i - (arr.length - 1) / 2) * (h / (arr.length + 0.6)) - (sub ? h * 0.08 : 0)));
  if (sub) { g.font = sub.font || `700 ${Math.round(h * 0.16)}px ${FONT_TC}`; g.fillStyle = sub.color || fg; g.fillText(sub.text, w / 2, h - h * 0.2); }
  return canvasTex(c);
}

export function canvasTex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// 平面貼圖板（招牌、菜單、海報）：卡紙厚度 + 正面貼圖
export function panel(tex, w, h, depth = 0.08, edge = '#e8dcc4') {
  const e = paperMat(edge);
  const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), [e, e, e, e, front, e]);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// 招牌：英文為主，中文小字輔助
export function signBoard(en, zh, { w = 5, h = 1.3, color = '#d9534f', bg = '#fff8e8', fg = '#4a3626' } = {}) {
  const tex = textCanvas(en, {
    w: 768, h: Math.round((768 * h) / w), border: color, bg, fg,
    sub: zh ? { text: zh, color: color } : null,
  });
  return panel(tex, w, h, 0.12);
}

// 不規則圓形紙片（樹冠、雲、草叢）
export function blobShape(r, n = 12, jitter = 0.2, seed = 1, sx = 1, sz = 1) {
  const rnd = seededRandom(seed * 9973 + 7);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 - jitter / 2 + rnd() * jitter);
    pts.push(new THREE.Vector2(Math.cos(a) * rr * sx, Math.sin(a) * rr * sz));
  }
  return new THREE.Shape(new THREE.SplineCurve([...pts, pts[0]]).getPoints(n * 3));
}

export function extrude(shape, depth, color, opts = {}) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: !!opts.bevel, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1, curveSegments: 10 });
  return mesh(geo, Array.isArray(color) ? color : layerMats(color), opts);
}

export function seededRandom(seed) {
  let s = Math.floor(seed) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export const ease = {
  outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  smooth: (t) => t * t * (3 - 2 * t),
};

export function setShadows(obj, cast = true, receive = true) {
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = receive; } });
}
