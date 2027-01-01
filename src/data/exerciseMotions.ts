import type { ImageSourcePropType } from 'react-native';

import kneeBend from '../../assets/clips/knee-p1-02.mp4';
import quadSet from '../../assets/clips/knee-p1-01.mp4';
import seatedLegRaise from '../../assets/clips/knee-p1-03.mp4';

/**
 * 직접 만든 움직이는 그림과 3D 화면 등록표.
 *
 * 남의 영상은 여기에 넣지 않는다. 유튜브 링크는 exerciseVideos.ts 에 둔다.
 * 그림의 원본과 고치는 법: assets/clips/README.md
 */
export interface ExerciseClip {
  video: string | { uri: string };
  poster: ImageSourcePropType;
  /** 그림과 글 설명이 다를 수 있는 점 */
  note: string;
}

export const EXERCISE_CLIPS: Record<string, ExerciseClip> = {
  'knee-p1-01': {
    video: quadSet,
    poster: require('../../assets/clips/knee-p1-01.jpg'),
    note: '그림의 3초는 예시예요. 버티는 시간과 횟수는 글 설명을 따라요.',
  },
  'knee-p1-02': {
    video: kneeBend,
    poster: require('../../assets/clips/knee-p1-02.jpg'),
    note: '그림의 각도는 예시예요. 아프지 않은 데까지만 굽혀요.',
  },
  'knee-p1-03': {
    video: seatedLegRaise,
    poster: require('../../assets/clips/knee-p1-03.jpg'),
    note: '무릎이 처지면 들지 말고 쿼드셋부터 해요.',
  },
};

export interface Exercise3d {
  url: string;
  label: string;
}

const BODY_3D = 'https://huhonduk-glitch.github.io/body3d/action.html';
const SQUAT: Exercise3d = { url: `${BODY_3D}?move=squat&body=1`, label: '맨몸 스쿼트' };

export const EXERCISE_3D: Record<string, Exercise3d> = {
  'func-01': SQUAT,
  'func-02': SQUAT,
  'jump-01': { url: `${BODY_3D}?move=longjump`, label: '제자리멀리뛰기' },
};
