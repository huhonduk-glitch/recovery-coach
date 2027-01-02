import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, MIN_TOUCH_SIZE, radius, spacing, typography } from '@/theme';

interface Props {
  title: string;
  desc?: string;
  /** 제목 위 꼬리표 (1단계, 오늘 권하는 단계) */
  lead?: string;
  /** 제목 아래 값 (10회 x 3세트, 235cm) */
  value?: string;
  /** 지금 할 것 */
  current?: boolean;
  /** 왼쪽 그림 */
  art?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
}

/** 목록 한 줄. 흰 카드에 그림, 글, 화살표를 둔다. */
export function ListRow({
  title,
  desc,
  lead,
  value,
  current = false,
  art,
  onPress,
  accessibilityLabel,
}: Props) {
  const body = (
    <>
      {art}
      <View style={styles.body}>
        {lead ? <Text style={[styles.lead, current && styles.leadCurrent]}>{lead}</Text> : null}
        <Text style={styles.title}>{title}</Text>
        {desc ? (
          <Text style={styles.desc} numberOfLines={2}>
            {desc}
          </Text>
        ) : null}
        {value ? <Text style={styles.value}>{value}</Text> : null}
      </View>
      {onPress ? (
        <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textDisabled} />
      ) : null}
    </>
  );

  if (!onPress) return <View style={styles.root}>{body}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (desc ? `${title}. ${desc}` : title)}
      style={({ pressed }) => [styles.root, current && styles.current, pressed && styles.pressed]}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: MIN_TOUCH_SIZE + spacing.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
  },
  current: { borderColor: colors.primary },
  pressed: { backgroundColor: colors.surfaceAlt },
  lead: {
    ...typography.caption,
    alignSelf: 'flex-start',
    color: colors.textMuted,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  leadCurrent: { color: colors.onPrimary, backgroundColor: colors.primary },
  body: { flex: 1 },
  title: { ...typography.bodyStrong, color: colors.text },
  desc: { ...typography.small, color: colors.textMuted },
  value: { ...typography.smallStrong, color: colors.primary, marginTop: spacing.xxs },
});
