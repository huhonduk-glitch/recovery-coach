// 온몸 움직임의 계산(화면 없음). 좌표는 모형 그대로(m): x 왼쪽, y 위, z 앞. 오른쪽 팔다리는 x가 음수다.
// 관절마다 회전축 벡터(rv) 하나를 두고, 꼭짓점은 관절에 붙은 정도(w)만큼만 돈다. 뼈는 w가 0 아니면 1이라 모양이 그대로다.
import {Matrix4, Quaternion, Vector3} from 'three';

const RAD = Math.PI / 180;
const V = (x, y, z) => new Vector3(x, y, z);
const Q = (x, y, z, deg) => new Quaternion().setFromAxisAngle(V(x, y, z), deg * RAD);

// 관절 가운데: 엉덩이 · 무릎 · 발목 · 발볼 · 팔꿈치는 leg.js · arm.js와 같은 값, 나머지는 모형의 뼈 끝에서 읽음
const RIGHT = {
  shoulder: [-0.164, 1.324, -0.008], elbow: [-0.222, 1.055, -0.015], forearm: [-0.232, 0.93, 0.004], wrist: [-0.252, 0.822, 0.03],
  hip: [-0.082, 0.8193, 0.013], knee: [-0.082, 0.4303, -0.0128], ankle: [-0.08, 0.0472, -0.0198], toe: [-0.095, 0.007, 0.097],
};
export const ARM = ['shoulder', 'elbow', 'forearm', 'wrist'], LEG = ['hip', 'knee', 'ankle', 'toe'];
export const NAMES = ['spine', 'neck', ...['r', 'l'].flatMap((s) => ARM.map((j) => j + s)), ...['r', 'l'].flatMap((s) => LEG.map((j) => j + s))];
export const CENTER = {spine: V(0, 1.0, -0.01), neck: V(0, 1.42, -0.012)};
for (const [k, [x, y, z]] of Object.entries(RIGHT)) { CENTER[`${k}r`] = V(x, y, z); CENTER[`${k}l`] = V(-x, y, z); }
/** 줄기: 몸쪽에서 먼 쪽 순서 */
export const CHAIN = {trunk: ['spine', 'neck'], armr: ['spine', ...ARM.map((j) => `${j}r`)], arml: ['spine', ...ARM.map((j) => `${j}l`)], legr: LEG.map((j) => `${j}r`), legl: LEG.map((j) => `${j}l`)};
const HIPS = V(0, 0.8193, 0.013); // 골반을 돌리는 가운데
const FORE_AXIS = V(...RIGHT.elbow).sub(V(...RIGHT.wrist)).normalize();

// ── 붙은 정도
const ramp = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const ARM_AREA = new Set(['arm', 'forearm', 'hand']), LEG_AREA = new Set(['thigh', 'leg', 'foot']);
const TO_HUMERUS = new Set(['pectoralis_major', 'latissimus_dorsi', 'teres_major', 'supraspinatus', 'infraspinatus', 'teres_minor', 'subscapularis', 'deltoid']);
const FROM_SITS = new Set(['biceps_femoris', 'semitendinosus', 'semimembranosus', 'adductor_magnus', 'adductor_longus', 'adductor_brevis', 'adductor_minimus', 'pectineus', 'gracilis']);
const spineAt = (y) => ramp(y, 0.9, 1.12), neckAt = (y) => ramp(y, 1.36, 1.48);

/** 조각이 속한 줄기 */
export function chainOf(part, side) {
  if (part.area === 'thigh' || LEG_AREA.has(part.area) || (part.area === 'hip' && part.kind === 'muscle')) return `leg${side}`;
  if (ARM_AREA.has(part.area) || TO_HUMERUS.has(part.id)) return `arm${side}`;
  return 'trunk';
}
/** 꼭짓점 하나의 붙은 정도 다섯 개(줄기 순서). center = 조각의 가운데. 뼈는 조각마다 한 값이다 */
export function weigh(part, chain, p, center) {
  const {id, area} = part, bone = part.layer === 0, ax = Math.abs(p.x);
  if (chain === 'trunk') {
    if (id === 'discs' || id === 'lumbar' || area === 'neck' || !bone) { const y = bone && id !== 'discs' ? center.y : p.y; return [area === 'shoulder' ? 1 : spineAt(y), area === 'shoulder' ? 0 : id === 'trapezius' || id === 'platysma' ? ramp(p.y, 1.4, 1.5) : neckAt(y)]; }
    if (area === 'hip') return [0, 0];
    return [1, area === 'head' ? 1 : 0];
  }
  if (chain.startsWith('arm')) {
    if (bone) {
      if (id === 'humerus') return [1, 1];
      if (id === 'ulna') return [1, 1, 1];
      if (id === 'radius') return [1, 1, 1, 1];
      return [1, 1, 1, 1, 1];
    }
    const sh = id === 'pectoralis_major' ? ramp(ax, 0.105, 0.18) : id === 'latissimus_dorsi' ? ramp(ax, 0.128, 0.176) * ramp(p.y, 1.1, 1.24)
      : id === 'deltoid' ? 1 - ramp(p.y, 1.24, 1.355) : TO_HUMERUS.has(id) ? ramp(ax, 0.115, 0.165) : id === 'triceps_brachii' ? 1 - ramp(p.y, 1.2, 1.31) : 1 - ramp(p.y, 1.25, 1.35);
    if (TO_HUMERUS.has(id)) return [id === 'latissimus_dorsi' ? spineAt(p.y) : 1, sh];
    return [1, sh, 1 - ramp(p.y, 1.015, 1.095), 1 - ramp(p.y, 0.84, 1.02), 1 - ramp(p.y, 0.79, 0.845)];
  }
  if (bone) {
    if (id === 'femur') return [1];
    if (id === 'patella') return [1, 0.6];
    if (id === 'tibia' || id === 'fibula') return [1, 1];
    return id.startsWith('toes_') ? [1, 1, 1, 1] : [1, 1, 1];
  }
  const hip = FROM_SITS.has(id) ? 1 - ramp(p.y, 0.64, 0.79) : id === 'psoas_major' || id === 'iliacus' ? 1 - ramp(p.y, 0.74, 0.86) : 1 - ramp(p.y, 0.72, 0.9);
  const foot = area === 'foot', tip = p.z > 0.06 && p.y < 0.05;
  return [hip, foot ? 1 : 1 - ramp(p.y, 0.375, 0.485), foot ? 1 : Math.max(1 - ramp(p.y, 0.03, 0.09), ramp(p.z, 0, 0.04) * (p.y < 0.1 ? 1 : 0)), tip ? ramp(p.z, 0.085, 0.11) : 0];
}

// ── 관절 두 개짜리 팔다리: 끝을 target에 두고, 가운데 관절은 pole 쪽으로 나오게 한다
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
  return {q1, q2, miss: Math.max(0, far - n)};
}
const rv = (q) => { if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); const s = Math.hypot(q.x, q.y, q.z); return s < 1e-6 ? V(0, 0, 0) : V(q.x, q.y, q.z).multiplyScalar((2 * Math.atan2(s, q.w)) / s); };
const spin = (v, r, w = 1) => { const a = r.length() * w; return Math.abs(a) < 1e-7 ? v : v.applyAxisAngle(r.clone().normalize(), a); };

// ── 시간표 읽기. 값은 [시각, 값] 목록이고 그 사이는 넘침 없이 부드럽게 잇는다
export function track(keys, t) {
  if (typeof keys === 'number') return keys;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys.at(-1)[0]) return keys.at(-1)[1];
  let i = 0;
  while (keys[i + 1][0] < t) i++;
  const slope = (k) => (keys[k + 1][1] - keys[k][1]) / (keys[k + 1][0] - keys[k][0]);
  const at = (k) => { if (k === 0 || k === keys.length - 1) return 0; const a = slope(k - 1), b = slope(k); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = keys[i + 1][0] - keys[i][0], s = (t - keys[i][0]) / h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * keys[i][1] + (s3 - 2 * s2 + s) * h * at(i) + (3 * s2 - 2 * s3) * keys[i + 1][1] + (s3 - s2) * h * at(i + 1);
}

const ANKLE = V(...RIGHT.ankle), SOLE = {ball: V(0, 0, 0.097), heel: V(0, 0, -0.058)};
const footTurn = (yaw, pitch) => Q(0, 1, 0, yaw).multiply(Q(1, 0, 0, pitch));
/** 바닥에 닿은 발의 발목 자리. 발끝이 내려가면 발볼, 들리면 발꿈치가 제자리다 */
function planted(p, pitch, yaw) {
  const pivot = pitch > 0 ? SOLE.ball : SOLE.heel;
  const a = V(0, ANKLE.y, ANKLE.z).sub(pivot).applyQuaternion(Q(1, 0, 0, pitch)).add(pivot).applyQuaternion(Q(0, 1, 0, yaw));
  return a.add(V(p.x, 0, p.z));
}

// 몸 토막의 무게 비율과 무게중심 자리: Winter, Biomechanics and Motor Control of Human Movement
const MASS = [
  [0.081, 'trunk', [1, 1], [0, 1.53, 0.01]], [0.497, 'trunk', [0.5, 0], [0, 1.08, 0.01]],
  ...['r', 'l'].flatMap((s) => {
    const mix = (a, b, k) => CENTER[a + s].clone().lerp(CENTER[b + s], k).toArray(), sx = s === 'r' ? -1 : 1;
    return [[0.028, `arm${s}`, [1, 1], mix('shoulder', 'elbow', 0.436)], [0.016, `arm${s}`, [1, 1, 1], mix('elbow', 'wrist', 0.43)], [0.006, `arm${s}`, [1, 1, 1, 1, 1], [sx * 0.265, 0.77, 0.05]],
      [0.1, `leg${s}`, [1], mix('hip', 'knee', 0.433)], [0.0465, `leg${s}`, [1, 1], mix('knee', 'ankle', 0.433)], [0.0145, `leg${s}`, [1, 1, 1], [sx * 0.09, 0.02, 0.04]]];
  }),
];

/** 모형의 점 p를 지금 자세로 옮긴다. ws = 줄기 순서의 붙은 정도 */
export function place(pose, chain, ws, p) {
  const v = V(...(Array.isArray(p) ? p : p.toArray()));
  const js = CHAIN[chain];
  for (let i = js.length - 1; i >= 0; i--) if (ws[i]) { const c = CENTER[js[i]]; spin(v.sub(c), pose.rv[js[i]], ws[i]).add(c); }
  return v.sub(HIPS).applyQuaternion(pose.turn).add(pose.pos);
}
export function massCenter(pose) {
  const c = V(0, 0, 0);
  let m = 0;
  for (const [k, chain, ws, p] of MASS) { c.addScaledVector(place(pose, chain, ws, p), k); m += k; }
  return c.divideScalar(m);
}

/**
 * 동작 하나를 시각 t의 자세로. 골반과 발은 바닥 좌표, 몸통과 팔은 관절 각도다.
 * m.pelvis {x, y, z, pitch(앞으로 숙임+), yaw(왼쪽으로 돎+), roll}, m.spine · m.neck (굽힘+), m.twist
 * m.feet.r · l: {plants: [{from, to, x, z, yaw}], swing: [[시각, 옆, 위, 앞]] 골반에서 본 발목 자리, pitch(발끝 내림+)}
 * m.arms.r · l: {flex, out, elbow, pron, wrist} 또는 m.ball(양손으로 든 공) · touch(손이 닿을 바닥 점)
 * m.flights: [[뜨는 시각, 닿는 시각]] 이 사이에는 무게중심이 중력대로 포물선을 그린다
 */
export function poseAt(m, t) {
  for (const [a, b] of m.flights ?? []) if (t > a && t < b) {
    const arc = ((m.arc ??= {})[a] ??= [a, b].map((s) => massCenter(solve(m, s, null))));
    const k = (t - a) / (b - a), goal = arc[0].clone().lerp(arc[1], k);
    goal.y += (9.81 / 2) * (t - a) * (b - t);
    const pose = solve(m, t, null), shift = goal.sub(massCenter(pose));
    pose.pos.add(shift);
    for (const p of Object.values(pose.ankles)) p.add(shift);
    return pose;
  }
  return solve(m, t, null);
}

const pelvisAt = (m, t) => { const p = m.pelvis; return {pos: V(track(p.x ?? 0, t), track(p.y, t), track(p.z, t)), yaw: track(p.yaw ?? 0, t)}; };
function ankleAt(m, side, t) {
  const f = m.feet[side], pitch = track(f.pitch ?? 0, t), on = f.plants.find((p) => t >= p.from && t <= p.to);
  if (on) { const yaw = track(on.yaw ?? 0, t); return {at: planted(on, pitch, yaw), pitch, yaw, on: true}; }
  const before = f.plants.findLast((p) => p.to < t), after = f.plants.find((p) => p.from > t);
  const seen = (p, s) => { const g = pelvisAt(m, s); const v = planted(p, track(f.pitch ?? 0, s), track(p.yaw ?? 0, s)).sub(g.pos).applyQuaternion(Q(0, 1, 0, -g.yaw)); return [s, v.x, v.y, v.z]; };
  const keys = [before && seen(before, before.to), ...(f.swing ?? []).filter(([s]) => s > (before?.to ?? -9) && s < (after?.from ?? 99)), after && seen(after, after.from)].filter(Boolean);
  const g = pelvisAt(m, t), v = V(...[1, 2, 3].map((c) => track(keys.map((k) => [k[0], k[c]]), t)));
  const ends = [before && [before.to, track(before.yaw ?? 0, before.to) - pelvisAt(m, before.to).yaw], after && [after.from, track(after.yaw ?? 0, after.from) - pelvisAt(m, after.from).yaw]].filter(Boolean);
  return {at: v.applyQuaternion(Q(0, 1, 0, g.yaw)).add(g.pos), pitch, yaw: g.yaw + (ends.length ? track(ends, t) : 0), on: false};
}

function solve(m, t) {
  const {pos, yaw} = pelvisAt(m, t);
  const turn = Q(0, 1, 0, yaw).multiply(Q(0, 0, 1, track(m.pelvis.roll ?? 0, t))).multiply(Q(1, 0, 0, track(m.pelvis.pitch ?? 0, t)));
  const pose = {pos, turn, rv: {}, ankles: {}, on: {}, miss: 0};
  const back = turn.clone().invert(), inside = (p) => p.clone().sub(pos).applyQuaternion(back).add(HIPS);
  pose.rv.spine = rv(Q(0, 1, 0, track(m.twist ?? 0, t)).multiply(Q(1, 0, 0, track(m.spine ?? 0, t))));
  pose.rv.neck = rv(Q(0, 1, 0, track(m.look ?? 0, t)).multiply(Q(1, 0, 0, track(m.neck ?? 0, t))));
  for (const s of ['r', 'l']) {
    const sx = s === 'r' ? -1 : 1, f = ankleAt(m, s, t);
    pose.on[s] = f.on;
    pose.ankles[s] = f.at;
    // 무릎은 골반의 앞과 발끝 방향의 가운데로 나온다
    const pole = V(0, 0, 1).applyQuaternion(back.clone().multiply(Q(0, 1, 0, f.yaw))).add(V(sx * (m.kneesOut ?? 0.08), 0, 1));
    const L = limb(CENTER[`hip${s}`], CENTER[`knee${s}`], CENTER[`ankle${s}`], V(0, 0, 1), inside(f.at), pole);
    pose.rv[`hip${s}`] = rv(L.q1); pose.rv[`knee${s}`] = rv(L.q2);
    const shank = turn.clone().multiply(L.q1).multiply(L.q2);
    pose.rv[`ankle${s}`] = rv(shank.invert().multiply(Q(0, 0, 1, track(m.feet[s].roll ?? 0, t))).multiply(footTurn(f.yaw, f.pitch)));
    pose.rv[`toe${s}`] = V(-Math.min(60, Math.max(0, f.pitch)) * RAD * (f.on ? 1 : 0.25), 0, 0);
    pose.miss = Math.max(pose.miss, L.miss);

    const a = m.arms?.[s] ?? {}, S = CENTER[`shoulder${s}`], E = CENTER[`elbow${s}`], W = CENTER[`wrist${s}`];
    // 팔: 먼저 옆으로(out, 원본은 이미 12도 벌어져 있다), 그다음 앞으로(flex) 든다
    let q1 = Q(1, 0, 0, -track(a.flex ?? 0, t)).multiply(Q(0, 0, 1, sx * track(a.out ?? 0, t))), q2 = Q(1, 0, 0, -(track(a.elbow ?? 20, t) - 14));
    const reach = (target, pole, k) => {
      if (k <= 0) return;
      const A = limb(S, E, W, V(0, 0, -1), target, pole);
      q1 = q1.slerp(A.q1, k); q2 = q2.slerp(A.q2, k);
      if (k === 1) pose.miss = Math.max(pose.miss, A.miss);
    };
    if (m.ball) reach(V(sx * m.ball.grip, track(m.ball.y, t), track(m.ball.z, t)), V(sx * 0.7, -0.35, track(m.ball.elbows ?? -0.6, t)), track(m.ball.hold, t));
    if (a.touch) reach(CENTER.spine.clone().add(spin(inside(V(a.touch.x, a.touch.y, a.touch.z)).sub(CENTER.spine), pose.rv.spine, -1)), V(sx * 0.4, 0, -1), track(a.touch.hold, t));
    pose.rv[`shoulder${s}`] = rv(q1); pose.rv[`elbow${s}`] = rv(q2);
    const axis = FORE_AXIS.clone();
    axis.x *= -sx;
    pose.rv[`forearm${s}`] = axis.multiplyScalar(-sx * track(a.pron ?? 80, t) * RAD);
    pose.rv[`wrist${s}`] = rv(Q(0, 0, 1, sx * track(a.wrist ?? 0, t)).multiply(Q(1, 0, 0, track(a.ext ?? 0, t))));
  }
  return pose;
}
/** 두 손 사이의 공 가운데(던지기 전) */
export const handBall = (m, pose, t) => place(pose, 'trunk', [1, 0], [0, track(m.ball.y, t) + (m.ball.dy ?? 0), track(m.ball.z, t) + (m.ball.dz ?? 0)]);
