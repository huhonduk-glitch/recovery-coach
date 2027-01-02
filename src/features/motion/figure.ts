/**
 * 움직이는 사람 그림의 관절 계산. 화면 200 x 150, 바닥 y=135.
 *
 * 각도: 0 위, 90 오른쪽(앞), 180 아래, 270 왼쪽(뒤). 옆모습은 오른쪽을 본다.
 * 팔다리 적는 법(숫자 개수로 구분한다. 한 동작 안에서는 같은 방법을 쓴다)
 *   [위 각도, 아래 각도] · [손발 x, y, 굽는 쪽(1|-1)] · [무릎 x, y, 발 x, y]
 */
export type Limb = readonly number[];
export type Point = readonly [number, number];

export interface Pose {
  hip: Point;
  /** 골반에서 어깨로 가는 방향 */
  trunk: number;
  /** 머리 방향. 없으면 몸통과 같다 */
  head?: number;
  /** 머리를 민 거리 (턱 당기기) */
  headShift?: Point;
  /** 어깨를 민 거리 (으쓱 · 앞으로 밀기) */
  shoulder?: Point;
  /** 등이 휜 정도 */
  curve?: number;
  /** 배가 부푼 정도 0~1 */
  belly?: number;
  /** 앞모습에서 고개를 돌린 정도 -1~1 */
  look?: number;
  /** n 은 앞쪽(앞모습은 화면 오른쪽), f 는 뒤쪽 */
  armN: Limb;
  armF: Limb;
  legN: Limb;
  legF: Limb;
  footN?: number;
  footF?: number;
}

export type Hot =
  | 'thigh'
  | 'ham'
  | 'calf'
  | 'glute'
  | 'back'
  | 'chest'
  | 'belly'
  | 'arm'
  | 'shoulder'
  | 'neck'
  | 'side'
  | 'sideF'
  | 'lats'
  | 'oneShoulder'
  | 'shin';

export type Prop =
  | readonly ['box', number, number, number] // 왼쪽 x, 오른쪽 x, 윗면 y
  | readonly ['chair', number] // 가운데 x
  | readonly ['wall', number]
  | readonly ['roller', number, number]
  | readonly ['mat', number, number]
  | readonly ['line', number];

export type Held =
  | 'dumbbell'
  | 'bar'
  | 'band'
  | 'backStick'
  | 'towelFoot'
  | readonly ['cable', number, number] // 밴드를 묶은 곳. 손과 잇는다
  | readonly ['ankleCable', number, number];

export interface Motion {
  view: 'side' | 'front' | 'back';
  /** 몸통을 앞뒤로 짧게 보이게 할 때 (네발 자세를 뒤에서 본 모습) */
  trunkScale?: number;
  poses: readonly Pose[];
  /** 자세마다 머무는 시간(초). 없으면 0.5 */
  hold?: readonly number[];
  /** 자세 사이를 가는 시간(초). 없으면 1 */
  move?: number;
  /** true 면 마지막 다음에 처음으로 바로 이어진다(걷기). 아니면 왔던 길로 돌아온다 */
  cycle?: boolean;
  /** 누운 사람을 위에서 내려다본 그림 (바닥 선 대신 매트) */
  above?: boolean;
  hot: Hot;
  props?: readonly Prop[];
  held?: Held;
}

export type Shape =
  | { k: 'line'; x1: number; y1: number; x2: number; y2: number; w: number; c: string; o?: number }
  | { k: 'circle'; x: number; y: number; r: number; c: string; o?: number }
  | { k: 'path'; d: string; c: string; w?: number; o?: number }
  | { k: 'rect'; x: number; y: number; w: number; h: number; r: number; c: string };

const C = {
  skin: '#F2BE98',
  skinFar: '#D99F78',
  shirt: '#8D99AB',
  shirtFar: '#6F7B8E',
  shorts: '#26354F',
  shortsFar: '#1B2740',
  shoe: '#F8FAFC',
  shoeEdge: '#94A3B8',
  hair: '#242A35',
  face: '#3B2A20',
  hot: '#EF4444',
  prop: '#CBD5E1',
  propDark: '#94A3B8',
  band: '#2563EB',
  metal: '#475569',
  mat: '#DBEAFE',
};
const TRUNK = 34,
  UPPER_ARM = 18,
  FOREARM = 17,
  THIGH = 27,
  SHIN = 27,
  FOOT = 10;

type P = [number, number];
const along = (from: Point, deg: number, len: number): P => {
  const r = (deg * Math.PI) / 180;
  return [from[0] + len * Math.sin(r), from[1] - len * Math.cos(r)];
};
const mix = (a: Point, b: Point, t: number): P => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** 팔다리의 가운데 관절과 끝 */
function limb(root: Point, spec: Limb, upper: number, lower: number): [P, P] {
  const [a = 0, b = 0, c = 0, d = 0] = spec;
  if (spec.length === 4)
    return [
      [a, b],
      [c, d],
    ];
  if (spec.length === 2) {
    const mid = along(root, a, upper);
    return [mid, along(mid, b, lower)];
  }
  const dx = a - root[0];
  const dy = b - root[1];
  const full = Math.hypot(dx, dy) || 0.001;
  const dist = Math.min(full, upper + lower - 0.01);
  const ux = dx / full;
  const uy = dy / full;
  const x = (dist * dist + upper * upper - lower * lower) / (2 * dist);
  const h = Math.sqrt(Math.max(upper * upper - x * x, 0)) * (c || 1);
  return [
    [root[0] + ux * x + uy * h, root[1] + uy * x - ux * h],
    [root[0] + ux * dist, root[1] + uy * dist],
  ];
}

const isNumbers = (v: unknown): v is readonly number[] => Array.isArray(v);
/** 두 자세의 사이 */
export function between(a: Pose, b: Pose, t: number): Pose {
  const out: Record<string, unknown> = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof Pose>) {
    const fallback = key === 'head' ? undefined : key === 'footN' || key === 'footF' ? 100 : 0;
    const va = a[key] ?? (key === 'head' ? a.trunk : fallback);
    const vb = b[key] ?? (key === 'head' ? b.trunk : fallback);
    const list = isNumbers(va) ? va : isNumbers(vb) ? vb : null;
    out[key] = list
      ? list.map((_, i) => {
          const p = isNumbers(va) ? va[i]! : 0;
          return p + ((isNumbers(vb) ? vb[i]! : 0) - p) * t;
        })
      : (va as number) + ((vb as number) - (va as number)) * t;
  }
  return out as unknown as Pose;
}

/** 한 바퀴의 시간표: [자세 a, 자세 b, 걸리는 시간] */
function segments(m: Motion): [number, number, number][] {
  const n = m.poses.length;
  const order = m.cycle
    ? m.poses.map((_, i) => i)
    : [...m.poses.keys(), ...[...m.poses.keys()].slice(1, -1).reverse()];
  return order.flatMap((p, i): [number, number, number][] => [
    [p, p, m.hold?.[p] ?? 0.5],
    [p, order[(i + 1) % order.length] ?? 0, n > 1 ? (m.move ?? 1) : 0],
  ]);
}
export const motionLength = (m: Motion) => segments(m).reduce((s, x) => s + x[2], 0);

export function poseAt(m: Motion, seconds: number): Pose {
  const list = segments(m);
  let t = seconds % motionLength(m);
  for (const [a, b, len] of list) {
    if (t < len) {
      const u = t / len;
      return between(m.poses[a]!, m.poses[b]!, m.cycle ? u : u * u * (3 - 2 * u));
    }
    t -= len;
  }
  return m.poses[0]!;
}
/** 목록의 작은 그림에 쓰는 대표 자세 */
export const keyPose = (m: Motion): Pose => m.poses[m.cycle ? 0 : Math.min(1, m.poses.length - 1)]!;

const line = (a: Point, b: Point, w: number, c: string, o?: number): Shape => ({
  k: 'line',
  x1: a[0],
  y1: a[1],
  x2: b[0],
  y2: b[1],
  w,
  c,
  o,
});
const dot = (p: Point, r: number, c: string, o?: number): Shape => ({
  k: 'circle',
  x: p[0],
  y: p[1],
  r,
  c,
  o,
});

function drawProps(props: readonly Prop[] = []): Shape[] {
  return props.flatMap((p): Shape[] => {
    switch (p[0]) {
      case 'box':
        return [{ k: 'rect', x: p[1], y: p[3], w: p[2] - p[1], h: 135 - p[3], r: 3, c: C.prop }];
      case 'chair':
        return [
          line([p[1] - 13, 114], [p[1] - 13, 133], 3, C.propDark),
          line([p[1] + 13, 114], [p[1] + 13, 133], 3, C.propDark),
          { k: 'rect', x: p[1] - 17, y: 111, w: 34, h: 6, r: 3, c: C.prop },
        ];
      case 'wall':
        return [{ k: 'rect', x: p[1], y: 8, w: 6, h: 127, r: 1, c: C.prop }];
      case 'roller':
        return [dot([p[1], p[2]], 8, C.propDark), dot([p[1], p[2]], 4, C.prop)];
      case 'mat':
        return [{ k: 'rect', x: p[1], y: 134, w: p[2] - p[1], h: 4, r: 2, c: C.mat }];
      case 'line':
        return [line([p[1], 136], [p[1] + 10, 136], 3, C.band)];
    }
  });
}

/** 자세 하나를 도형 목록으로 바꾼다. 뒤에 있는 것이 먼저다. */
export function drawFigure(m: Motion, pose: Pose): Shape[] {
  const front = m.view !== 'side';
  const len = TRUNK * (m.trunkScale ?? 1);
  const sway = pose.shoulder ?? [0, 0];
  const top0 = along(pose.hip, pose.trunk, len);
  const top: P = [top0[0] + sway[0], top0[1] + sway[1]];
  const sN = front ? along(top, pose.trunk + 90, 11) : top;
  const sF = front ? along(top, pose.trunk - 90, 11) : top;
  const hN = front ? along(pose.hip, pose.trunk + 90, 6) : pose.hip;
  const hF = front ? along(pose.hip, pose.trunk - 90, 6) : pose.hip;
  const [elbowN, handN] = limb(sN, pose.armN, UPPER_ARM, FOREARM);
  const [elbowF, handF] = limb(sF, pose.armF, UPPER_ARM, FOREARM);
  const [kneeN, ankleN] = limb(hN, pose.legN, THIGH, SHIN);
  const [kneeF, ankleF] = limb(hF, pose.legF, THIGH, SHIN);
  const headDir = pose.head ?? pose.trunk;
  const shift = pose.headShift ?? [0, 0];
  const neckEnd = along(top, headDir, 7);
  const h0 = along(top, headDir, 16);
  const head: P = [h0[0] + shift[0], h0[1] + shift[1]];

  const leg = (
    hip: Point,
    knee: Point,
    ankle: Point,
    foot: number | undefined,
    far: boolean,
  ): Shape[] => {
    const toe =
      front && foot === undefined
        ? ([ankle[0] + (far ? -3 : 3), ankle[1] + 2] as P)
        : along(ankle, foot ?? 100, FOOT);
    return [
      line(knee, ankle, 9, far ? C.skinFar : C.skin),
      line(hip, knee, 11.5, far ? C.skinFar : C.skin),
      line(hip, mix(hip, knee, 0.68), 14, far ? C.shortsFar : C.shorts),
      line(ankle, toe, 8, C.shoeEdge),
      line(ankle, toe, 6, C.shoe),
    ];
  };
  const arm = (shoulder: Point, elbow: Point, hand: Point, far: boolean): Shape[] => [
    line(elbow, hand, 6.5, far ? C.skinFar : C.skin),
    line(shoulder, elbow, 8, far ? C.skinFar : C.skin),
    line(shoulder, mix(shoulder, elbow, 0.62), 10, far ? C.shirtFar : C.shirt),
    dot(hand, 4, far ? C.skinFar : C.skin),
  ];

  // 몸통. 옆모습은 휠 수 있다
  const mid = mix(pose.hip, top, 0.5);
  const bend = along(mid, pose.trunk - 90, (pose.curve ?? 0) * 2);
  const torso: Shape[] = front
    ? [
        {
          k: 'path',
          c: C.shirt,
          d: `M${along(sF, pose.trunk, 3)} L${along(sN, pose.trunk, 3)} L${along(pose.hip, pose.trunk + 90, 9)} L${along(pose.hip, pose.trunk - 90, 9)} Z`,
        },
        line(sF, sN, 9, C.shirt),
        line(
          along(pose.hip, pose.trunk + 90, 5),
          along(pose.hip, pose.trunk - 90, 5),
          12,
          C.shorts,
        ),
      ]
    : [
        { k: 'path', c: C.shirt, w: 18, d: `M${pose.hip} Q${bend} ${top}` },
        ...(pose.belly
          ? [dot(along(mix(pose.hip, top, 0.35), pose.trunk + 90, 3 + pose.belly * 4), 8, C.shirt)]
          : []),
        dot(pose.hip, 9, C.shorts),
      ];

  const look = pose.look ?? 0;
  const faceDots: Shape[] =
    m.view === 'back'
      ? [dot(head, 10, C.hair)]
      : front
        ? [
            dot(head, 9.5, C.skin),
            {
              k: 'path',
              c: C.hair,
              d: `M${along(head, headDir - 88, 10)} A10 10 0 0 1 ${along(head, headDir + 88, 10)} Q${along(along(head, headDir, 5), headDir + 90, look * 5)} ${along(head, headDir - 88, 10)} Z`,
            },
            ...[-3.4, 3.4].map((e) =>
              dot(
                along(along(head, headDir + 180, 1.5), headDir + 90, e + look * 4.5),
                1.1,
                C.face,
              ),
            ),
          ]
        : [
            dot(head, 9.5, C.skin),
            {
              k: 'path',
              c: C.hair,
              d: `M${along(head, headDir + 48, 10)} A10 10 0 1 0 ${along(head, headDir + 205, 10)} Q${head} ${along(head, headDir + 48, 10)} Z`,
            },
            dot(along(head, headDir + 96, 6), 1.2, C.face),
          ];

  const glow = (a: Point, b: Point, from = 0.2, to = 0.8, w = 7): Shape =>
    line(mix(a, b, from), mix(a, b, to), w, C.hot, 0.6);
  const behind = pose.trunk - 90;
  const both = (n: Shape, f: Shape) => (front ? [n, f] : [n]);
  const hot = ((): Shape[] => {
    switch (m.hot) {
      case 'thigh':
        return both(glow(hN, kneeN), glow(hF, kneeF));
      case 'ham':
        return [glow(along(hN, 270, 2), along(kneeN, 270, 2), 0.2, 0.85, 6)];
      case 'calf':
        return both(glow(kneeN, ankleN, 0.12, 0.6, 6), glow(kneeF, ankleF, 0.12, 0.6, 6));
      case 'shin':
        return [glow(kneeN, ankleN, 0.3, 0.9, 5)];
      case 'glute':
        return front
          ? [dot(hN, 6, C.hot, 0.6)]
          : [dot(along(pose.hip, behind, 4), 6.5, C.hot, 0.6)];
      case 'back':
        return front
          ? [glow(along(sF, pose.trunk + 180, 7), along(sN, pose.trunk + 180, 7), 0.15, 0.85)]
          : [glow(along(pose.hip, behind, 5), along(top, behind, 5), 0.45, 0.95, 6)];
      case 'chest':
        return front
          ? [glow(along(sF, pose.trunk + 180, 6), along(sN, pose.trunk + 180, 6), 0.1, 0.9)]
          : [glow(along(pose.hip, pose.trunk + 90, 5), along(top, pose.trunk + 90, 5), 0.6, 0.95)];
      case 'belly':
        return [
          glow(
            along(pose.hip, pose.trunk + 90, front ? 0 : 5),
            along(top, pose.trunk + 90, front ? 0 : 5),
            0.15,
            0.6,
          ),
        ];
      case 'side':
        return [glow(along(hN, pose.trunk + 90, 2), sN, 0.15, 0.9, 6)];
      case 'sideF':
        return [glow(along(hF, pose.trunk - 90, 2), sF, 0.15, 0.9, 6)];
      case 'lats':
        return [
          glow(along(hN, pose.trunk + 90, 1), sN, 0.3, 0.85, 6),
          glow(along(hF, pose.trunk - 90, 1), sF, 0.3, 0.85, 6),
        ];
      case 'oneShoulder':
        return [dot(sN, 6, C.hot, 0.6)];
      case 'arm':
        return both(glow(sN, elbowN, 0.25, 0.85, 6), glow(sF, elbowF, 0.25, 0.85, 6));
      case 'shoulder':
        return both(dot(sN, 6, C.hot, 0.6), dot(sF, 6, C.hot, 0.6));
      case 'neck':
        return [glow(top, neckEnd, -0.3, 1.1, 7)];
    }
  })();

  const held = ((): Shape[] => {
    const h = m.held;
    if (h === undefined) return [];
    if (h === 'dumbbell')
      return (front ? [handN, handF] : [handN]).flatMap((p) => [
        line([p[0] - 6, p[1]], [p[0] + 6, p[1]], 3, C.metal),
        line([p[0] - 6, p[1] - 3], [p[0] - 6, p[1] + 3], 5, C.metal),
        line([p[0] + 6, p[1] - 3], [p[0] + 6, p[1] + 3], 5, C.metal),
      ]);
    if (h === 'bar') return [line(mix(handF, handN, -0.08), mix(handF, handN, 1.08), 3, C.metal)];
    if (h === 'band') return [line(handF, handN, 3, C.band)];
    if (h === 'backStick')
      return [
        line(
          along(along(pose.hip, behind, 11), pose.trunk + 180, 4),
          along(along(top, behind, 11), pose.trunk, 26),
          3,
          C.metal,
        ),
      ];
    if (h === 'towelFoot') return [line(handN, along(ankleN, pose.footN ?? 100, 7), 3, C.band)];
    return [
      line([h[1], h[2]], h[0] === 'cable' ? handN : ankleN, 3, C.band),
      dot([h[1], h[2]], 3, C.propDark),
    ];
  })();

  const neck = line(top, neckEnd, 7, C.skin);
  const legsN = leg(hN, kneeN, ankleN, pose.footN, false);
  const legsF = leg(hF, kneeF, ankleF, pose.footF, !front);
  const armsN = arm(sN, elbowN, handN, false);
  const armsF = arm(sF, elbowF, handF, !front);
  const body = front
    ? [...legsF, ...legsN, neck, ...torso, ...faceDots, ...armsF, ...armsN]
    : [...armsF, ...legsF, neck, ...torso, ...faceDots, ...legsN, ...armsN];
  const ground: Shape = m.above
    ? { k: 'rect', x: 50, y: 6, w: 100, h: 138, r: 8, c: C.mat }
    : line([12, 136.5], [188, 136.5], 1.5, C.prop);
  return [ground, ...drawProps(m.props), ...body, ...hot, ...held];
}

/** 사람이 꽉 차 보이게 자를 네모 (누운 동작이 작아 보이지 않게). viewBox 글자를 돌려준다. */
export function frameOf(m: Motion): string {
  const points = m.poses
    .flatMap((p) => drawFigure({ ...m, props: [] }, p).slice(1))
    .flatMap((s) =>
      s.k === 'line'
        ? [
            [s.x1, s.y1],
            [s.x2, s.y2],
          ]
        : s.k === 'circle'
          ? [
              [s.x - s.r, s.y - s.r],
              [s.x + s.r, s.y + s.r],
            ]
          : [],
    ) as P[];
  const xs = points.map((p) => p[0]);
  const top = Math.min(...points.map((p) => p[1])) - 12;
  const left = Math.min(...xs) - 12;
  const right = Math.max(...xs) + 12;
  const width = Math.min(200, Math.max(right - left, (144 - top) / 0.78, 120));
  const height = width * 0.78;
  const x = Math.min(Math.max((left + right - width) / 2, 0), 200 - width);
  return `${x} ${144 - height} ${width} ${height}`;
}
