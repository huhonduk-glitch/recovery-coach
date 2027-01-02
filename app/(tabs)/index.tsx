import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  Button,
  Card,
  describeVolume,
  ListRow,
  LoadingScreen,
  MissionList,
  Screen,
  WebStorageNotice,
} from '@/components';
import { allPrograms } from '@/data/programs';
import { assessmentStorage } from '@/features/assessment/assessmentStorage';
import type { Recommendation } from '@/features/assessment/recommendation';
import { loadRecommendation } from '@/features/assessment/recommendationService';
import type { Exercise } from '@/features/exercise/exerciseTypes';
import { exercisesFor, formatDuration, groupByBlock } from '@/features/exercise/workoutBuilder';
import { logStorage } from '@/features/logs/logStorage';
import { phaseCheckStorage, todayProgram, type TodayProgram } from '@/features/progress/phase';
import { jumpRecordStorage } from '@/features/records/jumpRecords';
import { colors, spacing, typography } from '@/theme';
import { DISCLAIMER_SHORT } from '@/utils/safety';

const PREVIEW_COUNT = 5;

interface HomeData {
  today: TodayProgram | null;
  exercises: Exercise[];
  rec: Recommendation | null;
  weekCount: number;
  jumpCm: number | null;
}

/** 홈 — 오늘 할 운동 하나를 바로 보여 준다. 묻거나 고르게 하지 않는다. */
export default function HomeScreen() {
  const [data, setData] = useState<HomeData | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        const [rec, assessment, weekCount, logs, checks, jumps] = await Promise.all([
          loadRecommendation(),
          assessmentStorage.get(),
          logStorage.completedThisWeek(),
          logStorage.list(),
          phaseCheckStorage.get(),
          jumpRecordStorage.list(),
        ]);
        if (cancelled) return;
        const today = todayProgram(allPrograms(), logs, checks, rec?.exerciseProgramId ?? null);
        setData({
          today,
          exercises: today ? exercisesFor(today.program, assessment) : [],
          rec,
          weekCount,
          jumpCm: jumps[0]?.cm ?? null,
        });
      })();
      return () => {
        cancelled = true;
      };
    }, []),
  );

  if (data === null) return <LoadingScreen />;

  const { today, exercises, rec, weekCount, jumpCm } = data;
  const [head = '', tail] = today?.program.title.split(' · ') ?? [];
  const seconds = exercises.reduce((sum, e) => sum + e.estimatedSeconds, 0);
  const groups = today ? groupByBlock(today.program, exercises) : [];

  return (
    <Screen
      hero={
        today ? (
          <>
            <Text style={styles.reason}>{today.reason}</Text>
            <Text style={styles.title} accessibilityRole="header">
              {head}
            </Text>
            {tail ? <Text style={styles.subtitle}>{tail}</Text> : null}

            <View style={styles.list}>
              {groups.map((g) => {
                const rest = g.exercises.length - PREVIEW_COUNT;
                return (
                  <View key={g.block}>
                    <View style={styles.item}>
                      <Text style={styles.itemName}>{g.label}</Text>
                      <Text style={styles.itemVolume}>
                        {g.exercises.length}개, {formatDuration(g.seconds)}
                      </Text>
                    </View>
                    {g.block === 'main'
                      ? g.exercises.slice(0, PREVIEW_COUNT).map((e) => (
                          <View key={e.id} style={styles.subItem}>
                            <Text style={styles.subName} numberOfLines={1}>
                              {e.name}
                            </Text>
                            <Text style={styles.itemVolume}>{describeVolume(e)}</Text>
                          </View>
                        ))
                      : null}
                    {g.block === 'main' && rest > 0 ? (
                      <Text style={styles.more}>그리고 {rest}개 더</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>

            <Button
              label={`${formatDuration(seconds)} 운동 시작`}
              variant="go"
              onPress={() => router.push(`/workout/player?programId=${today.program.id}`)}
            />
          </>
        ) : undefined
      }
    >
      {today ? (
        <ListRow
          title="운동 방법 먼저 보기"
          onPress={() => router.push(`/workout/${today.program.id}`)}
        />
      ) : null}
      <ListRow
        title="5분 루틴"
        desc="시간이 없는 날, 목과 어깨, 골반, 발목"
        onPress={() => router.push('/workout/list/quick')}
      />
      <ListRow
        title="다른 운동"
        desc="재활, 근력, 달리기, 체대입시"
        onPress={() => router.push('/(tabs)/workout')}
      />
      {jumpCm !== null ? (
        <ListRow
          title="제자리멀리뛰기"
          value={`${jumpCm}cm`}
          onPress={() => router.push('/workout/jump')}
        />
      ) : null}
      {weekCount > 0 ? (
        <ListRow
          title="이번 주 운동"
          value={`${weekCount}회`}
          onPress={() => router.push('/(tabs)/logs')}
        />
      ) : null}

      {rec?.nutrition ? (
        <Card title="오늘의 영양 미션" style={styles.nutrition}>
          <MissionList missions={rec.nutrition.missions} />
          <Button
            label="영양 가이드 보기"
            variant="outline"
            onPress={() => router.push('/nutrition/result')}
            style={styles.cardButton}
          />
        </Card>
      ) : null}

      <WebStorageNotice dismissible />
      <Text style={styles.disclaimer}>{DISCLAIMER_SHORT}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  reason: { ...typography.body, color: colors.onPrimaryMuted, marginBottom: spacing.xs },
  title: { ...typography.display, color: colors.onPrimary },
  subtitle: { ...typography.title, color: colors.onPrimary, marginTop: spacing.xs },
  list: { marginTop: spacing.xl, marginBottom: spacing.xl },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.matLine,
  },
  subItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingTop: spacing.sm,
    paddingLeft: spacing.lg,
  },
  subName: { ...typography.body, color: colors.onPrimary, flexShrink: 1 },
  itemName: { ...typography.bodyStrong, color: colors.onPrimary, flexShrink: 1 },
  itemVolume: { ...typography.body, color: colors.onPrimaryMuted },
  more: {
    ...typography.small,
    color: colors.onPrimaryMuted,
    marginVertical: spacing.sm,
    paddingLeft: spacing.lg,
  },
  nutrition: { marginTop: spacing.lg },
  cardButton: { marginTop: spacing.lg },
  disclaimer: { ...typography.small, color: colors.textMuted, marginTop: spacing.lg },
});
