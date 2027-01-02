// 자세를 짧게 적는 도구
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
/** 팔다리를 통째로 바꿀 때(각도 ↔ 목표점)는 섞지 않고 갈아 끼운다 */
export const on = (a, b) => { const o = {...a}; for (const [k, v] of Object.entries(b ?? {})) { const swap = isObj(v) && isObj(a?.[k]) && (('to' in v && !('to' in a[k])) || ('at' in v && !('at' in a[k])) || (('flex' in v) && ('to' in a[k] || 'at' in a[k]))); o[k] = isObj(v) && isObj(a?.[k]) && !swap ? on(a[k], v) : v; } return o; };
export const both = (o) => ({r: o, l: o});
const FLIPV = new Set(['to', 'pole', 'fing', 'palm', 'pel']), FLIPN = new Set(['yaw', 'roll', 'twist', 'side', 'look', 'tilt']);
/** 좌우 뒤집기 */
export const mir = (p) => Object.fromEntries(Object.entries(p).map(([k, v]) => {
  if (isObj(v) && ('r' in v || 'l' in v)) return [k, {r: isObj(v.l) ? mir(v.l) : v.l, l: isObj(v.r) ? mir(v.r) : v.r}];
  if (FLIPV.has(k) || (k === 'at')) return [k, [-v[0], ...v.slice(1)]];
  if (FLIPN.has(k)) return [k, -v];
  if (k === 'sp' && v.startsWith('leg')) return [k, `leg${v[3] === 'r' ? 'l' : 'r'}${v[4]}`];
  return [k, v];
}));
/** 한 번 하고 돌아오기 */
export const go = (A, B, {up = 1.4, hold = 0.8, down = 1.6, rest = 0.2, on: dim = 0.3} = {}) => { const a = {on: dim, ...A}, b = {...on(A, B), on: 1}; return {length: up + hold + down + rest, best: up + hold / 2, keys: [[0, a], [up, b], [up + hold, b], [up + hold + down, a], [up + hold + down + rest, a]]}; };
/** 오른쪽 한 번, 왼쪽 한 번 */
export const alt = (A, B, o = {}) => { const {up = 1.2, hold = 0.6, down = 1.2, rest = 0.1} = o, a = {on: o.on ?? 0.3, ...A}, b = {...on(A, B), on: 1}, c = mir(b), n = up + hold + down + rest; return {length: 2 * n, best: up + hold / 2, keys: [[0, a], [up, b], [up + hold, b], [n - rest, a], [n, a], [n + up, c], [n + up + hold, c], [2 * n - rest, a], [2 * n, a]]}; };
/** 반 바퀴만 적으면 나머지는 뒤집어 잇는다(걷기 · 뛰기) */
export const gait = (half, T, o = {}) => { const h = half.map((p) => ({on: 1, ...p})), all = [...h, ...h.map(mir)]; return {loop: true, ground: true, length: T, best: 0, ...o, keys: all.map((p, i) => [(T * i) / all.length, p])}; };
export const round = (poses, T, best) => ({loop: true, length: T, best: best ?? 0, keys: poses.map((p, i) => [(T * i) / poses.length, {on: 1, ...p}])});

const side = (ids, s) => ids.map((i) => (s ? `${i}:${s}` : i));
export const QUAD = (s) => side(['rectus_femoris', 'vastus_lateralis', 'vastus_medialis', 'vastus_intermedius'], s), HAM = (s) => side(['biceps_femoris', 'semitendinosus', 'semimembranosus'], s), GLUTE = (s) => side(['gluteus_maximus'], s), SIDEHIP = (s) => side(['gluteus_medius', 'gluteus_minimus', 'tensor_fasciae_latae'], s), CALF = (s) => side(['gastrocnemius', 'soleus'], s), ADD = (s) => side(['adductor_magnus', 'adductor_longus', 'adductor_brevis', 'gracilis', 'pectineus'], s);
export const CUFF = (s) => side(['infraspinatus', 'teres_minor'], s), BACK = ['longissimus', 'iliocostalis', 'multifidus', 'spinalis'], ABS = ['rectus_abdominis', 'external_oblique', 'internal_oblique', 'transversus_abdominis'], MIDBACK = (s) => side(['trapezius', 'rhomboid_major', 'rhomboid_minor'], s), PEC = (s) => side(['pectoralis_major', 'pectoralis_minor'], s), NECKDEEP = ['longus_colli', 'longus_capitis', 'sternocleidomastoid'];

// ── 자주 쓰는 바탕 자세
/** 바닥을 짚은 손(손목 높이 4.5cm) */
export const palmDown = (x, z, o = {}) => ({to: [x, 0.062, z], fing: [0, 0.06, 1], palm: [0, -1, 0], ...o});
export const hang = {flex: 2, out: -4, elbow: 16, pron: 75};
export const STAND = {pel: [0, 0.812, 0.013], leg: {r: {at: [-0.1, 0]}, l: {at: [0.1, 0]}}, arm: both(hang)};
export const SUPINE = {pel: [0, 0.118, 0], pitch: -90, neck: 4, leg: {r: {at: [-0.1, 0.42]}, l: {at: [0.1, 0.42]}}, arm: both({flex: -5, out: 10, elbow: 14, pron: 150})};
export const LONGSIT = {pel: [0, 0.115, 0], pitch: -12, spine: 6, chest: 4, leg: both({flex: 78, knee: 0, ankle: 0}), arm: {r: palmDown(-0.24, -0.28, {fing: [-0.5, 0, -1], pole: [-0.3, 0, -1]}), l: palmDown(0.24, -0.28, {fing: [0.5, 0, -1], pole: [0.3, 0, -1]})}};
export const SIT = {pel: [0, 0.53, 0], pitch: -2, leg: {r: {at: [-0.11, 0.4]}, l: {at: [0.11, 0.4]}}, arm: {r: {to: [-0.12, 0.6, 0.3], fing: [0.1, -0.2, 1], palm: [0, -1, 0], pole: [-1, -0.2, -0.6]}, l: {to: [0.12, 0.6, 0.3], fing: [-0.1, -0.2, 1], palm: [0, -1, 0], pole: [1, -0.2, -0.6]}}};
export const FOUR = {pel: [0, 0.475, -0.03], pitch: 86, neck: -16, leg: both({flex: 86, knee: 90, ankle: -40}), arm: {r: palmDown(-0.17, 0.45, {pole: [-0.3, 0, -1]}), l: palmDown(0.17, 0.45, {pole: [0.3, 0, -1]})}};
export const PRONE = {pel: [0, 0.115, 0], pitch: 90, neck: -4, leg: both({flex: 0, knee: 0, ankle: -60}), arm: both({flex: 0, out: 8, elbow: 16})};
export const ONSIDE = {pel: [0, 0.2, 0], roll: 90, leg: both({flex: 0, knee: 0}), arm: {r: {to: [-0.97, 0.045, 0.06], fing: [-1, 0, 0], palm: [0, 0, 1], pole: [0, 0.2, 1]}, l: {to: [-0.3, 0.062, 0.26], fing: [-1, 0, 0.3], palm: [0, -1, 0], pole: [0, 1, 0.2]}}};

// ── 기구
export const mat = (z0 = -0.95, z1 = 0.95, x = 0) => ({k: 'box', s: [0.78, 0.02, z1 - z0], at: [x, -0.011, (z0 + z1) / 2], c: 'mat'});
export const matX = (x0 = -1.05, x1 = 0.95) => ({k: 'box', s: [x1 - x0, 0.02, 0.78], at: [(x0 + x1) / 2, -0.011, 0.04], c: 'mat'});
export const chair = (z = -0.05, h = 0.43) => [{k: 'box', s: [0.46, 0.05, 0.44], at: [0, h - 0.025, z]}, ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({k: 'box', s: [0.035, h - 0.05, 0.035], at: [a * 0.2, (h - 0.05) / 2, z + b * 0.19]}))];
export const box = (w, h, d, x, z, c) => ({k: 'box', s: [w, h, d], at: [x, h / 2 - 0.006, z], c: c ?? 'wood'});
export const wallBack = (z, x0 = -0.6, x1 = 0.6) => ({k: 'box', s: [x1 - x0, 2.0, 0.04], at: [(x0 + x1) / 2, 0.99, z - 0.02], c: 'wall'});
export const wallFront = (z, x0 = -0.5, x1 = 0.5, h = 2) => ({k: 'box', s: [x1 - x0, h, 0.04], at: [(x0 + x1) / 2, h / 2 - 0.01, z + 0.02], c: 'wall'});
export const CAM = {right: [-1, 0.16, 0.25], quarter: [-0.85, 0.16, 0.75], front: [-0.35, 0.12, 1], lie: [-1, 0.3, 0.3], rear: [-0.55, 0.15, -1]};
