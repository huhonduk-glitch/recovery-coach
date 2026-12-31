import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, MIN_TOUCH_SIZE, spacing, typography } from '@/theme';

interface Props {
  title: string;
  desc?: string;
  /** 왼쪽 표시 (1단계, 2국면, 순서) */
  lead?: string;
  /** 오른쪽 값 (10회 x 3세트, 235cm) */
  value?: string;
  /** 지금 할 것 */
  current?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  children?: ReactNode;
}

/** 목록 한 줄. 상자 대신 가는 줄로 나눈다. */
export function ListRow({
  title,
  desc,
  lead,
  value,
  current = false,
  onPress,
  accessibilityLabel,
  children,
}: Props) {
  const body = (
    <>
      {lead ? (
        <Text
          style={[styles.lead, lead.length > 2 && styles.leadWide, current && styles.leadCurrent]}
        >
          {lead}
        </Text>
      ) : null}
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        {desc ? <Text style={styles.desc}>{desc}</Text> : null}
        {children}
      </View>
      {value ? <Text style={styles.value}>{value}</Text> : null}
    </>
  );

  if (!onPress) return <View style={styles.root}>{body}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (desc ? `${title}. ${desc}` : title)}
      style={({ pressed }) => [styles.root, pressed && styles.pressed]}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.md,
    minHeight: MIN_TOUCH_SIZE + spacing.md,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pressed: { backgroundColor: colors.surfaceAlt },
  lead: { ...typography.smallStrong, color: colors.textMuted, minWidth: 20 },
  leadWide: { minWidth: 48 },
  leadCurrent: {
    color: colors.onTape,
    backgroundColor: colors.tape,
    textAlign: 'center',
    borderRadius: 3,
  },
  body: { flex: 1 },
  title: { ...typography.title, color: colors.text },
  desc: { ...typography.small, color: colors.textMuted, marginTop: spacing.xxs },
  value: { ...typography.smallStrong, color: colors.primary },
});
