import type { Program } from '@/features/exercise/exerciseTypes';

import { holdEach, protocol, reps, repsEach } from './protocols';

/**
 * 5분 루틴. 시작 전과 끝난 뒤에 같은 동작을 해 보고 스스로 비교한다.
 *
 * 구성은 재활 · 기능성 채널 조사에서 배웠다(docs/CHANNEL_RESEARCH.md).
 * 아래 3개는 도수치료 교육 게시물에서 혼자 할 수 있는 것만 골랐다(docs/PHYSIOMOVE_REVIEW.md).
 * 운동 고르기, 세트 · 횟수, 비교 동작은 새로 정했다. ⚠️ 전문가 검수 전이다.
 */
const base = {
  category: 'quick',
  bodyRegion: null,
  phase: null,
  level: 'beginner',
  durationMinutes: 5,
  frequencyPerWeek: '주 3회부터, 편하면 더 자주',
  progressionRule: '5분이 가볍게 느껴지면 트레이닝의 「기본 움직임」으로 넘어갑니다.',
  stopRule: '운동 중 통증이 6점 이상으로 올라가거나, 저림·힘 빠짐이 생기면 즉시 중단하세요.',
} as const;

export const QUICK_PROGRAMS: readonly Program[] = [
  {
    ...base,
    id: 'quick_neck',
    title: '목과 어깨 5분',
    description: '화면을 오래 본 날, 굳은 목과 가슴 앞을 풀어 줍니다.',
    targetUser: '책상에 오래 앉아 목과 어깨가 뻣뻣한 사람',
    goal: '목과 어깨 부드럽게',
    ...protocol(
      [],
      [
        reps('warmup-01', 1, 10, 0),
        reps('posture-02', 2, 10, 20),
        reps('posture-08', 1, 10, 15),
        holdEach('cool-05', 1, 30, 10),
        holdEach('cool-10', 1, 20, 10),
      ],
      [],
    ),
    selfCheck:
      '바르게 앉아 고개를 오른쪽, 왼쪽으로 천천히 한 번씩 돌려요. 어느 쪽이 더 뻣뻣한가요?',
    caution: '팔이 저리거나 어지러우면 멈추고 전문가와 상담하세요.',
  },
  {
    ...base,
    id: 'quick_hip',
    title: '골반과 엉덩이 5분',
    description: '오래 앉아 있던 몸을 펴고 엉덩이 힘을 깨웁니다.',
    targetUser: '하루에 오래 앉아 있는 사람',
    goal: '앉았다 일어나기 가볍게',
    ...protocol(
      [],
      [
        reps('warmup-02', 1, 10, 0),
        holdEach('posture-06', 1, 30, 10),
        reps('posture-07', 2, 12, 20),
        reps('func-01', 2, 8, 20),
      ],
      [],
    ),
    selfCheck: '의자에 앉았다가 손을 짚지 않고 세 번 일어나요. 얼마나 가볍게 일어나지나요?',
    caution: '허리나 무릎이 아프면 움직이는 폭을 줄이세요.',
  },
  {
    ...base,
    id: 'quick_ankle',
    title: '발목과 종아리 5분',
    description: '많이 걷거나 뛴 날, 종아리를 쓰고 늘린 뒤 균형을 잡습니다.',
    targetUser: '발목이 뻣뻣하거나 종아리가 자주 뭉치는 사람',
    goal: '발목 부드럽게, 균형 잡기',
    ...protocol(
      [],
      [reps('res-06', 2, 12, 30), holdEach('cool-03', 1, 30, 10), holdEach('func-10', 1, 30, 10)],
      [],
    ),
    selfCheck:
      '벽 앞에 서서 뒤꿈치를 붙인 채 무릎을 벽 쪽으로 굽혀요. 양쪽 발목이 얼마나 부드럽게 굽혀지나요?',
    caution: '최근에 발목을 삐어 붓거나 딛기 힘들면 하지 말고 진료를 먼저 받으세요.',
  },
  {
    ...base,
    id: 'quick_neck_back',
    title: '목 뒤와 날개뼈 5분',
    description: '고개를 오래 숙인 날, 목 뒤와 날개뼈 사이를 풀어 줍니다.',
    targetUser: '목 뒤나 날개뼈 사이가 자주 뻐근한 사람',
    goal: '고개 숙이고 돌리기 부드럽게',
    ...protocol(
      [],
      [
        reps('cool-13', 1, 8, 10),
        reps('cool-12', 1, 4, 10),
        holdEach('cool-11', 2, 20, 10),
        reps('posture-02', 2, 10, 15),
      ],
      [],
    ),
    selfCheck: '바르게 앉아 턱을 가슴 쪽으로 천천히 숙여요. 목 뒤가 얼마나 당기나요?',
    caution: '목을 다친 적이 있거나 팔이 저리면 하지 말고 전문가와 먼저 상담하세요.',
  },
  {
    ...base,
    id: 'quick_overhead',
    title: '팔 들기 5분',
    description: '만세 할 때 당기는 겨드랑이 뒤와 옆구리를 풀고, 날개뼈 힘을 씁니다.',
    targetUser: '팔을 머리 위로 들 때 뻣뻣한 사람',
    goal: '팔을 머리 위로 편하게',
    ...protocol(
      [],
      [holdEach('cool-14', 1, 30, 10), holdEach('cool-15', 2, 20, 10), reps('func-13', 2, 10, 20)],
      [],
    ),
    selfCheck: '벽에 등을 대고 두 팔을 머리 위로 천천히 들어요. 어디서부터 당기나요?',
    caution: '어깨가 찌르듯 아프거나 빠진 적이 있으면 하지 말고 전문가와 먼저 상담하세요.',
  },
  {
    ...base,
    id: 'quick_pelvis',
    title: '골반 버티기 5분',
    description: '한쪽 다리로 설 때 골반이 기울지 않게 버티는 힘을 씁니다.',
    targetUser: '걷거나 뛸 때 골반이 한쪽으로 기우는 느낌이 드는 사람',
    goal: '골반 흔들리지 않게 버티기',
    ...protocol(
      [],
      [
        repsEach('func-11', 2, 8, 20),
        repsEach('func-12', 1, 8, 10),
        holdEach('cool-04', 1, 30, 10),
      ],
      [],
    ),
    selfCheck: '손과 무릎을 대고 엎드려 한쪽 무릎을 살짝 들어요. 어느 쪽에서 골반이 더 기우나요?',
    caution: '허리나 엉덩이에서 다리로 저림이 뻗치면 하지 말고 전문가와 먼저 상담하세요.',
  },
];
