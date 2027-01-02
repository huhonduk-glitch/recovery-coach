import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

interface Props {
  children: ReactNode;
  title?: string;
  style?: ViewStyle;
}

/** 묶어서 읽어야 하는 내용의 흰 바탕. 목록에는 ListRow 를 쓴다. */
export function Card({ children, title, style }: Props) {
  return (
    <View style={[styles.root, style]}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  title: { ...typography.title, color: colors.text, marginBottom: spacing.sm },
});
