// 걷기 · 뛰기 · 점프 · 발목
import {ABS, ADD, both, box, CALF, CAM, gait, GLUTE, go, hang, HAM, LONGSIT, mat, mir, on, QUAD, round, SIDEHIP, STAND} from './kit.js';

const fists = both('fist');
// 걸음 표: 한 바퀴를 8등분한 [엉덩이 굽힘, 무릎 굽힘, 발끝 당김]. 0 = 발뒤꿈치 닿음
const WALK = [[28, 4, 0], [23, 17, -6], [11, 13, 5], [0, 6, 9], [-11, 9, 7], [-3, 40, -18], [18, 60, -3], [30, 24, 3]];
const RUN = [[32, 20, 4], [17, 38, 18], [-3, 26, 10], [-19, 17, -22], [-9, 62, -18], [16, 104, -6], [42, 92, 3], [45, 44, 5]];
const cycle = (T, table, {k = 1, arm = 18, elbow = 22, pitch = 3, lift = [0, 0, 0, 0], armsOnly, extra = {}} = {}) => gait([0, 1, 2, 3].map((i) => {
  const L = (n) => { const [f, kn, a] = table[n % 8]; return {flex: f * k + pitch, knee: kn * (0.6 + 0.4 * k), ankle: a}; }, c = Math.cos((i / 4) * Math.PI);
  return {pel: [0, 0.81, 0.01], pitch, yaw: -4 * c * k, twist: 9 * c * k, neck: -pitch * 0.6, lift: lift[i], leg: {r: L(i), l: L(i + 4)}, arm: {r: {flex: -arm * c + 3, out: -3, elbow: elbow + (c < 0 ? 8 : 0)}, l: {flex: arm * c + 3, out: -3, elbow: elbow + (c > 0 ? 8 : 0)}}, ...extra};
}), T);
const walkHot = [...GLUTE(), ...CALF(), ...QUAD()], runHot = [...GLUTE(), ...HAM(), ...CALF(), ...QUAD()];
const freeze = (m, f) => ({...m, keys: m.keys.map(([t, p]) => [t, f(p)])});
const FLY = [0.005, 0, 0.005, 0.05];
const side = {cam: [-1, 0.1, 0.3]};
const walk = cycle(1.1, WALK), brisk = cycle(0.95, WALK, {k: 1.15, arm: 32, elbow: 45, pitch: 5});

// 제자리에서 뛰기
const skipHalf = [{lift: 0.07, leg: {r: {flex: 84, knee: 96, ankle: 8}, l: {flex: 2, knee: 6, ankle: -22}}, arm: {r: {flex: -28, elbow: 80}, l: {flex: 42, elbow: 85}}}, {lift: 0.0, leg: {r: {flex: 40, knee: 58, ankle: 5}, l: {flex: 12, knee: 22, ankle: 10}}, arm: both({flex: 5, elbow: 80})}].map((p) => ({...STAND, neck: 0, ...p}));
const buttHalf = [{lift: 0.05, leg: {r: {flex: 2, knee: 122, ankle: -15}, l: {flex: 2, knee: 8, ankle: -18}}, arm: {r: {flex: 26, elbow: 85}, l: {flex: -22, elbow: 80}}}, {lift: 0, leg: {r: {flex: 6, knee: 62, ankle: -5}, l: {flex: 10, knee: 20, ankle: 10}}, arm: both({flex: 2, elbow: 82})}].map((p) => ({...STAND, pitch: 3, ...p}));

// 두 발 뛰기: 굽힘 → 밀기 → 공중 → 착지
const J = (f, k, a, pitch, lift, arm, o = {}) => ({...STAND, pitch, neck: -pitch * 0.5, lift, leg: both({flex: f, abd: 4, knee: k, ankle: a}), arm: both({flex: arm, out: 2, elbow: 30}), ...o});
const jumpKeys = (h, armB = -35, armF = 80, o = {}) => { const A = {...J(1, 3, 0, 0, 0, 5, o), on: 0.3}, D = {...J(92, 92, 26, 34, 0, armB, o), on: 1}, U = {...J(2, 4, -32, 2, 0, armF, o), on: 1}, T = {...J(6, 10, -25, 2, h, armF, o), on: 0.6}, C = {...J(20, 24, -12, 6, 0, 30, o), on: 0.7}, E = {...J(72, 76, 24, 28, 0, 5, o), on: 1}; return {ground: true, length: 3.3, best: 1.38, keys: [[0, A], [0.7, D], [0.85, D], [1.1, U, 'fall'], [1.38, T, 'rise'], [1.66, C, 'fall'], [1.95, E, 'rise'], [2.4, E], [3.1, A], [3.3, A]]}; };

// 내려와 착지
const drop = (u) => { const z = -0.42, A = {...STAND, pel: [0, 0.812 + u, z + 0.013], leg: {r: {at: [-0.1, z], h: u}, l: {at: [0.1, z], h: u}}, on: 0.1}, B = on(A, {pel: [0.03, 0.795 + u, z + 0.1], leg: {r: {at: [-0.1, z + 0.36], h: u - 0.02, pit: 8}}, arm: both({flex: 15, out: 12}), on: 0.3}), C = on(A, {pel: [0, 0.79 + u * 0.45, z + 0.32], leg: {r: {at: [-0.11, 0.02], h: u * 0.4, pit: 24}, l: {at: [0.11, -0.04], h: u * 0.5, pit: 28}}, arm: both({flex: 20, out: 20}), on: 0.5}), D = on(A, {pel: [0, 0.76, -0.02], pitch: 8, leg: {r: {at: [-0.12, 0.03], h: 0, pit: 10}, l: {at: [0.12, 0.03], h: 0, pit: 10}}, arm: both({flex: 20, out: 10}), on: 0.8}), E = on(D, {pel: [0, 0.555, -0.15], pitch: 36, neck: -18, leg: both({pit: 0}), arm: both({flex: 46, out: 2, elbow: 40}), on: 1});
  return {length: 4.6, best: 2.2, keys: [[0, A], [0.3, A], [0.9, B], [1.15, C, 'fall'], [1.27, D, 'line'], [1.6, E, 'rise'], [3.6, E], [4.4, on(E, {pel: [0, 0.812, 0.04], pitch: 0, neck: 0, arm: both(hang), on: 0.2})], [4.6, on(E, {pel: [0, 0.812, 0.04], pitch: 0, neck: 0, arm: both(hang), on: 0.2})]]}; };

// 옆으로 걷기
const shuffle = (w) => { const P = (x, r, l, hr = 0, hl = 0) => ({...STAND, pel: [x, 0.69, -0.06], pitch: 22, neck: -12, leg: {r: {at: [r, 0], h: hr}, l: {at: [l, 0], h: hl}}, arm: both({flex: 40, out: 0, elbow: 80}), on: 0.9}), keys = [[0, P(0, -0.13, 0.13)]]; let t = 0, x = 0;
  for (const d of [-1, -1, 1, 1]) { const a = d < 0; const lead = (m, h) => (a ? P(x + d * w * 0.3 * m, x - 0.13 + d * w * m, x + 0.13, h) : P(x + d * w * 0.3 * m, x - 0.13, x + 0.13 + d * w * m, 0, h)), trail = (m, h) => (a ? P(x + d * w * (0.3 + 0.7 * m), x - 0.13 + d * w, x + 0.13 + d * w * m, 0, h) : P(x + d * w * (0.3 + 0.7 * m), x - 0.13 + d * w * m, x + 0.13 + d * w, h)); keys.push([t + 0.22, lead(0.5, 0.06), 'line'], [t + 0.44, lead(1, 0), 'line'], [t + 0.66, trail(0.5, 0.06), 'line'], [t + 0.88, trail(1, 0), 'line']); t += 0.95; x += d * w; keys.push([t, P(x, x - 0.13, x + 0.13)]); }
  return {length: t, best: 0.44, keys}; };

// 제자리멀리뛰기
const broad = (() => { const F = (z, h = 0, pit = 0) => ({r: {at: [-0.11, z], h, pit}, l: {at: [0.11, z], h, pit}}), A = {...STAND, leg: F(0), arm: both({flex: 150, out: 0, elbow: 24}), on: 0.3};
  const B = {...STAND, pel: [0, 0.56, -0.16], pitch: 48, neck: -24, leg: F(0), arm: both({flex: -50, out: 4, elbow: 18}), on: 1}, C = {...STAND, pel: [0, 0.86, 0.42], pitch: 26, neck: -16, leg: F(0, 0, 58), arm: both({flex: 150, out: 0, elbow: 20}), on: 1}, D = {...STAND, pel: [0, 1.08, 1.0], pitch: 30, neck: -14, leg: F(0.78, 0.48, 30), arm: both({flex: 130, out: 0, elbow: 24}), on: 0.5}, E = {...STAND, pel: [0, 0.82, 1.55], pitch: 42, neck: -14, leg: F(2.02, 0.16, -22), arm: both({flex: 60, elbow: 24}), on: 0.6}, G = {...STAND, pel: [0, 0.62, 1.72], pitch: 40, neck: -16, leg: F(2.14, 0, -14), arm: both({flex: 50, elbow: 30}), on: 0.9}, H = {...STAND, pel: [0, 0.46, 1.93], pitch: 44, neck: -20, leg: F(2.14), arm: both({flex: 70, elbow: 24}), on: 1}, I = {...STAND, pel: [0, 0.812, 2.15], leg: F(2.14), on: 0.1};
  return {length: 4.2, best: 1.58, keys: [[0, A], [0.3, A], [1.0, B], [1.15, B], [1.42, C, 'fall'], [1.72, D, 'line'], [2.0, E, 'line'], [2.12, G, 'line'], [2.4, H, 'rise'], [2.9, H], [3.8, I], [4.2, I]]}; })();

// 점프 착지: 위로, 옆으로
const hopSide = (() => { const P = (x, y, h, pit, pitch, arm, n) => ({...STAND, pel: [x, y, pitch * -0.0035], pitch, neck: -pitch * 0.5, leg: {r: {at: [x - 0.11, 0], h, pit}, l: {at: [x + 0.11, 0], h, pit}}, arm: both({flex: arm, out: 8, elbow: 34}), on: n}), one = (t, a, b) => [[t, P(a, 0.8, 0, 0, 2, 5, 0.3)], [t + 0.4, P(a, 0.66, 0, 0, 24, -25, 1)], [t + 0.62, P(a + (b - a) * 0.15, 0.86, 0, 36, 4, 50, 1), 'fall'], [t + 0.84, P((a + b) / 2, 0.95, 0.12, 30, 4, 50, 0.5), 'rise'], [t + 1.06, P(b, 0.84, 0, 28, 6, 30, 0.7), 'fall'], [t + 1.32, P(b, 0.64, 0, 0, 26, 30, 1), 'rise'], [t + 2.1, P(b, 0.64, 0, 0, 26, 30, 1)]];
  return {length: 7.8, best: 3.3, keys: [...one(0, 0, 0), ...one(2.6, 0, -0.42), ...one(5.2, -0.42, 0), [7.8, P(0, 0.8, 0, 0, 2, 5, 0.3)]]}; })();

// 선 넘나들기: 앞뒤 네 박자
const line = (() => { const P = (rz, lz, hr, hl, c) => ({...STAND, pel: [0, 0.755, (rz + lz) / 2 - 0.02], pitch: 10, neck: -5, leg: {r: {at: [-0.1, rz], h: hr, pit: 12}, l: {at: [0.1, lz], h: hl, pit: 12}}, arm: {r: {flex: 10 - 28 * c, elbow: 84}, l: {flex: 10 + 28 * c, elbow: 84}}, on: 0.9}), a = -0.17, b = 0.14, m = -0.015, h = 0.07;
  return round([P(a, a, 0, 0, 0), P(m, a, h, 0, -1), P(b, a, 0, 0, -1), P(b, m, 0, h, 1), P(b, b, 0, 0, 0), P(m, b, h, 0, 1), P(a, b, 0, 0, 1), P(a, m, 0, h, -1)], 1.6, 0.2); })();

// 방향 바꾸며 걷기: 길을 따라 몸을 돌린다
const zig = (() => { const T = 1.1, v = 1.02, N = 3, yawAt = (t) => { const k = Math.min(N - 1, Math.floor(t / T)), u = t / T - k, y = (i) => (i % 2 ? 38 : -38), s = Math.min(1, Math.max(0, (u - 0.7) / 0.3)), e = s * s * (3 - 2 * s); return k < N - 1 ? y(k) + (y(k + 1) - y(k)) * e : y(k); };
  const pts = [[0.3, -1.25]]; for (let i = 0; i < N * T * 40; i++) { const a = (yawAt(i / 40) * Math.PI) / 180, [x, z] = pts[i]; pts.push([x + (Math.sin(a) * v) / 40, z + (Math.cos(a) * v) / 40]); }
  return {...walk, length: N * T, best: 1.65, cycle: T, path: (t) => { const i = Math.min(pts.length - 2, Math.floor(t * 40)), f = Math.min(1, t * 40 - i); return {x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, z: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, yaw: yawAt(t)}; }}; })();

// 발목
const FOOT = {...LONGSIT, leg: {r: {flex: 84, knee: 0, ankle: 0, inv: 0, turn: 0}, l: {flex: 78, knee: 0, ankle: -12}}};
const foot = (a, i, n, o = {}) => ({...FOOT, leg: {...FOOT.leg, r: {...FOOT.leg.r, ankle: a, inv: i}}, on: n, ...o});
const closeFoot = {cam: [-0.85, 0.3, 0.55], close: [-0.04, 0.17, 0.66, 0.68], props: [mat(-0.6, 1.0)]};
const anchor = {up: [-0.1, 0.1, 1.5], down: [-0.1, 0.45, 0.05], out: [-0.95, 0.12, 0.85], in: [0.8, 0.12, 0.9]};
const band4 = [['up', 20, 0], ['down', -38, 0], ['out', 0, 26], ['in', 0, -20]].flatMap(([k, a, i], n) => { const t = n * 1.9, p = {anchor: anchor[k]}; return [[t, foot(0, 0, 0.1, p)], [t + 0.7, foot(a, i, 1, p)], [t + 1, foot(a, i, 1, p)], [t + 1.65, foot(0, 0, 0.1, p)]]; });

export default {
  walk: {...side, hot: walkHot, ...brisk},
  walkSlow: {...side, hot: [...CALF()], ...cycle(1.5, WALK, {k: 0.8, arm: 11, pitch: 1})},
  jog: {...side, hot: runHot, hands: fists, ...cycle(0.8, RUN, {k: 0.72, arm: 24, elbow: 92, pitch: 6, lift: FLY.map((x) => x * 0.7)})},
  run: {...side, hot: runHot, hands: fists, ...cycle(0.72, RUN, {k: 0.9, arm: 34, elbow: 92, pitch: 8, lift: FLY})},
  sprint: {...side, hot: runHot, hands: fists, ...cycle(0.6, RUN, {k: 1.15, arm: 50, elbow: 92, pitch: 11, lift: FLY.map((x) => x * 1.3)})},
  farmer: {cam: [-0.85, 0.12, 0.7], hands: fists, hot: ['trapezius', ...ABS, 'flexor_digitorum_superficialis', 'flexor_digitorum_profundus'], props: [{k: 'db', h: 'r'}, {k: 'db', h: 'l'}], ...freeze(cycle(1.25, WALK, {k: 0.8}), (p) => ({...p, twist: 0, arm: both({flex: 2, out: -4, elbow: 15, pron: 80})}))},
  overheadWalk: {cam: [-0.85, 0.12, 0.7], hands: {r: 'fist'}, hot: ['deltoid:r', 'trapezius:r', 'serratus_anterior:r', ...ABS], props: [{k: 'db', h: 'r'}], ...freeze(cycle(1.25, WALK, {k: 0.75}), (p) => ({...p, twist: 0, gir: {r: [0, 0.015, 0]}, arm: {l: p.arm.l, r: {flex: 176, out: -4, elbow: 15, pron: 80}}}))},
  zigzag: {cam: [-0.45, 0.35, 1], hot: [...SIDEHIP(), ...GLUTE()], props: [[0.3, -1.25, -38], [-0.39, -0.36, 38], [0.3, 0.52, -38]].map(([x, z, a]) => ({k: 'box', s: [0.03, 0.006, 1.12], at: [x + Math.sin((a * Math.PI) / 180) * 0.56, -0.009, z + Math.cos((a * Math.PI) / 180) * 0.56], ry: a, c: 'line'})), ...zig},
  skip: {cam: [-0.9, 0.12, 0.5], hot: ['iliacus', 'psoas_major', 'rectus_femoris', ...CALF()], ...gait(skipHalf, 1.0)},
  buttKick: {cam: [-1, 0.12, 0.2], hot: [...HAM(), ...CALF()], ...gait(buttHalf, 0.8)},
  hop: {cam: [-0.9, 0.12, 0.5], hot: CALF(), ...round([J(20, 34, 16, 6, 0, 8), J(3, 5, -24, 1, 0.012, 14), J(5, 9, -26, 1, 0.07, 14), J(6, 10, -16, 2, 0.012, 10)], 0.9, 0), ground: true},
  jumpSquat: {cam: CAM.quarter, hot: [...QUAD(), ...GLUTE(), ...CALF()], ...jumpKeys(0.3, -40, 120)},
  jumpDumbbell: {cam: CAM.quarter, hands: fists, hot: [...QUAD(), ...GLUTE(), ...CALF()], props: [{k: 'db', h: 'r'}, {k: 'db', h: 'l'}], ...(() => { const m = jumpKeys(0.2); return {...m, keys: m.keys.map(([t, p, e]) => [t, {...p, arm: both({flex: p.pitch + 2, out: 2, elbow: 15, pron: 80})}, e])}; })()},
  hopSide: {cam: [-0.3, 0.14, 1], hot: [...QUAD(), ...GLUTE(), ...CALF()], ...hopSide},
  stepDown: {cam: [-1, 0.14, 0.4], hot: [...QUAD(), ...GLUTE()], props: [box(0.6, 0.2, 0.36, 0, -0.4)], ...drop(0.2)},
  dropLand: {cam: [-1, 0.14, 0.4], hot: [...QUAD(), ...GLUTE(), ...HAM()], props: [box(0.6, 0.3, 0.36, 0, -0.4)], ...drop(0.3)},
  broadJump: {cam: [-1, 0.12, 0.12], hot: [...QUAD(), ...GLUTE(), ...CALF()], props: [{k: 'box', s: [0.9, 0.006, 0.03], at: [0, -0.009, 0.17], c: 'line'}], ...broad},
  bandStep: {cam: [-0.25, 0.14, 1], hot: [...SIDEHIP(), ...GLUTE()], props: [{k: 'loop', a: 'kr', b: 'kl'}], ...shuffle(0.27)},
  sideStep: {cam: [-0.25, 0.14, 1], hot: [...SIDEHIP(), ...QUAD()], ...shuffle(0.3)},
  lineStep: {cam: [-0.75, 0.25, 0.8], hot: [...CALF(), ...QUAD()], props: [{k: 'box', s: [0.9, 0.006, 0.035], at: [0, -0.009, 0.06], c: 'line'}], ...line},
  ankleWrite: {...closeFoot, hot: ['tibialis_anterior:r', 'fibularis_longus:r', 'tibialis_posterior:r', ...CALF('r')], ...round([foot(18, 0, 0.8), foot(2, 22, 0.8), foot(-34, 4, 0.8), foot(-6, -18, 0.8)], 2.4, 0.6)},
  ankleBand: {...closeFoot, hot: ['tibialis_anterior:r', 'fibularis_longus:r', 'fibularis_brevis:r', 'tibialis_posterior:r', ...CALF('r')], props: [mat(-0.6, 1.0), {k: 'band', a: {p: 'fr', d: [0, 0.02, 0]}, b: 'anchor'}], length: 7.6, best: 0.85, keys: [...band4, [7.6, band4[0][1]]]},
  towelCalf: {cam: [-1, 0.22, 0.3], hands: fists, stretch: CALF('r'), props: [mat(-0.5, 1.0), {k: 'towel', a: 'hr', b: {p: 'fr', d: [-0.03, 0, 0]}}, {k: 'towel', a: 'hl', b: {p: 'fr', d: [0.03, 0, 0]}}],
    ...go({...FOOT, pitch: 0, arm: {r: {to: [-0.13, 1.06, 0.42], sp: 'b', grip: 1, fing: [0.1, -0.2, 1], palm: [1, 0, 0], pole: [-0.6, -1, -0.5]}, l: {to: [0.0, 1.06, 0.42], sp: 'b', grip: 1, fing: [-0.1, -0.2, 1], palm: [-1, 0, 0], pole: [0.6, -1, -0.5]}}, leg: {l: {...FOOT.leg.l, flex: 90}, r: {...FOOT.leg.r, flex: 91, ankle: -14}}}, {leg: {r: {ankle: 20}}, arm: {r: {to: [-0.14, 1.04, 0.3]}, l: {to: [0.01, 1.04, 0.3]}}}, {up: 1.3, hold: 2.2, down: 1.2, on: 0.15})},
  butterfly: {cam: [-0.45, 0.3, 1], stretch: ADD(), props: [mat(-0.55, 0.75)], ...go({...LONGSIT, pitch: 2, spine: 4, chest: 2, leg: {r: {at: [-0.035, 0.06, 0.34], pole: [-1, 0.75, 0.2], ank: -10}, l: {at: [0.035, 0.06, 0.34], pole: [1, 0.75, 0.2], ank: -10}}, arm: {r: {to: [-0.09, 0.1, 0.34], pole: [-1, 0.2, -0.3]}, l: {to: [0.09, 0.1, 0.34], pole: [1, 0.2, -0.3]}}}, {leg: {r: {pole: [-1, 0.16, 0.2]}, l: {pole: [1, 0.16, 0.2]}}}, {up: 1.6, hold: 2, down: 1.4, on: 0.15})},
};
