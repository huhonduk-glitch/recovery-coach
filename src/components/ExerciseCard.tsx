import type { Exercise } from '@/features/exercise/exerciseTypes';
import { formatSeconds } from '@/features/exercise/workoutBuilder';

import { ExerciseThumb } from './ExerciseThumb';
import { ListRow } from './ListRow';

interface Props {
  exercise: Exercise;
  index?: number;
  onPress?: () => void;
}

export function describeVolume(e: Exercise): string {
  const sets = e.sets && e.sets > 1 ? ` x ${e.sets}세트` : '';
  if (e.durationSeconds) return `${formatSeconds(e.durationSeconds)}${sets}`;
  if (e.reps) return `${e.reps}회${sets}`;
  return '';
}

/** 운동 목록 한 줄 */
export function ExerciseCard({ exercise, index, onPress }: Props) {
  return (
    <ListRow
      art={<ExerciseThumb exerciseId={exercise.id} />}
      title={index !== undefined ? `${index + 1}. ${exercise.name}` : exercise.name}
      desc={exercise.doseNote ?? exercise.purpose}
      value={describeVolume(exercise)}
      onPress={onPress}
      accessibilityLabel={exercise.name}
    />
  );
}
