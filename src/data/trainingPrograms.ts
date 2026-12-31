import type { Program } from '@/features/exercise/exerciseTypes';

import { JUMP_WARMUP, LEG_COOLDOWN, protocol, PROTOCOLS } from './protocols';

/**
 * 저항성 · 유산소 프로그램.
 *
 * 참고한 자료(2026-12-31 웹 확인)
 *  - ACSM 2026 저항운동 권고 안내: 근력은 최대의 약 80% 무게로 2~3세트, 근비대는 근육마다 주 10세트쯤.
 *    끝까지 못 들 때까지 하는 것은 꼭 필요하지 않다. (공개 안내의 검색 요약만 확인, 논문 원문은 미확인)
 *  - Schoenfeld 외 2021, Sports 9(2):32: 전통 기준은 근비대 8~12회, 근지구력 15회 이상
 *  - Helgerud 외 2007: 4분 x 4번(최대 심박 90~95%), 사이 3분(70%), 주 3회 8주 (2차 자료로 확인)
 *  - 미국 CDC: 말하기로 강도 재기
 *
 * 운동 고르기, 휴식, 무게 올리는 기준, 주당 횟수를 줄인 것은 새로 정했다. ⚠️ 전문가 검수 전이다.
 */
const base = { bodyRegion: null, phase: null } as const;
const resistance = {
  ...base,
  category: 'resistance',
  stopRule: '운동 중 통증이 6점 이상으로 올라가거나, 저림·힘 빠짐이 생기면 즉시 중단하세요.',
} as const;
const cardio = {
  ...base,
  category: 'cardio',
  stopRule: '가슴 통증, 어지러움, 심한 숨참이 있거나 통증이 6점 이상으로 올라가면 즉시 중단하세요.',
} as const;

const runWarmup = (seconds: number, note = '숨이 살짝 빨라질 만큼') =>
  [['card-01', { durationSeconds: seconds, note }], ...JUMP_WARMUP.slice(1)] as const;
const RUN_COOLDOWN = [['card-06'], ...LEG_COOLDOWN.slice(1)] as const;

export const RESISTANCE_PROGRAMS: readonly Program[] = [
  {
    ...resistance,
    id: 'resistance_start',
    title: '처음 하는 전신 근력운동',
    description: '무게보다 자세를 먼저 익히는 전신 루틴입니다.',
    targetUser: '근력운동이 처음이거나 한 달 넘게 쉰 사람',
    goal: '자세 익히기',
    level: 'beginner',
    durationMinutes: 48,
    frequencyPerWeek: '주 2~3회, 하루 이상 쉬고',
    ...PROTOCOLS.start,
    progressionRule:
      '모든 세트를 같은 자세로 채우는 날이 두 번 이어지면 근비대나 근력으로 넘어갑니다.',
    caution:
      '처음 2주는 운동마다 2세트만 하세요. 다음 날 뻐근할 수 있어요. 관절이 아프면 무게를 줄이세요.',
  },
  {
    ...resistance,
    id: 'resistance_strength',
    title: '근력 키우기',
    description: '무거운 무게를 적은 횟수로 들고 길게 쉬어 드는 힘을 키웁니다.',
    targetUser: '기본 동작 자세가 안정된 사람',
    goal: '최대 근력 높이기',
    level: 'intermediate',
    durationMinutes: 67,
    frequencyPerWeek: '주 2회',
    ...PROTOCOLS.strength,
    progressionRule: '세 세트 모두 5회를 바른 자세로 채우면 다음에 한 단계(1~2kg) 올립니다.',
    caution:
      '웜업의 연습 세트를 건너뛰지 마세요. 청소년은 최대 무게를 재지 말고 자세가 되는 무게까지만 올립니다.',
  },
  {
    ...resistance,
    id: 'resistance_hypertrophy',
    title: '근육 키우기 (근비대)',
    description: '주 2회 하면 가슴, 등, 허벅지를 각각 일주일에 10세트씩 쓰게 짰습니다.',
    targetUser: '처음 시작 루틴을 마치고 근육을 키우고 싶은 사람',
    goal: '근육량 늘리기',
    level: 'intermediate',
    durationMinutes: 61,
    frequencyPerWeek: '주 2회',
    ...PROTOCOLS.hypertrophy,
    progressionRule: '모든 세트에서 12회를 채우면 무게를 한 단계 올리고 다시 8~10회로 시작합니다.',
    caution:
      '끝까지 못 들 때까지 할 필요는 없습니다. 잠과 단백질이 모자라면 세트를 늘려도 잘 크지 않습니다.',
  },
  {
    ...resistance,
    id: 'resistance_endurance',
    title: '근지구력 키우기',
    description: '가벼운 무게를 많이 반복하고 짧게 쉬어 오래 버티는 힘을 기릅니다.',
    targetUser: '체력검사, 등산, 구기 종목을 준비하는 사람',
    goal: '오래 버티는 힘 기르기',
    level: 'beginner',
    durationMinutes: 50,
    frequencyPerWeek: '주 2~3회',
    ...PROTOCOLS.endurance,
    progressionRule: '모든 세트를 채우면 세트를 하나 늘리고, 그다음에 쉬는 시간을 줄입니다.',
    caution: '횟수를 채우려고 자세를 무너뜨리지 마세요. 자세가 흔들리면 그 세트는 끝입니다.',
  },
];

export const CARDIO_PROGRAMS: readonly Program[] = [
  {
    ...cardio,
    id: 'cardio_start',
    title: '걷기 달리기 번갈아 하기',
    description: '1분 달리고 2분 걷기를 6번 되풀이합니다.',
    targetUser: '10분을 쉬지 않고 달리기 어려운 사람',
    goal: '달리는 몸 만들기',
    level: 'beginner',
    durationMinutes: 40,
    frequencyPerWeek: '주 3회, 하루 걸러',
    ...protocol(
      runWarmup(300),
      [['card-02', { note: '말할 수 있는 속도. 힘든 정도 10점 중 5~6점' }]],
      RUN_COOLDOWN,
    ),
    progressionRule:
      '6번을 같은 속도로 마치면 달리기를 1분씩 늘리고 걷기를 줄입니다. 20분을 이어 달리면 다음 루틴으로 갑니다.',
    caution: '숨보다 무릎과 정강이가 늦게 적응합니다. 숨이 편해도 매일 달리지 마세요.',
  },
  {
    ...cardio,
    id: 'cardio_base',
    title: '편하게 20분 달리기',
    description: '말할 수 있는 속도로 20분을 이어 달립니다.',
    targetUser: '10분 넘게 이어 달릴 수 있는 사람',
    goal: '기초 지구력 쌓기',
    level: 'beginner',
    durationMinutes: 44,
    frequencyPerWeek: '주 3회',
    ...protocol(
      runWarmup(300),
      [['card-03', { note: '말은 되고 노래는 어려운 속도. 힘든 정도 10점 중 5~6점' }]],
      RUN_COOLDOWN,
    ),
    progressionRule:
      '20분이 편해지면 한 번에 5분 이내로 늘립니다. 30분이 편하면 인터벌을 주 1회 섞습니다.',
    caution: '너무 느리다고 느껴지는 속도가 맞습니다. 자전거나 수영으로 바꿔도 됩니다.',
  },
  {
    ...cardio,
    id: 'cardio_interval_short',
    title: '1분 인터벌 8번',
    description: '1분 빠르게, 1분 30초 천천히를 8번 되풀이합니다.',
    targetUser: '20분을 편하게 이어 달리는 사람, 구기 종목을 하는 사람',
    goal: '빠른 속도와 회복력',
    level: 'intermediate',
    durationMinutes: 43,
    frequencyPerWeek: '주 1~2회, 이틀 이상 쉬고',
    ...protocol(
      runWarmup(300),
      [['card-04', { note: '몇 마디밖에 못 하는 속도. 힘든 정도 10점 중 7~8점' }]],
      RUN_COOLDOWN,
    ),
    progressionRule: '8번을 같은 속도로 마치면 10번까지 늘립니다. 그다음에 4분 인터벌로 갑니다.',
    caution: '전날 다리 근력운동을 세게 했다면 하루 미루세요.',
  },
  {
    ...cardio,
    id: 'cardio_interval_long',
    title: '4분 인터벌 4번',
    description:
      '4분 빠르게, 3분 천천히를 4번 되풀이합니다. 최대 체력을 높이는 데 많이 쓰는 방법입니다.',
    targetUser: '1분 인터벌을 10번까지 마친 사람',
    goal: '최대 체력 끌어올리기',
    level: 'intermediate',
    durationMinutes: 54,
    frequencyPerWeek: '주 1~2회, 이틀 이상 쉬고',
    ...protocol(
      runWarmup(600, '마지막 3분은 천천히 달리기'),
      [['card-05', { note: '몇 마디밖에 못 하는 속도. 힘든 정도 10점 중 8점쯤' }]],
      RUN_COOLDOWN,
    ),
    progressionRule: '4번 모두 같은 거리를 달리면 속도를 조금 올립니다. 횟수는 늘리지 않습니다.',
    caution: '가장 힘든 루틴입니다. 감기 기운이 있거나 잠을 못 잔 날에는 편하게 달리기로 바꾸세요.',
  },
];
