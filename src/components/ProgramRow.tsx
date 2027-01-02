import type { Program } from '@/features/exercise/exerciseTypes';
import { blockOf, exercisesFor, formatDuration } from '@/features/exercise/workoutBuilder';

import { ExerciseThumb } from './ExerciseThumb';
import { ListRow } from './ListRow';

interface Props {
  program: Program;
  onPress: () => void;
  /** 오늘 권하는 단계처럼 눈에 띄게 할 때 붙이는 말 */
  badge?: string;
}

/** 프로그램 목록 한 줄. 「무릎 회복 2단계 · 안정화」는 2단계 / 안정화로 나눠 보여 준다. */
export function ProgramRow({ program, onPress, badge }: Props) {
  const [head = program.title, tail] = program.title.split(' · ');
  // 상세 화면과 같은 방식으로 계산해 두 화면의 시간이 어긋나지 않게 한다
  const exercises = exercisesFor(program, null);
  const first = exercises.find((e) => blockOf(program, e.id) === 'main');
  const seconds = exercises.reduce((sum, e) => sum + e.estimatedSeconds, 0);
  return (
    <ListRow
      art={<ExerciseThumb exerciseId={first?.id} />}
      lead={[tail ? head.split(' ').pop() : null, badge].filter(Boolean).join(', ') || undefined}
      title={tail ?? head}
      desc={program.description}
      value={formatDuration(seconds)}
      current={badge !== undefined}
      onPress={onPress}
      accessibilityLabel={badge ? `${program.title}, ${badge}` : program.title}
    />
  );
}
