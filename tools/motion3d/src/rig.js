// 온몸 뼈대 계산(화면 없음). 좌표는 모형 그대로(m): x 왼쪽, y 위, z 앞. 오른쪽 팔다리는 x가 음수다.
// body-viewer의 body.js를 바탕으로 가슴 관절, 어깨뼈 이동, 턱 당기기, 숨쉬기, 손 방향 맞추기를 더했다.
import {Matrix4, Quaternion, Vector3} from 'three';
import {CENTER as C0, chainOf, weigh as weigh0} from './body.js';

const RAD = Math.PI / 180;
export const V = (x, y, z) => new Vector3(x, y, z);
const Q = (x, y, z, deg) => new Quaternion().setFromAxisAngle(V(x, y, z), deg * RAD);
const I = () => new Quaternion();
const ramp = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const ARM = ['shoulder', 'elbow', 'forearm', 'wrist'], LEG = ['hip', 'knee', 'ankle', 'toe'];
export const NAMES = ['spine', 'chest', 'neck', ...['r', 'l'].flatMap((s) => [...ARM, ...LEG].map((j) => j + s))];
export const CENTER = {...C0, spine: V(0, 0.99, -0.03), chest: V(0, 1.19, -0.045)};
export const CHAIN = {trunk: ['spine', 'chest', 'neck'], ...Object.fromEntries(['r', 'l'].flatMap((s) => [[`arm${s}`, ['spine', 'chest', ...ARM.map((j) => j + s)]], [`leg${s}`, LEG.map((j) => j + s)]]))};
const HIPS = V(0, 0.8193, 0.013);
const FORE = {r: V(-0.222, 1.055, -0.015).sub(V(-0.252, 0.822, 0.03)).normalize(), l: V(0.222, 1.055, -0.015).sub(V(0.252, 0.822, 0.03)).normalize()};
/** 손목에서 본 쥔 물건의 가운데 */
export const GRIP = (s) => V(s === 'r' ? -0.01 : 0.01, -0.079, 0.044);

const chestAt = (y) => ramp(y, 1.08, 1.31);
/** 꼭짓점의 붙은 정도(줄기 순서) + 어깨뼈 이동 g + 배 부풀기 b */
export function weigh(part, chain, p, center) {
  const w = weigh0(part, chain, p, center), {id, area} = part, ax = Math.abs(p.x);
  let g = 0, b = 0;
  if (chain.startsWith('leg')) return {w, g, b};
  const far = area === 'head' || area === 'neck' || area === 'shoulder' || area === 'arm' || area === 'forearm' || area === 'hand';
  const solid = part.layer === 0 && (id === 'thoracic' || id === 'lumbar');
  w.splice(1, 0, far ? 1 : id === 'discs' || !solid ? chestAt(p.y) : chestAt(center.y));
  if (id === 'scapula' || (chain !== 'trunk' && !['pectoralis_major', 'latissimus_dorsi'].includes(id))) g = 1;
  else if (id === 'clavicle') g = ramp(ax, 0.01, 0.12);
  else if (id === 'pectoralis_major') g = ramp(ax, 0.04, 0.14);
  else if (id === 'latissimus_dorsi') g = ramp(ax, 0.1, 0.17) * ramp(p.y, 1.1, 1.25);
  else if (id === 'trapezius') g = ramp(ax, 0.02, 0.1) * ramp(p.y, 1.1, 1.3) * (1 - ramp(p.y, 1.4, 1.48));
  else if (id.startsWith('rhomboid')) g = ramp(ax, 0.01, 0.065);
  else if (id === 'levator_scapulae') g = 1 - ramp(p.y, 1.34, 1.45);
  else if (id === 'serratus_anterior') g = 1 - ramp(p.z, -0.06, 0.05);
  else if (id === 'pectoralis_minor') g = ramp(p.y, 1.24, 1.33);
  if (chain === 'trunk' && p.z > 0 && part.layer && /obliq|abdominis|linea|pyramid/.test(id)) b = Math.exp(-(((p.y - 1.0) / 0.1) ** 2)) * ramp(p.z, 0, 0.09);
  return {w, g, b};
}
export {chainOf};

const basis = (u, h) => new Matrix4().makeBasis(u, h, V(0, 0, 0).crossVectors(u, h));
function limb(root, mid, end, pole0, target, pole) {
  const l1 = root.distanceTo(mid), l2 = mid.distanceTo(end);
  const d = target.clone().sub(root), far = d.length(), n = Math.min(l1 + l2 - 0.0008, Math.max(Math.abs(l1 - l2) + 0.02, far));
  d.normalize();
  const side = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  const c = (l1 * l1 + n * n - l2 * l2) / (2 * l1 * n);
  const knee = root.clone().addScaledVector(d, l1 * c).addScaledVector(side, l1 * Math.sqrt(Math.max(0, 1 - c * c)));
  const u0 = mid.clone().sub(root).normalize(), h0 = V(0, 0, 0).crossVectors(pole0, u0).normalize();
  const u = knee.clone().sub(root).normalize(), h = V(0, 0, 0).crossVectors(side, d).normalize();
  const q1 = new Quaternion().setFromRotationMatrix(basis(u, h).multiply(basis(u0, h0).transpose()));
  const want = root.clone().addScaledVector(d, n).sub(knee).applyQuaternion(q1.clone().invert()).normalize();
  const q2 = new Quaternion().setFromUnitVectors(end.clone().sub(mid).normalize(), want);
  return {q1, q2, miss: Math.abs(far - n)};
}
const rv = (q) => { if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); const s = Math.hypot(q.x, q.y, q.z); return s < 1e-6 ? V(0, 0, 0) : V(q.x, q.y, q.z).multiplyScalar((2 * Math.atan2(s, q.w)) / s); };
const spin = (v, r, w = 1) => { const a = r.length() * w; return Math.abs(a) < 1e-7 ? v : v.applyAxisAngle(r.clone().normalize(), a); };
/** 손가락 방향 f, 손바닥이 보는 방향 n이 되게 하는 회전(원본은 손가락 아래, 손바닥 앞) */
function palmTurn(f, n) {
  f = f.clone().normalize(); n = n.clone().addScaledVector(f, -n.dot(f)).normalize();
  const y = f.clone().negate();
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(V(0, 0, 0).crossVectors(y, n), y, n));
}

const ANK = {r: V(-0.08, 0.0472, -0.0198), l: V(0.08, 0.0472, -0.0198)};
function planted([x, z], pit, yaw) {
  const pivot = V(0, 0, pit > 0 ? 0.097 : -0.058);
  return V(0, ANK.r.y, ANK.r.z).sub(pivot).applyQuaternion(Q(1, 0, 0, pit)).add(pivot).applyQuaternion(Q(0, 1, 0, yaw)).add(V(x, 0, z));
}

/** 모형의 점 p를 지금 자세로 */
export function place(pose, chain, ws, p, g = null) {
  const v = Array.isArray(p) ? V(...p) : p.clone(), js = CHAIN[chain], arm = chain.startsWith('arm');
  for (let i = js.length - 1; i >= 0; i--) {
    if (i === 1 && (arm || g)) v.addScaledVector(pose.gir[arm ? chain[3] : p.x < 0 ? 'r' : 'l'], g ?? 1);
    if (i === 2 && chain === 'trunk' && ws[2]) { spin(v.sub(CENTER.neck), pose.rv.neck, ws[2]).add(CENTER.neck).addScaledVector(pose.tuck, ws[2]); continue; }
    if (ws[i]) { const c = CENTER[js[i]]; spin(v.sub(c), pose.rv[js[i]], ws[i]).add(c); }
  }
  return v.sub(HIPS).applyQuaternion(pose.turn).add(pose.pos);
}

const arr = (x, d) => V(...(x ?? d));
/**
 * 자세 하나를 뼈대 회전으로 바꾼다.
 * pel [x,y,z] · pitch 숙임+ · yaw 왼쪽+ · roll 왼쪽이 위+ / spine · chest · neck 굽힘+ · twist · look 왼쪽+ · side · tilt 오른쪽으로 기울임+ · tuck 턱 당김(m)
 * leg.r · l: {flex, abd, rot, knee, ankle 발끝 당김+, inv} 또는 {at:[x,z] 바닥 · [x,y,z] 발목, pit 발끝 내림+, yaw, pole, ank}
 * arm.r · l: {flex, out, rot 바깥 돌림+, elbow, pron, ext} 또는 {to, sp:'w'|'b'|'h'|'legr1'…, pole, fing, palm, grip:1이면 쥔 점 기준}
 */
export function solve(m, o = {}) {
  const pos = arr(m.pel, [0, 0.8193, 0.013]);
  const turn = Q(0, 1, 0, m.yaw ?? 0).multiply(Q(0, 0, 1, m.roll ?? 0)).multiply(Q(1, 0, 0, m.pitch ?? 0));
  const pose = {pos, turn, rv: {}, miss: {}, gir: {}, hand: {}, tuck: V(0, (m.tuck ?? 0) * 0.15, -(m.tuck ?? 0)), breath: m.breath ?? 0};
  const back = turn.clone().invert();
  const sp = Q(0, 1, 0, (m.twist ?? 0) * 0.35).multiply(Q(0, 0, 1, (m.side ?? 0) * 0.55)).multiply(Q(1, 0, 0, m.spine ?? 0));
  const ch = Q(0, 1, 0, (m.twist ?? 0) * 0.65).multiply(Q(0, 0, 1, (m.side ?? 0) * 0.45)).multiply(Q(1, 0, 0, m.chest ?? 0));
  const nk = Q(0, 1, 0, m.look ?? 0).multiply(Q(0, 0, 1, m.tilt ?? 0)).multiply(Q(1, 0, 0, m.neck ?? 0));
  Object.assign(pose.rv, {spine: rv(sp.clone()), chest: rv(ch.clone()), neck: rv(nk.clone())});
  for (const s of ['r', 'l']) pose.gir[s] = arr(m.gir?.[s], [0, 0, 0]).multiply(V(s === 'r' ? -1 : 1, 1, 1)); // x: 바깥쪽+
  const inHip = (p) => p.clone().sub(pos).applyQuaternion(back).add(HIPS);
  const spI = sp.clone().invert(), chI = ch.clone().invert(), trunkI = chI.clone().multiply(spI).multiply(back);
  const inTrunk = (p) => inHip(p).sub(CENTER.spine).applyQuaternion(spI).add(CENTER.spine).sub(CENTER.chest).applyQuaternion(chI).add(CENTER.chest);

  // 다른 다리에 얹는 다리는 나중에 푼다
  for (const s of m.leg?.r?.sp ? ['l', 'r'] : ['r', 'l']) {
    const sx = s === 'r' ? -1 : 1, f = m.leg?.[s] ?? {at: [sx * 0.1, 0]}, H = CENTER[`hip${s}`], K = CENTER[`knee${s}`], A = CENTER[`ankle${s}`];
    let q1, q2, toe = f.toe ?? 0;
    if (f.at) {
      const yaw = f.yaw ?? 0, pit = f.pit ?? 0, onFloor = f.at.length === 2, goal = onFloor ? planted(f.at, pit, yaw).add(V(0, f.h ?? 0, 0)) : f.sp ? place(pose, f.sp.slice(0, 4), [1, 1, 1].map((v, i) => +(i < +f.sp[4])), f.at) : V(...f.at);
      const pole = f.pole ? V(...f.pole).applyQuaternion(back) : V(0, 0, 1).applyQuaternion(back.clone().multiply(Q(0, 1, 0, yaw))).add(V(sx * 0.1, 0, 1));
      const L = limb(H, K, A, V(0, 0, 1), inHip(goal), pole);
      ({q1, q2} = L); pose.miss[`leg${s}`] = L.miss;
      if (f.ank === undefined) {
        pose.rv[`ankle${s}`] = rv(turn.clone().multiply(q1).multiply(q2).invert().multiply(Q(0, 1, 0, yaw)).multiply(Q(1, 0, 0, pit)));
        if (onFloor) toe = Math.min(60, Math.max(0, pit)) * (f.h > 0.02 ? 0.3 : 1);
      }
    } else {
      q1 = Q(1, 0, 0, -(f.flex ?? 0)).multiply(Q(0, 0, 1, sx * (f.abd ?? 0))).multiply(Q(0, 1, 0, sx * (f.rot ?? 0)));
      q2 = Q(1, 0, 0, f.knee ?? 0);
    }
    pose.rv[`ankle${s}`] ??= rv(Q(1, 0, 0, -(f.ank ?? f.ankle ?? 0)).multiply(Q(0, 0, 1, sx * -(f.inv ?? 0))).multiply(Q(0, 1, 0, sx * (f.turn ?? 0))));
    pose.rv[`hip${s}`] = rv(q1); pose.rv[`knee${s}`] = rv(q2); pose.rv[`toe${s}`] = V(-toe * RAD, 0, 0);
  }
  // 발이 바닥에 닿게 높이를 맞춘다(걷기 · 뛰기). lift = 공중에 뜬 높이
  if (o.ground) {
    const low = Math.min(...['r', 'l'].flatMap((s) => [[0.097, 1], [0.15, 1], [-0.062, 1]].map(([z]) => place(pose, `leg${s}`, [1, 1, 1, z > 0.1 ? 1 : 0], [s === 'r' ? -0.09 : 0.09, 0, z]).y)));
    pos.y += (m.lift ?? 0) - low;
  }
  for (const s of ['r', 'l']) {
    const sx = s === 'r' ? -1 : 1, a = m.arm?.[s] ?? {}, S = CENTER[`shoulder${s}`], E = CENTER[`elbow${s}`], W = CENTER[`wrist${s}`];
    let q1, q2, fo, wr;
    const lifted = a.flex ?? 0;
    if (a.to) {
      const sp0 = a.sp ?? 'w', g = pose.gir[s];
      const pt = (p) => (sp0 === 'b' ? V(...p).sub(g) : sp0 === 'h' ? V(...p).sub(CENTER.neck).applyQuaternion(nk).add(CENTER.neck).add(pose.tuck).sub(g)
        : inTrunk(sp0 === 'w' ? V(...p) : place(pose, sp0.slice(0, 4), [1, 1, 1].map((v, i) => +(i < +sp0[4])), p)).sub(g));
      const dir = (v, body) => (body ? V(...v) : V(...v).applyQuaternion(trunkI));
      const body = (a.v ?? (sp0 === 'b' || sp0 === 'h' ? 'b' : 'w')) === 'b';
      const goal = pt(a.to), want = a.fing && palmTurn(dir(a.fing, body), dir(a.palm, body));
      if (a.grip) goal.sub(GRIP(s).applyQuaternion(want));
      const L = limb(S, E, W, V(0, 0, -1), goal, dir(a.pole ?? [sx * 0.5, -0.6, -0.6], body || !a.pole));
      ({q1, q2} = L); pose.miss[`arm${s}`] = L.miss;
      if (want) {
        const D = q1.clone().multiply(q2).invert().multiply(want), ax = FORE[s], k = D.x * ax.x + D.y * ax.y + D.z * ax.z;
        fo = new Quaternion(ax.x * k, ax.y * k, ax.z * k, D.w).normalize(); wr = fo.clone().invert().multiply(D);
      }
    } else {
      q1 = Q(1, 0, 0, -lifted).multiply(Q(0, 0, 1, sx * (a.out ?? 0))).multiply(Q(0, 1, 0, sx * (a.rot ?? 0)));
      if (a.cross) q1 = Q(0, 1, 0, -sx * a.cross).multiply(q1);
      q2 = Q(1, 0, 0, -((a.elbow ?? 20) - 14));
    }
    // 위팔이 비틀린 만큼을 어깨와 팔꿈치에 나눠 어깨 근육이 접히지 않게 한다(뼈 자리는 그대로)
    { const u = E.clone().sub(S).normalize(), k = q1.x * u.x + q1.y * u.y + q1.z * u.z, T = new Quaternion(u.x * k, u.y * k, u.z * k, q1.w).normalize(), half = I().slerp(T, 0.6); q1 = q1.clone().multiply(half.clone().invert()); q2 = half.multiply(q2); }
    fo ??= new Quaternion().setFromAxisAngle(FORE[s], -sx * (a.pron ?? 80) * RAD);
    wr ??= Q(1, 0, 0, a.ext ?? 0);
    pose.hand[s] = turn.clone().multiply(sp).multiply(ch).multiply(q1).multiply(q2).multiply(fo).multiply(wr);
    Object.assign(pose.rv, {[`shoulder${s}`]: rv(q1), [`elbow${s}`]: rv(q2), [`forearm${s}`]: rv(fo), [`wrist${s}`]: rv(wr)});
  }
  return pose;
}

// ── 자세 사이를 잇기
const mix = (ps, ws) => {
  const a = ps[0];
  if (typeof a === 'number') return ps.reduce((n, p, i) => n + (p ?? a) * ws[i], 0);
  if (Array.isArray(a)) return a.map((_, i) => mix(ps.map((p) => p?.[i]), ws));
  if (a && typeof a === 'object') { const out = {}; for (const k of new Set(ps.flatMap((p) => Object.keys(p ?? {})))) { const vs = ps.map((p) => p?.[k]), one = vs.find((v) => v !== undefined); out[k] = mix(vs.map((v) => v ?? (typeof one === 'number' ? 0 : one)), ws); } return out; }
  return a;
};
/** 시각 t의 뼈대. path: 걸어가는 길 */
export function at(m, t) {
  const pose = solve(poseOf(m, t), m);
  if (m.path) {
    const {x, z, yaw} = m.path(t), q = Q(0, 1, 0, yaw);
    pose.pos.applyQuaternion(q).add(V(x, 0, z)); pose.turn.premultiply(q);
    for (const s of ['r', 'l']) pose.hand[s].premultiply(q);
  }
  return pose;
}
/** keys: [[시각, 자세]…]. 기본은 자세마다 부드럽게 멈추고, loop는 멈추지 않고 돈다 */
export function poseOf(m, t) {
  const k = m.keys, n = k.length;
  if (m.loop) {
    const T = m.cycle ?? m.length; t = ((t % T) + T) % T;
    let i = 0;
    while (i < n - 1 && k[i + 1][0] <= t) i++;
    const at = (j) => k[((j % n) + n) % n][1], t1 = k[i][0], t2 = i + 1 < n ? k[i + 1][0] : T, u = (t - t1) / (t2 - t1), u2 = u * u, u3 = u2 * u;
    return mix([at(i), at(i - 1), at(i + 1), at(i + 2)], [(3 * u3 - 5 * u2 + 2) / 2, (-u3 + 2 * u2 - u) / 2, (-3 * u3 + 4 * u2 + u) / 2, (u3 - u2) / 2]);
  }
  if (t <= k[0][0]) return k[0][1];
  if (t >= k[n - 1][0]) return k[n - 1][1];
  let i = 0;
  while (k[i + 1][0] < t) i++;
  const u = (t - k[i][0]) / (k[i + 1][0] - k[i][0]), e = k[i + 1][2] === 'fall' ? u * u : k[i + 1][2] === 'rise' ? u * (2 - u) : k[i + 1][2] === 'line' ? u : u * u * (3 - 2 * u);
  return mix([k[i][1], k[i + 1][1]], [1 - e, e]);
}
