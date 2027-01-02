import type { ImageSourcePropType } from 'react-native';

/**
 * 3D 근육 몸으로 만든 동작 영상. 파일은 assets/clips/3d/, 만드는 법은 tools/motion3d/README.md.
 * 같은 동작은 여러 운동이 한 파일을 함께 쓴다. ⚠️ 전문가 검수 전이다.
 */
export interface Clip3d {
  video: string | { uri: string };
  poster: ImageSourcePropType;
}

export const CLIPS_3D = {
  angelLying: {
    video: require('../../assets/clips/3d/angelLying.mp4'),
    poster: require('../../assets/clips/3d/angelLying.jpg'),
  },
  ankleBand: {
    video: require('../../assets/clips/3d/ankleBand.mp4'),
    poster: require('../../assets/clips/3d/ankleBand.jpg'),
  },
  ankleWrite: {
    video: require('../../assets/clips/3d/ankleWrite.mp4'),
    poster: require('../../assets/clips/3d/ankleWrite.jpg'),
  },
  bandStep: {
    video: require('../../assets/clips/3d/bandStep.mp4'),
    poster: require('../../assets/clips/3d/bandStep.jpg'),
  },
  bench: {
    video: require('../../assets/clips/3d/bench.mp4'),
    poster: require('../../assets/clips/3d/bench.jpg'),
  },
  birdDog: {
    video: require('../../assets/clips/3d/birdDog.mp4'),
    poster: require('../../assets/clips/3d/birdDog.jpg'),
  },
  boxSquat: {
    video: require('../../assets/clips/3d/boxSquat.mp4'),
    poster: require('../../assets/clips/3d/boxSquat.jpg'),
  },
  breathe: {
    video: require('../../assets/clips/3d/breathe.mp4'),
    poster: require('../../assets/clips/3d/breathe.jpg'),
  },
  bridge: {
    video: require('../../assets/clips/3d/bridge.mp4'),
    poster: require('../../assets/clips/3d/bridge.jpg'),
  },
  broadJump: {
    video: require('../../assets/clips/3d/broadJump.mp4'),
    poster: require('../../assets/clips/3d/broadJump.jpg'),
  },
  bulgarian: {
    video: require('../../assets/clips/3d/bulgarian.mp4'),
    poster: require('../../assets/clips/3d/bulgarian.jpg'),
  },
  buttKick: {
    video: require('../../assets/clips/3d/buttKick.mp4'),
    poster: require('../../assets/clips/3d/buttKick.jpg'),
  },
  butterfly: {
    video: require('../../assets/clips/3d/butterfly.mp4'),
    poster: require('../../assets/clips/3d/butterfly.jpg'),
  },
  calfRaise: {
    video: require('../../assets/clips/3d/calfRaise.mp4'),
    poster: require('../../assets/clips/3d/calfRaise.jpg'),
  },
  calfRaiseOne: {
    video: require('../../assets/clips/3d/calfRaiseOne.mp4'),
    poster: require('../../assets/clips/3d/calfRaiseOne.jpg'),
  },
  calfStretch: {
    video: require('../../assets/clips/3d/calfStretch.mp4'),
    poster: require('../../assets/clips/3d/calfStretch.jpg'),
  },
  catCow: {
    video: require('../../assets/clips/3d/catCow.mp4'),
    poster: require('../../assets/clips/3d/catCow.jpg'),
  },
  chestPass: {
    video: require('../../assets/clips/3d/chestPass.mp4'),
    poster: require('../../assets/clips/3d/chestPass.jpg'),
  },
  child: {
    video: require('../../assets/clips/3d/child.mp4'),
    poster: require('../../assets/clips/3d/child.jpg'),
  },
  chinTuck: {
    video: require('../../assets/clips/3d/chinTuck.mp4'),
    poster: require('../../assets/clips/3d/chinTuck.jpg'),
  },
  chinTuckLying: {
    video: require('../../assets/clips/3d/chinTuckLying.mp4'),
    poster: require('../../assets/clips/3d/chinTuckLying.jpg'),
  },
  clam: {
    video: require('../../assets/clips/3d/clam.mp4'),
    poster: require('../../assets/clips/3d/clam.jpg'),
  },
  crossArm: {
    video: require('../../assets/clips/3d/crossArm.mp4'),
    poster: require('../../assets/clips/3d/crossArm.jpg'),
  },
  curl: {
    video: require('../../assets/clips/3d/curl.mp4'),
    poster: require('../../assets/clips/3d/curl.jpg'),
  },
  deadbug: {
    video: require('../../assets/clips/3d/deadbug.mp4'),
    poster: require('../../assets/clips/3d/deadbug.jpg'),
  },
  deadlift: {
    video: require('../../assets/clips/3d/deadlift.mp4'),
    poster: require('../../assets/clips/3d/deadlift.jpg'),
  },
  deskReset: {
    video: require('../../assets/clips/3d/deskReset.mp4'),
    poster: require('../../assets/clips/3d/deskReset.jpg'),
  },
  doorway: {
    video: require('../../assets/clips/3d/doorway.mp4'),
    poster: require('../../assets/clips/3d/doorway.jpg'),
  },
  dropLand: {
    video: require('../../assets/clips/3d/dropLand.mp4'),
    poster: require('../../assets/clips/3d/dropLand.jpg'),
  },
  farmer: {
    video: require('../../assets/clips/3d/farmer.mp4'),
    poster: require('../../assets/clips/3d/farmer.jpg'),
  },
  figureFour: {
    video: require('../../assets/clips/3d/figureFour.mp4'),
    poster: require('../../assets/clips/3d/figureFour.jpg'),
  },
  goblet: {
    video: require('../../assets/clips/3d/goblet.mp4'),
    poster: require('../../assets/clips/3d/goblet.jpg'),
  },
  hamTowel: {
    video: require('../../assets/clips/3d/hamTowel.mp4'),
    poster: require('../../assets/clips/3d/hamTowel.jpg'),
  },
  hinge: {
    video: require('../../assets/clips/3d/hinge.mp4'),
    poster: require('../../assets/clips/3d/hinge.jpg'),
  },
  hipFlexor: {
    video: require('../../assets/clips/3d/hipFlexor.mp4'),
    poster: require('../../assets/clips/3d/hipFlexor.jpg'),
  },
  hipThrust: {
    video: require('../../assets/clips/3d/hipThrust.mp4'),
    poster: require('../../assets/clips/3d/hipThrust.jpg'),
  },
  hop: {
    video: require('../../assets/clips/3d/hop.mp4'),
    poster: require('../../assets/clips/3d/hop.jpg'),
  },
  hopSide: {
    video: require('../../assets/clips/3d/hopSide.mp4'),
    poster: require('../../assets/clips/3d/hopSide.jpg'),
  },
  hydrant: {
    video: require('../../assets/clips/3d/hydrant.mp4'),
    poster: require('../../assets/clips/3d/hydrant.jpg'),
  },
  inchworm: {
    video: require('../../assets/clips/3d/inchworm.mp4'),
    poster: require('../../assets/clips/3d/inchworm.jpg'),
  },
  incline: {
    video: require('../../assets/clips/3d/incline.mp4'),
    poster: require('../../assets/clips/3d/incline.jpg'),
  },
  jog: {
    video: require('../../assets/clips/3d/jog.mp4'),
    poster: require('../../assets/clips/3d/jog.jpg'),
  },
  jumpDumbbell: {
    video: require('../../assets/clips/3d/jumpDumbbell.mp4'),
    poster: require('../../assets/clips/3d/jumpDumbbell.jpg'),
  },
  jumpSquat: {
    video: require('../../assets/clips/3d/jumpSquat.mp4'),
    poster: require('../../assets/clips/3d/jumpSquat.jpg'),
  },
  kneeHug: {
    video: require('../../assets/clips/3d/kneeHug.mp4'),
    poster: require('../../assets/clips/3d/kneeHug.jpg'),
  },
  lat: {
    video: require('../../assets/clips/3d/lat.mp4'),
    poster: require('../../assets/clips/3d/lat.jpg'),
  },
  legCurlBand: {
    video: require('../../assets/clips/3d/legCurlBand.mp4'),
    poster: require('../../assets/clips/3d/legCurlBand.jpg'),
  },
  legSwing: {
    video: require('../../assets/clips/3d/legSwing.mp4'),
    poster: require('../../assets/clips/3d/legSwing.jpg'),
  },
  lineStep: {
    video: require('../../assets/clips/3d/lineStep.mp4'),
    poster: require('../../assets/clips/3d/lineStep.jpg'),
  },
  lunge: {
    video: require('../../assets/clips/3d/lunge.mp4'),
    poster: require('../../assets/clips/3d/lunge.jpg'),
  },
  miniSquat: {
    video: require('../../assets/clips/3d/miniSquat.mp4'),
    poster: require('../../assets/clips/3d/miniSquat.jpg'),
  },
  neckBack: {
    video: require('../../assets/clips/3d/neckBack.mp4'),
    poster: require('../../assets/clips/3d/neckBack.jpg'),
  },
  neckMove: {
    video: require('../../assets/clips/3d/neckMove.mp4'),
    poster: require('../../assets/clips/3d/neckMove.jpg'),
  },
  neckPress: {
    video: require('../../assets/clips/3d/neckPress.mp4'),
    poster: require('../../assets/clips/3d/neckPress.jpg'),
  },
  neckSide: {
    video: require('../../assets/clips/3d/neckSide.mp4'),
    poster: require('../../assets/clips/3d/neckSide.jpg'),
  },
  oneLeg: {
    video: require('../../assets/clips/3d/oneLeg.mp4'),
    poster: require('../../assets/clips/3d/oneLeg.jpg'),
  },
  oneLegLow: {
    video: require('../../assets/clips/3d/oneLegLow.mp4'),
    poster: require('../../assets/clips/3d/oneLegLow.jpg'),
  },
  overhead: {
    video: require('../../assets/clips/3d/overhead.mp4'),
    poster: require('../../assets/clips/3d/overhead.jpg'),
  },
  overheadBand: {
    video: require('../../assets/clips/3d/overheadBand.mp4'),
    poster: require('../../assets/clips/3d/overheadBand.jpg'),
  },
  overheadWalk: {
    video: require('../../assets/clips/3d/overheadWalk.mp4'),
    poster: require('../../assets/clips/3d/overheadWalk.jpg'),
  },
  pallof: {
    video: require('../../assets/clips/3d/pallof.mp4'),
    poster: require('../../assets/clips/3d/pallof.jpg'),
  },
  pelvicTilt: {
    video: require('../../assets/clips/3d/pelvicTilt.mp4'),
    poster: require('../../assets/clips/3d/pelvicTilt.jpg'),
  },
  pendulum: {
    video: require('../../assets/clips/3d/pendulum.mp4'),
    poster: require('../../assets/clips/3d/pendulum.jpg'),
  },
  plank: {
    video: require('../../assets/clips/3d/plank.mp4'),
    poster: require('../../assets/clips/3d/plank.jpg'),
  },
  proneT: {
    video: require('../../assets/clips/3d/proneT.mp4'),
    poster: require('../../assets/clips/3d/proneT.jpg'),
  },
  proneY: {
    video: require('../../assets/clips/3d/proneY.mp4'),
    poster: require('../../assets/clips/3d/proneY.jpg'),
  },
  pullApart: {
    video: require('../../assets/clips/3d/pullApart.mp4'),
    poster: require('../../assets/clips/3d/pullApart.jpg'),
  },
  pulldown: {
    video: require('../../assets/clips/3d/pulldown.mp4'),
    poster: require('../../assets/clips/3d/pulldown.jpg'),
  },
  punch: {
    video: require('../../assets/clips/3d/punch.mp4'),
    poster: require('../../assets/clips/3d/punch.jpg'),
  },
  pushPlus: {
    video: require('../../assets/clips/3d/pushPlus.mp4'),
    poster: require('../../assets/clips/3d/pushPlus.jpg'),
  },
  pushup: {
    video: require('../../assets/clips/3d/pushup.mp4'),
    poster: require('../../assets/clips/3d/pushup.jpg'),
  },
  quad: {
    video: require('../../assets/clips/3d/quad.mp4'),
    poster: require('../../assets/clips/3d/quad.jpg'),
  },
  reach: {
    video: require('../../assets/clips/3d/reach.mp4'),
    poster: require('../../assets/clips/3d/reach.jpg'),
  },
  rollerBack: {
    video: require('../../assets/clips/3d/rollerBack.mp4'),
    poster: require('../../assets/clips/3d/rollerBack.jpg'),
  },
  rotateHold: {
    video: require('../../assets/clips/3d/rotateHold.mp4'),
    poster: require('../../assets/clips/3d/rotateHold.jpg'),
  },
  rotateOut: {
    video: require('../../assets/clips/3d/rotateOut.mp4'),
    poster: require('../../assets/clips/3d/rotateOut.jpg'),
  },
  rowBand: {
    video: require('../../assets/clips/3d/rowBand.mp4'),
    poster: require('../../assets/clips/3d/rowBand.jpg'),
  },
  rowDumbbell: {
    video: require('../../assets/clips/3d/rowDumbbell.mp4'),
    poster: require('../../assets/clips/3d/rowDumbbell.jpg'),
  },
  run: {
    video: require('../../assets/clips/3d/run.mp4'),
    poster: require('../../assets/clips/3d/run.jpg'),
  },
  setScapula: {
    video: require('../../assets/clips/3d/setScapula.mp4'),
    poster: require('../../assets/clips/3d/setScapula.jpg'),
  },
  shoulderRoll: {
    video: require('../../assets/clips/3d/shoulderRoll.mp4'),
    poster: require('../../assets/clips/3d/shoulderRoll.jpg'),
  },
  sideBend: {
    video: require('../../assets/clips/3d/sideBend.mp4'),
    poster: require('../../assets/clips/3d/sideBend.jpg'),
  },
  sideKick: {
    video: require('../../assets/clips/3d/sideKick.mp4'),
    poster: require('../../assets/clips/3d/sideKick.jpg'),
  },
  sideLunge: {
    video: require('../../assets/clips/3d/sideLunge.mp4'),
    poster: require('../../assets/clips/3d/sideLunge.jpg'),
  },
  sidePlank: {
    video: require('../../assets/clips/3d/sidePlank.mp4'),
    poster: require('../../assets/clips/3d/sidePlank.jpg'),
  },
  sideStep: {
    video: require('../../assets/clips/3d/sideStep.mp4'),
    poster: require('../../assets/clips/3d/sideStep.jpg'),
  },
  skip: {
    video: require('../../assets/clips/3d/skip.mp4'),
    poster: require('../../assets/clips/3d/skip.jpg'),
  },
  split: {
    video: require('../../assets/clips/3d/split.mp4'),
    poster: require('../../assets/clips/3d/split.jpg'),
  },
  sprint: {
    video: require('../../assets/clips/3d/sprint.mp4'),
    poster: require('../../assets/clips/3d/sprint.jpg'),
  },
  squat: {
    video: require('../../assets/clips/3d/squat.mp4'),
    poster: require('../../assets/clips/3d/squat.jpg'),
  },
  stepDown: {
    video: require('../../assets/clips/3d/stepDown.mp4'),
    poster: require('../../assets/clips/3d/stepDown.jpg'),
  },
  stepUp: {
    video: require('../../assets/clips/3d/stepUp.mp4'),
    poster: require('../../assets/clips/3d/stepUp.jpg'),
  },
  stickHinge: {
    video: require('../../assets/clips/3d/stickHinge.mp4'),
    poster: require('../../assets/clips/3d/stickHinge.jpg'),
  },
  stickV: {
    video: require('../../assets/clips/3d/stickV.mp4'),
    poster: require('../../assets/clips/3d/stickV.jpg'),
  },
  towelCalf: {
    video: require('../../assets/clips/3d/towelCalf.mp4'),
    poster: require('../../assets/clips/3d/towelCalf.jpg'),
  },
  triceps: {
    video: require('../../assets/clips/3d/triceps.mp4'),
    poster: require('../../assets/clips/3d/triceps.jpg'),
  },
  turnSit: {
    video: require('../../assets/clips/3d/turnSit.mp4'),
    poster: require('../../assets/clips/3d/turnSit.jpg'),
  },
  walk: {
    video: require('../../assets/clips/3d/walk.mp4'),
    poster: require('../../assets/clips/3d/walk.jpg'),
  },
  walkSlow: {
    video: require('../../assets/clips/3d/walkSlow.mp4'),
    poster: require('../../assets/clips/3d/walkSlow.jpg'),
  },
  wallAngel: {
    video: require('../../assets/clips/3d/wallAngel.mp4'),
    poster: require('../../assets/clips/3d/wallAngel.jpg'),
  },
  wallHold: {
    video: require('../../assets/clips/3d/wallHold.mp4'),
    poster: require('../../assets/clips/3d/wallHold.jpg'),
  },
  wallSquat: {
    video: require('../../assets/clips/3d/wallSquat.mp4'),
    poster: require('../../assets/clips/3d/wallSquat.jpg'),
  },
  wallStand: {
    video: require('../../assets/clips/3d/wallStand.mp4'),
    poster: require('../../assets/clips/3d/wallStand.jpg'),
  },
  worldStretch: {
    video: require('../../assets/clips/3d/worldStretch.mp4'),
    poster: require('../../assets/clips/3d/worldStretch.jpg'),
  },
  zigzag: {
    video: require('../../assets/clips/3d/zigzag.mp4'),
    poster: require('../../assets/clips/3d/zigzag.jpg'),
  },
} satisfies Record<string, Clip3d>;

export type Clip3dId = keyof typeof CLIPS_3D;

/** 운동 id → 동작 */
export const CLIP_OF: Record<string, Clip3dId> = {
  'ankle-p1-01': 'ankleWrite',
  'ankle-p1-03': 'towelCalf',
  'ankle-p2-01': 'ankleBand',
  'ankle-p2-03': 'oneLegLow',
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
  'card-02': 'jog',
  'card-03': 'jog',
  'card-04': 'sprint',
  'card-05': 'run',
  'card-06': 'walkSlow',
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
  'jump-03': 'hopSide',
  'jump-04': 'bulgarian',
  'jump-05': 'hipThrust',
  'jump-06': 'jumpDumbbell',
  'jump-07': 'jumpSquat',
  'knee-p2-01': 'bridge',
  'knee-p2-02': 'clam',
  'knee-p2-03': 'wallSquat',
  'knee-p3-01': 'stepUp',
  'knee-p3-02': 'split',
  'knee-p3-03': 'legCurlBand',
  'knee-p4-01': 'stepDown',
  'knee-p4-02': 'bandStep',
  'knee-p4-03': 'zigzag',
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
  'neck-p4-03': 'deskReset',
  'posture-01': 'breathe',
  'posture-02': 'chinTuck',
  'posture-03': 'rollerBack',
  'posture-04': 'pullApart',
  'posture-05': 'deadbug',
  'posture-06': 'hipFlexor',
  'posture-07': 'bridge',
  'posture-08': 'wallAngel',
  'prep-01': 'squat',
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
  'warmup-01': 'shoulderRoll',
  'warmup-02': 'catCow',
  'warmup-03': 'worldStretch',
  'warmup-04': 'legSwing',
  'warmup-05': 'inchworm',
  'warmup-06': 'sideLunge',
  'warmup-07': 'skip',
  'warmup-08': 'buttKick',
};

/** 그림이 글 설명의 일부만 보여 줄 때 붙이는 말 */
export const CLIP_NOTE: Record<string, string> = {
  'ankle-p1-01': '그림은 발끝으로 원을 그려요. 글자는 글 설명을 따라요.',
  'card-02': '그림은 달리는 구간이에요. 걷는 구간은 편하게 걸어요.',
  'card-04': '그림은 빠르게 달리는 구간이에요.',
  'card-05': '그림은 빠르게 달리는 구간이에요.',
  'jump-07': '그림은 뒤쪽의 맨몸 점프예요. 무거운 스쿼트를 먼저 해요.',
  'prep-01': '그림은 맨몸 스쿼트 예시예요. 오늘 본운동의 첫 동작으로 연습해요.',
  'warmup-01': '그림은 어깨 돌리기예요. 고개 돌리기도 이어서 해요.',
  'warmup-04': '그림은 앞뒤로 흔들기예요. 좌우로도 흔들어요.',
};
