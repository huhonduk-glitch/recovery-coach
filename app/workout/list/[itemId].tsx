import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import {
  Button,
  Card,
  EmptyState,
  PainSlider,
  ProgramRow,
  SafetyNotice,
  Screen,
} from '@/components';
import { getMenuItem } from '@/data/menu';
import { allPrograms } from '@/data/programs';
import type { PainScore } from '@/features/assessment/assessmentTypes';
import { scopeForCategory } from '@/features/assessment/safetyCheck';
import { useLibrary } from '@/features/library/useLibrary';
import { logStorage } from '@/features/logs/logStorage';
import type { WorkoutLog } from '@/features/logs/logTypes';
import {
  isPassed,
  phaseCheckStorage,
  suggestPhase,
  type PhaseChecks,
} from '@/features/progress/phase';
import { colors, spacing, typography } from '@/theme';
import { CONSULT_GUIDE } from '@/utils/safety';

/** 메뉴에서 고른 항목의 프로그램 목록. 재활이면 통증 점수로 오늘의 단계를 권한다. */
export default function ProgramListScreen() {
  useLibrary();
  const { itemId } = useLocalSearchParams<{ itemId: string }>();
  const item = itemId ? getMenuItem(itemId) : undefined;
  const category = item?.category ?? null;

  const [pain, setPain] = useState<PainScore | null>(null);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [checks, setChecks] = useState<PhaseChecks>({});

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      void Promise.all([logStorage.list(), phaseCheckStorage.get()]).then(([l, c]) => {
        if (cancelled) return;
        setLogs(l);
        setChecks(c);
      });
      return () => {
        cancelled = true;
      };
    }, []),
  );

  if (item === undefined || category === null) {
    return (
      <Screen>
        <Text style={styles.title}>운동</Text>
        <EmptyState
          title="아직 준비 중이에요"
          description="다른 운동을 골라 주세요."
          actionLabel="운동 메뉴로"
          onAction={() => router.replace('/(tabs)/workout')}
        />
      </Screen>
    );
  }

  const programs = allPrograms().filter((p) => p.category === category);
  const recovery = scopeForCategory(category) === 'recovery';
  const suggested = recovery && pain !== null ? suggestPhase(pain, programs, logs, checks) : null;
  const final = programs.find((p) => p.phase === 4);
  const finished = recovery && pain === 0 && final !== undefined && isPassed(final, checks);

  return (
    <Screen
      hero={
        <Text style={styles.heroTitle} accessibilityRole="header">
          {item.label}
        </Text>
      }
    >
      {recovery ? (
        <PainSlider value={pain} onChange={setPain} label="오늘 통증은 몇 점인가요?" />
      ) : null}

      {recovery && pain !== null && suggested === null ? (
        <SafetyNotice
          tone="danger"
          title="오늘은 운동을 시작하지 않는 게 좋겠어요"
          items={[...CONSULT_GUIDE.common]}
        />
      ) : null}

      {finished ? (
        <Card title="마지막 단계까지 통과했어요">
          <Text style={styles.body}>이제 기본 움직임을 다지는 트레이닝으로 이어 갈 수 있어요.</Text>
          <Button
            label="기능성 운동으로 이어 가기"
            onPress={() => router.push('/workout/list/functional')}
            style={styles.button}
          />
        </Card>
      ) : null}

      {programs.map((p) => (
        <ProgramRow
          key={p.id}
          program={p}
          badge={suggested !== null && p.phase === suggested ? '오늘 권하는 단계' : undefined}
          onPress={() =>
            router.push({
              pathname: '/workout/[programId]',
              params: { programId: p.id, ...(pain !== null ? { pain: `${pain}` } : {}) },
            })
          }
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.heading, color: colors.text, marginBottom: spacing.sm },
  heroTitle: { ...typography.display, color: colors.onPrimary },
  body: { ...typography.body, color: colors.text },
  button: { marginTop: spacing.md },
});
