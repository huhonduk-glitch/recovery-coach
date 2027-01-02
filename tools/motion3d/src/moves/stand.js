import {ABS, ADD, BACK, both, box, CALF, CAM, chair, CUFF, GLUTE, go, alt, hang, HAM, mat, MIDBACK, mir, NECKDEEP, on, palmDown, PEC, QUAD, round, SIDEHIP, SIT, STAND, SUPINE, wallBack, wallFront} from './kit.js';

const fists = both('fist'), flat = both('flat');
const ONHIPS = {r: {to: [-0.195, 0.97, -0.01], sp: 'b', pole: [-1, 0, -0.6], fing: [0.22, -0.55, 0.8], palm: [1, 0.1, 0]}, l: {to: [0.195, 0.97, -0.01], sp: 'b', pole: [1, 0, -0.6], fing: [-0.22, -0.55, 0.8], palm: [-1, 0.1, 0]}};
/** 양손을 몸 기준 좌우 대칭으로. o: 손가락 · 손바닥 · 팔꿈치 방향(오른손 기준) */
const pair = ([x, y, z], o = {}) => { const r = {to: [-x, y, z], sp: 'b', ...o}; return {r, l: mir(r)}; };
const PUSH = {fing: [0, 0, 1], palm: [0, -1, 0], pole: [-1, -0.5, -0.3]}, PULL = {fing: [0, 0, 1], palm: [1, 0, 0], pole: [-0.35, -1, -0.5]};
const squeeze = both([-0.014, -0.008, -0.024]);
const dbs = [{k: 'db', h: 'r'}, {k: 'db', h: 'l'}];
const SQUAT = {pel: [0, 0.5, -0.24], pitch: 36, neck: -22, spine: 2, leg: {r: {at: [-0.15, 0], yaw: -12, pole: [-0.35, 0, 1]}, l: {at: [0.15, 0], yaw: 12, pole: [0.35, 0, 1]}}};
const WIDE = {...STAND, leg: {r: {at: [-0.15, 0], yaw: -12, pole: [-0.35, 0, 1]}, l: {at: [0.15, 0], yaw: 12, pole: [0.35, 0, 1]}}};
const HINGE = {pel: [0, 0.77, -0.19], pitch: 58, neck: -18};

// 벽 천사: 등을 벽에 붙이고 팔을 W → Y
const WALLED = {...STAND, pel: [0, 0.8, 0], leg: {r: {at: [-0.1, 0.1]}, l: {at: [0.1, 0.1]}}};
const ANGEL = (x, y) => pair([x, y, -0.055], {fing: [0, 1, 0], palm: [0, 0, 1], pole: [-1, -1, -0.1]});

// 푸시업: 몸을 한 줄로
const INCL = {pel: [0, 0.7, 0.475], pitch: 38, neck: -8, leg: {r: {at: [-0.09, -0.05], pit: 25}, l: {at: [0.09, -0.05], pit: 25}}, arm: {r: {to: [-0.22, 0.81, 1.2], fing: [0, 0.1, 1], palm: [0, -1, 0], pole: [-1, 0, -0.6]}, l: {to: [0.22, 0.81, 1.2], fing: [0, 0.1, 1], palm: [0, -1, 0], pole: [1, 0, -0.6]}}};
const INCLDOWN = on(INCL, {pel: [0, 0.615, 0.565], pitch: 48});
const PUSHUP = {pel: [0, 0.375, 0.722], pitch: 70.5, neck: -8, leg: {r: {at: [-0.08, -0.123], pit: 75}, l: {at: [0.08, -0.123], pit: 75}}, arm: {r: palmDown(-0.26, 1.33, {pole: [-1, 0.2, -0.9]}), l: palmDown(0.26, 1.33, {pole: [1, 0.2, -0.9]})}};
const PLANKHI = PUSHUP;

// 리버스 런지: 뒤로 딛는 발을 들어 옮긴다
const LA = {...STAND, on: 0.3}, LM = {...on(STAND, {pel: [0, 0.77, -0.12], leg: {r: {at: [-0.1, 0]}, l: {at: [0.1, -0.4], h: 0.09, pit: 30}}, arm: both({flex: 10, elbow: 40})}), on: 0.6}, LB = {...on(STAND, {pel: [0, 0.475, -0.3], pitch: 5, leg: {l: {at: [0.1, -0.79], pit: 62, h: 0}}, arm: both({flex: 20, elbow: 55})}), on: 1};
const lunge = {length: 3.9, best: 1.5, keys: [[0, LA], [0.65, LM, 'line'], [1.35, LB, 'rise'], [1.8, LB], [2.6, LM, 'fall'], [3.3, LA, 'rise'], [3.9, LA]]};

const wallHand = {to: [-0.18, 1.28, 0.44], fing: [0, 1, 0], palm: [0, 0, 1], pole: [-1, -1, 0]};
const heelUp = (p) => ({pel: [0, 0.812 + 0.062 * p, 0.013 + 0.052 * p]});
const SITBAR = {to: [0.255, 0.545, -0.04], fing: [0, -1, 0.1], palm: [-1, 0, 0], pole: [1, 0, -0.6]}; // 의자 옆을 잡은 왼손
const seated = {props: chair(), close: [0, 0.96, 0.03, 1.12]};
const roll = (y, z) => ({...STAND, gir: both([0, y, z])});

// 인치웜
const HAND = (z, z2 = z, h1 = 0, h2 = 0) => ({r: palmDown(-0.18, z, {to: [-0.18, 0.062 + h1, z], pole: [-1, 0, -1]}), l: palmDown(0.18, z2, {to: [0.18, 0.062 + h2, z2], pole: [1, 0, -1]})});
const feetAt = (z, z2, p = 0, h = 0, h2 = 0) => ({r: {at: [-0.09, z], pit: p, h}, l: {at: [0.09, z2], pit: p, h: h2}});
const FOLD = (z0 = 0) => ({pel: [0, 0.735, -0.2 + z0], pitch: 98, spine: 20, chest: 12, neck: 10, leg: feetAt(z0, z0), arm: HAND(0.3 + z0)});
const inch = [
  [0, {...STAND, leg: feetAt(0, 0), arm: {r: {to: [-0.24, 0.84, 0.05], fing: [0, -1, 0.3], palm: [0, 0, -1], pole: [-0.4, 0, -1]}, l: {to: [0.24, 0.84, 0.05], fing: [0, -1, 0.3], palm: [0, 0, -1], pole: [0.4, 0, -1]}}, on: 0}],
  [1.1, {...FOLD(), on: 0.4}],
  [1.6, {...FOLD(), pel: [0, 0.72, -0.08], pitch: 94, spine: 14, leg: feetAt(0, 0, 14), arm: HAND(0.6, 0.3), on: 0.5}],
  [2.1, {...PUSHUP, pel: [0, 0.68, 0.14], pitch: 92, spine: 8, leg: feetAt(0, 0, 32), arm: HAND(0.6, 0.9), on: 0.6}],
  [2.6, {...PUSHUP, pel: [0, 0.57, 0.45], pitch: 84, spine: 2, leg: feetAt(-0.03, -0.03, 55), arm: HAND(1.2, 0.9), on: 0.8}],
  [3.1, {...PUSHUP, pel: [0, 0.385, 0.72], leg: feetAt(-0.12, -0.12, 75), arm: HAND(1.32, 1.32), on: 1}],
  [4.0, {...PUSHUP, pel: [0, 0.385, 0.72], leg: feetAt(-0.12, -0.12, 75), arm: HAND(1.32, 1.32), on: 1}],
  [4.5, {...PUSHUP, pel: [0, 0.53, 0.72], pitch: 80, leg: feetAt(0.22, -0.1, 60), arm: HAND(1.32, 1.32), on: 0.8}],
  [5.0, {...PUSHUP, pel: [0, 0.66, 0.78], pitch: 90, spine: 8, leg: feetAt(0.25, 0.55, 38), arm: HAND(1.32, 1.32), on: 0.6}],
  [5.5, {...FOLD(1.02), pel: [0, 0.72, 0.9], pitch: 95, leg: feetAt(0.9, 0.6, 12), on: 0.4}],
  [6.0, {...FOLD(1.02), on: 0.3}],
  [7.1, {...STAND, pel: [0, 0.812, 1.033], leg: feetAt(1.02, 1.02), arm: {r: {to: [-0.24, 0.84, 1.07], fing: [0, -1, 0.3], palm: [0, 0, -1], pole: [-0.4, 0, -1]}, l: {to: [0.24, 0.84, 1.07], fing: [0, -1, 0.3], palm: [0, 0, -1], pole: [0.4, 0, -1]}}, on: 0}],
  [7.4, null]];
inch[12][1] = inch[11][1];

const inclPlus = [[0, {...INCL, on: 0.3}], [1.3, {...INCLDOWN, on: 0.5}], [1.6, {...INCLDOWN, on: 0.5}], [2.7, {...INCL, on: 0.6}], [3.3, {...INCL, chest: 8, gir: both([0, 0, 0.045]), on: 1}], [4.1, {...INCL, chest: 8, gir: both([0, 0, 0.045]), on: 1}], [4.8, {...INCL, on: 0.3}]];
const LSUP = {to: [0.43, 1.2, 0.12], fing: [0, 1, 0.1], palm: [1, 0, 0], pole: [0.2, -1, -0.4]}; // 왼쪽 벽을 짚은 손
const sideWall = {k: 'box', s: [0.04, 1.9, 0.7], at: [0.5, 0.94, 0.1], c: 'wall'};
const swing = (f) => ({...STAND, pel: [0.03, 0.812, 0.013], pitch: -f * 0.06, leg: {l: {at: [0.1, 0]}, r: {flex: f, knee: f > 0 ? 8 : 16, ankle: 0}}, arm: {r: {flex: -f * 0.5, out: 4, elbow: 22}, l: LSUP}});

export default {
  chinTuck: {cam: [-1, 0.05, 0.1], close: [0, 1.44, 0.03, 0.78], hot: NECKDEEP, ...go({...STAND, tuck: -0.026, neck: -7}, {tuck: 0.02, neck: 5}, {up: 1, hold: 1.5, down: 1.2, on: 0.1})},
  rollerBack: {cam: CAM.lie, hands: flat, stretch: PEC(), props: [mat(-1.0, 0.68), {k: 'roll', r: 0.065, a: [-0.3, 0.062, -0.39], b: [0.3, 0.062, -0.39]}],
    ...go({...SUPINE, pel: [0, 0.125, 0.02], pitch: -84, spine: 12, chest: 14, neck: 8, arm: {r: {to: [-0.1, 1.5, -0.1], sp: 'h', fing: [0.9, 0.5, 0], palm: [0, 0, 1], pole: [-1, 0.3, 0.3]}, l: {to: [0.1, 1.5, -0.1], sp: 'h', fing: [-0.9, 0.5, 0], palm: [0, 0, 1], pole: [1, 0.3, 0.3]}}}, {pitch: -80, spine: 4, chest: -18, neck: 2}, {up: 1.6, hold: 1, down: 1.5, on: 0.1})},
  pullApart: {cam: [-0.75, 0.3, 0.8], close: [0, 1.15, 0.1, 1.5], hands: fists, hot: [...MIDBACK(), 'deltoid'], props: [{k: 'band', a: 'hr', b: 'hl'}], ...go({...STAND, arm: pair([0.19, 1.31, 0.49], PUSH)}, {gir: squeeze, arm: pair([0.6, 1.31, 0.17], {...PUSH, fing: [-0.8, 0, 0.6]})}, {up: 1.2, hold: 1, down: 1.4})},
  hipFlexor: {cam: [-1, 0.14, 0.2], stretch: ['psoas_major:r', 'iliacus:r', 'rectus_femoris:r', 'tensor_fasciae_latae:r'], props: [mat(-0.9, 0.65)],
    ...go({...STAND, pel: [0, 0.455, -0.2], pitch: 4, leg: {r: {at: [-0.09, 0.055, -0.57], pole: [0, 0, 1], ank: -50}, l: {at: [0.1, 0.32]}}, arm: ONHIPS}, {pel: [0, 0.435, 0.02], pitch: -7}, {up: 1.6, hold: 1.8, down: 1.4, on: 0.1})},
  wallAngel: {cam: [-0.6, 0.1, 1], hands: flat, hot: ['serratus_anterior', 'deltoid', 'trapezius'], props: [wallBack(-0.125)], ...go({...WALLED, arm: ANGEL(0.43, 1.5)}, {arm: ANGEL(0.33, 1.78)}, {up: 1.8, hold: 0.5, down: 1.8})},
  wallStand: {cam: [-1, 0.1, 0.35], hot: [...NECKDEEP, ...BACK, ...ABS], props: [wallBack(-0.125)], ...go({...WALLED, tuck: -0.012, neck: -4, chest: 4}, {tuck: 0.012, neck: 2, chest: 0}, {up: 1, hold: 3, down: 0.8, on: 0.1})},
  shoulderRoll: {cam: [-0.9, 0.14, 0.6], close: [0, 1.15, 0, 1.25], hot: ['trapezius', 'levator_scapulae', 'rhomboid_major'], ...round([roll(0, 0.022), roll(0.034, 0.008), roll(0.018, -0.03), roll(-0.012, -0.012)], 2.6, 0.65)},
  setScapula: {cam: CAM.rear, close: [0, 1.12, 0, 1.3], hot: MIDBACK(), ...go(STAND, {gir: both([-0.02, -0.014, -0.028]), chest: -3}, {up: 1, hold: 1.8, down: 1.1})},
  worldStretch: {cam: [-1, 0.16, 0.55], hands: flat, stretch: ['iliacus:l', 'psoas_major:l', 'pectoralis_major:r', ...ADD('r')], props: [mat(-1.1, 0.95)],
    ...go({pel: [0, 0.41, 0.02], pitch: 73, neck: -22, leg: {r: {at: [-0.2, 0.36]}, l: {at: [0.1, -0.86], pit: 68}}, arm: {r: palmDown(-0.05, 0.52, {pole: [-0.6, 0, -1]}), l: palmDown(0.2, 0.52, {pole: [1, 0, -1]})}},
      {twist: -62, look: -40, arm: {r: {to: [-0.42, 0.98, 0.34], fing: [-0.3, 1, 0], palm: [-0.4, 0, 1], pole: [-0.3, 0, -1]}}}, {up: 1.7, hold: 1.1, down: 1.5, on: 0.2})},
  legSwing: {cam: [-1, 0.12, 0.35], hands: {l: 'flat'}, hot: ['iliacus:r', 'psoas_major:r', 'rectus_femoris:r'], stretch: HAM('r'), props: [sideWall], ...round([swing(-24), swing(14), swing(58), swing(14)], 2, 1)},
  inchworm: {cam: [-1, 0.2, 0.12], hands: flat, hot: [...ABS, 'deltoid'], stretch: HAM(), length: 7.4, best: 3.4, keys: inch},
  sideLunge: {cam: [-0.25, 0.14, 1], hot: [...QUAD(), ...GLUTE()], stretch: ADD(), ...alt({...STAND, pel: [0, 0.71, 0], leg: {r: {at: [-0.42, 0], yaw: -12}, l: {at: [0.42, 0], yaw: 12}}, arm: pair([0.06, 1.15, 0.3], {fing: [0.3, 0.6, 0.6], palm: [1, 0, 0]})}, {pel: [-0.27, 0.5, -0.17], pitch: 36, neck: -20, leg: {r: {pole: [-0.35, 0, 1]}}}, {up: 1.3, hold: 0.6, down: 1.2})},
  boxSquat: {cam: [-1, 0.14, 0.45], hot: [...QUAD(), ...GLUTE()], props: chair(-0.42), ...go(WIDE, {...SQUAT, pel: [0, 0.535, -0.33], pitch: 36, arm: both({flex: 104, out: -6, elbow: 16})}, {up: 1.7, hold: 0.4, down: 1.4})},
  squat: {cam: CAM.quarter, hot: [...QUAD(), ...GLUTE()], ...go(WIDE, {...SQUAT, arm: both({flex: 108, out: -6, elbow: 16})}, {up: 1.6, hold: 0.5, down: 1.3})},
  goblet: {cam: CAM.quarter, hands: flat, hot: [...QUAD(), ...GLUTE()], props: [{k: 'box', s: [0.05, 0.13, 0.05], at: [0, 0, 0], c: 'metal', pin: {b: [0, 1.17, 0.225]}}, {k: 'box', s: [0.13, 0.05, 0.13], at: [0, 0, 0], c: 'metal', pin: {b: [0, 1.25, 0.225]}}, {k: 'box', s: [0.13, 0.05, 0.13], at: [0, 0, 0], c: 'metal', pin: {b: [0, 1.09, 0.225]}}],
    ...go({...WIDE, arm: pair([0.045, 1.13, 0.17], {fing: [0.1, 1, 0.3], palm: [0.6, 0.3, 0.5], pole: [-0.6, -1, 0]})}, {...SQUAT, pel: [0, 0.44, -0.22], pitch: 28}, {up: 1.8, hold: 0.5, down: 1.4})},
  stickHinge: {cam: [-1, 0.14, 0.15], hands: fists, hot: [...HAM(), ...GLUTE(), ...BACK], props: [{k: 'rod', a: {b: [0, 0.86, -0.125]}, b: {b: [0, 1.66, -0.125]}, ext: 0.04, c: 'wood', r: 0.014}],
    ...go({...STAND, arm: {r: {to: [-0.02, 1.43, -0.125], sp: 'b', grip: 1, fing: [1, 0.1, -0.4], palm: [0, 0, 1], pole: [-1, 0.6, 0]}, l: {to: [0.02, 0.97, -0.125], sp: 'b', grip: 1, fing: [-1, 0, -0.3], palm: [0, 0, -1], pole: [1, 0, -0.3]}}}, {...HINGE, neck: 0}, {up: 1.6, hold: 0.5, down: 1.4})},
  hinge: {cam: [-1, 0.14, 0.2], hot: [...HAM(), ...GLUTE()], ...go({...STAND, arm: ONHIPS}, HINGE, {up: 1.6, hold: 0.6, down: 1.4})},
  deadlift: {cam: [-1, 0.14, 0.4], hands: fists, hot: [...HAM(), ...GLUTE(), ...BACK], props: dbs, ...go({...STAND, arm: both({flex: 14, out: -6, elbow: 14, pron: 165})}, {...HINGE, pitch: 62, arm: both({flex: 66})}, {up: 1.8, hold: 0.4, down: 1.4})},
  lunge: {cam: [-1, 0.14, 0.45], hot: [...QUAD('r'), ...GLUTE('r')], ...lunge},
  incline: {cam: [-1, 0.14, 0.2], hands: flat, hot: [...PEC(), 'triceps_brachii', 'deltoid'], props: [box(0.8, 0.765, 0.45, 0, 1.33)], ...go(INCL, INCLDOWN, {up: 1.5, hold: 0.3, down: 1.2})},
  pushup: {cam: [-1, 0.2, 0.35], hands: flat, hot: [...PEC(), 'triceps_brachii', 'deltoid'], props: [mat(-0.15, 1.75)], ...go(PUSHUP, {pel: [0, 0.2, 0.745], pitch: 84}, {up: 1.6, hold: 0.2, down: 1.2})},
  pushPlus: {cam: [-1, 0.14, 0.2], hands: flat, hot: ['serratus_anterior', ...PEC()], props: [box(0.8, 0.765, 0.45, 0, 1.33)], length: 4.8, best: 3.7, keys: inclPlus},
  rowBand: {cam: [-0.9, 0.18, 0.1], hands: fists, hot: [...MIDBACK(), 'latissimus_dorsi', 'biceps_brachii'], props: [box(0.06, 1.5, 0.06, 0, 1.35, 'metal'), {k: 'band', a: 'hr', b: [0, 1.1, 1.32]}, {k: 'band', a: 'hl', b: [0, 1.1, 1.32]}], also: [[0, 1, 1.1]], ...go({...STAND, arm: pair([0.14, 1.2, 0.5], PULL)}, {gir: squeeze, arm: pair([0.22, 1.08, 0.16], PULL)}, {up: 1.1, hold: 0.9, down: 1.5})},
  pallof: {cam: [0.2, 0.2, 1], hands: fists, hot: ABS, props: [box(0.06, 1.5, 0.06, -1.15, 0.2, 'metal'), {k: 'band', a: 'hr', b: [-1.12, 1.2, 0.2]}], also: [[-1.1, 1, 0.2]], ...go({...WIDE, pel: [0, 0.79, 0], arm: pair([0.035, 1.2, 0.14], {...PULL, fing: [0.45, 0, 1]})}, {arm: pair([0.035, 1.24, 0.47], PULL)}, {up: 1.3, hold: 1, down: 1.4})},
  oneLeg: {cam: [-0.7, 0.12, 1], hot: [...SIDEHIP('l'), ...CALF('l'), 'tibialis_anterior:l'], ...go({...STAND, leg: {l: {at: [0.08, 0]}, r: {flex: 1, knee: 4}}}, {pel: [0.05, 0.81, 0.013], leg: {r: {flex: 84, knee: 92}}, arm: both({out: 14, elbow: 24})}, {up: 1.2, hold: 2.6, down: 1.2})},
  oneLegLow: {cam: [-0.7, 0.12, 1], hot: [...SIDEHIP('l'), ...CALF('l'), 'tibialis_anterior:l'], ...go({...STAND, leg: {l: {at: [0.08, 0]}, r: {flex: 1, knee: 4}}}, {pel: [0.05, 0.81, 0.013], leg: {r: {flex: 16, knee: 44}}, arm: both({out: 14, elbow: 24})}, {up: 1.2, hold: 2.6, down: 1.2})},
  stickV: {cam: [-0.7, 0.14, 1], hands: fists, stretch: ['latissimus_dorsi', 'teres_major'], hot: ['serratus_anterior', 'deltoid'], props: [{k: 'rod', a: 'hr', b: 'hl', ext: 0.12, c: 'wood'}], ...go({...STAND, arm: both({flex: 18, out: 16, elbow: 15, pron: 160})}, {arm: both({flex: 148, out: 20})}, {up: 1.8, hold: 0.9, down: 1.8})},
  pendulum: {cam: [-0.9, 0.16, 0.7], hands: {l: 'flat'}, stretch: ['supraspinatus:r', 'deltoid:r'], props: [box(0.5, 0.72, 0.4, 0.3, 0.62)], ...round([[0, 15], [15, 0], [0, -15], [-15, 0]].map(([f, o]) => ({...STAND, pel: [o * 0.001, 0.775, -0.19 - f * 0.001], pitch: 60, neck: -6, leg: {r: {at: [-0.12, -0.1]}, l: {at: [0.12, 0.12]}}, arm: {r: {flex: 62 + f, out: -2 + o, elbow: 16, pron: 80}, l: {to: [0.22, 0.78, 0.55], fing: [0, 0.05, 1], palm: [0, -1, 0], pole: [1, 0, -0.7]}}})), 2.6, 0)},
  rotateHold: {cam: [-0.9, 0.3, -0.85], close: [-0.1, 1.15, 0.05, 1.15], hands: {r: 'fist'}, hot: CUFF('r'), props: [{k: 'box', s: [0.05, 1.7, 0.12], at: [-0.335, 0.84, 0.3], c: 'wood'}], ...go({...STAND, arm: {r: {flex: 0, out: -8, elbow: 90, rot: 0, pron: 80}, l: hang}}, {arm: {r: {rot: 3}}}, {up: 0.9, hold: 2.2, down: 0.9, on: 0})},
  rotateOut: {cam: [-0.75, 0.35, -0.9], close: [0.02, 1.12, 0.05, 1.3], hands: {r: 'fist'}, hot: CUFF('r'), props: [box(0.06, 1.5, 0.06, 0.95, 0.35, 'metal'), {k: 'band', a: 'hr', b: [0.92, 1.05, 0.35]}], ...go({...STAND, arm: {r: {flex: 0, out: -8, elbow: 90, rot: -38, pron: 80}, l: {...hang, flex: -6, out: 6}}}, {arm: {r: {rot: 52}}}, {up: 1.3, hold: 0.6, down: 1.6})},
  chestPass: {cam: [-1, 0.18, 0.35], hands: fists, hot: [...PEC(), 'serratus_anterior', 'triceps_brachii'], props: [box(0.06, 1.5, 0.06, 0, -1.05, 'metal'), {k: 'band', a: 'hr', b: [0, 1.2, -1.02]}, {k: 'band', a: 'hl', b: [0, 1.2, -1.02]}], also: [[0, 1, -1]],
    ...go({...STAND, leg: {r: {at: [-0.1, -0.16]}, l: {at: [0.1, 0.18]}}, pel: [0, 0.79, 0], arm: pair([0.17, 1.2, 0.2], PUSH)}, {gir: both([0, 0, 0.02]), pitch: 5, arm: pair([0.13, 1.28, 0.49], PUSH)}, {up: 0.45, hold: 0.5, down: 1.7, rest: 0.4})},
  wallHold: {cam: [-1, 0.12, 0.25], hands: {r: 'flat'}, hot: ['serratus_anterior:r', 'triceps_brachii:r', ...CUFF('r'), ...ABS], props: [wallFront(0.93)], ...go({...STAND, pel: [0, 0.755, 0.27], pitch: 24, arm: {r: {to: [-0.18, 1.2, 0.885], fing: [0, 1, 0], palm: [0, 0, 1], pole: [-0.5, -1, 0]}, l: {flex: 20, elbow: 18}}}, {pel: [0, 0.785, 0.235], pitch: 19, arm: {l: {flex: 15}}}, {up: 1, hold: 2.6, down: 1})},
  wallSquat: {cam: [-1, 0.14, 0.3], hot: QUAD(), props: [wallBack(-0.125)], ...go({...STAND, pel: [0, 0.755, 0], leg: {r: {at: [-0.12, 0.27]}, l: {at: [0.12, 0.27]}}}, {pel: [0, 0.695, 0]}, {up: 1.4, hold: 2.2, down: 1.3})},
  stepUp: {cam: [-1, 0.14, 0.35], hot: [...QUAD('r'), ...GLUTE('r')], props: [box(0.7, 0.2, 0.42, 0, 0.42)], length: 4.4, best: 2, keys: (() => {
    const u = 0.2, A = {...STAND, on: 0.1}, B = {...on(STAND, {pel: [-0.02, 0.805, 0.06], pitch: 8, leg: {r: {at: [-0.1, 0.4], h: u}}, arm: {r: {flex: -10}, l: {flex: 22, elbow: 40}}}), on: 0.6}, B0 = {...on(STAND, {pel: [0.02, 0.81, 0.02], leg: {r: {at: [-0.1, 0.18], h: u + 0.1, pit: 10}}}), on: 0.3}, C = {...on(STAND, {pel: [-0.03, 0.98, 0.32], pitch: 8, leg: {r: {at: [-0.1, 0.4], h: u}, l: {at: [0.1, 0.22], h: u + 0.06, pit: 30}}}), on: 1}, D = {...on(STAND, {pel: [0, 1.006, 0.413], leg: {r: {at: [-0.1, 0.4], h: u}, l: {at: [0.1, 0.4], h: u}}}), on: 0.5}, E = {...on(STAND, {pel: [-0.02, 0.84, 0.16], pitch: 10, leg: {r: {at: [-0.1, 0.4], h: u}, l: {at: [0.1, 0.06], h: 0.03, pit: 20}}}), on: 1}, F = {...on(STAND, {leg: {r: {at: [-0.1, 0.18], h: u + 0.08, pit: 10}}}), on: 0.3};
    return [[0, A], [0.45, B0, 'line'], [0.8, B], [1.5, C, 'line'], [1.95, D, 'rise'], [2.3, D], [2.8, C, 'fall'], [3.3, E, 'line'], [3.6, B], [3.9, F, 'line'], [4.3, A], [4.4, A]];
  })()},
  split: {cam: [-1, 0.14, 0.4], hot: [...QUAD('r'), ...GLUTE('r')], ...go({...STAND, pel: [0, 0.715, -0.06], leg: {r: {at: [-0.1, 0.3]}, l: {at: [0.1, -0.5], pit: 42}}, arm: ONHIPS}, {pel: [0, 0.465, -0.06], leg: {l: {pit: 58}}}, {up: 1.6, hold: 0.4, down: 1.3})},
  bulgarian: {cam: [-1, 0.14, 0.4], hot: [...QUAD('r'), ...GLUTE('r')], props: chair(-0.72, 0.42), ...go({...STAND, pel: [0, 0.755, 0.05], pitch: 6, leg: {r: {at: [-0.1, 0.15]}, l: {at: [0.1, 0.49, -0.58], pit: 84}}, arm: ONHIPS}, {pel: [0, 0.5, -0.06], pitch: 12}, {up: 1.7, hold: 0.4, down: 1.4})},
  hipThrust: {cam: [-1, 0.16, 0.3], hot: [...GLUTE(), ...HAM()], props: [box(0.95, 0.36, 0.38, 0, -0.62)], ...go({...SUPINE, pel: [0, 0.2, -0.05], pitch: -58, neck: 12, leg: {r: {at: [-0.13, 0.42]}, l: {at: [0.13, 0.42]}}, arm: ONHIPS}, {pel: [0, 0.465, 0.0], pitch: -92, neck: 18}, {up: 1.3, hold: 1.3, down: 1.6})},
  rowDumbbell: {cam: [-1, 0.18, 0.35], hands: {r: 'fist', l: 'flat'}, hot: ['latissimus_dorsi:r', 'trapezius:r', 'rhomboid_major:r', 'biceps_brachii:r'], props: [box(0.3, 0.38, 1.1, 0.13, 0.1), {k: 'db', h: 'r'}],
    ...go({...STAND, pel: [0, 0.79, -0.12], pitch: 80, neck: -12, leg: {r: {at: [-0.2, -0.16]}, l: {at: [0.1, 0.43, -0.44], pole: [0, 0, 1], ank: -50}}, arm: {l: {to: [0.14, 0.44, 0.4], fing: [0, 0.06, 1], palm: [0, -1, 0], pole: [1, 0, -0.6]}, r: {to: [-0.2, 0.34, 0.36], grip: 1, fing: [0, -1, 0.05], palm: [1, 0, 0], pole: [-0.2, 0.6, -1]}}}, {twist: -6, gir: {r: [-0.01, 0, -0.03]}, arm: {r: {to: [-0.23, 0.66, 0.08]}}}, {up: 1.1, hold: 0.9, down: 1.5})},
  pulldown: {cam: [-0.7, 0.12, 1], hands: fists, hot: ['latissimus_dorsi', 'teres_major', 'biceps_brachii'], props: [mat(-0.7, 0.5), {k: 'band', a: 'hr', b: [0, 1.95, 0.28]}, {k: 'band', a: 'hl', b: [0, 1.95, 0.28]}, {k: 'rod', a: [-0.3, 1.96, 0.28], b: [0.3, 1.96, 0.28]}], also: [[0, 1.97, 0.28]],
    ...go({pel: [0, 0.455, 0], pitch: 3, leg: {r: {at: [-0.1, 0.055, -0.37], pole: [0, 0, 1], ank: -50}, l: {at: [0.1, 0.055, -0.37], pole: [0, 0, 1], ank: -50}}, arm: pair([0.2, 1.75, 0.16], {fing: [0.1, 1, 0.1], palm: [0, 0, 1], pole: [-1, -0.4, 0.1]})}, {gir: both([-0.01, -0.02, -0.01]), chest: -5, arm: pair([0.3, 1.33, 0.13], {fing: [0.1, 1, 0.2], palm: [0, 0, 1], pole: [-0.6, -1, -0.2]})}, {up: 1.2, hold: 0.7, down: 1.6})},
  overhead: {cam: [-0.7, 0.12, 1], hands: fists, hot: ['deltoid', 'triceps_brachii', 'trapezius'], props: dbs, ...go({...STAND, arm: pair([0.27, 1.46, 0.07], {grip: 1, fing: [0, 1, 0], palm: [0, 0, 1], pole: [-1, -1, 0.3]})}, {gir: both([0, 0.02, 0]), arm: pair([0.19, 1.87, 0.03], {grip: 1, fing: [0, 1, 0], palm: [0, 0, 1], pole: [-1, 0, 0.3]})}, {up: 1.3, hold: 0.4, down: 1.6})},
  calfRaise: {cam: [-1, 0.1, 0.3], hands: flat, hot: CALF(), props: [wallFront(0.5)], ...go({...STAND, arm: {r: wallHand, l: mir(wallHand)}}, {...heelUp(1), leg: both({pit: 38})}, {up: 1.1, hold: 1, down: 1.9})},
  calfRaiseOne: {cam: [-1, 0.1, 0.3], hands: flat, hot: CALF('r'), props: [wallFront(0.5)], ...go({...STAND, pel: [-0.03, 0.812, 0.013], leg: {r: {at: [-0.09, 0]}, l: {flex: 4, knee: 62}}, arm: {r: wallHand, l: mir(wallHand)}}, {pel: [-0.03, 0.874, 0.065], leg: {r: {pit: 38}}}, {up: 1.1, hold: 1.2, down: 1.9})},
  miniSquat: {cam: [-1, 0.12, 0.45], hands: flat, hot: [...QUAD('r'), ...SIDEHIP('r')], props: [wallFront(0.58)], ...go({...STAND, pel: [-0.03, 0.805, 0], leg: {r: {at: [-0.09, 0]}, l: {flex: 6, knee: 60}}, arm: {r: {...wallHand, to: [-0.18, 1.2, 0.52]}, l: {...mir(wallHand), to: [0.18, 1.2, 0.52]}}}, {pel: [-0.03, 0.69, -0.07], pitch: 14, leg: {l: {flex: 22, knee: 72}}}, {up: 1.3, hold: 0.5, down: 1.2})},
  reach: {cam: [-0.8, 0.22, 0.9], hot: [...QUAD('l'), ...SIDEHIP('l')], length: 6.6, best: 0.9, keys: (() => {
    const N = {...STAND, pel: [0.05, 0.8, 0.01], leg: {l: {at: [0.07, 0], pole: [0.1, 0, 1]}, r: {at: [-0.06, 0.03], h: 0.07, pit: 10}}, arm: both({out: 26, elbow: 24}), on: 0.4}, P = (r, p) => ({...on(N, {leg: {r: {h: 0, ...r}}, ...p}), on: 1});
    const F = P({at: [-0.04, 0.48], pit: 22}, {pel: [0.05, 0.71, -0.08], pitch: 12}), S = P({at: [-0.46, 0.0], pit: 14}, {pel: [0.05, 0.68, -0.07], pitch: 18}), B = P({at: [-0.05, -0.5], pit: 42}, {pel: [0.05, 0.71, -0.02], pitch: 22});
    return [[0, N], [0.8, F], [1.1, F], [1.9, N], [2.1, N], [2.9, S], [3.2, S], [4, N], [4.2, N], [5, B], [5.3, B], [6.2, N], [6.6, N]];
  })()},
  quad: {cam: [-1, 0.12, 0.1], hands: {l: 'flat'}, stretch: QUAD('r'), props: [sideWall], ...go({...STAND, pel: [0.03, 0.812, 0.013], leg: {l: {at: [0.09, 0]}, r: {flex: 10, knee: 139, ankle: -25}}, gir: {r: [0, -0.02, -0.01]}, arm: {r: {to: [-0.1, 0.05, 0.055], sp: 'legr3', pole: [-0.5, 0.2, -1]}, l: LSUP}}, {pitch: -3, leg: {r: {flex: -9, knee: 144}}}, {up: 1.5, hold: 2, down: 1.4, on: 0.15})},
  calfStretch: {cam: [-1, 0.12, 0.25], hands: flat, stretch: CALF('r'), props: [wallFront(0.95)], ...go({...STAND, pel: [0, 0.7, 0.205], pitch: 17, leg: {r: {at: [-0.1, -0.24]}, l: {at: [0.1, 0.36]}}, arm: {r: {...wallHand, to: [-0.18, 1.22, 0.9]}, l: {...mir(wallHand), to: [0.18, 1.22, 0.9]}}}, {pel: [0, 0.665, 0.25], pitch: 15}, {up: 1.6, hold: 2, down: 1.4, on: 0.15})},
  doorway: {cam: [0.45, 0.14, 1], hands: {r: 'flat'}, stretch: PEC('r'), props: [{k: 'box', s: [0.06, 2, 0.12], at: [-0.475, 0.98, 0.02], c: 'wood'}], ...go({...STAND, pel: [0, 0.79, -0.1], leg: {r: {at: [-0.1, 0.16]}, l: {at: [0.1, -0.22], pit: 6}}, arm: {r: {to: [-0.42, 1.46, 0.035], fing: [0, 1, 0], palm: [-0.2, 0, 1], pole: [-0.6, -1, -0.15]}, l: hang}}, {pel: [0, 0.77, 0.07], twist: 8, leg: {l: {pit: 22}}}, {up: 1.5, hold: 2, down: 1.4, on: 0.1})},
  crossArm: {cam: [-0.6, 0.14, 1], close: [0, 1.15, 0.05, 1.25], stretch: ['deltoid:r', 'infraspinatus:r', 'teres_minor:r'], ...go({...STAND, arm: {r: {to: [0.12, 1.3, 0.42], sp: 'b', fing: [0.9, 0, 0.3], palm: [0, 0, -1], pole: [-0.6, -0.5, 0.6]}, l: {to: [0.02, 1.26, 0.38], sp: 'b', fing: [-0.9, 0.6, 0], palm: [0, 0, -1], pole: [0.7, -1, 0.2]}}}, {arm: {r: {to: [0.3, 1.31, 0.23]}, l: {to: [0.06, 1.27, 0.26]}}}, {up: 1.4, hold: 2, down: 1.3, on: 0.15})},
  overheadBand: {cam: [-0.7, 0.12, 1], hands: fists, hot: ['trapezius', 'serratus_anterior', 'deltoid'], props: [{k: 'band', a: 'hr', b: 'hl'}], ...go({...STAND, arm: both({flex: 16, out: 0, elbow: 15, pron: 160})}, {gir: both([0, 0.015, 0]), arm: both({flex: 166, out: 12})}, {up: 1.7, hold: 0.7, down: 1.8})},
  curl: {cam: [-0.85, 0.12, 0.85], hands: fists, hot: ['biceps_brachii', 'brachialis'], props: dbs, ...go({...STAND, arm: both({flex: 0, out: -6, elbow: 16, pron: 4})}, {arm: both({flex: 4, elbow: 132})}, {up: 1.2, hold: 0.4, down: 2})},
  // ── 앉아서
  neckMove: {...seated, cam: [-0.25, 0.1, 1], close: [0, 1.1, 0.03, 0.82], stretch: ['sternocleidomastoid', 'trapezius', 'splenius_capitis'], length: 8, best: 0.9, keys: [[0, {...SIT, on: 0.1}], [0.9, {...SIT, look: -55, on: 0.9}], [1.3, {...SIT, look: -55, on: 0.9}], [2.8, {...SIT, look: 55, on: 0.9}], [3.2, {...SIT, look: 55, on: 0.9}], [4.1, {...SIT, on: 0.1}], [5, {...SIT, tilt: 32, on: 0.9}], [5.4, {...SIT, tilt: 32, on: 0.9}], [6.6, {...SIT, tilt: -32, on: 0.9}], [7, {...SIT, tilt: -32, on: 0.9}], [7.8, {...SIT, on: 0.1}], [8, {...SIT, on: 0.1}]]},
  turnSit: {cam: [-0.35, 0.2, 1], props: chair(), hot: ['external_oblique', 'internal_oblique', 'multifidus'], ...alt({...SIT, arm: {r: {to: [-0.06, 1.2, 0.2], sp: 'b', fing: [1, 0.2, 0.1], palm: [0, 0, -1], pole: [-1, -0.3, 0]}, l: {to: [0.06, 1.16, 0.22], sp: 'b', fing: [-1, 0.2, 0.1], palm: [0, 0, -1], pole: [1, -0.3, 0]}}}, {twist: -44, look: -12}, {up: 1.3, hold: 0.8, down: 1.2})},
  neckSide: {...seated, cam: [0.4, 0.14, -1], stretch: ['trapezius:l', 'sternocleidomastoid:l', 'levator_scapulae:l', 'splenius_capitis:l'], ...go({...SIT, arm: {r: SIT.arm.r, l: SITBAR}}, {tilt: 34, gir: {l: [0, -0.01, 0]}}, {up: 1.5, hold: 2.2, down: 1.5, on: 0.1})},
  neckBack: {...seated, cam: [0.75, 0.14, 0.75], stretch: ['levator_scapulae:l', 'trapezius:l', 'splenius_capitis:l', 'splenius_cervicis:l', 'semispinalis:l'], ...go({...SIT, arm: {r: SIT.arm.r, l: SITBAR}}, {look: -42, neck: 30, gir: {l: [0, -0.014, 0]}}, {up: 1.7, hold: 2.2, down: 1.5, on: 0.1})},
  neckPress: {...seated, cam: [-1, 0.14, 0.2], close: [0, 1.06, 0.03, 0.98], hands: flat, hot: ['suboccipitals', 'splenius_capitis', 'semispinalis', 'trapezius'], length: 5.2, best: 1.8, keys: (() => {
    const H = (x) => ({to: [x * 0.07, 1.5, -0.115], sp: 'h', fing: [-x, 0.35, 0], palm: [0, 0, 1], pole: [x, 0, 0.35]}), A = {...SIT, neck: 16, arm: {r: H(-1), l: H(1)}};
    return [[0, {...A, on: 0}], [0.9, {...A, neck: 15, on: 1}], [2.9, {...A, neck: 15, on: 1}], [3.5, {...A, on: 0}], [4.4, {...A, neck: 26, on: 0}], [5.2, {...A, on: 0}]];
  })()},
  sideBend: {cam: [-0.2, 0.14, 1], props: chair(), stretch: ['external_oblique:r', 'internal_oblique:r', 'latissimus_dorsi:r', 'quadratus_lumborum:r'], ...go({...SIT, arm: {r: {flex: 6, out: 168, elbow: 24, pron: 20}, l: SITBAR}}, {side: -26, tilt: -6, pel: [0, 0.53, 0]}, {up: 1.6, hold: 2, down: 1.5, on: 0.15})},
  deskReset: {...seated, cam: [-0.85, 0.14, 0.75], hot: [...NECKDEEP, 'trapezius', 'rhomboid_major'], length: 7.6, best: 0.9, keys: (() => {
    const A = {...SIT, tuck: -0.014, neck: -4, on: 0}, g = (y, z) => ({...SIT, gir: both([0, y, z]), on: 0.8});
    return [[0, A], [0.8, {...SIT, tuck: 0.014, neck: 4, on: 1}], [1.5, {...SIT, tuck: 0.014, neck: 4, on: 1}], [2.1, {...SIT, on: 0.2}], [2.5, g(0.032, 0.012), 'line'], [2.9, g(0.014, -0.03), 'line'], [3.3, g(-0.012, -0.01), 'line'], [3.6, {...SIT, on: 0.1}], [4.5, {...SIT, twist: -40, look: -10, on: 0.3}], [4.9, {...SIT, twist: -40, look: -10, on: 0.3}], [6.2, {...SIT, twist: 40, look: 10, on: 0.3}], [6.6, {...SIT, twist: 40, look: 10, on: 0.3}], [7.5, A], [7.6, A]];
  })()},
};
