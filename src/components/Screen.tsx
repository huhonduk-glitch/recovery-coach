import { router, useSegments } from 'expo-router';
import type { ReactElement, ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, MIN_TOUCH_SIZE, spacing, typography } from '@/theme';

interface Props {
  children: ReactNode;
  scroll?: boolean;
  /** 하단에 고정할 요소 (예: 다음 버튼) */
  footer?: ReactNode;
  /** 화면 맨 위 제목 자리 */
  hero?: ReactNode;
}

function BackButton(): ReactElement {
  return (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
      accessibilityRole="button"
      accessibilityLabel="뒤로"
      style={styles.back}
    >
      <Text style={styles.backText}>‹ 뒤로</Text>
    </Pressable>
  );
}

/**
 * 모든 화면의 바깥 껍데기.
 *
 * 안전영역 여백과 배경색을 한곳에서 관리한다.
 * 웹에서는 화면이 가로로 끝없이 늘어나지 않도록 폭을 제한하고 가운데 정렬한다.
 */
export function Screen({ children, scroll = true, footer, hero }: Props) {
  const insets = useSafeAreaInsets();
  const segments: string[] = useSegments();
  // 웹 앱으로 설치하면 뒤로 단추가 없으므로 직접 둔다. 다른 화면에는 「닫기」가 있다.
  const showBack = segments[0] === 'workout' && segments[1] !== 'player';
  const back = showBack ? <BackButton /> : undefined;

  const contentPadding = {
    paddingTop: hero || showBack ? spacing.lg : insets.top + spacing.xl,
    paddingHorizontal: spacing.lg,
  };

  const top =
    hero || showBack ? (
      <View
        style={{
          paddingTop: insets.top + (showBack ? spacing.sm : spacing.xl),
          paddingHorizontal: spacing.lg,
        }}
      >
        {back}
        {hero}
      </View>
    ) : null;

  const body = scroll ? (
    <ScrollView style={styles.flex} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
      {top}
      <View style={contentPadding}>{children}</View>
    </ScrollView>
  ) : (
    <View style={styles.flex}>
      {top}
      <View style={[styles.flex, contentPadding]}>{children}</View>
    </View>
  );

  return (
    <View style={styles.root}>
      <View style={styles.page}>
        {body}
        {footer ? (
          <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
            {footer}
          </View>
        ) : null}
      </View>
    </View>
  );
}

/** 웹에서 본문이 읽기 좋은 최대 폭 */
export const WEB_MAX_WIDTH = 520;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  page: {
    flex: 1,
    width: '100%',
    ...Platform.select({
      web: { maxWidth: WEB_MAX_WIDTH },
      default: {},
    }),
  },
  flex: { flex: 1 },
  back: { minHeight: MIN_TOUCH_SIZE, alignSelf: 'flex-start', justifyContent: 'center' },
  backText: { ...typography.bodyStrong, color: colors.primary },
  footer: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
});
