import type { Dose, Program } from '@/features/exercise/exerciseTypes';

/**
 * 웜업 → 본운동 → 쿨다운 순서로 짠 운동 목록.
 *
 * 참고한 자료(2026-12-31 웹 확인)
 *  - 미국심장협회(AHA): 운동 앞뒤로 5~10분 천천히 걷기, 스트레칭은 10~30초 유지하고 반동 금지
 *  - ACSM 유연성 안내: 정적 스트레칭 10~30초, 주 2~3회 이상 (원문 미확인, 요약만 확인)
 *
 * 어떤 운동을 몇 세트 넣을지는 새로 정했다. ⚠️ 전문가 검수 전이다.
 * 재활은 이전 단계 운동을 웜업 · 보조로 다시 쓰고, 다음 단계 운동을 미리 당겨 쓰지 않는다.
 */
type Item = readonly [id: string, dose?: Dose];
export type Protocol = Pick<Program, 'exerciseIds' | 'warmupIds' | 'cooldownIds' | 'doses'>;

const note = (first: string, more?: string) => (more ? `${first}. ${more}` : first);

/** 횟수로 하는 운동 */
export const reps = (id: string, sets: number, n: number, rest: number, memo?: string): Item => [
  id,
  { sets, reps: n, restSeconds: rest, ...(memo ? { note: memo } : {}) },
];
/** 좌우를 따로 하는 운동 */
export const repsEach = (
  id: string,
  sets: number,
  n: number,
  rest: number,
  memo?: string,
): Item => [
  id,
  { sets, reps: n, restSeconds: rest, perSide: true, note: note(`좌우 각 ${n}회`, memo) },
];
/** 시간으로 하는 운동 */
export const hold = (id: string, sets: number, sec: number, rest: number, memo?: string): Item => [
  id,
  { sets, durationSeconds: sec, restSeconds: rest, ...(memo ? { note: memo } : {}) },
];
export const holdEach = (
  id: string,
  sets: number,
  sec: number,
  rest: number,
  memo?: string,
): Item => [
  id,
  {
    sets,
    durationSeconds: sec,
    restSeconds: rest,
    perSide: true,
    note: note(`좌우 각 ${sec}초`, memo),
  },
];

export function protocol(
  warmup: readonly Item[],
  main: readonly Item[],
  cooldown: readonly Item[],
): Protocol {
  const all = [...warmup, ...main, ...cooldown];
  return {
    exerciseIds: all.map(([id]) => id),
    warmupIds: warmup.map(([id]) => id),
    cooldownIds: cooldown.map(([id]) => id),
    doses: Object.fromEntries(all.flatMap(([id, dose]) => (dose ? [[id, dose]] : []))),
  };
}

const walk = (sec: number, memo = '숨이 살짝 빨라질 만큼. 제자리 걷기도 됩니다'): Item => [
  'card-01',
  { durationSeconds: sec, note: memo },
];
/** 재활에서 걷기가 불편하면 빼도 된다 */
const EASY_WALK = walk(180, '아프지 않은 속도로. 걷기가 불편하면 건너뛰세요');

const BREATH = hold('cool-09', 1, 60, 0);
const QUAD = holdEach('cool-01', 1, 30, 10);
const HAM = holdEach('cool-02', 1, 30, 10);
const CALF = holdEach('cool-03', 1, 30, 10);
const GLUTE = holdEach('cool-04', 1, 30, 10);
const CHEST = holdEach('cool-05', 1, 30, 10);
const CHILD = hold('cool-06', 1, 40, 10);
const SHOULDER = holdEach('cool-08', 1, 20, 10);
const NECK = holdEach('cool-10', 1, 20, 10);
const HIP = holdEach('posture-06', 1, 30, 10);

/** 전신 웜업 약 8분: 걷기 → 관절 풀기 → 심박 올리기 */
export const FULL_WARMUP: readonly Item[] = [
  walk(180),
  reps('warmup-02', 1, 10, 0),
  repsEach('warmup-03', 1, 5, 10),
  repsEach('warmup-04', 1, 12, 10),
  reps('warmup-06', 1, 10, 10, '왼쪽과 오른쪽을 번갈아'),
  hold('warmup-07', 2, 30, 20),
];
/** 덤벨을 쓰는 날: 첫 운동을 가볍게 두 번 연습하고 들어간다 */
export const LIFT_WARMUP: readonly Item[] = [...FULL_WARMUP, reps('prep-01', 2, 5, 60)];
/** 점프 · 달리기 전 */
export const JUMP_WARMUP: readonly Item[] = [
  ...FULL_WARMUP,
  hold('warmup-08', 2, 30, 20),
  reps('res-06', 1, 15, 15, '발목 깨우기. 가볍게'),
];

/** 전신 쿨다운 약 8분: 걷기 → 쓴 근육 늘리기 → 호흡 */
export const FULL_COOLDOWN: readonly Item[] = [
  ['card-06', { durationSeconds: 120 }],
  QUAD,
  HAM,
  GLUTE,
  CHEST,
  CHILD,
  BREATH,
];
/** 점프 · 달리기 뒤 */
export const LEG_COOLDOWN: readonly Item[] = [
  ['card-06', { durationSeconds: 180 }],
  QUAD,
  HAM,
  CALF,
  GLUTE,
  HIP,
  BREATH,
];

export const PROTOCOLS = {
  posture: protocol(
    [walk(180), ['posture-01'], reps('warmup-02', 1, 10, 0), reps('posture-03', 2, 8, 20)],
    [
      reps('posture-02', 3, 10, 20),
      reps('posture-04', 3, 12, 40),
      reps('posture-08', 3, 10, 30),
      repsEach('posture-05', 3, 8, 30),
      reps('posture-07', 3, 12, 40),
      reps('func-07', 3, 12, 45),
      hold('func-09', 3, 25, 40),
    ],
    [CHEST, HIP, NECK, CHILD, BREATH],
  ),
  warmup: protocol(
    [],
    [
      walk(120),
      reps('warmup-01', 1, 10, 0),
      reps('warmup-02', 1, 10, 0),
      repsEach('warmup-04', 1, 12, 10),
      reps('warmup-06', 1, 10, 10, '왼쪽과 오른쪽을 번갈아'),
      repsEach('warmup-03', 1, 5, 10),
      reps('warmup-05', 1, 6, 15),
      hold('warmup-07', 2, 30, 15),
      hold('warmup-08', 2, 30, 15),
    ],
    [],
  ),
  functional: protocol(
    FULL_WARMUP,
    [
      reps('func-01', 3, 10, 45),
      reps('func-03', 3, 10, 45),
      repsEach('func-05', 3, 8, 45),
      reps('func-06', 3, 10, 45),
      reps('func-07', 3, 12, 45),
      repsEach('func-08', 2, 10, 45),
      hold('func-09', 3, 25, 40),
      holdEach('func-10', 2, 25, 20),
    ],
    FULL_COOLDOWN,
  ),

  // ---------- 어깨 ----------
  shoulder1: protocol(
    [EASY_WALK, repsEach('neck-p1-02', 1, 5, 10), hold('shoulder-p1-01', 2, 30, 20)],
    [
      reps('shoulder-p1-02', 3, 10, 20),
      repsEach('shoulder-p1-03', 3, 8, 30, '아프지 않은 힘으로만'),
      repsEach('neck-p1-03', 2, 8, 20),
      reps('posture-02', 2, 10, 20),
    ],
    [NECK, BREATH],
  ),
  shoulder2: protocol(
    [
      walk(180),
      hold('shoulder-p1-01', 1, 30, 10),
      reps('shoulder-p1-02', 1, 10, 10),
      repsEach('neck-p1-03', 1, 8, 10),
    ],
    [
      repsEach('shoulder-p2-01', 3, 12, 40),
      reps('shoulder-p2-02', 3, 10, 40),
      reps('shoulder-p2-03', 3, 12, 40),
      reps('neck-p2-01', 3, 12, 40),
      repsEach('back-p2-01', 2, 8, 30),
    ],
    [CHEST, NECK, BREATH],
  ),
  shoulder3: protocol(
    [
      walk(300),
      reps('warmup-01', 1, 10, 0),
      repsEach('neck-p1-03', 1, 8, 10),
      reps('shoulder-p2-02', 1, 10, 20),
    ],
    [
      reps('shoulder-p3-03', 3, 10, 45),
      reps('func-07', 3, 12, 45),
      reps('shoulder-p3-01', 3, 10, 45),
      reps('shoulder-p3-02', 3, 10, 45),
      repsEach('shoulder-p2-01', 3, 12, 40),
      hold('func-09', 3, 20, 40),
    ],
    [CHEST, SHOULDER, NECK, BREATH],
  ),
  shoulder4: protocol(
    [
      walk(300),
      reps('warmup-01', 1, 10, 0),
      reps('warmup-02', 1, 10, 0),
      reps('warmup-05', 1, 5, 20),
      reps('shoulder-p2-02', 1, 10, 20),
    ],
    [
      reps('shoulder-p4-02', 3, 10, 45),
      holdEach('shoulder-p4-01', 3, 20, 45),
      holdEach('shoulder-p4-03', 3, 20, 40),
      reps('shoulder-p3-03', 3, 10, 45),
      reps('func-07', 3, 12, 45),
      reps('shoulder-p3-01', 2, 10, 45),
      repsEach('shoulder-p2-01', 2, 12, 40),
    ],
    [CHEST, SHOULDER, CHILD, NECK, BREATH],
  ),

  // ---------- 허리 ----------
  back1: protocol(
    [['back-p1-01'], EASY_WALK],
    [
      reps('back-p1-02', 3, 10, 20),
      holdEach('back-p1-03', 3, 20, 15),
      reps('warmup-02', 2, 8, 20, '아프지 않은 작은 범위로'),
      reps('posture-07', 2, 8, 30, '아프지 않은 높이까지만'),
    ],
    [GLUTE, BREATH],
  ),
  back2: protocol(
    [
      walk(180, '아프지 않은 속도로'),
      reps('back-p1-02', 1, 10, 10),
      holdEach('back-p1-03', 1, 20, 10),
      reps('warmup-02', 1, 10, 0),
    ],
    [
      repsEach('back-p2-01', 3, 8, 40),
      repsEach('back-p2-02', 3, 8, 40),
      holdEach('back-p2-03', 3, 20, 40),
      reps('posture-07', 3, 12, 40),
      repsEach('knee-p2-02', 2, 12, 30),
    ],
    [HIP, GLUTE, BREATH],
  ),
  back3: protocol(
    [
      walk(300),
      reps('warmup-02', 1, 10, 0),
      repsEach('warmup-04', 1, 12, 10),
      repsEach('back-p2-02', 1, 8, 20),
    ],
    [
      reps('back-p3-01', 3, 10, 45),
      reps('back-p3-02', 3, 10, 45),
      repsEach('back-p3-03', 3, 10, 45),
      reps('posture-07', 3, 12, 40),
      reps('func-07', 3, 12, 45),
      holdEach('back-p2-03', 3, 20, 40),
    ],
    [HIP, HAM, GLUTE, CHILD, BREATH],
  ),
  back4: protocol(
    [
      walk(300),
      reps('warmup-02', 1, 10, 0),
      repsEach('warmup-03', 1, 5, 10),
      repsEach('warmup-04', 1, 12, 10),
      reps('back-p3-01', 1, 10, 20, '맨몸으로 숙이는 자세 연습'),
    ],
    [
      reps('back-p4-03', 3, 10, 60),
      repsEach('back-p4-02', 3, 8, 45),
      hold('back-p4-01', 3, 30, 45),
      repsEach('back-p3-03', 3, 10, 45),
      reps('func-07', 3, 12, 45),
      repsEach('back-p2-02', 2, 8, 30),
      holdEach('back-p2-03', 2, 20, 30),
    ],
    [HIP, HAM, GLUTE, CHILD, BREATH],
  ),

  // ---------- 무릎 ----------
  knee1: protocol(
    [repsEach('ankle-p1-02', 1, 20, 10), repsEach('knee-p1-02', 2, 10, 20, '아프지 않은 만큼만')],
    [
      repsEach('knee-p1-01', 3, 10, 30),
      repsEach('knee-p1-03', 3, 10, 30),
      reps('back-p1-02', 2, 10, 20),
    ],
    [HAM, holdEach('ankle-p1-03', 1, 20, 10), BREATH],
  ),
  knee2: protocol(
    [EASY_WALK, repsEach('knee-p1-02', 1, 10, 10), repsEach('knee-p1-01', 1, 10, 10)],
    [
      reps('knee-p2-01', 3, 12, 40),
      repsEach('knee-p2-02', 3, 12, 40),
      hold('knee-p2-03', 5, 10, 40),
      repsEach('knee-p1-03', 3, 10, 30),
      reps('ankle-p2-02', 3, 15, 40),
      repsEach('back-p2-01', 2, 8, 30),
    ],
    [HAM, CALF, GLUTE, BREATH],
  ),
  knee3: protocol(
    [walk(300), repsEach('warmup-04', 1, 12, 10), reps('knee-p2-01', 1, 12, 20)],
    [
      repsEach('knee-p3-01', 3, 10, 45),
      repsEach('knee-p3-02', 3, 8, 45),
      reps('knee-p3-03', 3, 12, 45),
      reps('func-03', 3, 10, 45),
      reps('ankle-p2-02', 3, 15, 40),
      repsEach('knee-p2-02', 2, 12, 30),
      holdEach('back-p2-03', 2, 20, 30),
    ],
    [QUAD, HAM, CALF, GLUTE, BREATH],
  ),
  knee4: protocol(
    [
      walk(300),
      repsEach('warmup-04', 1, 12, 10),
      reps('warmup-06', 1, 10, 10, '왼쪽과 오른쪽을 번갈아'),
      reps('knee-p2-01', 1, 12, 20),
      hold('warmup-07', 2, 30, 20),
    ],
    [
      reps('knee-p4-01', 3, 8, 60),
      hold('knee-p4-03', 3, 30, 45),
      repsEach('knee-p4-02', 3, 10, 45),
      repsEach('knee-p3-02', 3, 8, 45),
      reps('knee-p3-03', 3, 12, 45),
      repsEach('ankle-p3-01', 3, 10, 45),
      hold('func-09', 3, 25, 40),
    ],
    LEG_COOLDOWN,
  ),

  // ---------- 발목 ----------
  ankle1: protocol(
    [repsEach('ankle-p1-02', 2, 20, 15, '앉거나 누워서')],
    [
      holdEach('ankle-p1-01', 2, 45, 20),
      holdEach('ankle-p1-03', 3, 20, 15, '아프지 않은 만큼만 당기기'),
      repsEach('knee-p1-01', 2, 10, 30),
      repsEach('knee-p1-03', 2, 10, 30, '발목에 무게를 싣지 않는 허벅지 운동'),
    ],
    [HAM, BREATH],
  ),
  ankle2: protocol(
    [EASY_WALK, holdEach('ankle-p1-01', 1, 45, 10), repsEach('ankle-p1-02', 1, 20, 10)],
    [
      repsEach('ankle-p2-01', 3, 12, 30, '네 방향을 돌아가며'),
      reps('ankle-p2-02', 3, 15, 40),
      holdEach('ankle-p2-03', 3, 20, 30),
      reps('knee-p2-01', 3, 12, 40),
      repsEach('knee-p2-02', 2, 12, 30),
    ],
    [holdEach('ankle-p1-03', 2, 20, 10), HAM, BREATH],
  ),
  ankle3: protocol(
    [
      walk(300),
      holdEach('ankle-p1-01', 1, 30, 10),
      repsEach('warmup-04', 1, 12, 10),
      reps('ankle-p2-02', 1, 15, 20),
    ],
    [
      repsEach('ankle-p3-01', 3, 10, 45),
      repsEach('ankle-p3-02', 3, 8, 45),
      repsEach('ankle-p3-03', 3, 10, 45),
      repsEach('ankle-p2-01', 2, 12, 30, '네 방향을 돌아가며'),
      reps('func-01', 3, 10, 45),
      holdEach('back-p2-03', 2, 20, 30),
    ],
    [CALF, HAM, GLUTE, BREATH],
  ),
  ankle4: protocol(
    [
      walk(300),
      repsEach('warmup-04', 1, 12, 10),
      reps('warmup-06', 1, 10, 10, '왼쪽과 오른쪽을 번갈아'),
      reps('ankle-p2-02', 1, 15, 20),
      hold('warmup-07', 2, 30, 20),
    ],
    [
      reps('ankle-p4-01', 3, 10, 60),
      repsEach('ankle-p4-02', 3, 10, 45),
      hold('ankle-p4-03', 3, 20, 45),
      repsEach('ankle-p3-01', 3, 10, 45),
      repsEach('ankle-p3-02', 2, 8, 45),
      repsEach('func-05', 3, 8, 45),
      hold('func-09', 3, 25, 40),
    ],
    LEG_COOLDOWN,
  ),

  // ---------- 목 · 등 상부 ----------
  neck1: protocol(
    [EASY_WALK, reps('shoulder-p1-02', 1, 10, 10)],
    [
      reps('neck-p1-01', 3, 8, 20),
      repsEach('neck-p1-02', 2, 5, 20),
      repsEach('neck-p1-03', 3, 8, 20),
      reps('back-p1-02', 2, 10, 20),
    ],
    [NECK, CHEST, BREATH],
  ),
  neck2: protocol(
    [
      walk(180),
      repsEach('neck-p1-02', 1, 5, 10),
      repsEach('neck-p1-03', 1, 8, 10),
      reps('neck-p1-01', 1, 10, 10),
    ],
    [
      reps('neck-p2-01', 3, 12, 40),
      reps('neck-p2-02', 3, 10, 40),
      hold('neck-p2-03', 4, 10, 30),
      reps('shoulder-p2-03', 3, 12, 40),
      repsEach('back-p2-01', 3, 8, 30),
    ],
    [NECK, CHEST, CHILD, BREATH],
  ),
  neck3: protocol(
    [
      walk(300),
      reps('warmup-02', 1, 10, 0),
      repsEach('neck-p1-03', 1, 8, 10),
      reps('neck-p2-02', 1, 10, 20),
    ],
    [
      reps('neck-p3-01', 3, 12, 45),
      reps('neck-p3-02', 3, 10, 45),
      reps('shoulder-p3-02', 3, 10, 45),
      hold('neck-p3-03', 3, 20, 40),
      repsEach('shoulder-p2-01', 3, 12, 40),
      reps('posture-02', 2, 10, 20),
    ],
    [NECK, CHEST, SHOULDER, CHILD, BREATH],
  ),
  neck4: protocol(
    [
      walk(300),
      reps('warmup-01', 1, 10, 0),
      reps('warmup-02', 1, 10, 0),
      reps('neck-p2-02', 1, 10, 20),
    ],
    [
      reps('neck-p4-02', 3, 10, 45),
      hold('neck-p4-01', 3, 30, 40),
      reps('neck-p3-01', 3, 12, 45),
      reps('neck-p3-02', 3, 10, 45),
      hold('back-p4-01', 3, 30, 45),
      hold('neck-p3-03', 3, 25, 40),
    ],
    [['neck-p4-03'], NECK, CHEST, SHOULDER, BREATH],
  ),

  // ---------- 저항성 ----------
  ...(() => {
    const LIGHT = '5번은 더 할 수 있는 가벼운 무게';
    const HEAVY = '최대의 80%쯤. 5번 들고 2~3번 더 할 수 있는 무게';
    const MIDDLE = '마지막에 2번쯤 더 할 수 있는 무게';
    const EASY = '15번을 채울 수 있는 가벼운 무게';
    return {
      start: protocol(
        LIFT_WARMUP,
        [
          reps('func-02', 3, 10, 60, LIGHT),
          reps('res-01', 3, 10, 60, LIGHT),
          repsEach('res-03', 3, 10, 60, LIGHT),
          reps('jump-05', 3, 12, 60, '맨몸으로'),
          reps('res-04', 2, 12, 60, LIGHT),
          repsEach('back-p2-01', 2, 8, 30),
          hold('func-09', 3, 20, 40, '무릎을 대고 해도 됩니다'),
        ],
        FULL_COOLDOWN,
      ),
      strength: protocol(
        LIFT_WARMUP,
        [
          reps('func-02', 3, 5, 150, HEAVY),
          reps('res-01', 3, 5, 150, HEAVY),
          reps('func-04', 3, 5, 150, HEAVY),
          repsEach('res-03', 3, 5, 120, HEAVY),
          reps('res-05', 3, 6, 120, MIDDLE),
          repsEach('func-08', 3, 10, 45),
          hold('func-09', 3, 30, 40),
        ],
        FULL_COOLDOWN,
      ),
      hypertrophy: protocol(
        LIFT_WARMUP,
        [
          reps('func-02', 3, 10, 90, MIDDLE),
          reps('res-01', 3, 10, 90, MIDDLE),
          repsEach('res-03', 3, 10, 60, MIDDLE),
          repsEach('jump-04', 2, 10, 90, MIDDLE),
          reps('res-02', 2, 10, 60, '10번이 어려우면 무릎을 대고'),
          reps('res-04', 2, 12, 60, MIDDLE),
          reps('res-05', 2, 10, 60, MIDDLE),
          reps('jump-05', 3, 12, 60, MIDDLE),
          reps('res-07', 2, 12, 45, MIDDLE),
          reps('res-08', 2, 12, 45, MIDDLE),
        ],
        FULL_COOLDOWN,
      ),
      endurance: protocol(
        FULL_WARMUP,
        [
          reps('func-01', 3, 20, 45, '맨몸으로'),
          reps('func-06', 3, 15, 45, '15번을 채울 수 있는 높이'),
          reps('func-07', 3, 15, 45, EASY),
          repsEach('func-05', 3, 12, 45, '맨몸으로'),
          reps('res-06', 3, 20, 45, '맨몸으로'),
          reps('jump-05', 3, 15, 45, '맨몸으로'),
          hold('func-09', 3, 40, 45),
        ],
        FULL_COOLDOWN,
      ),
    };
  })(),
};
