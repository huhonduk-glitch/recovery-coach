import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import parts from './parts.json';
import {CENTER, CHAIN, GRIP, NAMES, chainOf, place, poseOf, at, weigh} from './rig.js';
import {MOVES, plan} from './moves/index.js';

const byId = new Map(parts.map((p) => [p.id, p]));
const r = new T.WebGLRenderer({canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true});
r.setPixelRatio(2); r.setSize(960, 720, false);
r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05;
const scene = new T.Scene(); scene.background = new T.Color('#f3f6fa');
scene.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
const sun = new T.DirectionalLight('#fff4e8', 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.01;
Object.assign(sun.shadow.camera, {left: -1.7, right: 1.7, top: 2, bottom: -1.4, near: 0.1, far: 9}); scene.add(sun, sun.target);
const rim = new T.DirectionalLight('#cfe3ff', 1.4); scene.add(rim);
const floor = new T.Mesh(new T.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new T.ShadowMaterial({opacity: 0.2})); floor.position.y = -0.012; floor.receiveShadow = true; scene.add(floor);
const cam = new T.PerspectiveCamera(24, 4 / 3, 0.05, 40);

// ── 몸: 그래픽 장치에서 관절마다 돌린다
const uC = {value: NAMES.map((n) => CENTER[n])}, uR = {value: NAMES.map(() => new T.Vector3())}, uG = {value: [new T.Vector3(), new T.Vector3()]}, uT = {value: new T.Vector3()}, uB = {value: 0};
const HEAD = `
attribute vec4 aW; attribute vec2 aX; attribute vec3 aA; attribute vec3 aB; attribute vec3 aG;
uniform vec3 uC[${NAMES.length}]; uniform vec3 uR[${NAMES.length}]; uniform vec3 uG[2]; uniform vec3 uT; uniform float uB;
vec3 turn(vec3 v, vec3 r, float w) { float a = length(r); if (a < 1e-5 || w < 1e-4) return v; vec3 k = r / a; a *= w; float c = cos(a); return v * c + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - c); }
void joint(inout vec3 p, inout vec3 n, float j, float w) { if (j < 0.0) return; int i = int(j + 0.5); p = turn(p - uC[i], uR[i], w) + uC[i]; n = turn(n, uR[i], w); }
void bend(inout vec3 p, inout vec3 n) {
  p.z += uB * aG.y;
  joint(p, n, aB.z, aX.y); joint(p, n, aB.y, aX.x); joint(p, n, aB.x, aW.w); joint(p, n, aA.z, aW.z);
  p += uT * aG.z; p += (aG.x < 0.0 ? uG[0] : uG[1]) * abs(aG.x);
  joint(p, n, aA.y, aW.y); joint(p, n, aA.x, aW.x);
}
`;
const skin = (m, depth) => {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {uC, uR, uG, uT, uB});
    s.vertexShader = HEAD + (depth ? s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position; vec3 nn=vec3(0.,1.,0.); bend(transformed,nn);')
      : s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 bent=position; vec3 objectNormal=normal; bend(bent,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=bent;'));
  };
  return m;
};
const body = new T.Group(), hips = new T.Group(); hips.position.set(0, -0.8193, -0.013); body.add(hips); scene.add(body);
const MUSCLE = new T.Color('#c9ced6'), SINEW = new T.Color('#e9ecf0'), BONE = new T.Color('#e6e4de'), HOT = new T.Color('#d3251b'), LONG = new T.Color('#2f7de1');
const spans = [], samples = [];
let meat; const meshes = [];

// ── 손 모양: 편 손(flat) · 쥔 손(fist)
const LINE = [[0.74, 0.050], [0.715, 0.061], [0.69, 0.079], [0.668, 0.104]], RHO = 0.023, M = [0.738, 0.052];
const lens = LINE.slice(1).map((p, i) => Math.hypot(p[0] - LINE[i][0], p[1] - LINE[i][1]));
function bendHand(mode, y, z) {
  let best = [9, 0, 0], s0 = 0;
  for (let i = 0; i < lens.length; i++) {
    const [ay, az] = LINE[i], dy = (LINE[i + 1][0] - ay) / lens[i], dz = (LINE[i + 1][1] - az) / lens[i], u = Math.max(i ? 0 : -0.01, Math.min(lens[i] + (i === 2 ? 0.02 : 0), (y - ay) * dy + (z - az) * dz));
    const ey = y - ay - dy * u, ez = z - az - dz * u, d = Math.hypot(ey, ez), t = ey * -dz + ez * -dy; // 손바닥 쪽+
    if (d < best[0]) best = [d, s0 + u, Math.sign(t || 1) * d];
    s0 += lens[i];
  }
  const [, s, t] = best;
  if (mode === 'flat') return [M[0] - s, M[1] + s * 0.05 + t];
  const a = s / RHO, d0 = [-0.95, 0.31], n = [0.31, 0.95], R = Math.max(0.006, RHO - t), cy = M[0] + RHO * n[0], cz = M[1] + RHO * n[1];
  return [cy - R * n[0] * Math.cos(a) + R * d0[0] * Math.sin(a), cz - R * n[1] * Math.cos(a) + R * d0[1] * Math.sin(a)];
}
let handNow = '';
function setHands(hands) {
  const key = JSON.stringify(hands ?? {}); if (key === handNow) return; handNow = key;
  for (const m of meshes) {
    const {rest, restN, fingers} = m.userData, p = m.geometry.attributes.position;
    for (const i of fingers) {
      const x = rest[i * 3], mode = hands?.[x < 0 ? 'r' : 'l'];
      let y = rest[i * 3 + 1], z = rest[i * 3 + 2];
      if (mode) [y, z] = bendHand(mode, y, z);
      p.array[i * 3 + 1] = y; p.array[i * 3 + 2] = z;
    }
    p.needsUpdate = true;
    const n = m.geometry.attributes.normal; n.array.set(restN);
    if (key !== '{}') { const g = new T.BufferGeometry().setAttribute('position', p).setIndex(m.geometry.index); g.computeVertexNormals(); for (const i of fingers) for (let c = 0; c < 3; c++) n.array[i * 3 + c] = g.attributes.normal.array[i * 3 + c]; }
    n.needsUpdate = true;
  }
}

function merge(g, isBone) {
  const list = []; g.scene.updateMatrixWorld(true);
  g.scene.traverse((o) => { if (!o.isMesh) return; const [id, side] = (o.userData.name ?? o.parent.userData.name).split('/'); list.push({o, part: byId.get(id), side}); });
  const nv = list.reduce((n, {o}) => n + o.geometry.attributes.position.count, 0), ni = list.reduce((n, {o}) => n + o.geometry.index.count, 0);
  const F = (k) => new Float32Array(nv * k), pos = F(3), nor = F(3), col = F(3), w4 = F(4), wx = F(2), ja = F(3), jb = F(3), ag = F(3), index = new Uint32Array(ni), fingers = [];
  let v = 0, k = 0; const p = new T.Vector3();
  for (const {o, part, side} of list) {
    const gg = o.geometry, count = gg.attributes.position.count, flat = new Float32Array(count * 3), mid = new T.Vector3();
    for (let i = 0; i < count; i++) { p.fromBufferAttribute(gg.attributes.position, i).applyMatrix4(o.matrixWorld).toArray(flat, i * 3); mid.add(p); }
    mid.divideScalar(count);
    const real = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(flat, 3)).setIndex(gg.index); real.computeVertexNormals();
    pos.set(flat, v * 3); nor.set(real.attributes.normal.array, v * 3);
    const chain = side ? chainOf(part, side) : 'trunk', js = CHAIN[chain].map((n) => NAMES.indexOf(n)), arm = chain.startsWith('arm');
    const base = new T.Color(isBone ? (part.kind === 'cartilage' ? '#d5dde4' : BONE) : part.kind === 'tendon' ? SINEW : MUSCLE);
    if (!isBone && part.kind === 'muscle') base.offsetHSL(0, 0, (((parts.indexOf(part) * 3) % 7) - 3) * 0.01);
    for (let i = 0; i < count; i++) {
      const {w, g: gw, b} = weigh(part, chain, p.fromArray(flat, i * 3), mid), a = v + i, trunk = chain === 'trunk', tuck = trunk ? w[2] ?? 0 : 0;
      w4.set([0, 1, 2, 3].map((n) => w[n] ?? 0), a * 4); wx.set([w[4] ?? 0, w[5] ?? 0], a * 2);
      ja.set([0, 1, 2].map((n) => js[n] ?? -1), a * 3); jb.set([3, 4, 5].map((n) => js[n] ?? -1), a * 3);
      ag.set([(p.x < 0 ? -1 : 1) * gw, b, tuck], a * 3); base.toArray(col, a * 3);
      if (arm && p.y < 0.738 && !(Math.abs(p.x) > 0.311 && p.y > 0.725)) fingers.push(a);
      if (a % 23 === 0) samples.push({chain, w, g: gw, b, p: p.clone(), id: part.id + (side ? '/' + side : '')});
    }
    const ix = gg.index.array; for (let i = 0; i < ix.length; i++) index[k + i] = ix[i] + v;
    if (!isBone) spans.push({part, side, from: v, to: v + count, base});
    v += count; k += ix.length;
  }
  const geo = new T.BufferGeometry();
  for (const [n, a, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['aW', w4, 4], ['aX', wx, 2], ['aA', ja, 3], ['aB', jb, 3], ['aG', ag, 3]]) geo.setAttribute(n, new T.BufferAttribute(a, s));
  geo.setIndex(new T.BufferAttribute(index, 1));
  const m = new T.Mesh(geo, skin(new T.MeshPhysicalMaterial({vertexColors: true, roughness: isBone ? 0.6 : 0.48, clearcoat: isBone ? 0 : 0.25, clearcoatRoughness: 0.5, side: isBone ? 0 : T.DoubleSide})));
  m.customDepthMaterial = skin(new T.MeshDepthMaterial({side: T.DoubleSide}), true); m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
  m.userData = {rest: pos.slice(), restN: nor.slice(), fingers}; meshes.push(m); hips.add(m);
  return m;
}

// ── 기구
const COLORS = {mat: '#9db8d9', wood: '#d9b98c', wall: '#dfe6ee', metal: '#475569', band: '#0ea5a4', foam: '#64748b', towel: '#f2c14e', cushion: '#c7d2e0', line: '#2563eb'};
let props = [], propGroup = new T.Group(); scene.add(propGroup);
const pt = (pose, a) => {
  if (a === 'anchor') return new T.Vector3(...pose.anchor);
  if (Array.isArray(a)) return new T.Vector3(...a);
  if (typeof a === 'object') return a.b ? place(pose, 'trunk', [1, 1, 0], a.b) : a.h ? place(pose, 'trunk', [1, 1, 1], a.h) : a.hip ? place(pose, 'trunk', [0, 0, 0], a.hip) : pt(pose, a.p).add(new T.Vector3(...a.d));
  const s = a[1], x = s === 'r' ? -1 : 1, leg = `leg${s}`;
  return a[0] === 'h' ? GRIP(s).applyQuaternion(pose.hand[s]).add(place(pose, `arm${s}`, [1, 1, 1, 1, 1, 1], CENTER[`wrist${s}`]))
    : a[0] === 'k' ? place(pose, leg, [1, 0, 0, 0], [x * 0.085, 0.46, 0]) : a[0] === 'a' ? place(pose, leg, [1, 1, 0, 0], [x * 0.083, 0.085, -0.015]) : place(pose, leg, [1, 1, 1, 0], [x * 0.095, -0.006, 0.075]);
};
const mat = (c, o = {}) => new T.MeshStandardMaterial({color: COLORS[c] ?? c, roughness: 0.85, ...(c === 'wall' && {emissive: '#dfe6ee', emissiveIntensity: 0.45}), ...o});
function build(list) {
  propGroup.clear();
  props = (list ?? []).map((q) => {
    let o;
    if (q.k === 'box') { o = new T.Mesh(new T.BoxGeometry(...q.s), mat(q.c ?? 'wood')); o.position.set(...q.at); if (q.ry) o.rotation.y = (q.ry * Math.PI) / 180; }
    else if (q.k === 'db') { o = new T.Group(); for (const [rad, w, x] of [[0.013, 0.15, 0], [0.045, 0.05, 0.085], [0.045, 0.05, -0.085]]) { const m = new T.Mesh(new T.CylinderGeometry(rad, rad, w, 28).rotateZ(Math.PI / 2), mat('metal', {roughness: 0.4, metalness: 0.4})); m.position.x = x; m.castShadow = true; o.add(m); } }
    else if (q.k === 'loop') { o = new T.Group(); for (let i = 0; i < 2; i++) o.add(new T.Mesh(new T.CylinderGeometry(1, 1, 1, 12), mat('band', {roughness: 0.5}))); }
    else o = new T.Mesh(new T.CylinderGeometry(1, 1, 1, q.k === 'roll' ? 40 : 16), mat(q.c ?? {rod: 'metal', band: 'band', roll: 'foam', towel: 'towel'}[q.k]));
    o.traverse((m) => { m.castShadow = q.c !== 'wall' && q.k !== 'box' || (q.k === 'box' && !['mat', 'wall'].includes(q.c)); m.receiveShadow = true; });
    propGroup.add(o); return {q, o};
  });
}
const UP = new T.Vector3(0, 1, 0);
const span = (o, a, b, rad, ext = 0) => { const d = b.clone().sub(a), n = d.length(); o.position.copy(a).add(b).divideScalar(2); o.quaternion.setFromUnitVectors(UP, d.normalize()); o.scale.set(rad, n + ext * 2, rad); };
function moveProps(pose) {
  for (const {q, o} of props) {
    if (q.k === 'box') { if (q.pin) o.position.copy(pt(pose, q.pin)).add(new T.Vector3(...(q.d ?? [0, 0, 0]))); }
    else if (q.k === 'db') { o.position.copy(pt(pose, `h${q.h}`)); o.quaternion.copy(pose.hand[q.h]); if (q.up) o.quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI / 2)); }
    else if (q.k === 'loop') { const a = pt(pose, q.a), b = pt(pose, q.b), d = new T.Vector3(...(q.off ?? [0, 0, 0.065])); o.children.forEach((m, i) => { const e = d.clone().multiplyScalar(i ? -1 : 1), w = b.clone().sub(a).normalize().multiplyScalar(0.05); span(m, a.clone().sub(w).add(e), b.clone().add(w).add(e), 0.011); }); }
    else span(o, pt(pose, q.a), pt(pose, q.b), q.r ?? {rod: 0.013, band: 0.007, roll: 0.07, towel: 0.014}[q.k], q.ext ?? 0);
  }
}

// ── 화면 맞추기: 동작 내내 온몸이 들어오게
const TIPS = [['trunk', [1, 1, 1], [0, 1.66, 0.0]], ['trunk', [1, 1, 1], [0, 1.55, 0.1]], ['trunk', [1, 1, 1], [0, 1.58, -0.1]], ['trunk', [1, 1, 0], [0, 1.2, 0.13]], ['trunk', [1, 1, 0], [0, 1.2, -0.12]], ['trunk', [0, 0, 0], [0, 0.85, -0.13]],
  ...['r', 'l'].flatMap((s, i) => { const x = i ? 1 : -1; return [[`arm${s}`, [1, 1, 1, 1, 1, 1], [x * 0.28, 0.66, 0.09]], [`arm${s}`, [1, 1, 1, 0, 0, 0], [x * 0.24, 1.055, -0.03]], [`leg${s}`, [1, 0, 0, 0], [x * 0.1, 0.43, 0.05]], [`leg${s}`, [1, 1, 1, 0], [x * 0.09, 0, 0.15]], [`leg${s}`, [1, 1, 1, 0], [x * 0.09, 0, -0.06]]]; })];
function fit(m) {
  const D = new T.Vector3(...m.cam).normalize(), rt = UP.clone().cross(D).normalize(), up = D.clone().cross(rt), tan = Math.tan((cam.fov * Math.PI) / 360) * 0.93;
  if (m.close) { const [x, y, z, h] = m.close; return {D, L: new T.Vector3(x, y, z), far: h / 2 / Math.tan((cam.fov * Math.PI) / 360)}; }
  const ps = [];
  for (let i = 0; i <= 24; i++) { const q = at(m, (m.length * i) / 24); for (const [c, w, p] of TIPS) ps.push(place(q, c, w, p)); }
  for (const p of m.also ?? []) ps.push(new T.Vector3(...p));
  const L = ps.reduce((a, p) => a.add(p), new T.Vector3()).divideScalar(ps.length); let far = 5;
  for (let n = 0; n < 40; n++) {
    let [x0, x1, y0, y1] = [9, -9, 9, -9];
    for (const p of ps) { const v = p.clone().sub(L), k = far - v.dot(D), x = v.dot(rt) / k / cam.aspect, y = v.dot(up) / k; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    L.addScaledVector(rt, ((x0 + x1) / 2) * far * cam.aspect).addScaledVector(up, ((y0 + y1) / 2) * far);
    far *= Math.max((x1 - x0) / 2, (y1 - y0) / 2) / tan;
  }
  return {D, L, far};
}

let now = null;
window.show = (key, t) => {
  const m = MOVES[key], raw = poseOf(m, t), pose = at(m, t); pose.anchor = raw.anchor;
  if (now !== key) { now = key; build(m.props); setHands(m.hands); }
  NAMES.forEach((n, i) => uR.value[i].copy(pose.rv[n]));
  uG.value[0].copy(pose.gir.r); uG.value[1].copy(pose.gir.l); uT.value.copy(pose.tuck); uB.value = pose.breath;
  body.position.copy(pose.pos); body.quaternion.copy(pose.turn);
  const e = Math.max(0, Math.min(1, raw.on ?? 1)), c = new T.Color(), attr = meat.geometry.attributes.color, pick = (l) => { const o = new Map(); for (const h of l ?? []) { const [id, s] = h.split(':'); o.set(id, s); } return o; };
  const hot = pick(m.hot), long = pick(m.stretch);
  for (const s of spans) {
    c.copy(s.base);
    for (const [set, color] of [[long, LONG], [hot, HOT]]) if (set.has(s.part.id) && (!set.get(s.part.id) || set.get(s.part.id) === s.side) && s.part.kind !== 'tendon') c.lerp(color, e);
    for (let i = s.from; i < s.to; i++) c.toArray(attr.array, i * 3);
  }
  attr.needsUpdate = true;
  moveProps(pose);
  const {D, L, far} = (m.fit ??= fit(m)); cam.position.copy(L).addScaledVector(D, far); cam.lookAt(L);
  const right = new T.Vector3().crossVectors(D, UP).normalize(); sun.target.position.copy(L); sun.position.copy(L).addScaledVector(D, 2).addScaledVector(right, -1.4).add(new T.Vector3(0, 3, 0)); rim.position.copy(L).addScaledVector(D, -3).add(new T.Vector3(0, 2, 0));
  r.render(scene, cam);
  return pose.miss;
};
/** 깨진 곳 찾기: 닿지 못한 손발, 바닥을 뚫은 깊이, 한 장면 사이 튐 */
window.check = (key) => {
  const m = MOVES[key], out = {miss: 0, low: 9, lowId: '', lowT: 0, gap: 0, jump: 0}; let before;
  for (let i = 0; i <= 12; i++) {
    const t = (m.length * i) / 12, pose = at(m, t); let lo = 9;
    for (const [k, v] of Object.entries(pose.miss)) if (v > out.miss) { out.miss = v; out.missId = k; }
    for (const s of samples) { const y = place(pose, s.chain, s.w, s.p, s.g).y; if (y < lo) lo = y; if (y < out.low) { out.low = y; out.lowId = s.id; out.lowT = t; } }
    out.gap = Math.max(out.gap, lo);
  }
  for (let i = 0; i <= m.length * 20; i++) { const q = at(m, i / 20), a = TIPS.map(([c, w, p]) => place(q, c, w, p)); if (before) a.forEach((p, j) => { const d = p.distanceTo(before[j]); if (d > out.jump) { out.jump = d; out.jumpT = i / 20; } }); before = a; }
  for (const k of ['miss', 'low', 'gap', 'jump']) out[k] = Math.round(out[k] * 1000) / 1000;
  return out;
};
window.MOVES = MOVES; window.plans = Object.entries(MOVES).map(([k, m]) => [k, m.length, plan(m).n]);
window.lengths = Object.fromEntries(Object.entries(MOVES).map(([k, m]) => [k, [m.length, m.best ?? 1.8]]));
const ids = new Set(parts.map((p) => p.id));
window.badNames = Object.entries(MOVES).flatMap(([k, m]) => [...(m.hot ?? []), ...(m.stretch ?? [])].filter((h) => !ids.has(h.split(':')[0])).map((h) => `${k}:${h}`));
const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), [b, mm] = await Promise.all(['bones', 'muscles'].map((f) => L.loadAsync(`/${f}.glb`)));
merge(b, true); meat = merge(mm, false); window.ready = true;
