import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components';
import { MENU, type MenuItem } from '@/data/menu';
import { colors, MIN_TOUCH_SIZE, radius, spacing, typography } from '@/theme';

/** 운동 탭 — 재활 / 트레이닝 메뉴 */
export default function WorkoutTabScreen() {
  const { section } = useLocalSearchParams<{ section?: string }>();
  const current = MENU.find((s) => s.id === section) ?? MENU[0]!;

  return (
    <Screen>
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
      <Text style={styles.subtitle}>{current.desc}</Text>

      {current.groups.map((group) => (
        <View key={group.label} style={styles.group}>
          <Text style={styles.groupTitle}>{group.label}</Text>
          {group.items.map((item) => (
            <MenuRow key={item.id} item={item} />
          ))}
        </View>
      ))}

      <Pressable
        onPress={() => router.push('/learn')}
        accessibilityRole="button"
        accessibilityLabel="알아보기. 운동 지침과 부위별 손상"
        style={({ pressed }) => [styles.row, styles.learn, pressed && styles.pressed]}
      >
        <View style={styles.rowBody}>
          <Text style={styles.rowTitle}>알아보기</Text>
          <Text style={styles.rowDesc}>얼마나 움직여야 하는지, 부위별로 어떤 손상이 흔한지</Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </Pressable>
    </Screen>
  );
}

function MenuRow({ item }: { item: MenuItem }) {
  const disabled = item.category === null;
  return (
    <Pressable
      disabled={disabled}
      onPress={() =>
        router.push(item.category === 'peExam' ? '/workout/jump' : `/workout/list/${item.id}`)
      }
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel={`${item.label}. ${item.desc}`}
      style={({ pressed }) => [
        styles.row,
        disabled && styles.rowDisabled,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.rowBody}>
        <Text style={[styles.rowTitle, disabled && styles.rowTitleDisabled]}>{item.label}</Text>
        <Text style={styles.rowDesc}>{item.desc}</Text>
      </View>
      {disabled ? null : <Text style={styles.arrow}>›</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.heading, color: colors.text, marginBottom: spacing.lg },
  subtitle: { ...typography.body, color: colors.textMuted, marginBottom: spacing.lg },
  tabs: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  tab: {
    flex: 1,
    minHeight: MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { ...typography.bodyStrong, color: colors.textMuted },
  tabTextActive: { color: colors.onPrimary },
  group: { marginBottom: spacing.lg },
  groupTitle: { ...typography.title, color: colors.text, marginBottom: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_SIZE,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  rowDisabled: { backgroundColor: colors.surfaceAlt },
  learn: { borderColor: colors.primary },
  pressed: { opacity: 0.75 },
  rowBody: { flex: 1 },
  rowTitle: { ...typography.bodyStrong, color: colors.text },
  rowTitleDisabled: { color: colors.textMuted },
  rowDesc: { ...typography.small, color: colors.textMuted, marginTop: spacing.xxs },
  arrow: { ...typography.title, color: colors.primary, marginLeft: spacing.md },
});
