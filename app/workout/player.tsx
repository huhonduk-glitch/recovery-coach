import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, Vibration, View } from 'react-native';

import {
  Button,
  Card,
  describeVolume,
  ExerciseFigure,
  OptionButton,
  PainSlider,
  ProgressBar,
  SafetyNotice,
  Screen,
} from '@/components';
import { getProgram } from '@/data/programs';
import {
  adjustDuringWorkout,
  PAIN_PHASE1_THRESHOLD,
  PAIN_STOP_THRESHOLD,
} from '@/features/assessment/assessmentEngine';
import { assessmentStorage } from '@/features/assessment/assessmentStorage';
import type { PainScore } from '@/features/assessment/assessmentTypes';
import type { Exercise } from '@/features/exercise/exerciseTypes';
import {
  afterSet,
  BLOCK_LABEL,
  blockOf,
  exercisesFor,
  formatSeconds,
  intervalAt,
  type SetPosition,
} from '@/features/exercise/workoutBuilder';
import { logStorage } from '@/features/logs/logStorage';
import type { RPE, WorkoutLog } from '@/features/logs/logTypes';
import { useLibrary } from '@/features/library/useLibrary';
import { scopeForCategory } from '@/features/assessment/safetyCheck';
import { parsePain } from '@/features/progress/phase';
import { colors, MIN_TOUCH_SIZE, radius, spacing, typography } from '@/theme';
import { COMMON_STOP_SIGNS } from '@/utils/safety';

type Stage = 'before' | 'playing' | 'painCheck' | 'stopped' | 'finish';

const clock = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

const RECHECK_ANSWERS = ['더 편해졌어요', '비슷해요', '더 불편해졌어요'] as const;

const RPE_VALUES: RPE[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/**
 * 운동 플레이어.
 *
 * 중단 버튼은 항상 한 번의 탭으로 닿아야 한다.
 * 운동 중 통증 체크는 언제든 누를 수 있다. (docs/SAFETY_POLICY.md §5)
 */
export default function WorkoutPlayerScreen() {
  // 앱에서 고친 운동·프로그램이 바뀌면 이 화면도 다시 그린다
  useLibrary();
  const { programId, pain } = useLocalSearchParams<{ programId: string; pain?: string }>();
  const program = programId ? getProgram(programId) : undefined;

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [index, setIndex] = useState(0);
  const [set, setSet] = useState(1);
  /** 이번 세트 앞에 쉬는 초. seconds 가 이만큼 지나면 저절로 운동 시간이 된다 */
  const [rest, setRest] = useState(0);
  const [stage, setStage] = useState<Stage>('before');
  const [beforePain, setBeforePain] = useState<PainScore | null>(() => parsePain(pain));
  const [afterPain, setAfterPain] = useState<PainScore | null>(null);
  const [checkPain, setCheckPain] = useState<PainScore | null>(null);
  const [rpe, setRpe] = useState<RPE | null>(null);
  const [recheck, setRecheck] = useState<(typeof RECHECK_ANSWERS)[number] | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [easierMode, setEasierMode] = useState(false);
  const [adjustMessage, setAdjustMessage] = useState<string[] | null>(null);
  const startedAt = useRef(new Date().toISOString());

  // 타이머
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!program) return;
      const assessment = await assessmentStorage.get();
      if (cancelled) return;
      setExercises(exercisesFor(program, assessment));
    })();
    return () => {
      cancelled = true;
    };
  }, [program]);

  useEffect(() => {
    if (!running) return;
    // 화면이 꺼지면 setInterval 이 늦어지므로 실제 시계로 지난 초를 센다
    let last = Date.now();
    const id = setInterval(() => {
      const passed = Math.floor((Date.now() - last) / 1000);
      if (passed <= 0) return;
      last += passed * 1000;
      setSeconds((s) => s + passed);
    }, 250);
    return () => clearInterval(id);
  }, [running]);

  const current = exercises[index];
  const isLastExercise = index === exercises.length - 1;
  const resting = seconds < rest;

  const goTo = (to: SetPosition | null) => {
    setSeconds(0);
    setRunning(to !== null);
    if (to === null) {
      setStage('finish');
      return;
    }
    setIndex(to.index);
    setSet(to.set);
    setRest(to.rest);
  };

  const wasResting = useRef(false);
  useEffect(() => {
    // 다 쉬었을 때만 알린다. 직접 「그만 쉬고 시작」을 눌러도 짧게 울린다
    if (wasResting.current && !resting) Vibration.vibrate(500);
    wasResting.current = resting;
  }, [resting]);

  const target = useMemo(() => current?.durationSeconds ?? null, [current]);

  // 유산소는 달리는 중에 화면을 누를 수 없으므로 달리기와 쉬기를 앱이 넘겨 준다
  const interval =
    current?.category === 'cardio' && target !== null
      ? intervalAt(seconds, current.sets ?? 1, target, current.restSeconds)
      : null;
  const intervalKey = interval ? `${index}-${interval.set}-${interval.stage}` : null;
  const lastIntervalKey = useRef<string | null>(null);
  useEffect(() => {
    const before = lastIntervalKey.current;
    lastIntervalKey.current = intervalKey;
    // 같은 운동 안에서 구간이 바뀔 때만. 아이폰 웹은 진동을 지원하지 않아 화면 색 글씨로만 알린다
    if (before && intervalKey && before.split('-')[0] === intervalKey.split('-')[0]) {
      if (before !== intervalKey) Vibration.vibrate(500);
    }
  }, [intervalKey]);

  const saveLog = useCallback(
    async (abortReason: WorkoutLog['abortReason']) => {
      if (!program) return;
      const log: WorkoutLog = {
        id: `${Date.now()}`,
        date: startedAt.current,
        programId: program.id,
        programTitle: program.title,
        completedExerciseIds: completedIds,
        totalExerciseCount: exercises.length,
        beforePainScore: beforePain,
        afterPainScore: afterPain,
        rpe,
        satisfaction: null,
        memo: [
          easierMode ? '중간에 강도를 낮춰서 진행했어요.' : '',
          recheck ? `다시 해 본 느낌: ${recheck}` : '',
        ]
          .filter(Boolean)
          .join(' '),
        abortReason,
      };
      await logStorage.add(log);
    },
    [program, completedIds, exercises.length, beforePain, afterPain, rpe, easierMode, recheck],
  );

  if (!program) {
    return (
      <Screen>
        <Text style={styles.title}>루틴을 찾을 수 없어요</Text>
        <Button label="돌아가기" variant="outline" onPress={() => router.back()} />
      </Screen>
    );
  }

  // ---------- 운동 전 ----------
  if (stage === 'before') {
    const tooPainful = beforePain !== null && beforePain >= PAIN_STOP_THRESHOLD;
    const painfulForTraining =
      !tooPainful &&
      beforePain !== null &&
      beforePain >= PAIN_PHASE1_THRESHOLD &&
      scopeForCategory(program.category) === 'training';

    return (
      <Screen
        footer={
          <Button
            label="시작하기"
            onPress={() => {
              setStage('playing');
              setRunning(true);
            }}
            disabled={beforePain === null || tooPainful}
          />
        }
      >
        <Text style={styles.title}>{program.title}</Text>
        <Text style={styles.subtitle}>시작하기 전에 지금 상태를 알려 주세요.</Text>

        <PainSlider value={beforePain} onChange={setBeforePain} />

        {program.selfCheck && !tooPainful ? (
          <Card title="먼저 한 번 해 보세요">
            <Text style={styles.body}>{program.selfCheck}</Text>
            <Text style={styles.hint}>
              느낌을 기억해 두세요. 끝나고 똑같이 다시 해 봐요. 아프면 하지 않아도 돼요.
            </Text>
          </Card>
        ) : null}

        {tooPainful ? (
          <SafetyNotice
            tone="danger"
            title="오늘은 시작하지 않는 게 좋겠어요"
            text="통증이 7점 이상이면 운동을 안내하지 않아요. 정형외과·재활의학과 진료나 물리치료사·건강운동관리사 상담을 먼저 받아 주세요."
          />
        ) : null}
        {painfulForTraining ? (
          <SafetyNotice
            tone="warning"
            title="트레이닝보다 회복이 먼저예요"
            text="오늘은 운동 탭의 재활에서 아픈 부위를 골라 가볍게 시작하는 것을 권합니다."
          />
        ) : null}

        <SafetyNotice tone="danger" title="이럴 때는 멈추세요" items={[...COMMON_STOP_SIGNS]} />
      </Screen>
    );
  }

  // ---------- 운동 중 통증 체크 ----------
  if (stage === 'painCheck') {
    const verdict = checkPain !== null ? adjustDuringWorkout(checkPain) : null;

    return (
      <Screen
        footer={
          verdict === null ? (
            <Button label="확인" onPress={() => undefined} disabled />
          ) : verdict.action === 'stop' ? (
            <Button
              label="운동 중단하기"
              variant="danger"
              onPress={async () => {
                await saveLog('pain');
                setStage('stopped');
              }}
            />
          ) : (
            <Button
              label="계속하기"
              onPress={() => {
                if (verdict.action === 'reduce') {
                  setEasierMode(true);
                  setAdjustMessage(verdict.hints);
                }
                setCheckPain(null);
                setStage('playing');
                setRunning(true);
              }}
            />
          )
        }
      >
        <Text style={styles.title}>지금 통증은 몇 점인가요?</Text>
        <PainSlider value={checkPain} onChange={setCheckPain} label="" />

        {verdict ? (
          <SafetyNotice
            tone={
              verdict.action === 'stop'
                ? 'danger'
                : verdict.action === 'reduce'
                  ? 'warning'
                  : 'info'
            }
            title={verdict.message}
            items={verdict.action === 'reduce' ? verdict.hints : undefined}
            text={
              verdict.action === 'stop'
                ? '통증이 이 정도면 오늘은 여기서 멈추는 것이 안전합니다.'
                : undefined
            }
          />
        ) : null}
      </Screen>
    );
  }

  // ---------- 중단 후 ----------
  if (stage === 'stopped') {
    return (
      <Screen footer={<Button label="홈으로" onPress={() => router.replace('/(tabs)')} />}>
        <Text style={styles.title}>오늘은 여기까지 할게요</Text>
        <Text style={styles.subtitle}>
          여기까지 한 것도 기록에 남겨 두었어요. 무리하지 않는 것이 가장 빠른 회복입니다.
        </Text>

        <SafetyNotice
          tone="danger"
          title="통증이 계속되면"
          text="같은 부위 통증이 반복해서 늘어난다면, 앱의 안내보다 전문가 확인이 먼저입니다. 정형외과·재활의학과 진료나 물리치료사·건강운동관리사 상담을 권합니다."
        />
      </Screen>
    );
  }

  // ---------- 마무리 ----------
  if (stage === 'finish') {
    return (
      <Screen
        footer={
          <Button
            label="기록 저장하고 마치기"
            onPress={async () => {
              await saveLog(null);
              router.replace('/(tabs)/logs');
            }}
            disabled={afterPain === null || rpe === null}
          />
        }
      >
        <Text style={styles.title}>수고하셨어요</Text>
        <Text style={styles.subtitle}>
          {completedIds.length} / {exercises.length}개 운동을 마쳤어요.
        </Text>

        <PainSlider value={afterPain} onChange={setAfterPain} label="지금 통증은 몇 점인가요?" />

        {beforePain !== null && afterPain !== null && afterPain > beforePain ? (
          <SafetyNotice
            tone="warning"
            title="운동 후 통증이 늘었어요"
            text="다음 루틴은 강도를 한 단계 낮춰서 안내해 드릴게요. 이런 일이 반복되면 전문가 상담을 권합니다."
          />
        ) : null}

        {program.selfCheck ? (
          <Card title="처음 동작을 다시 해 보세요">
            <Text style={styles.body}>{program.selfCheck}</Text>
            {RECHECK_ANSWERS.map((a) => (
              <OptionButton
                key={a}
                label={a}
                selected={recheck === a}
                onPress={() => setRecheck(a)}
              />
            ))}
            <Text style={styles.hint}>
              {recheck === '더 불편해졌어요'
                ? '오늘은 여기서 쉬어요. 다음에는 움직이는 폭을 줄이고, 계속 불편하면 전문가와 상담하세요.'
                : '바로 뒤의 느낌은 잠깐일 수 있어요. 나았는지를 재는 검사는 아니에요.'}
            </Text>
          </Card>
        ) : null}

        <Text style={styles.sectionTitle}>오늘 운동은 얼마나 힘들었나요?</Text>
        <Text style={styles.hint}>1은 아주 편함, 10은 최대로 힘듦</Text>
        <View style={styles.rpeRow}>
          {RPE_VALUES.map((v) => (
            <Button
              key={v}
              label={`${v}`}
              variant={rpe === v ? 'primary' : 'outline'}
              onPress={() => setRpe(v)}
              style={styles.rpeButton}
            />
          ))}
        </View>
      </Screen>
    );
  }

  // ---------- 운동 중 ----------
  if (!current) {
    return (
      <Screen>
        <Text style={styles.title}>운동을 불러오는 중이에요</Text>
      </Screen>
    );
  }

  const next = exercises[index + 1];
  const sets = interval ? 1 : (current.sets ?? 1);
  const mainLabel = resting
    ? `그만 쉬고 시작 (${clock(rest - seconds)})`
    : set < sets
      ? `${set}세트 완료`
      : isLastExercise
        ? '마치기'
        : sets > 1
          ? '마지막 세트 완료'
          : '다음 운동';

  return (
    // 운동이 바뀌면 새로 그려서 맨 위(이름과 시계)부터 보이게 한다
    <Screen
      key={index}
      scroll
      hero={
        <>
          <ProgressBar current={index + 1} total={exercises.length} />
          {program.warmupIds?.length ? (
            <Text style={styles.dose}>{BLOCK_LABEL[blockOf(program, current.id)]}</Text>
          ) : null}
          <Text style={styles.exerciseName} accessibilityRole="header">
            {current.name}
          </Text>
          <Text style={styles.volume}>{describeVolume(current)}</Text>
          <View style={styles.figure}>
            <ExerciseFigure exercise={current} compact bare />
          </View>
          {current.doseNote ? <Text style={styles.dose}>{current.doseNote}</Text> : null}
          {current.restSeconds > 0 && (current.sets ?? 1) > 1 ? (
            <Text style={styles.dose}>세트 사이 {formatSeconds(current.restSeconds)} 쉬기</Text>
          ) : null}

          {resting || sets > 1 ? (
            <Text style={styles.stage} accessibilityLiveRegion="polite">
              {resting
                ? set > 1
                  ? `쉬는 시간. 다음은 ${set}세트`
                  : '쉬는 시간. 다음 운동을 미리 보세요'
                : `${set} / ${sets}세트`}
            </Text>
          ) : null}
          {interval ? (
            <Text style={styles.stage} accessibilityLiveRegion="polite">
              {interval.stage === 'done'
                ? '끝났어요. 다음으로 넘어가세요'
                : interval.stage === 'rest'
                  ? '천천히 걸으며 쉬기'
                  : (current.sets ?? 1) > 1
                    ? `${interval.set}번째 달리기`
                    : '남은 시간'}
            </Text>
          ) : null}
          <View style={styles.timerRow}>
            <Text style={styles.timer}>
              {clock(resting ? rest - seconds : interval ? interval.left : seconds - rest)}
            </Text>
            {target && !interval && !resting ? (
              <Text style={styles.dose}>목표 {formatSeconds(target)}</Text>
            ) : null}
            <Pressable
              onPress={() => setRunning((r) => !r)}
              accessibilityRole="button"
              style={styles.pause}
            >
              <Text style={styles.pauseText}>{running ? '일시정지' : '이어서'}</Text>
            </Pressable>
          </View>
        </>
      }
      footer={
        <View style={styles.footerCol}>
          <Button
            label={mainLabel}
            onPress={() => {
              if (resting) {
                // 「세트 완료」를 두 번 누르면 휴식이 통째로 사라지지 않게 1초는 막는다
                if (seconds >= 1) {
                  setSeconds(rest);
                  setRunning(true);
                }
                return;
              }
              const to = afterSet(exercises, index, set);
              if (to?.index !== index) setCompletedIds((ids) => [...ids, current.id]);
              goTo(to);
            }}
          />
          <View style={styles.footerRow}>
            <Button
              label="통증 체크"
              variant="outline"
              onPress={() => {
                setRunning(false);
                setStage('painCheck');
              }}
              style={styles.flex}
            />
            <Button
              label="운동 중단하기"
              variant="danger"
              onPress={async () => {
                setRunning(false);
                await saveLog('other');
                setStage('stopped');
              }}
              style={styles.flex}
            />
          </View>
        </View>
      }
    >
      {easierMode ? (
        <SafetyNotice
          tone="warning"
          title="강도를 낮춰서 진행 중이에요"
          items={adjustMessage ?? current.regressions}
        />
      ) : null}

      <Card title="이렇게 합니다">
        {current.description.map((line, i) => (
          <View key={line} style={styles.stepRow}>
            <Text style={styles.stepNumber}>{i + 1}</Text>
            <Text style={styles.stepText}>{line}</Text>
          </View>
        ))}
      </Card>

      <Card title="핵심 포인트">
        {current.cues.map((cue) => (
          <Text key={cue} style={styles.item}>
            · {cue}
          </Text>
        ))}
      </Card>

      <SafetyNotice tone="warning" title="주의" items={current.precautions} />

      <Button
        label="쉬운 동작으로 바꾸기"
        variant="outline"
        onPress={() => setEasierMode(true)}
        style={styles.easierButton}
      />
      <Button
        label="이 운동 건너뛰기"
        variant="outline"
        onPress={() => goTo(next ? { index: index + 1, set: 1, rest: 0 } : null)}
        style={styles.easierButton}
      />

      {next ? <Text style={styles.nextUp}>다음 운동: {next.name}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.heading, color: colors.text, marginBottom: spacing.sm },
  subtitle: { ...typography.body, color: colors.textMuted, marginBottom: spacing.xl },
  sectionTitle: { ...typography.title, color: colors.text, marginTop: spacing.lg },
  body: { ...typography.body, color: colors.text, marginBottom: spacing.sm },
  hint: { ...typography.small, color: colors.textMuted, marginBottom: spacing.md },
  exerciseName: { ...typography.exerciseName, color: colors.text },
  volume: { ...typography.title, color: colors.primary, marginBottom: spacing.sm },
  figure: { marginBottom: spacing.sm },
  dose: { ...typography.body, color: colors.textMuted },
  stage: { ...typography.title, color: colors.text, marginTop: spacing.lg },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    columnGap: spacing.md,
    marginTop: spacing.lg,
  },
  timer: { ...typography.measure, color: colors.text },
  pause: {
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    marginLeft: 'auto',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
  },
  pauseText: { ...typography.bodyStrong, color: colors.text },
  stepRow: { flexDirection: 'row', marginBottom: spacing.sm },
  stepNumber: {
    ...typography.bodyStrong,
    color: colors.primary,
    minWidth: 20,
    marginRight: spacing.sm,
  },
  stepText: { ...typography.body, color: colors.text, flex: 1 },
  item: { ...typography.body, color: colors.textMuted, marginBottom: spacing.xs },
  easierButton: { marginBottom: spacing.lg },
  nextUp: { ...typography.small, color: colors.textMuted, textAlign: 'center' },
  footerCol: { gap: spacing.sm },
  footerRow: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  rpeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  rpeButton: { minWidth: 56, paddingHorizontal: spacing.md },
});
