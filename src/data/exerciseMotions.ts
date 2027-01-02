import type { ImageSourcePropType } from 'react-native';

import anklePump from '../../assets/clips/ankle-p1-02.mp4';
import calfRaise from '../../assets/clips/ankle-p2-02.mp4';
import kneeBend from '../../assets/clips/knee-p1-02.mp4';
import quadSet from '../../assets/clips/knee-p1-01.mp4';
import seatedLegRaise from '../../assets/clips/knee-p1-03.mp4';

import { CLIP_NOTE, CLIP_OF, CLIPS_3D } from './clips3d';

/**
 * 직접 만든 움직이는 그림과 3D 화면 등록표. 3D 근육 영상은 clips3d.ts 에 있다.
 *
 * 남의 영상은 여기에 넣지 않는다. 유튜브 링크는 exerciseVideos.ts 에 둔다.
 * 그림의 원본과 고치는 법: assets/clips/README.md
 */
export interface ExerciseClip {
  video: string | { uri: string };
  poster: ImageSourcePropType;
  /** 그림과 글 설명이 다를 수 있는 점 */
  note: string;
  /** 가로 ÷ 세로 */
  ratio: number;
  /** 3D 모형으로 만든 것(출처를 함께 보여 준다) */
  is3d?: boolean;
}

const DRAWN = 960 / 470;

export const EXERCISE_CLIPS: Record<string, ExerciseClip> = {
  'knee-p1-01': {
    video: quadSet,
    poster: require('../../assets/clips/knee-p1-01.jpg'),
    note: '그림의 3초는 예시예요. 버티는 시간과 횟수는 글 설명을 따라요.',
    ratio: DRAWN,
  },
  'knee-p1-02': {
    video: kneeBend,
    poster: require('../../assets/clips/knee-p1-02.jpg'),
    note: '그림의 각도는 예시예요. 아프지 않은 데까지만 굽혀요.',
    ratio: DRAWN,
  },
  'knee-p1-03': {
    video: seatedLegRaise,
    poster: require('../../assets/clips/knee-p1-03.jpg'),
    note: '무릎이 처지면 들지 말고 쿼드셋부터 해요.',
    ratio: DRAWN,
  },
  'ankle-p1-02': {
    video: anklePump,
    poster: require('../../assets/clips/ankle-p1-02.jpg'),
    note: '그림은 허벅지가 붉게 보이지만, 발목을 크게 움직이는 데 집중해요.',
    ratio: DRAWN,
  },
  'ankle-p2-02': {
    video: calfRaise,
    poster: require('../../assets/clips/ankle-p2-02.jpg'),
    note: '그림의 속도는 예시예요. 올린 뒤 2초 버티고 더 천천히 내려요.',
    ratio: DRAWN,
  },
};

/** 운동에 보여 줄 움직이는 그림. 손으로 그린 것이 있으면 먼저 쓴다. */
export function clipFor(exerciseId: string): ExerciseClip | undefined {
  const drawn = EXERCISE_CLIPS[exerciseId];
  const id = CLIP_OF[exerciseId];
  if (drawn || !id) return drawn;
  const note = `붉은 근육은 힘을 쓰는 곳, 파란 근육은 늘어나는 곳이에요. ${CLIP_NOTE[exerciseId] ?? '속도와 횟수는 글 설명을 따라요.'}`;
  return { ...CLIPS_3D[id], note, ratio: 4 / 3, is3d: true };
}

export interface Exercise3d {
  url: string;
  label: string;
}

const BODY_3D = 'https://huhonduk-glitch.github.io/body3d/action.html';
const HEEL_RAISE: Exercise3d = { url: `${BODY_3D}?move=rise&body=1`, label: '발꿈치 들기' };
const SQUAT: Exercise3d = { url: `${BODY_3D}?move=squat&body=1`, label: '맨몸 스쿼트' };

export const EXERCISE_3D: Record<string, Exercise3d> = {
  'func-01': SQUAT,
  'func-02': SQUAT,
  'res-06': HEEL_RAISE,
  'ankle-p2-02': HEEL_RAISE,
  'res-07': { url: `${BODY_3D}?move=curl&body=1`, label: '팔꿈치 굽히기' },
  'jump-01': { url: `${BODY_3D}?move=longjump`, label: '제자리멀리뛰기' },
};
