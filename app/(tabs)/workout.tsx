import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ExerciseThumb, ListRow, Screen } from '@/components';
import { MENU } from '@/data/menu';
import { colors, MIN_TOUCH_SIZE, radius, spacing, typography } from '@/theme';

/** 운동 탭 — 재활 / 트레이닝 메뉴 */
export default function WorkoutTabScreen() {
  const { section } = useLocalSearchParams<{ section?: string }>();
  const current = MENU.find((s) => s.id === section) ?? MENU[0]!;
  const waiting = current.groups.flatMap((g) => g.items.filter((i) => i.category === null));

  return (
    <Screen
      hero={
        <>
          <Text style={styles.title} accessibilityRole="header">
            운동
          </Text>
          <View style={styles.tabs}>
            {MENU.map((s) => {
              const active = s.id === current.id;
              return (
                <Pressable
                  key={s.id}
                  onPress={() => router.setParams({ section: s.id })}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={[styles.tab, active && styles.tabActive]}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>{s.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </>
      }
    >
      {current.groups.map((group) => {
        const open = group.items.filter((i) => i.category !== null);
        if (open.length === 0) return null;
        return (
          <View key={group.label} style={styles.group}>
            {current.groups.length > 1 ? (
              <Text style={styles.groupTitle}>{group.label}</Text>
            ) : null}
            {open.map((item) => (
              <ListRow
                key={item.id}
                art={<ExerciseThumb clipId={item.motion} />}
                title={item.label}
                desc={item.desc}
                onPress={() =>
                  router.push(
                    item.category === 'peExam' ? '/workout/jump' : `/workout/list/${item.id}`,
                  )
                }
              />
            ))}
          </View>
        );
      })}

      <ListRow
        title="알아보기"
        desc="얼마나 움직여야 하는지, 부위별로 어떤 손상이 흔한지"
        onPress={() => router.push('/learn')}
      />
      {waiting.length > 0 ? (
        <Text style={styles.waiting}>
          준비하고 있어요: {waiting.map((i) => i.label.replaceAll(' · ', ', ')).join(', ')}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.display, color: colors.text, marginBottom: spacing.md },
  tabs: { flexDirection: 'row', gap: spacing.sm },
  tab: {
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tabActive: { backgroundColor: colors.text, borderColor: colors.text },
  tabText: { ...typography.bodyStrong, color: colors.textMuted },
  tabTextActive: { color: colors.onPrimary },
  group: { marginBottom: spacing.lg },
  groupTitle: { ...typography.smallStrong, color: colors.textMuted, marginBottom: spacing.sm },
  waiting: { ...typography.small, color: colors.textMuted, marginTop: spacing.lg },
});
