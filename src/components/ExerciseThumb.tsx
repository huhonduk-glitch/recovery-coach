import { Image } from 'react-native';

import { EXERCISE_CLIPS } from '@/data/exerciseMotions';
import { MOTION_OF } from '@/data/motions';
import { radius } from '@/theme';

import { MotionThumb } from './MotionFigure';

/** 운동 목록의 작은 그림. 움직이는 그림이 있으면 그 첫 장면을 쓴다. */
export function ExerciseThumb({ exerciseId }: { exerciseId: string | undefined }) {
  const clip = exerciseId ? EXERCISE_CLIPS[exerciseId] : undefined;
  if (clip) {
    return (
      <Image
        source={clip.poster}
        style={{ width: 76, height: 60, borderRadius: radius.md }}
        resizeMode="contain"
        aria-hidden
      />
    );
  }
  return <MotionThumb motionId={exerciseId ? MOTION_OF[exerciseId] : undefined} />;
}
