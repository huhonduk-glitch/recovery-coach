import type { Dose, Program } from '@/features/exercise/exerciseTypes';

import {
  FULL_WARMUP,
  hold,
  holdEach,
  JUMP_WARMUP,
  LEG_COOLDOWN,
  protocol,
  reps,
  repsEach,
} from './protocols';

/**
 * 제자리멀리뛰기 4국면과 약점 보강.
 *
 * 세트·횟수·강도 메모는 제작자의 옛 트레이닝 플랫폼 값을 옮겼다.
 * 휴식 시간, 주당 횟수, 운동 고른 순서는 새로 정했다. ⚠️ 검수 전이다.
 */
const base = {
  category: 'peExam',
  bodyRegion: null,
  phase: null,
  stopRule: '운동 중 통증이 6점 이상으로 올라가거나, 저림·힘 빠짐이 생기면 즉시 중단하세요.',
} as const;

const d = (sets: number, reps: number, note: string, restSeconds?: number): Dose =>
  restSeconds === undefined ? { sets, reps, note } : { sets, reps, note, restSeconds };

export const JUMP_PHASE_PROGRAMS: readonly Program[] = [
  {
    ...base,
    id: 'jump_phase1',
    title: '제자리멀리뛰기 1국면 · 기초',
    description: '도약 자세와 착지를 몸에 익히고 기본 근력을 만듭니다.',
    targetUser: '실기 준비를 시작하는 사람, 착지가 흔들리는 사람',
    goal: '움직임 익히기 · 부상 예방 바탕',
    level: 'beginner',
    durationMinutes: 53,
    frequencyPerWeek: '주 2회',
    ...protocol(
      JUMP_WARMUP,
      [
        ['jump-03', d(2, 5, '낮은 높이로 착지에 집중')],
        ['jump-02', d(3, 5, '30cm 박스')],
        ['jump-01', d(3, 5, '절반 힘으로 기술에 집중')],
        ['func-02', d(3, 10, '맨몸 또는 가벼운 덤벨', 90)],
        ['jump-04', { ...d(3, 8, '좌우 각 8회, 맨몸'), perSide: true }],
        ['jump-05', d(3, 12, '맨몸 또는 가벼운 바벨')],
        ['func-09', { sets: 3, durationSeconds: 30, note: '무릎을 대고 해도 됩니다' }],
      ],
      LEG_COOLDOWN,
    ),
    progressionRule:
      '30cm 드롭 랜딩을 흔들림 없이 하고, 같은 자세로 5번 뛸 수 있으면 2국면으로 갑니다.',
    caution: '기록 욕심보다 착지가 먼저입니다. 점프는 몸이 덜 지친 앞부분에 합니다.',
  },
  {
    ...base,
    id: 'jump_phase2',
    title: '제자리멀리뛰기 2국면 · 전환',
    description: '무게를 조금씩 올리고 빠르게 뛰는 운동을 더합니다.',
    targetUser: '1국면을 마친 사람',
    goal: '근력 늘리기',
    level: 'intermediate',
    durationMinutes: 59,
    frequencyPerWeek: '주 2회',
    ...protocol(
      JUMP_WARMUP,
      [
        ['jump-02', d(3, 5, '40cm 박스')],
        ['jump-01', d(3, 5, '70% 힘, 기록 재기')],
        ['jump-06', d(3, 8, '가벼운 덤벨')],
        ['func-02', d(3, 10, '1국면보다 5~10kg 무겁게', 90)],
        ['jump-04', { ...d(3, 10, '좌우 각 10회, 덤벨 5~10kg'), perSide: true }],
        ['jump-05', d(3, 10, '20~30kg 더하기')],
        ['func-09', { sets: 3, durationSeconds: 45, note: '무릎을 떼고' }],
      ],
      LEG_COOLDOWN,
    ),
    progressionRule: '40cm 드롭 랜딩이 안정되고 무게를 올려도 자세가 유지되면 3국면으로 갑니다.',
    caution: '무게를 올린 날은 점프 횟수를 늘리지 않습니다.',
  },
  {
    ...base,
    id: 'jump_phase3',
    title: '제자리멀리뛰기 3국면 · 특화',
    description: '실전에 가까운 강도로 뛰며 폭발력을 가장 크게 끌어올립니다.',
    targetUser: '2국면을 마치고 스쿼트 자세가 안정된 사람',
    goal: '폭발력 끌어올리기',
    level: 'intermediate',
    durationMinutes: 66,
    frequencyPerWeek: '주 2회',
    ...protocol(
      JUMP_WARMUP,
      [
        ['jump-01', d(4, 5, '90% 힘, 실전처럼', 90)],
        ['jump-07', d(3, 3, '스쿼트 5회(최대의 70%) → 30초 쉬고 점프 3번')],
        ['jump-06', d(3, 6, '2국면보다 조금 무겁게')],
        ['func-04', d(3, 8, '20~30kg 더하기, 자세가 되는 만큼만', 90)],
        ['jump-04', { ...d(3, 8, '좌우 각 8회, 덤벨 10~15kg'), perSide: true }],
        ['jump-05', d(3, 8, '30~50kg 더하고 맨 위에서 버티기')],
        ['func-09', { sets: 3, durationSeconds: 45, note: '한 팔이나 한 발 들기' }],
      ],
      LEG_COOLDOWN,
    ),
    progressionRule: '기록이 2~3번 연속 비슷하게 나오고 시험이 가까워지면 4국면으로 갑니다.',
    caution: '컨트라스트 점프는 지도자가 있을 때만 합니다. 없으면 건너뜁니다.',
  },
  {
    ...base,
    id: 'jump_phase4',
    title: '제자리멀리뛰기 4국면 · 피킹',
    description: '훈련량을 줄여 피로를 빼고 시험처럼 뜁니다.',
    targetUser: '시험을 앞둔 사람',
    goal: '최고 기록 내기',
    level: 'intermediate',
    durationMinutes: 47,
    frequencyPerWeek: '주 2회',
    ...protocol(
      JUMP_WARMUP,
      [
        ['jump-01', d(3, 3, '모의 테스트, 주 1회', 120)],
        ['jump-07', d(2, 3, '스쿼트 3회(최대의 80%) → 30초 쉬고 점프 3번')],
        ['jump-06', d(2, 5, '가장 빠르게')],
        ['func-02', d(2, 6, '무겁게, 횟수는 적게', 120)],
        ['jump-05', d(2, 6, '최대의 80% 이상', 120)],
      ],
      LEG_COOLDOWN,
    ),
    progressionRule: '시험 전 마지막 며칠은 새 운동을 넣지 않고 가볍게 몸만 풉니다.',
    caution: '몸이 무거운 날은 기록을 재지 않습니다.',
  },
];

/** 부족한 능력 → 보강 루틴 */
export const JUMP_BOOST_PROGRAMS: readonly Program[] = [
  {
    ...base,
    id: 'jump_boost_technique',
    title: '제자리멀리뛰기 보강 · 기술',
    description: '팔 스윙과 도약 타이밍, 착지를 다시 다듬습니다.',
    targetUser: '힘은 좋은데 기록이 들쭉날쭉한 사람',
    goal: '도약과 착지 다듬기',
    level: 'beginner',
    durationMinutes: 34,
    frequencyPerWeek: '주 1~2회',
    ...protocol(
      JUMP_WARMUP,
      [
        ['jump-03'],
        ['jump-02'],
        ['jump-01', d(3, 5, '절반 힘으로 영상을 찍어 확인')],
        holdEach('func-10', 2, 25, 20),
        hold('func-09', 3, 25, 40),
      ],
      LEG_COOLDOWN,
    ),
    progressionRule: '다섯 번 모두 같은 리듬으로 뛰면 힘을 70%로 올립니다.',
    caution: '국면 훈련과 같은 날에는 하지 않습니다. 점프 횟수가 너무 많아집니다.',
  },
  {
    ...base,
    id: 'jump_boost_power',
    title: '제자리멀리뛰기 보강 · 파워',
    description: '엉덩이와 뒤 허벅지의 힘을 길러 빠르게 쓰는 연습을 합니다.',
    targetUser: '자세는 좋은데 멀리 나가지 않는 사람 (1국면을 마친 뒤)',
    goal: '하체 폭발력 늘리기',
    level: 'intermediate',
    durationMinutes: 50,
    frequencyPerWeek: '주 1회',
    ...protocol(
      JUMP_WARMUP,
      [
        ['jump-06', d(3, 8, '가벼운 덤벨, 속도 먼저')],
        ['jump-05', d(3, 10, '맨 위에서 2초')],
        ['func-04', d(3, 10, '자세가 유지되는 무게', 90)],
        ['jump-04', { ...d(3, 8, '좌우 각 8회, 맨몸 또는 가벼운 덤벨'), perSide: true }],
        hold('func-09', 3, 30, 40),
      ],
      LEG_COOLDOWN,
    ),
    progressionRule: '마지막 세트까지 속도가 유지되면 무게를 조금 올립니다.',
    caution: '다리가 많이 뭉친 날은 쉽니다.',
  },
  {
    ...base,
    id: 'jump_boost_flexibility',
    title: '제자리멀리뛰기 보강 · 유연성',
    description: '고관절과 뒤 허벅지를 풀어 다리를 앞으로 뻗기 쉽게 합니다.',
    targetUser: '공중에서 다리를 앞으로 뻗기 어려운 사람',
    goal: '고관절 · 뒤 허벅지 움직임 넓히기',
    level: 'beginner',
    durationMinutes: 21,
    frequencyPerWeek: '주 3~5회',
    ...protocol(
      FULL_WARMUP.filter(([id]) => ['card-01', 'warmup-02', 'warmup-07'].includes(id)),
      [
        repsEach('warmup-04', 2, 12, 15),
        repsEach('warmup-03', 2, 6, 15),
        reps('warmup-06', 2, 10, 15, '왼쪽과 오른쪽을 번갈아'),
        reps('warmup-05', 2, 6, 20),
        holdEach('posture-06', 2, 30, 10),
        holdEach('cool-02', 2, 30, 10),
        hold('cool-07', 2, 40, 10),
      ],
      [hold('cool-06', 1, 40, 10), hold('cool-09', 1, 60, 0)],
    ),
    progressionRule: '반동 없이 편하게 움직이면 범위를 조금씩 넓힙니다.',
    caution: '당기는 느낌까지만 하고 아프면 범위를 줄입니다.',
  },
];
