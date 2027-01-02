import {ABS, ADD, BACK, both, CALF, CAM, CUFF, FOUR, GLUTE, HAM, MIDBACK, NECKDEEP, ONSIDE, PEC, PRONE, QUAD, SIDEHIP, SUPINE, alt, box, go, mat, matX, mir, on, palmDown, round} from './kit.js';

const lie = {cam: CAM.lie, props: [mat(-1.0, 0.68)]}, lieLong = {cam: CAM.lie, props: [mat(-1.0, 0.95)]};
const handsOnBelly = (b) => ({r: {to: [-0.1, 0.99, 0.165 + b], sp: 'b', fing: [1, 0.05, 0.05], palm: [0, 0, -1], pole: [-1, -0.2, -0.5]}, l: {to: [0.13, 1.17, 0.165 + b * 0.25], sp: 'b', fing: [-1, 0.1, 0.05], palm: [0, 0, -1], pole: [1, -0.2, -0.5]}});
const FLATLEG = {flex: 0, knee: 0, ankle: -15};
const UPARMS = both({flex: 90, out: -4, elbow: 14, pron: 80});
const DEAD = {...SUPINE, pel: [0, 0.118, 0], leg: both({flex: 90, knee: 90, ankle: 5}), arm: UPARMS};
const thumbY = {r: {fing: [-0.5, 0.85, 0], palm: [0.85, 0.5, 0]}, l: {fing: [0.5, 0.85, 0], palm: [-0.85, 0.5, 0]}};
const Y = (z) => ({r: {to: [-0.41, 1.73, z], sp: 'b', pole: [-1, 0, -0.2], ...thumbY.r}, l: {to: [0.41, 1.73, z], sp: 'b', pole: [1, 0, -0.2], ...thumbY.l}});
const Tt = (z) => ({r: {to: [-0.655, 1.34, z], sp: 'b', pole: [0, -1, -0.3], fing: [-1, 0, 0], palm: [0, 1, 0]}, l: {to: [0.655, 1.34, z], sp: 'b', pole: [0, -1, -0.3], fing: [1, 0, 0], palm: [0, 1, 0]}});
const squeeze = both([-0.012, -0.006, -0.022]);
const PLANK = {pel: [0, 0.25, 0], pitch: 80, neck: -6, leg: {r: {at: [-0.09, -0.888], pit: 80, pole: [0, -1, 0.1]}, l: {at: [0.09, -0.888], pit: 80, pole: [0, -1, 0.1]}}, arm: both({flex: 80, out: -6, elbow: 99, pron: 80})};
const KNEEL = {r: {at: [-0.09, 0.05, -0.06], pole: [0, 0, 1], ank: -60}, l: {at: [0.09, 0.05, -0.06], pole: [0, 0, 1], ank: -60}};
const kick = (f) => ({leg: {l: {flex: f, knee: 0, ankle: 10}}});
const turnArm = (p) => ({...ONSIDE, pel: [0, 0.235, 0], roll: 82, leg: {r: {flex: 8, knee: 10}, l: {at: [0.42, 0.06, 0.28], pole: [0.1, 1, 0.3], ank: 10}}, arm: {r: {flex: 168, out: 6, elbow: 16, pron: p}, l: {to: [-0.38, 0.05, 0.34], fing: [-1, 0, 0.3], palm: [0, -1, 0], pole: [0, 1, 0.2]}}});

const CAT = {...FOUR, leg: {r: {at: [-0.085, 0.06, -0.41], pole: [0, 0, 1], ank: -40}, l: {at: [0.085, 0.06, -0.41], pole: [0, 0, 1], ank: -40}}};
const dead = alt(DEAD, {arm: {r: {flex: 168}}, leg: {l: {flex: 10, knee: 6}}}, {up: 1.5, hold: 0.5, down: 1.3, on: 0.5});
const dog = alt({...FOUR}, {arm: {r: {to: [-0.19, 0.57, 0.97], fing: [0, 0, 1], palm: [1, 0, 0], pole: [0, -1, 0]}}, leg: {l: {flex: 2, knee: 3, ankle: 0}}}, {up: 1.3, hold: 0.9, down: 1.3});

export default {
  breathe: {...lie, close: [0, 0.22, -0.22, 0.98], cam: [-1, 0.34, 0.22], hands: both('flat'), stretch: ABS, ...go({...SUPINE, arm: handsOnBelly(0)}, {breath: 0.055, arm: handsOnBelly(0.05)}, {up: 1.8, hold: 0.3, down: 2.6, on: 0})},
  pelvicTilt: {...lie, hot: [...ABS, ...GLUTE()], ...go({...SUPINE, pitch: -84, spine: -8}, {pitch: -101, spine: 11, pel: [0, 0.126, 0.012]}, {up: 1.2, hold: 1.2, down: 1.4})},
  bridge: {...lie, hot: [...GLUTE(), ...HAM()], ...go(SUPINE, {pel: [0, 0.34, -0.03], pitch: -117, neck: 25, arm: both({flex: -31})})},
  kneeHug: {...lieLong, stretch: [...GLUTE('r'), ...BACK], ...go({...SUPINE, chest: 4, neck: 2, gir: both([0, 0, 0.035]), leg: {r: {flex: 126, knee: 130}, l: FLATLEG}, arm: {r: {to: [-0.14, 0.39, 0.04], sp: 'legr2', pole: [-1, -0.3, 0]}, l: {to: [-0.045, 0.41, 0.05], sp: 'legr2', pole: [1, -0.3, 0]}}}, {leg: {r: {flex: 142, knee: 140}}}, {up: 1.6, hold: 1.6, down: 1.4, on: 0.1})},
  deadbug: {...lieLong, hot: ABS, ...dead},
  hamTowel: {...lie, cam: [-1, 0.22, 0.25], hands: both('fist'), stretch: HAM('r'), props: [mat(-1.0, 0.68), {k: 'towel', a: 'hr', b: {p: 'fr', d: [-0.03, 0, 0]}}, {k: 'towel', a: 'hl', b: {p: 'fr', d: [0.03, 0, 0]}}],
    ...go({...SUPINE, leg: {r: {flex: 48, knee: 22, ankle: 5}, l: {at: [0.1, 0.42]}}, arm: {r: {to: [-0.12, 1.1, 0.33], sp: 'b', fing: [0.2, -1, 0.5], palm: [1, 0, 0], pole: [-1, -0.5, -1], grip: 1}, l: {to: [0.08, 1.1, 0.33], sp: 'b', fing: [-0.2, -1, 0.5], palm: [-1, 0, 0], pole: [1, -0.5, -1], grip: 1}}}, {leg: {r: {flex: 84, knee: 12}}, arm: {r: {to: [-0.12, 1.16, 0.37]}, l: {to: [0.08, 1.16, 0.37]}}}, {up: 1.6, hold: 1.6, down: 1.4, on: 0.1})},
  figureFour: {...lie, cam: [-0.9, 0.3, -0.35], stretch: [...GLUTE('r'), 'piriformis:r'],
    ...go({...SUPINE, chest: 4, neck: 2, gir: both([0, 0, 0.035]), leg: {l: {flex: 92, knee: 92}, r: {at: [0.06, 0.47, 0.1], sp: 'legl1', pole: [-1, 0.5, 0.1], ank: 5}}, arm: {r: {to: [0.03, 0.66, -0.07], sp: 'legl1', pole: [-1, 0, -0.5]}, l: {to: [0.15, 0.66, -0.07], sp: 'legl1', pole: [1, 0, -0.5]}}}, {leg: {l: {flex: 114, knee: 98}}}, {up: 1.6, hold: 1.6, down: 1.4, on: 0.1})},
  angelLying: {cam: [-0.8, 0.5, 0.55], stretch: PEC(), hot: MIDBACK(), props: [mat(-1.15, 0.68), {k: 'roll', r: 0.05, a: [-0.28, 0.045, -0.44], b: [0.28, 0.045, -0.44]}, box(0.34, 0.05, 0.24, 0, -0.84, 'cushion')],
    ...go({...SUPINE, pitch: -93, spine: -2, chest: -10, neck: 27, arm: both({flex: -4, out: 24, elbow: 14, pron: 10})}, {arm: both({flex: -8, out: 156, elbow: 20})}, {up: 2.2, hold: 0.5, down: 2.2})},
  chinTuckLying: {...lie, close: [0, 0.2, -0.62, 0.72], cam: [-1, 0.2, 0.12], hot: NECKDEEP, ...go({...SUPINE, neck: -3}, {neck: 7, tuck: 0.014}, {up: 1, hold: 1.4, down: 1.2, on: 0.1})},
  punch: {...lie, hands: both('fist'), hot: ['serratus_anterior', 'pectoralis_minor'], ...go({...SUPINE, arm: UPARMS}, {gir: both([-0.008, 0, 0.05])}, {up: 1, hold: 1, down: 1.2})},
  bench: {...lie, cam: [-0.9, 0.3, 0.6], hands: both('fist'), hot: [...PEC(), 'triceps_brachii', 'deltoid'], props: [box(0.34, 0.42, 1.05, 0, -0.36), {k: 'db', h: 'r'}, {k: 'db', h: 'l'}],
    ...go({...SUPINE, pel: [0, 0.535, 0], pitch: -90, leg: {r: {at: [-0.2, 0.42]}, l: {at: [0.2, 0.42]}}, arm: {r: {to: [-0.33, 1.2, 0.16], sp: 'b', grip: 1, fing: [0, 0, 1], palm: [0, -1, 0], pole: [-1, -0.9, -1]}, l: {to: [0.33, 1.2, 0.16], sp: 'b', grip: 1, fing: [0, 0, 1], palm: [0, -1, 0], pole: [1, -0.9, -1]}}}, {arm: {r: {to: [-0.19, 1.29, 0.57]}, l: {to: [0.19, 1.29, 0.57]}}}, {up: 1.2, hold: 0.4, down: 2})},
  triceps: {...lie, hands: both('fist'), hot: ['triceps_brachii'], props: [mat(-1.0, 0.68), {k: 'db', h: 'r'}, {k: 'db', h: 'l'}], ...go({...SUPINE, arm: both({flex: 96, out: -6, elbow: 16, pron: 80})}, {arm: both({elbow: 112})}, {up: 1.8, hold: 0.3, down: 1.4})},
  legCurlBand: {cam: CAM.lie, hands: both('flat'), hot: HAM(), props: [mat(-0.95, 0.95), {k: 'band', a: 'ar', b: [-0.1, 0.06, -1.5]}, {k: 'band', a: 'al', b: [0.1, 0.06, -1.5]}], also: [[0, 0.1, -1.25]],
    ...go({...PRONE, neck: 2, leg: both({flex: 0, knee: 8, ankle: -35}), arm: {r: palmDown(-0.02, 0.66, {to: [0.02, 0.035, 0.68], fing: [1, 0, 0.2], pole: [-1, 0, 0.3]}), l: palmDown(0, 0, {to: [-0.02, 0.05, 0.72], fing: [-1, 0, 0.2], pole: [1, 0, 0.3]})}}, {leg: both({knee: 98, ankle: 0})}, {up: 1.4, hold: 0.5, down: 2})},
  proneY: {cam: [-0.9, 0.42, 0.5], hands: both('flat'), hot: ['trapezius', 'deltoid'], props: [mat(-0.95, 1.25)], ...go({...PRONE, arm: Y(0.06)}, {gir: squeeze, arm: Y(-0.11)}, {up: 1.1, hold: 1.2, down: 1.4})},
  proneT: {cam: [-0.9, 0.42, 0.5], hands: both('flat'), hot: [...MIDBACK(), 'deltoid', ...CUFF()], props: [mat(-0.95, 1.0)], ...go({...PRONE, arm: Tt(0.06)}, {gir: squeeze, arm: Tt(-0.11)}, {up: 1.1, hold: 1.2, down: 1.4})},
  plank: {cam: [-1, 0.2, 0.3], hands: both('fist'), hot: [...ABS, 'serratus_anterior', ...GLUTE()], props: [mat(-1.0, 1.0)], ...go(on(PLANK, {pel: [0, 0.17, 0.02], pitch: 76, arm: both({flex: 77})}), {pel: [0, 0.25, 0], pitch: 80, arm: both({flex: 80})}, {up: 1.1, hold: 2.6, down: 1.1})},
  sidePlank: {cam: [0.1, 0.22, 1], hands: both('fist'), hot: ['external_oblique:r', 'internal_oblique:r', 'quadratus_lumborum:r', 'gluteus_medius:r'], props: [matX(-1.0, 0.75)],
    ...go({...ONSIDE, pel: [0, 0.18, 0], roll: 60, side: -5, leg: {r: {at: [0.4, 0.06, -0.37], pole: [1, 0, 0.35], ank: -30}, l: {at: [0.4, 0.15, -0.37], pole: [1, 0, 0.35], ank: -30}}, arm: {r: {flex: 0, out: 58, elbow: 100, pron: 80}, l: {flex: 0, out: -6, elbow: 20}}}, {pel: [-0.01, 0.24, 0], roll: 67, side: 0, arm: {r: {out: 68}}}, {up: 1.1, hold: 2.2, down: 1.2})},
  clam: {cam: [0.15, 0.3, 1], hot: [...SIDEHIP('l'), ...GLUTE('l')], props: [matX(-1.05, 0.8), {k: 'loop', a: 'kr', b: 'kl', off: [0.05, 0, 0.04]}].slice(0, 1),
    ...go({...ONSIDE, leg: {r: {at: [0.59, 0.05, 0.055], pole: [0.3, 0, 1], ank: 0}, l: {at: [0.59, 0.145, 0.055], pole: [0.3, 0.02, 1], ank: 0}}}, {leg: {l: {pole: [0.3, 1.0, 0.75]}}}, {up: 1.2, hold: 1, down: 1.4})},
  hydrant: {cam: [-0.75, 0.25, -0.75], hands: both('flat'), hot: [...SIDEHIP('r'), ...GLUTE('r')], props: [mat(-0.75, 0.85)], ...go(FOUR, {leg: {r: {abd: 50}}}, {up: 1.4, hold: 0.7, down: 1.6})},
  sideKick: {cam: [0.75, 0.6, 0.8], hot: [...SIDEHIP('l'), 'rectus_femoris:l'], props: [matX()], ...go({...ONSIDE, leg: {r: {flex: 42, knee: 85}, l: {flex: 0, abd: 2, knee: 0, ankle: 10}}}, {leg: {l: {flex: 68, abd: 3}}}, {up: 1.5, hold: 0.7, down: 1.6})},
  lat: {cam: [-0.35, 0.3, -1], stretch: ['latissimus_dorsi:r', 'teres_major:r'], props: [matX(-1.3, 0.95), {k: 'roll', r: 0.06, a: [-0.41, 0.06, -0.26], b: [-0.41, 0.06, 0.26]}], ...round([turnArm(0), turnArm(90), turnArm(175), turnArm(90)], 5, 0)},
  child: {cam: [-1, 0.28, 0.25], hands: both('flat'), stretch: ['latissimus_dorsi', ...BACK, ...GLUTE()], props: [mat(-0.55, 1.35)],
    ...go({pel: [0, 0.4, 0.17], pitch: 84, neck: -4, spine: 2, leg: KNEEL, arm: {r: palmDown(-0.2, 1.0, {pole: [-1, 0.2, 0]}), l: palmDown(0.2, 1.0, {pole: [1, 0.2, 0]})}}, {pel: [0, 0.265, -0.01], pitch: 92, spine: 8, chest: 6, neck: -2}, {up: 1.8, hold: 1.8, down: 1.6, on: 0.1})},
  catCow: {cam: [-1, 0.16, 0.25], hands: both('flat'), hot: ABS, stretch: BACK, props: [mat(-0.75, 0.85)], length: 5, best: 1.25,
    keys: [[0, {...CAT, on: 0.1}], [1.3, {...on(CAT, {pel: [0, 0.49, -0.02], pitch: 66, spine: 22, chest: 30, neck: 22}), on: 1}], [1.9, {...on(CAT, {pel: [0, 0.49, -0.02], pitch: 66, spine: 22, chest: 30, neck: 22}), on: 1}], [3.4, {...on(CAT, {pitch: 97, spine: -14, chest: -12, neck: -34}), on: 0}], [4, {...on(CAT, {pitch: 97, spine: -14, chest: -12, neck: -34}), on: 0}], [5, {...CAT, on: 0.1}]]},
  birdDog: {cam: [-1, 0.22, 0.4], hands: both('flat'), hot: [...GLUTE(), ...BACK, 'deltoid'], props: [mat(-1.05, 1.1)], ...dog},
};
