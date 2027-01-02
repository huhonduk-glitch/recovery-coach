import type { ExerciseCategory } from '@/features/exercise/exerciseTypes';

import type { Clip3dId } from './clips3d';

/**
 * 「운동」 탭 메뉴.
 *
 * category 가 null 이면 아직 내용이 없는 항목이라 「준비 중」으로 보이고 눌리지 않는다.
 * 내용을 채우면 category 만 이어 주면 열린다.
 */
export type SectionId = 'recovery' | 'training';

export interface MenuItem {
  id: string;
  label: string;
  desc: string;
  category: ExerciseCategory | null;
  /** 왼쪽에 보일 그림 (clips3d.ts) */
  motion?: Clip3dId;
}

export interface MenuGroup {
  label: string;
  items: readonly MenuItem[];
}

export interface MenuSection {
  id: SectionId;
  label: string;
  desc: string;
  groups: readonly MenuGroup[];
}

export const MENU: readonly MenuSection[] = [
  {
    id: 'recovery',
    label: '재활',
    desc: '아픈 부위를 단계별로 회복해요',
    groups: [
      {
        label: '부위 고르기',
        items: [
          {
            id: 'knee',
            label: '무릎',
            desc: '4단계, 통과 기준을 채우며 올라가요',
            category: 'kneeRecovery',
            motion: 'wallSquat',
          },
          {
            id: 'shoulder',
            label: '어깨',
            desc: '4단계',
            category: 'shoulderRecovery',
            motion: 'stickV',
          },
          {
            id: 'ankle',
            label: '발목',
            desc: '4단계',
            category: 'ankleRecovery',
            motion: 'calfRaise',
          },
          { id: 'back', label: '허리', desc: '4단계', category: 'backRecovery', motion: 'birdDog' },
          {
            id: 'neck',
            label: '목·등',
            desc: '4단계',
            category: 'neckUpperBackRecovery',
            motion: 'neckSide',
          },
          { id: 'elbow', label: '팔꿈치', desc: '준비 중', category: null },
        ],
      },
    ],
  },
  {
    id: 'training',
    label: '트레이닝',
    desc: '목적에 맞게 몸을 키우고 끌어올려요',
    groups: [
      {
        label: '짧게',
        items: [
          {
            id: 'quick',
            label: '5분 루틴',
            desc: '목과 어깨, 골반, 발목. 전후를 비교해요',
            category: 'quick',
            motion: 'sideBend',
          },
        ],
      },
      {
        label: '저항성',
        items: [
          {
            id: 'resistance',
            label: '근력과 근육',
            desc: '처음 시작, 근력, 근비대, 근지구력',
            category: 'resistance',
            motion: 'curl',
          },
        ],
      },
      {
        label: '유산소',
        items: [
          {
            id: 'cardio',
            label: '달리기',
            desc: '걷기와 번갈아, 기초 지구력, 인터벌',
            category: 'cardio',
            motion: 'run',
          },
        ],
      },
      {
        label: '기능성',
        items: [
          {
            id: 'functional',
            label: '기본 움직임',
            desc: '스쿼트, 힌지, 런지, 밀기, 당기기',
            category: 'functional',
            motion: 'goblet',
          },
          {
            id: 'posture',
            label: '자세',
            desc: '굽은 등과 앞으로 나온 목',
            category: 'posture',
            motion: 'wallAngel',
          },
          {
            id: 'warmup',
            label: '웜업',
            desc: '운동 전 몸 데우기',
            category: 'dynamicWarmup',
            motion: 'legSwing',
          },
        ],
      },
      {
        label: '체대입시',
        items: [
          {
            id: 'jump',
            label: '제자리멀리뛰기',
            desc: '기록 재기, 시기별 훈련, 약점 보강',
            category: 'peExam',
            motion: 'broadJump',
          },
          { id: 'peExamOthers', label: '나머지 실기 종목', desc: '준비 중', category: null },
        ],
      },
    ],
  },
];

export function getMenuItem(id: string): MenuItem | undefined {
  return MENU.flatMap((s) => s.groups.flatMap((g) => g.items)).find((i) => i.id === id);
}
