import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

const TICKS = Array.from({ length: 41 }, (_, i) => i);

/** 화면 맨 위 매트. 아래 가장자리에 줄자 눈금이 있다. Screen 의 hero 에 넣는다. */
export function Mat({ children, back }: { children: ReactNode; back?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <View style={[styles.content, { paddingTop: insets.top + (back ? spacing.sm : spacing.xl) }]}>
        {back}
        {children}
      </View>
      <View style={styles.ruler} aria-hidden>
        {TICKS.map((i) => (
          <View
            key={i}
            style={[styles.tick, { height: i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 6 }]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: colors.primary },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  ruler: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  tick: { width: 1.5, backgroundColor: colors.matLine },
});
