import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';

interface Props {
  current: number;
  total: number;
  showLabel?: boolean;
  /** 매트(초록) 위에 놓을 때 */
  onMat?: boolean;
}

/** 설문·루틴 진행률. 칸 하나가 문항·운동 하나다. */
export function ProgressBar({ current, total, showLabel = true, onMat = false }: Props) {
  return (
    <View style={styles.root}>
      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: total, now: current }}
      >
        {Array.from({ length: total }, (_, i) => (
          <View
            key={i}
            style={[
              styles.cell,
              { backgroundColor: onMat ? colors.matLine : colors.border },
              i < current && { backgroundColor: onMat ? colors.tape : colors.primary },
            ]}
          />
        ))}
      </View>
      {showLabel ? (
        <Text style={[styles.label, onMat && styles.labelOnMat]}>
          {current} / {total}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  track: { flex: 1, flexDirection: 'row', gap: 3 },
  cell: { flex: 1, height: 6 },
  label: {
    ...typography.smallStrong,
    color: colors.textMuted,
    marginLeft: spacing.md,
    minWidth: 44,
    textAlign: 'right',
  },
  labelOnMat: { color: colors.onPrimaryMuted },
});
