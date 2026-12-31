import { Pressable, StyleSheet, Text } from 'react-native';

import type { Program } from '@/features/exercise/exerciseTypes';
import { colors, spacing, typography } from '@/theme';

import { Card } from './Card';

interface Props {
  program: Program;
  onPress: () => void;
  /** 오늘 권하는 단계처럼 눈에 띄게 할 때 붙이는 말 */
  badge?: string;
}

/** 프로그램 목록 한 칸 */
export function ProgramRow({ program, onPress, badge }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={badge ? `${program.title}, ${badge}` : program.title}
    >
      <Card title={program.title} accent={badge ? colors.primary : undefined}>
        {badge ? <Text style={styles.badge}>{badge}</Text> : null}
        <Text style={styles.meta}>
          {program.durationMinutes}분 · 운동 {program.exerciseIds.length}개 ·{' '}
          {program.frequencyPerWeek}
        </Text>
        <Text style={styles.desc}>{program.description}</Text>
        <Text style={styles.target}>대상: {program.targetUser}</Text>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: { ...typography.bodyStrong, color: colors.primary, marginBottom: spacing.xs },
  meta: { ...typography.small, color: colors.primary },
  desc: { ...typography.body, color: colors.text, marginTop: spacing.sm },
  target: { ...typography.small, color: colors.textMuted, marginTop: spacing.sm },
});
