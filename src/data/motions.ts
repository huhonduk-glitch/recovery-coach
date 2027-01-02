import type { Limb, Motion, Pose } from '@/features/motion/figure';

/**
 * 운동마다 보여 줄 움직이는 사람 그림. 좌표와 각도 읽는 법은 features/motion/figure.ts.
 * 글 설명에 맞춰 만든 예시 그림이다. ⚠️ 전문가 검수 전이다.
 */
const DOWN: Limb = [176, 172];
const LEG: Limb = [100, 131, 1];
const FLOOR: Limb = [92, 90]; // 누워서 바닥에 둔 팔

/** 옆모습: 똑바로 서기 */
const stand: Pose = {
  hip: [100, 77.5],
  trunk: 0,
  armN: DOWN,
  armF: DOWN,
  legN: LEG,
  legF: [102, 131, 1],
};
/** 옆모습: 의자에 앉기 */
const sit: Pose = {
  hip: [92, 103],
  trunk: 0,
  armN: [165, 110],
  armF: [165, 110],
  legN: [118, 131, 1],
  legF: [121, 131, 1],
};
/** 누워서 무릎 세우기 (머리 왼쪽) */
const supine: Pose = {
  hip: [108, 126],
  trunk: 270,
  armN: FLOOR,
  armF: FLOOR,
  legN: [140, 131, 1],
  legF: [143, 131, 1],
};
/** 다리 펴고 앉기 */
const longSit: Pose = {
  hip: [66, 126],
  trunk: -14,
  armN: [46, 131, -1],
  armF: [44, 131, -1],
  legN: [90, 90],
  legF: [90, 90],
  footN: 10,
  footF: 10,
};
/** 네발 */
const crawl: Pose = {
  hip: [78, 102],
  trunk: 86,
  head: 80,
  armN: [112, 131, -1],
  armF: [115, 131, -1],
  legN: [180, 270],
  legF: [180, 270],
  footN: 270,
  footF: 270,
};
/** 엎드리기 (머리 오른쪽) */
const prone: Pose = {
  hip: [96, 126],
  trunk: 90,
  head: 92,
  armN: [90, 90],
  armF: [90, 90],
  legN: [270, 270],
  legF: [270, 270],
  footN: 250,
  footF: 250,
};
/** 앞모습: 서기 */
const face: Pose = {
  hip: [100, 77.5],
  trunk: 0,
  armN: [172, 176],
  armF: [-172, -176],
  legN: [108, 131, 1],
  legF: [92, 131, -1],
};
/** 앞모습: 의자에 앉기. 허벅지는 이쪽을 향해 짧게 보인다 */
const faceSit: Pose = {
  hip: [100, 105],
  trunk: 0,
  armN: [165, 200],
  armF: [-165, -200],
  legN: [110, 113, 110, 131],
  legF: [90, 113, 90, 131],
};

/** 앞모습에서 두 팔을 똑같이 */
const arms = (a: number, b: number) => ({ armN: [a, b], armF: [-a, -b] });
/** 앞모습에서 두 손을 몸 앞에 모으기 */
const hands = (y: number, x = 4, elbow = 62) => ({
  armN: [113, elbow, 100 + x, y],
  armF: [87, elbow, 100 - x, y],
});

const squatDown: Pose = {
  ...stand,
  hip: [82, 103],
  trunk: 34,
  head: 14,
  armN: [95, 92],
  armF: [95, 92],
};
const hingeDown: Pose = { ...stand, hip: [86, 81], trunk: 72, armN: [180, 180], armF: [180, 180] };
const lungeDown: Pose = {
  ...stand,
  hip: [92, 103],
  trunk: 4,
  legN: [118, 131, 1],
  legF: [62, 127, 1],
  footF: 140,
};
const plankPose: Pose = {
  hip: [93, 117],
  trunk: 81,
  armN: [180, 90],
  armF: [180, 90],
  legN: [40, 127, 1],
  legF: [41, 127, 1],
  footN: 165,
  footF: 165,
};
const wallHand: Limb = [133, 52, -1];

/** 첫 자세만 조금 바꾼다 */
const startWith = (change: Partial<Pose>, [a, ...rest]: [Pose, ...Pose[]]): Pose[] => [
  { ...a, ...change },
  ...rest,
];
const still = (pose: Pose, change: Partial<Pose>): Pose[] => [pose, { ...pose, ...change }];
const side = (hot: Motion['hot'], poses: Pose[], more: Partial<Motion> = {}): Motion => ({
  view: 'side',
  hot,
  poses,
  ...more,
});
const front = (hot: Motion['hot'], poses: Pose[], more: Partial<Motion> = {}): Motion => ({
  view: 'front',
  hot,
  poses,
  ...more,
});

const gait = (
  lean: number,
  lift: number,
  swing: number,
  more: Partial<Motion> = {},
  armsFixed?: Partial<Pose>,
): Motion => {
  const step = (a: Limb, b: Limb, up: number, arm: number): Pose => ({
    hip: [100, 79 - up],
    trunk: lean,
    legN: a,
    legF: b,
    footN: (a[1] ?? 0) - 82,
    footF: (b[1] ?? 0) - 82,
    armN: [180 + arm, 180 + arm - lift],
    armF: [180 - arm, 180 - arm - lift],
    ...armsFixed,
  });
  const fwd: Limb = [180 - swing, 180 - swing * 0.7];
  const back: Limb = [180 + swing * 0.9, 180 + swing * 1.5];
  const pass: Limb = [180 - swing * 0.6, 180 + swing * 1.6];
  return side(
    'calf',
    [
      step(fwd, back, 0, swing),
      step([180, 182], pass, 1.5, 0),
      step(back, fwd, 0, -swing),
      step(pass, [180, 182], 1.5, 0),
    ],
    { cycle: true, hold: [0, 0, 0, 0], move: lift > 30 ? 0.2 : 0.38, ...more },
  );
};

const M = {
  // ───── 앉고 숙이고 내딛기 ─────
  boxSquat: side('thigh', [stand, { ...squatDown, hip: [78, 102] }], { props: [['chair', 72]] }),
  goblet: side(
    'thigh',
    [
      { ...stand, armN: [150, 30], armF: [150, 30] },
      { ...squatDown, hip: [84, 106], trunk: 26, armN: [140, 30], armF: [140, 30] },
    ],
    { held: 'dumbbell' },
  ),
  wallSquat: side(
    'thigh',
    [
      { ...stand, hip: [78, 81], legN: [98, 131, 1], legF: [100, 131, 1] },
      { ...stand, hip: [78, 92], legN: [98, 131, 1], legF: [100, 131, 1] },
    ],
    { props: [['wall', 62]], hold: [0.5, 2.5] },
  ),
  miniSquat: side(
    'thigh',
    [
      { ...stand, armN: wallHand, legF: [176, 250], footF: 190 },
      { ...stand, hip: [94, 86], trunk: 12, armN: wallHand, legF: [170, 250], footF: 190 },
    ],
    { props: [['wall', 136]] },
  ),
  hinge: side('ham', [stand, hingeDown], {}),
  stickHinge: side(
    'ham',
    [
      { ...stand, armN: [205, 200], armF: [205, 200] },
      { ...hingeDown, trunk: 62, armN: [265, 262], armF: [265, 262] },
    ],
    { held: 'backStick' },
  ),
  deadlift: side('ham', [{ ...stand, armN: [172, 172], armF: [172, 172] }, hingeDown], {
    held: 'dumbbell',
  }),
  lunge: side('thigh', startWith({ legN: [104, 131, 1], legF: [98, 131, 1] }, [stand, lungeDown]), {
    move: 1.2,
  }),
  split: side('thigh', [
    { ...lungeDown, hip: [92, 86], legN: [114, 131, 1], legF: [66, 126, 1] },
    { ...lungeDown, legN: [114, 131, 1], legF: [66, 126, 1] },
  ]),
  bulgarian: side(
    'thigh',
    [
      { ...stand, hip: [96, 80], trunk: 8, legN: [108, 131, 1], legF: [60, 107, 1], footF: 265 },
      { ...stand, hip: [88, 103], trunk: 16, legN: [108, 131, 1], legF: [60, 107, 1], footF: 265 },
    ],
    { props: [['box', 36, 68, 112]] },
  ),
  stepUp: side(
    'thigh',
    [
      { ...stand, hip: [98, 79], trunk: 10, legN: [126, 115, 1], legF: [96, 131, 1] },
      { ...stand, hip: [126, 61.5], legN: [126, 115, 1], legF: [129, 115, 1] },
    ],
    { props: [['box', 112, 152, 119]], move: 1.3 },
  ),
  legCurlBand: side(
    'ham',
    [prone, { ...prone, legN: [270, 345], legF: [270, 345], footN: 240, footF: 240 }],
    { held: ['ankleCable', 20, 128], props: [['mat', 30, 180]] },
  ),
  // ───── 종아리와 발목 ─────
  calfRaise: side(
    'calf',
    [
      { ...stand, armN: wallHand },
      {
        ...stand,
        hip: [103, 69],
        armN: [133, 46, -1],
        legN: [103, 123, 1],
        legF: [105, 123, 1],
        footN: 138,
        footF: 138,
      },
    ],
    { props: [['wall', 136]], hold: [0.4, 1] },
  ),
  calfRaiseOne: side(
    'calf',
    [
      { ...stand, armN: wallHand, legF: [172, 250], footF: 190 },
      {
        ...stand,
        hip: [103, 69],
        armN: [133, 46, -1],
        legN: [103, 123, 1],
        footN: 138,
        legF: [172, 250],
        footF: 190,
      },
    ],
    { props: [['wall', 136]], hold: [0.4, 1] },
  ),
  calfStretch: side(
    'calf',
    [
      {
        ...stand,
        hip: [90, 83],
        trunk: 14,
        armN: [133, 54, -1],
        armF: [133, 52, -1],
        legN: [66, 131, 1],
        legF: [108, 131, 1],
      },
      {
        ...stand,
        hip: [96, 88],
        trunk: 14,
        armN: [133, 58, -1],
        armF: [133, 56, -1],
        legN: [66, 131, 1],
        legF: [108, 131, 1],
      },
    ],
    { props: [['wall', 136]], hold: [0.5, 3] },
  ),
  towelCalf: side(
    'calf',
    still(
      { ...longSit, trunk: 4, armN: [88, 100], armF: [88, 100], footN: 25 },
      { trunk: -6, armN: [100, 80], armF: [100, 80], footN: -8 },
    ),
    { held: 'towelFoot', hold: [0.4, 2.5], props: [['mat', 30, 150]] },
  ),
  ankleWrite: side(
    'shin',
    [
      { ...longSit, footN: 0 },
      { ...longSit, footN: 55 },
      { ...longSit, footN: 30 },
    ],
    { hold: [0.1, 0.1, 0.1], move: 0.6, props: [['mat', 30, 150]] },
  ),
  ankleBand: side('calf', still({ ...longSit, footN: 5 }, { footN: 52 }), {
    held: ['ankleCable', 84, 104],
    props: [['mat', 30, 150]],
  }),
  // ───── 균형 ─────
  oneLeg: side(
    'glute',
    [
      { ...stand, legN: [170, 200], footN: 120 },
      { ...stand, legN: [92, 180] },
    ],
    { hold: [0.3, 3] },
  ),
  reach: side(
    'glute',
    [
      { ...stand, legN: [102, 128, 1] },
      { ...stand, hip: [96, 82], trunk: 8, legN: [136, 130, 1], footN: 100 },
      { ...stand, legN: [102, 128, 1] },
      { ...stand, hip: [103, 82], trunk: 16, legN: [68, 130, 1], footN: 110 },
    ],
    { cycle: true, hold: [0.1, 0.5, 0.1, 0.5], move: 0.8 },
  ),
  // ───── 밀기 · 당기기 ─────
  pushup: side('chest', [
    {
      hip: [95.5, 109],
      trunk: 71,
      armN: [130, 131, -1],
      armF: [132, 131, -1],
      legN: [44, 127, 1],
      legF: [45, 127, 1],
      footN: 165,
      footF: 165,
    },
    {
      hip: [97, 120],
      trunk: 83,
      armN: [130, 131, -1],
      armF: [132, 131, -1],
      legN: [44, 127, 1],
      legF: [45, 127, 1],
      footN: 165,
      footF: 165,
    },
  ]),
  incline: side(
    'chest',
    [
      {
        hip: [86, 88],
        trunk: 44,
        armN: [136, 88, -1],
        armF: [138, 88, -1],
        legN: [48, 127, 1],
        legF: [49, 127, 1],
        footN: 140,
        footF: 140,
      },
      {
        hip: [93, 96.5],
        trunk: 56,
        armN: [136, 88, -1],
        armF: [138, 88, -1],
        legN: [48, 127, 1],
        legF: [49, 127, 1],
        footN: 140,
        footF: 140,
      },
    ],
    { props: [['box', 128, 164, 92]] },
  ),
  pushPlus: side(
    'shoulder',
    [
      {
        hip: [93, 96.5],
        trunk: 56,
        armN: [136, 88, -1],
        armF: [138, 88, -1],
        legN: [48, 127, 1],
        legF: [49, 127, 1],
        footN: 140,
        footF: 140,
      },
      {
        hip: [86, 88],
        trunk: 44,
        armN: [136, 88, -1],
        armF: [138, 88, -1],
        legN: [48, 127, 1],
        legF: [49, 127, 1],
        footN: 140,
        footF: 140,
      },
      {
        hip: [86, 88],
        trunk: 44,
        shoulder: [-3, -3],
        curve: 2.5,
        armN: [136, 88, -1],
        armF: [138, 88, -1],
        legN: [48, 127, 1],
        legF: [49, 127, 1],
        footN: 140,
        footF: 140,
      },
    ],
    { props: [['box', 128, 164, 92]], hold: [0.2, 0.2, 1] },
  ),
  wallHold: side(
    'shoulder',
    still(
      {
        hip: [88, 80],
        trunk: 18,
        armN: [132, 52, -1],
        armF: [180, 178],
        legN: [70, 130, 1],
        legF: [72, 130, 1],
        footN: 105,
        footF: 105,
      },
      { curve: 0.4 },
    ),
    { props: [['wall', 136]], hold: [1.5, 1.5] },
  ),
  bench: side(
    'chest',
    [
      {
        hip: [106, 105],
        trunk: 270,
        armN: [112, 0],
        armF: [112, 0],
        legN: [130, 131, 1],
        legF: [133, 131, 1],
      },
      {
        hip: [106, 105],
        trunk: 270,
        armN: [2, 0],
        armF: [2, 0],
        legN: [130, 131, 1],
        legF: [133, 131, 1],
      },
    ],
    { held: 'dumbbell', props: [['box', 44, 112, 114]] },
  ),
  triceps: side(
    'arm',
    [
      { ...supine, armN: [0, 0], armF: [0, 0] },
      { ...supine, armN: [0, -105], armF: [0, -105] },
    ],
    { held: 'dumbbell', props: [['mat', 40, 160]] },
  ),
  punch: side(
    'shoulder',
    [
      { ...supine, armN: [0, 0], armF: [0, 0] },
      { ...supine, shoulder: [1, -5], head: 270, headShift: [0, 5], armN: [0, 0], armF: [0, 0] },
    ],
    { hold: [0.4, 1.6], props: [['mat', 40, 160]] },
  ),
  rowBand: side(
    'back',
    [
      { ...stand, armN: [98, 92], armF: [98, 92] },
      { ...stand, armN: [222, 88], armF: [222, 88] },
    ],
    { held: ['cable', 180, 62], hold: [0.3, 1] },
  ),
  rowDumbbell: side(
    'back',
    [
      {
        hip: [82, 83],
        trunk: 80,
        head: 76,
        armN: [180, 180],
        armF: [120, 112, -1],
        legN: [80, 131, 1],
        legF: [180, 270],
        footF: 270,
      },
      {
        hip: [82, 83],
        trunk: 80,
        head: 76,
        armN: [282, 184],
        armF: [120, 112, -1],
        legN: [80, 131, 1],
        legF: [180, 270],
        footF: 270,
      },
    ],
    { held: 'dumbbell', props: [['box', 52, 138, 115]], hold: [0.3, 1] },
  ),
  curl: side('arm', [stand, { ...stand, armN: [178, 20], armF: [178, 20] }], { held: 'dumbbell' }),
  chestPass: side(
    'chest',
    [
      { ...stand, armN: [205, 75], armF: [205, 75] },
      { ...stand, trunk: 4, armN: [96, 90], armF: [96, 90] },
    ],
    { held: ['cable', 22, 60], move: 0.6 },
  ),
  overhead: front(
    'shoulder',
    [
      { ...face, ...arms(118, 4) },
      { ...face, ...arms(16, -4) },
    ],
    { held: 'dumbbell' },
  ),
  pulldown: front(
    'lats',
    [
      { ...faceSit, ...arms(14, 4) },
      { ...faceSit, ...arms(150, 8) },
    ],
    { held: 'band', props: [['chair', 100]], hold: [0.3, 1] },
  ),
  pullApart: front(
    'shoulder',
    [
      { ...face, armN: [115, 54, 108, 58], armF: [85, 54, 92, 58] },
      { ...face, armN: [127, 50, 144, 53], armF: [73, 50, 56, 53] },
    ],
    { held: 'band', hold: [0.3, 1] },
  ),
  pallof: front(
    'belly',
    [
      { ...face, ...hands(58) },
      { ...face, armN: [108, 62, 102, 68], armF: [92, 62, 98, 68] },
    ],
    { held: ['cable', 24, 62], hold: [0.5, 1.5] },
  ),
  // ───── 어깨 ─────
  wallAngel: {
    view: 'front',
    hot: 'shoulder',
    poses: [
      { ...face, ...arms(104, 2) },
      { ...face, ...arms(38, 4) },
    ],
    hold: [0.4, 0.8],
    move: 1.4,
  } as Motion,
  setScapula: {
    view: 'back',
    hot: 'back',
    poses: [
      { ...face, shoulder: [0, -2] },
      { ...face, shoulder: [0, 3] },
    ],
    hold: [0.6, 2.5],
  } as Motion,
  rotateOut: front(
    'oneShoulder',
    [
      { ...face, armN: [113, 62, 101, 66] },
      { ...face, armN: [113, 62, 129, 64] },
    ],
    { held: ['cable', 24, 66] },
  ),
  rotateHold: front(
    'oneShoulder',
    still({ ...face, armN: [113, 62, 129, 63] }, { armN: [113, 62, 130, 63] }),
    { props: [['wall', 134]], hold: [1, 2] },
  ),
  pendulum: side(
    'shoulder',
    [
      {
        hip: [80, 80],
        trunk: 66,
        armN: [158, 160],
        armF: [134, 92, -1],
        legN: [84, 131, 1],
        legF: [92, 131, 1],
      },
      {
        hip: [80, 80],
        trunk: 66,
        armN: [200, 202],
        armF: [134, 92, -1],
        legN: [84, 131, 1],
        legF: [92, 131, 1],
      },
    ],
    { hold: [0, 0], move: 0.9, props: [['box', 128, 164, 96]] },
  ),
  proneY: side('back', [prone, { ...prone, armN: [70, 72], armF: [72, 74] }], {
    hold: [0.5, 2],
    props: [['mat', 30, 180]],
  }),
  proneT: {
    view: 'back',
    hot: 'back',
    above: true,
    poses: [
      { ...face, ...arms(98, 100) },
      { ...face, ...arms(86, 84) },
    ],
    hold: [0.5, 2],
  } as Motion,
  overheadBand: front(
    'shoulder',
    [
      { ...face, ...arms(158, 172) },
      { ...face, ...arms(18, 10) },
    ],
    { held: 'band', move: 1.4 },
  ),
  stickV: front(
    'lats',
    [
      { ...face, ...arms(150, 158) },
      { ...face, ...arms(36, 30) },
    ],
    { held: 'bar', move: 1.4, hold: [0.3, 1] },
  ),
  crossArm: front(
    'oneShoulder',
    [
      { ...face, armN: [118, 52, 104, 54], armF: [84, 62, 96, 66] },
      { ...face, armN: [104, 50, 86, 50], armF: [84, 64, 97, 50] },
    ],
    { hold: [0.4, 3] },
  ),
  doorway: side(
    'chest',
    [
      {
        ...stand,
        hip: [96, 77.5],
        armN: [92, 58, 92, 41],
        legN: [108, 131, 1],
        legF: [92, 131, 1],
      },
      {
        ...stand,
        hip: [106, 79],
        trunk: 4,
        armN: [92, 54, 92, 37],
        legN: [122, 131, 1],
        legF: [88, 131, 1],
      },
    ],
    { hold: [0.5, 3], props: [['wall', 84]] },
  ),
  // ───── 누워서 ─────
  bridge: side('glute', [supine, { ...supine, hip: [106, 109], trunk: 242, head: 270 }], {
    hold: [0.4, 1],
    props: [['mat', 40, 160]],
  }),
  hipThrust: side(
    'glute',
    [
      {
        ...supine,
        hip: [97, 125],
        trunk: 307,
        head: 320,
        armN: [100, 110],
        armF: [100, 110],
        legN: [132, 131, 1],
        legF: [134, 131, 1],
      },
      {
        ...supine,
        hip: [103, 105],
        trunk: 270,
        head: 285,
        armN: [100, 100],
        armF: [100, 100],
        legN: [132, 131, 1],
        legF: [134, 131, 1],
      },
    ],
    { hold: [0.3, 2], props: [['box', 36, 76, 113]] },
  ),
  pelvicTilt: side(
    'belly',
    [
      { ...supine, curve: -3 },
      { ...supine, curve: 1, hip: [107, 124.5] },
    ],
    { hold: [0.6, 2.5], props: [['mat', 40, 160]] },
  ),
  breathe: side(
    'belly',
    [
      { ...supine, belly: 0.05, armN: [70, 78], armF: [60, 96] },
      { ...supine, belly: 1, armN: [62, 76], armF: [56, 94] },
    ],
    { hold: [0.3, 0.3], move: 2.6, props: [['mat', 40, 160]] },
  ),
  kneeHug: side(
    'glute',
    [
      { ...supine, armN: [100, 112, -1], legN: [20, 110], legF: [90, 90], footF: 20 },
      { ...supine, armN: [95, 105, -1], legN: [-22, 105], legF: [90, 90], footF: 20 },
    ],
    { hold: [0.4, 3], props: [['mat', 40, 176]] },
  ),
  figureFour: side(
    'glute',
    [
      {
        ...supine,
        armN: [108, 128, -1],
        armF: [108, 128, -1],
        legF: [44, 155],
        legN: [44, 155],
        footN: 100,
      },
      {
        ...supine,
        armN: [96, 106, -1],
        armF: [96, 106, -1],
        legF: [-16, 84],
        legN: [14, 250],
        footN: 195,
      },
    ],
    { hold: [0.4, 3], props: [['mat', 40, 160]] },
  ),
  hamTowel: side(
    'ham',
    [
      { ...supine, armN: [45, 50], armF: [45, 50], legN: [42, 50], footN: -30 },
      { ...supine, armN: [30, 40], armF: [30, 40], legN: [8, 18], footN: -70 },
    ],
    { held: 'towelFoot', hold: [0.4, 3], props: [['mat', 40, 160]] },
  ),
  deadbug: side(
    'belly',
    [
      { ...supine, armN: [0, 0], armF: [0, 0], legN: [0, 90], legF: [4, 92], footN: 10, footF: 10 },
      {
        ...supine,
        armN: [0, 0],
        armF: [-68, -72],
        legN: [76, 82],
        legF: [4, 92],
        footN: 10,
        footF: 10,
      },
    ],
    { move: 1.4, props: [['mat', 24, 176]] },
  ),
  chinTuckLying: side(
    'neck',
    [
      { ...supine, head: 273 },
      { ...supine, head: 266, headShift: [-1, 1] },
    ],
    { hold: [0.6, 2.5], props: [['mat', 40, 160]] },
  ),
  rollerBack: side(
    'back',
    [
      { ...supine, hip: [110, 124], trunk: 288, head: 296, armN: [56, 100, 1], armF: [56, 100, 1] },
      {
        ...supine,
        hip: [110, 124],
        trunk: 276,
        head: 258,
        curve: 2,
        armN: [50, 110, 1],
        armF: [50, 110, 1],
      },
    ],
    {
      props: [
        ['roller', 84, 128],
        ['mat', 40, 160],
      ],
    },
  ),
  // ───── 네발 · 엎드려 · 옆으로 ─────
  plank: side('belly', still(plankPose, { curve: 0.5 }), { hold: [1.5, 1.5] }),
  sidePlank: front(
    'side',
    [
      {
        hip: [90, 126],
        trunk: 68,
        armN: [126, 131, 138, 131],
        armF: [250, 240],
        legN: [66, 130, 50, 128],
        legF: [66, 126, 50, 124],
      },
      {
        hip: [92, 115],
        trunk: 80,
        armN: [126, 130, 140, 131],
        armF: [252, 244],
        legN: [66, 129, 50, 128],
        legF: [66, 123, 50, 124],
      },
    ],
    { hold: [0.4, 3] },
  ),
  birdDog: side('glute', [crawl, { ...crawl, armF: [146, 94, -1], legN: [272, 272], footN: 265 }], {
    hold: [0.4, 2],
    props: [['mat', 40, 160]],
  }),
  catCow: side(
    'back',
    [
      { ...crawl, curve: 8, head: 135 },
      { ...crawl, curve: -5, head: 52 },
    ],
    { move: 1.8, props: [['mat', 40, 160]] },
  ),
  hydrant: {
    view: 'back',
    hot: 'glute',
    trunkScale: 0.4,
    poses: [
      {
        hip: [100, 102],
        trunk: 0,
        armN: [113, 106, 114, 126],
        armF: [87, 106, 86, 126],
        legN: [109, 129, 109, 129.5],
        legF: [91, 129, 91, 129.5],
        footN: 130,
        footF: 230,
      },
      {
        hip: [99, 102],
        trunk: 0,
        armN: [113, 106, 114, 126],
        armF: [87, 106, 86, 126],
        legN: [130, 112, 134, 120],
        legF: [91, 129, 91, 129.5],
        footN: 150,
        footF: 230,
      },
    ],
    hold: [0.4, 0.8],
    props: [['mat', 60, 150]],
  } as Motion,
  clam: front(
    'glute',
    [
      {
        hip: [92, 122],
        trunk: 88,
        head: 78,
        armN: [136, 130, 120, 132],
        armF: [118, 124, 112, 132],
        legN: [70, 130, 46, 128],
        legF: [70, 124, 46, 123],
        footN: 260,
        footF: 260,
      },
      {
        hip: [92, 122],
        trunk: 88,
        head: 78,
        armN: [136, 130, 120, 132],
        armF: [118, 124, 112, 132],
        legN: [70, 130, 46, 128],
        legF: [74, 100, 46, 122],
        footN: 260,
        footF: 260,
      },
    ],
    { hold: [0.4, 2], props: [['mat', 30, 170]] },
  ),
  sideKick: front(
    'glute',
    [
      {
        hip: [96, 122],
        trunk: 88,
        head: 74,
        armN: [140, 130, 148, 118],
        armF: [118, 124, 112, 132],
        legN: [76, 130, 62, 129],
        legF: [84, 130, 66, 136],
        footN: 250,
        footF: 250,
      },
      {
        hip: [96, 122],
        trunk: 88,
        head: 74,
        armN: [140, 130, 148, 118],
        armF: [118, 124, 112, 132],
        legN: [76, 130, 62, 129],
        legF: [76, 114, 54, 108],
        footN: 250,
        footF: 250,
      },
    ],
    { props: [['mat', 30, 170]] },
  ),
  lat: front(
    'side',
    [
      {
        hip: [86, 122],
        trunk: 84,
        head: 78,
        armN: [138, 128, 156, 126],
        armF: [112, 118, 106, 131],
        legN: [60, 128, 38, 131],
        legF: [70, 110, 62, 131],
      },
      {
        hip: [89, 122],
        trunk: 84,
        head: 78,
        armN: [141, 127, 159, 124],
        armF: [114, 118, 106, 131],
        legN: [63, 128, 41, 131],
        legF: [72, 110, 62, 131],
      },
    ],
    {
      hold: [0.3, 0.3],
      move: 1.4,
      props: [
        ['roller', 122, 131],
        ['mat', 24, 180],
      ],
    },
  ),
  angelLying: front(
    'shoulder',
    [
      {
        ...face,
        hip: [100, 84],
        ...arms(150, 156),
        legN: [112, 104, 110, 124],
        legF: [88, 104, 90, 124],
      },
      {
        ...face,
        hip: [100, 84],
        ...arms(20, 14),
        legN: [112, 104, 110, 124],
        legF: [88, 104, 90, 124],
      },
    ],
    { move: 1.8, above: true, props: [['roller', 100, 64]] },
  ),
  // ───── 늘리기 ─────
  hipFlexor: side(
    'thigh',
    [
      { ...stand, hip: [88, 101], legN: [116, 131, 1], legF: [195, 272], footF: 265 },
      { ...stand, hip: [100, 105], legN: [116, 131, 1], legF: [216, 272], footF: 265 },
    ],
    { hold: [0.5, 3], props: [['mat', 40, 150]] },
  ),
  quad: side(
    'thigh',
    still(
      { ...stand, armF: wallHand, legN: [182, 230], footN: 200, armN: [96, 78, -1] },
      { legN: [186, 342], footN: 285, armN: [92, 80, -1] },
    ),
    { hold: [0.3, 3], props: [['wall', 136]] },
  ),
  child: side(
    'back',
    startWith(
      { armN: [172, 170], armF: [172, 170], legN: [78, 129, 51, 130], legF: [78, 129, 51, 130] },
      [
        crawl,
        {
          ...crawl,
          hip: [66, 116],
          trunk: 98,
          head: 108,
          armN: [96, 90],
          armF: [96, 90],
          legN: [82, 128, 54, 130],
          legF: [82, 128, 54, 130],
          footN: 262,
          footF: 262,
        },
      ],
    ),
    { hold: [0.3, 3], props: [['mat', 30, 160]] },
  ),
  butterfly: front(
    'thigh',
    [
      {
        hip: [100, 120],
        trunk: 0,
        armN: [116, 104, 105, 126],
        armF: [84, 104, 95, 126],
        legN: [128, 112, 105, 130],
        legF: [72, 112, 95, 130],
      },
      {
        hip: [100, 120],
        trunk: 0,
        armN: [116, 104, 105, 126],
        armF: [84, 104, 95, 126],
        legN: [132, 124, 105, 130],
        legF: [68, 124, 95, 130],
      },
    ],
    { hold: [0.4, 3] },
  ),
  neckSide: front('neck', [faceSit, { ...faceSit, head: 28 }], {
    hold: [0.4, 3],
    props: [['chair', 100]],
  }),
  neckMove: front(
    'neck',
    [
      { ...faceSit, look: -1 },
      faceSit,
      { ...faceSit, look: 1 },
      faceSit,
      { ...faceSit, head: 24 },
      { ...faceSit, head: -24 },
    ],
    { hold: [0.5, 0, 0.5, 0, 0.5, 0.5], move: 0.9, props: [['chair', 100]] },
  ),
  neckBack: front(
    'neck',
    [
      faceSit,
      { ...faceSit, look: 0.9 },
      { ...faceSit, look: 0.9, head: 22, headShift: [0, 4], shoulder: [0, 1] },
    ],
    { hold: [0.3, 0.3, 3], props: [['chair', 100]] },
  ),
  neckPress: side(
    'neck',
    still({ ...sit, head: 32, armN: [103, 52, -1], armF: [103, 52, -1] }, { head: 28 }),
    { hold: [1, 3], move: 0.5, props: [['chair', 88]] },
  ),
  chinTuck: side(
    'neck',
    [
      { ...sit, headShift: [4, 0], head: 8 },
      { ...sit, headShift: [-2, 0], head: 2 },
    ],
    { hold: [0.6, 2.5], props: [['chair', 88]] },
  ),
  sideBend: front(
    'sideF',
    [
      { ...faceSit, armF: [-20, -10] },
      { ...faceSit, trunk: 24, head: 28, armF: [22, 48], armN: [165, 180] },
    ],
    { hold: [0.4, 3], props: [['chair', 100]] },
  ),
  turnSit: front(
    'belly',
    [
      { ...faceSit, ...hands(80, 4, 88), look: 0 },
      { ...faceSit, armN: [106, 84, 88, 80], armF: [80, 82, 84, 78], look: -1 },
      { ...faceSit, ...hands(80, 4, 88), look: 0 },
      { ...faceSit, armF: [94, 84, 112, 80], armN: [120, 82, 116, 78], look: 1 },
    ],
    { cycle: true, hold: [0.2, 1, 0.2, 1], props: [['chair', 100]] },
  ),
  shoulderRoll: front(
    'shoulder',
    [
      { ...face, shoulder: [0, 2] },
      { ...face, shoulder: [0, -4] },
      { ...face, look: 0.9 },
      { ...face, look: -0.9 },
    ],
    { cycle: true, hold: [0.1, 0.3, 0.4, 0.4], move: 0.7 },
  ),
  wallStand: side(
    'back',
    still(
      { ...stand, hip: [78, 77.5], legN: [82, 131, 1], legF: [84, 131, 1], headShift: [2, 0] },
      { headShift: [-2, 0] },
    ),
    { hold: [0.5, 3], props: [['wall', 62]] },
  ),
  // ───── 몸 데우기 · 걷기 · 뛰기 ─────
  worldStretch: side(
    'back',
    startWith({ armN: [168, 166] }, [
      {
        hip: [96, 106],
        trunk: 64,
        armN: [132, 131, -1],
        armF: [134, 131, -1],
        legN: [124, 131, 1],
        legF: [52, 127, 1],
        footF: 150,
      },
      {
        hip: [96, 106],
        trunk: 60,
        head: 30,
        armN: [8, 6],
        armF: [134, 131, -1],
        legN: [124, 131, 1],
        legF: [52, 127, 1],
        footF: 150,
      },
    ]),
    { move: 1.4, hold: [0.4, 1] },
  ),
  legSwing: side(
    'glute',
    [
      { ...stand, armF: [133, 50, -1], legN: [136, 144], footN: 50 },
      { ...stand, armF: [133, 50, -1], legN: [206, 222], footN: 130 },
    ],
    { hold: [0, 0], move: 0.8, props: [['wall', 136]] },
  ),
  inchworm: side(
    'belly',
    [
      {
        ...stand,
        hip: [50, 77.5],
        legN: [50, 131, 1],
        legF: [51, 131, 1],
        armN: [68, 104, -1],
        armF: [69, 104, -1],
      },
      {
        ...stand,
        hip: [44, 79],
        trunk: 150,
        legN: [50, 131, 1],
        legF: [51, 131, 1],
        armN: [72, 131, -1],
        armF: [73, 131, -1],
      },
      {
        hip: [102, 110],
        trunk: 71,
        armN: [137, 131, -1],
        armF: [138, 131, -1],
        legN: [50, 127, 1],
        legF: [51, 127, 1],
        footN: 165,
        footF: 165,
      },
    ],
    { move: 1.5, hold: [0.3, 0.1, 0.8] },
  ),
  sideLunge: front('thigh', [
    {
      ...face,
      hip: [95, 84],
      legN: [124, 131, 1],
      legF: [66, 131, -1],
      armN: [112, 70, 112, 86],
      armF: [78, 70, 78, 86],
    },
    {
      ...face,
      hip: [114, 98],
      trunk: 6,
      legN: [124, 131, 1],
      legF: [66, 131, -1],
      armN: [134, 82, 120, 90],
      armF: [106, 84, 112, 92],
    },
  ]),
  skip: side(
    'thigh',
    [
      {
        ...stand,
        hip: [100, 74],
        legN: [88, 182],
        legF: [180, 180],
        footF: 130,
        armN: [205, 110],
        armF: [150, 60],
      },
      {
        ...stand,
        hip: [100, 78],
        legN: [180, 182],
        legF: [180, 182],
        armN: [180, 90],
        armF: [180, 90],
      },
      {
        ...stand,
        hip: [100, 74],
        legN: [180, 180],
        legF: [88, 182],
        footN: 130,
        armN: [150, 60],
        armF: [205, 110],
      },
      {
        ...stand,
        hip: [100, 78],
        legN: [180, 182],
        legF: [180, 182],
        armN: [180, 90],
        armF: [180, 90],
      },
    ],
    { cycle: true, hold: [0, 0, 0, 0], move: 0.28 },
  ),
  buttKick: side(
    'ham',
    [
      {
        ...stand,
        hip: [100, 74],
        legN: [184, 322],
        footN: 250,
        legF: [180, 180],
        footF: 130,
        armN: [200, 100],
        armF: [155, 60],
      },
      {
        ...stand,
        hip: [100, 78],
        legN: [180, 184],
        legF: [180, 184],
        armN: [180, 85],
        armF: [180, 85],
      },
      {
        ...stand,
        hip: [100, 74],
        legF: [184, 322],
        footF: 250,
        legN: [180, 180],
        footN: 130,
        armN: [155, 60],
        armF: [200, 100],
      },
      {
        ...stand,
        hip: [100, 78],
        legN: [180, 184],
        legF: [180, 184],
        armN: [180, 85],
        armF: [180, 85],
      },
    ],
    { cycle: true, hold: [0, 0, 0, 0], move: 0.28 },
  ),
  walk: gait(2, 20, 24),
  run: gait(8, 88, 38, { hot: 'thigh' }),
  farmer: gait(
    0,
    0,
    20,
    { hot: 'shoulder', held: 'dumbbell', move: 0.5 },
    { armN: [178, 178], armF: [178, 178] },
  ),
  overheadWalk: gait(
    0,
    0,
    20,
    { hot: 'shoulder', held: 'dumbbell', move: 0.5 },
    { armN: [4, 0], armF: [178, 176] },
  ),
  sideStep: front(
    'glute',
    [
      {
        ...face,
        hip: [76, 86],
        ...hands(80),
        armN: [90, 74, 80, 82],
        armF: [62, 74, 72, 82],
        legN: [86, 131, 1],
        legF: [66, 131, -1],
      },
      {
        ...face,
        hip: [92, 86],
        armN: [106, 74, 96, 82],
        armF: [78, 74, 88, 82],
        legN: [118, 131, 1],
        legF: [66, 131, -1],
      },
      {
        ...face,
        hip: [116, 86],
        armN: [130, 74, 120, 82],
        armF: [102, 74, 112, 82],
        legN: [126, 131, 1],
        legF: [106, 131, -1],
      },
    ],
    { hold: [0.2, 0.1, 0.2], move: 0.7 },
  ),
  lineStep: side(
    'calf',
    [
      {
        ...stand,
        hip: [92, 79],
        legN: [92, 131, 1],
        legF: [94, 131, 1],
        armN: [190, 100],
        armF: [170, 80],
      },
      {
        ...stand,
        hip: [100, 78],
        legN: [116, 124, 1],
        legF: [94, 131, 1],
        armN: [170, 80],
        armF: [190, 100],
      },
      {
        ...stand,
        hip: [114, 79],
        legN: [116, 131, 1],
        legF: [114, 131, 1],
        armN: [190, 100],
        armF: [170, 80],
      },
    ],
    { hold: [0.05, 0, 0.05], move: 0.3, props: [['line', 100]] },
  ),
  hop: side(
    'calf',
    [
      { ...stand, hip: [97, 82], armN: [180, 110], armF: [180, 110] },
      {
        ...stand,
        hip: [100, 66],
        legN: [100, 120, 1],
        legF: [102, 120, 1],
        footN: 145,
        footF: 145,
        armN: [176, 110],
        armF: [176, 110],
      },
    ],
    { hold: [0.15, 0], move: 0.35 },
  ),
  jumpSquat: side(
    'thigh',
    [
      { ...stand, hip: [86, 98], trunk: 30, armN: [182, 182], armF: [182, 182] },
      {
        ...stand,
        hip: [101, 58],
        legN: [101, 112, 1],
        legF: [103, 112, 1],
        footN: 150,
        footF: 150,
        armN: [180, 180],
        armF: [180, 180],
      },
    ],
    { hold: [0.5, 0], move: 0.45 },
  ),
  broadJump: side(
    'thigh',
    [
      {
        ...stand,
        hip: [44, 77.5],
        legN: [46, 131, 1],
        legF: [48, 131, 1],
        armN: [40, 30],
        armF: [40, 30],
      },
      {
        ...stand,
        hip: [32, 100],
        trunk: 46,
        head: 30,
        legN: [46, 131, 1],
        legF: [48, 131, 1],
        armN: [246, 250],
        armF: [246, 250],
      },
      {
        ...stand,
        hip: [92, 66],
        trunk: 22,
        legN: [88, 110, 1],
        legF: [92, 110, 1],
        footN: 120,
        footF: 120,
        armN: [52, 44],
        armF: [52, 44],
      },
      {
        ...stand,
        hip: [142, 104],
        trunk: 40,
        head: 20,
        legN: [160, 131, 1],
        legF: [162, 131, 1],
        armN: [96, 92],
        armF: [96, 92],
      },
    ],
    { cycle: true, hold: [0.3, 0.3, 0, 1.4], move: 0.5, props: [['line', 48]] },
  ),
  dropLand: side(
    'thigh',
    [
      { ...stand, hip: [62, 58.5], legN: [62, 112, 1], legF: [64, 112, 1] },
      {
        ...stand,
        hip: [78, 60],
        legN: [90, 112, 1],
        legF: [64, 112, 1],
        armN: [140, 120],
        armF: [140, 120],
      },
      {
        ...stand,
        hip: [98, 100],
        trunk: 34,
        head: 14,
        legN: [112, 131, 1],
        legF: [114, 131, 1],
        armN: [120, 92],
        armF: [120, 92],
      },
    ],
    { cycle: true, hold: [0.6, 0, 2], move: 0.45, props: [['box', 40, 78, 116]] },
  ),
} satisfies Record<string, Motion>;

type MotionId = keyof typeof M;

/** 운동 id → 동작. 여기 없는 운동은 글로만 안내한다 */
const USE: Record<string, MotionId> = {
  'ankle-p1-01': 'ankleWrite',
  'ankle-p1-03': 'towelCalf',
  'ankle-p2-01': 'ankleBand',
  'ankle-p2-03': 'oneLeg',
  'ankle-p3-01': 'calfRaiseOne',
  'ankle-p3-02': 'reach',
  'ankle-p3-03': 'miniSquat',
  'ankle-p4-01': 'hop',
  'ankle-p4-02': 'sideStep',
  'ankle-p4-03': 'lineStep',
  'back-p1-01': 'breathe',
  'back-p1-02': 'pelvicTilt',
  'back-p1-03': 'kneeHug',
  'back-p2-01': 'deadbug',
  'back-p2-02': 'birdDog',
  'back-p2-03': 'sidePlank',
  'back-p3-01': 'hinge',
  'back-p3-02': 'boxSquat',
  'back-p3-03': 'pallof',
  'back-p4-01': 'farmer',
  'back-p4-02': 'lunge',
  'back-p4-03': 'deadlift',
  'card-01': 'walk',
  'card-02': 'run',
  'card-03': 'run',
  'card-04': 'run',
  'card-05': 'run',
  'card-06': 'walk',
  'cool-01': 'quad',
  'cool-02': 'hamTowel',
  'cool-03': 'calfStretch',
  'cool-04': 'figureFour',
  'cool-05': 'doorway',
  'cool-06': 'child',
  'cool-07': 'butterfly',
  'cool-08': 'crossArm',
  'cool-09': 'breathe',
  'cool-10': 'neckSide',
  'cool-11': 'neckBack',
  'cool-12': 'neckPress',
  'cool-13': 'angelLying',
  'cool-14': 'lat',
  'cool-15': 'sideBend',
  'warmup-01': 'shoulderRoll',
  'warmup-02': 'catCow',
  'warmup-03': 'worldStretch',
  'warmup-04': 'legSwing',
  'warmup-05': 'inchworm',
  'warmup-06': 'sideLunge',
  'warmup-07': 'skip',
  'warmup-08': 'buttKick',
  'func-01': 'boxSquat',
  'func-02': 'goblet',
  'func-03': 'stickHinge',
  'func-04': 'deadlift',
  'func-05': 'lunge',
  'func-06': 'incline',
  'func-07': 'rowBand',
  'func-08': 'pallof',
  'func-09': 'plank',
  'func-10': 'oneLeg',
  'func-11': 'hydrant',
  'func-12': 'sideKick',
  'func-13': 'stickV',
  'jump-01': 'broadJump',
  'jump-02': 'dropLand',
  'jump-03': 'hop',
  'jump-04': 'bulgarian',
  'jump-05': 'hipThrust',
  'jump-06': 'jumpSquat',
  'jump-07': 'jumpSquat',
  'knee-p2-01': 'bridge',
  'knee-p2-02': 'clam',
  'knee-p2-03': 'wallSquat',
  'knee-p3-01': 'stepUp',
  'knee-p3-02': 'split',
  'knee-p3-03': 'legCurlBand',
  'knee-p4-01': 'dropLand',
  'knee-p4-02': 'sideStep',
  'knee-p4-03': 'walk',
  'neck-p1-01': 'chinTuckLying',
  'neck-p1-02': 'neckMove',
  'neck-p1-03': 'turnSit',
  'neck-p2-01': 'pullApart',
  'neck-p2-02': 'wallAngel',
  'neck-p2-03': 'setScapula',
  'neck-p3-01': 'rowBand',
  'neck-p3-02': 'proneY',
  'neck-p3-03': 'plank',
  'neck-p4-01': 'wallStand',
  'neck-p4-02': 'overheadBand',
  'neck-p4-03': 'turnSit',
  'posture-01': 'breathe',
  'posture-02': 'chinTuck',
  'posture-03': 'rollerBack',
  'posture-04': 'pullApart',
  'posture-05': 'deadbug',
  'posture-06': 'hipFlexor',
  'posture-07': 'bridge',
  'posture-08': 'wallAngel',
  'res-01': 'bench',
  'res-02': 'pushup',
  'res-03': 'rowDumbbell',
  'res-04': 'pulldown',
  'res-05': 'overhead',
  'res-06': 'calfRaise',
  'res-07': 'curl',
  'res-08': 'triceps',
  'shoulder-p1-01': 'pendulum',
  'shoulder-p1-02': 'setScapula',
  'shoulder-p1-03': 'rotateHold',
  'shoulder-p2-01': 'rotateOut',
  'shoulder-p2-02': 'wallAngel',
  'shoulder-p2-03': 'punch',
  'shoulder-p3-01': 'proneY',
  'shoulder-p3-02': 'proneT',
  'shoulder-p3-03': 'pushPlus',
  'shoulder-p4-01': 'overheadWalk',
  'shoulder-p4-02': 'chestPass',
  'shoulder-p4-03': 'wallHold',
};

export const MOTIONS: Readonly<Record<string, Motion>> = M;
export const MOTION_OF: Readonly<Record<string, string>> = USE;
export const motionFor = (exerciseId: string): Motion | null => {
  const id = USE[exerciseId];
  return id ? M[id] : null;
};
