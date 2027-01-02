import { Image, StyleSheet, Text, View } from 'react-native';

import { getExerciseImage } from '@/data/exerciseImages';
import { clipFor } from '@/data/exerciseMotions';
import type { Exercise } from '@/features/exercise/exerciseTypes';
import { colors, radius, spacing, typography } from '@/theme';

import { BodyDiagram } from './BodyDiagram';
import { ExerciseClip } from './ExerciseClip';

interface Props {
  exercise: Exercise;
  /** 크게 보여 줄지 (운동 상세) 작게 보여 줄지 (플레이어) */
  compact?: boolean;
  /** 그림만 (다른 카드 안에 넣을 때) */
  bare?: boolean;
}

/**
 * 운동 동작 그림.
 *
 * 순서대로 찾아서 보여 준다.
 *   1) 직접 만든 움직이는 그림 (src/data/exerciseMotions.ts · clips3d.ts)
 *   2) 앱에 등록된 이미지 (src/data/exerciseImages.ts)
 *   3) 원격 썸네일 URL (exercise.thumbnailUrl)
 *   4) 모두 없으면 부위 표시 그림 + 안내
 *
 * ⚠️ 부위 표시 그림은 '어디를 쓰는 운동인지'만 알려 준다.
 *    자세를 보여 주는 그림이 아니라는 점을 화면에서 분명히 밝힌다.
 */
export function ExerciseFigure({ exercise, compact = false, bare = false }: Props) {
  const clip = clipFor(exercise.id);
  const local = getExerciseImage(exercise.id);
  const remote = exercise.thumbnailUrl;
  const height = compact ? 160 : 220;

  if (clip) {
    return (
      <View style={bare ? null : styles.clip}>
        <ExerciseClip clip={clip} name={exercise.name} />
        {bare ? null : <Text style={styles.body}>{clip.note}</Text>}
        {bare || !clip.is3d ? null : <Text style={styles.credit}>{MODEL_CREDIT}</Text>}
      </View>
    );
  }

  if (local !== null) {
    return (
      <Image
        source={local}
        style={[styles.image, { height }]}
        resizeMode="contain"
        accessibilityLabel={`${exercise.name} 동작 사진`}
      />
    );
  }

  if (remote !== null && remote.length > 0) {
    return (
      <Image
        source={{ uri: remote }}
        style={[styles.image, { height }]}
        resizeMode="contain"
        accessibilityLabel={`${exercise.name} 동작 사진`}
      />
    );
  }

  return (
    <View
      style={styles.placeholder}
      accessibilityLabel={`${exercise.name} — 동작 사진은 준비 중입니다. 아래 글 설명을 따라 해 주세요.`}
    >
      {exercise.bodyRegion ? (
        <BodyDiagram region={exercise.bodyRegion} size={compact ? 40 : 70} />
      ) : null}

      <View style={styles.textArea}>
        <Text style={styles.title}>
          {exercise.bodyRegion ? `${REGION_LABEL[exercise.bodyRegion]} 부위 운동` : '전신 운동'}
        </Text>
        <Text style={styles.body}>동작 사진은 준비 중이에요. 아래 설명을 따라 하세요.</Text>
      </View>
    </View>
  );
}

/** CC BY 4.0 이 요구하는 출처 표시 */
export const MODEL_CREDIT =
  '3D 모형: BodyParts3D, © The Database Center for Life Science, CC BY 4.0 (자세와 색을 바꿈)';

const REGION_LABEL = {
  shoulder: '어깨',
  lowBack: '허리',
  knee: '무릎',
  ankle: '발목',
  neckUpperBack: '목·등 상부',
} as const;

const styles = StyleSheet.create({
  image: {
    width: '100%',
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceAlt,
    marginBottom: spacing.lg,
  },
  clip: {
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  placeholder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  textArea: { flex: 1 },
  title: { ...typography.bodyStrong, color: colors.text, marginBottom: spacing.xs },
  body: { ...typography.small, color: colors.textMuted },
  credit: { ...typography.caption, color: colors.textMuted },
});
