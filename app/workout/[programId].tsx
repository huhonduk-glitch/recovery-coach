import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Card, ExerciseCard, OptionButton, Screen, SafetyNotice } from '@/components';
import { getRegionEducation } from '@/data/injuryEducation';
import { allPrograms, getProgram } from '@/data/programs';
import { assessmentStorage } from '@/features/assessment/assessmentStorage';
import type { Exercise } from '@/features/exercise/exerciseTypes';
import { exercisesFor, formatDuration, groupByBlock } from '@/features/exercise/workoutBuilder';
import { useLibrary } from '@/features/library/useLibrary';
import {
  criteriaOf,
  isPassed,
  phaseCheckStorage,
  type PhaseChecks,
} from '@/features/progress/phase';
import { colors, spacing, typography } from '@/theme';
import { COMMON_STOP_SIGNS } from '@/utils/safety';

/** 프로그램 상세 — 운동 목록과 시작 버튼 */
export default function ProgramDetailScreen() {
  // 앱에서 고친 운동·프로그램이 바뀌면 이 화면도 다시 그린다
  useLibrary();
  const { programId, pain } = useLocalSearchParams<{ programId: string; pain?: string }>();
  const program = programId ? getProgram(programId) : undefined;

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [checks, setChecks] = useState<PhaseChecks>({});
  const totalSeconds = exercises.reduce((sum, e) => sum + e.estimatedSeconds, 0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!program) return;
      const [assessment, saved] = await Promise.all([
        assessmentStorage.get(),
        phaseCheckStorage.get(),
      ]);
      if (cancelled) return;
      setExercises(exercisesFor(program, assessment));
      setChecks(saved);
    })();
    return () => {
      cancelled = true;
    };
  }, [program]);

  if (!program) {
    return (
      <Screen>
        <Text style={styles.title}>루틴을 찾을 수 없어요</Text>
        <Button label="돌아가기" variant="outline" onPress={() => router.back()} />
      </Screen>
    );
  }

  const next = allPrograms().find(
    (p) => p.category === program.category && p.phase === (program.phase ?? 0) + 1,
  );
  const nextHref: Href = next ? `/workout/${next.id}` : '/workout/list/functional';

  const [head = '', tail] = program.title.split(' · ');

  return (
    <Screen
      hero={
        <>
          <Text style={styles.heroTitle} accessibilityRole="header">
            {head}
          </Text>
          {tail ? <Text style={styles.heroSub}>{tail}</Text> : null}
          <Text style={styles.heroDesc}>{program.description}</Text>
          <Text style={styles.heroMeta}>
            {formatDuration(totalSeconds)}, {program.frequencyPerWeek}
          </Text>
        </>
      }
      footer={
        <Button
          label="운동 시작"
          variant="go"
          onPress={() =>
            router.push({ pathname: '/workout/player', params: { programId: program.id, pain } })
          }
        />
      }
    >
      {groupByBlock(program, exercises).map((g, _, groups) => (
        <View key={g.block}>
          {groups.length > 1 ? (
            <View style={styles.blockHead}>
              <Text style={styles.blockTitle} accessibilityRole="header">
                {g.label}
              </Text>
              <Text style={styles.item}>
                {g.exercises.length}개, {formatDuration(g.seconds)}
              </Text>
            </View>
          ) : null}
          {g.exercises.map((e, i) => (
            <ExerciseCard
              key={e.id}
              exercise={e}
              index={i}
              onPress={() => router.push(`/workout/exercise/${e.id}?programId=${program.id}`)}
            />
          ))}
        </View>
      ))}

      <View style={styles.gap} />
      <Card title="다음 단계 기준">
        <Text style={styles.item}>{program.progressionRule}</Text>
        {program.phase !== null ? (
          <>
            <Text style={styles.checkHint}>
              해당하면 눌러 주세요. 모두 채우면 다음으로 넘어가요.
            </Text>
            {criteriaOf(program).map((c) => (
              <OptionButton
                key={c}
                label={c}
                multi
                selected={(checks[program.id] ?? []).includes(c)}
                onPress={() => void phaseCheckStorage.toggle(program.id, c).then(setChecks)}
              />
            ))}
            {isPassed(program, checks) ? (
              <Button
                label={next ? `${next.phase}단계 보기` : '기능성 운동으로 이어 가기'}
                onPress={() => router.push(nextHref)}
              />
            ) : null}
          </>
        ) : null}
      </Card>

      <SafetyNotice tone="warning" title="주의" text={program.caution} />
      <SafetyNotice tone="danger" title="이럴 때는 멈추세요" items={[...COMMON_STOP_SIGNS]} />

      <Card title="이런 분께 권합니다">
        <Text style={styles.item}>{program.targetUser}</Text>
      </Card>

      {/* 재활 프로그램에서는 '이 부위가 왜 이렇게 되는가' 를 먼저 읽을 수 있게 한다 */}
      {program.bodyRegion !== null && getRegionEducation(program.bodyRegion) !== undefined ? (
        <Card title={`${getRegionEducation(program.bodyRegion)?.label ?? ''} 알아보기`}>
          <Text style={styles.item}>
            이 부위에 어떤 구조물이 있고, 흔히 어떤 손상이 생기며, 재활에서 무엇을 목표로 삼는지
            정리해 두었습니다.
          </Text>
          <Button
            label="부위별 손상 알아보기"
            variant="outline"
            onPress={() => router.push(`/learn/${program.bodyRegion ?? ''}`)}
            style={styles.learnButton}
          />
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.heading, color: colors.text, marginBottom: spacing.xs },
  heroTitle: { ...typography.display, color: colors.onPrimary },
  heroSub: { ...typography.title, color: colors.onPrimary, marginTop: spacing.xs },
  heroDesc: { ...typography.body, color: colors.onPrimaryMuted, marginTop: spacing.md },
  heroMeta: { ...typography.bodyStrong, color: colors.onPrimary, marginTop: spacing.sm },
  gap: { height: spacing.xl },
  blockHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    marginBottom: spacing.xs,
  },
  blockTitle: { ...typography.title, color: colors.text },
  item: { ...typography.body, color: colors.textMuted },
  checkHint: { ...typography.small, color: colors.textMuted, marginVertical: spacing.sm },
  learnButton: { marginTop: spacing.md },
});
