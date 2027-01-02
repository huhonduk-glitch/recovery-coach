import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  Button,
  Card,
  describeVolume,
  ExerciseFigure,
  ExerciseThumb,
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
import { colors, radius, spacing, typography } from '@/theme';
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
  const main = groups.find((g) => g.block === 'main')?.exercises ?? [];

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

            <View style={styles.today}>
              {main[0] ? <ExerciseFigure exercise={main[0]} bare /> : null}
              <View style={styles.blocks}>
                {groups.map((g) => (
                  <View key={g.block} style={styles.block}>
                    <Text style={styles.blockLabel}>{g.label}</Text>
                    <Text style={styles.blockValue}>{g.exercises.length}개</Text>
                    <Text style={styles.blockLabel}>{formatDuration(g.seconds)}</Text>
                  </View>
                ))}
              </View>
              {main.slice(0, PREVIEW_COUNT).map((e) => (
                <View key={e.id} style={styles.item}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {e.name}
                  </Text>
                  <Text style={styles.itemVolume}>{describeVolume(e)}</Text>
                </View>
              ))}
              {main.length > PREVIEW_COUNT ? (
                <Text style={styles.more}>그리고 {main.length - PREVIEW_COUNT}개 더</Text>
              ) : null}
              <Button
                label={`${formatDuration(seconds)} 운동 시작`}
                onPress={() => router.push(`/workout/player?programId=${today.program.id}`)}
                style={styles.start}
              />
              <Button
                label="운동 방법 먼저 보기"
                variant="outline"
                onPress={() => router.push(`/workout/${today.program.id}`)}
              />
            </View>
          </>
        ) : undefined
      }
    >
      <ListRow
        art={<ExerciseThumb clipId="sideBend" />}
        title="5분 루틴"
        desc="시간이 없는 날, 목과 어깨, 골반, 발목"
        onPress={() => router.push('/workout/list/quick')}
      />
      <ListRow
        art={<ExerciseThumb clipId="goblet" />}
        title="다른 운동"
        desc="재활, 근력, 달리기, 체대입시"
        onPress={() => router.push('/(tabs)/workout')}
      />
      {jumpCm !== null ? (
        <ListRow
          art={<ExerciseThumb clipId="broadJump" />}
          title="제자리멀리뛰기"
          value={`${jumpCm}cm`}
          onPress={() => router.push('/workout/jump')}
        />
      ) : null}
      {weekCount > 0 ? (
        <ListRow
          art={<ExerciseThumb clipId="run" />}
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
  reason: { ...typography.small, color: colors.textMuted, marginBottom: spacing.xs },
  title: { ...typography.display, color: colors.text },
  subtitle: { ...typography.bodyStrong, color: colors.textMuted },
  today: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  blocks: { flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.md },
  block: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  blockLabel: { ...typography.caption, color: colors.textMuted },
  blockValue: { ...typography.title, color: colors.text },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  itemName: { ...typography.body, color: colors.text, flexShrink: 1 },
  itemVolume: { ...typography.smallStrong, color: colors.primary },
  more: { ...typography.small, color: colors.textMuted },
  start: { marginTop: spacing.lg, marginBottom: spacing.sm },
  nutrition: { marginTop: spacing.lg },
  cardButton: { marginTop: spacing.lg },
  disclaimer: { ...typography.small, color: colors.textMuted, marginTop: spacing.lg },
});
