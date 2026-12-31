import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Card, PrivacyConsentCard, ProgramRow, Screen } from '@/components';
import { JUMP_BOOST_PROGRAMS, JUMP_PHASE_PROGRAMS } from '@/data/jumpPrograms';
import { getProgram } from '@/data/programs';
import { privacyStorage } from '@/features/assessment/assessmentStorage';
import { readGateState } from '@/features/assessment/gateState';
import type { Program } from '@/features/exercise/exerciseTypes';
import { useLibrary } from '@/features/library/useLibrary';
import {
  JUMP_MAX_CM,
  JUMP_MIN_CM,
  jumpRecordStorage,
  parseJumpCm,
  type JumpRecord,
} from '@/features/records/jumpRecords';
import { colors, MIN_TOUCH_SIZE, radius, spacing, typography } from '@/theme';
import { PRIVACY_VERSION } from '@/utils/privacy';
import { formatKoreanDate } from '@/utils/date';

const ABILITIES = [
  { id: 'jump_boost_technique', label: '기술' },
  { id: 'jump_boost_power', label: '파워' },
  { id: 'jump_boost_flexibility', label: '유연성' },
] as const;

const CHART_COUNT = 8;
const CHART_HEIGHT = 90;

/** 앱에서 고치거나 감춘 내용을 반영한 프로그램 */
function current(programs: readonly Program[]): Program[] {
  return programs.map((p) => getProgram(p.id)).filter((p): p is Program => p !== undefined);
}

/** 제자리멀리뛰기 — 기록 → 약점 → 시기별 훈련 → 다시 재기 */
export default function JumpScreen() {
  useLibrary();
  const [records, setRecords] = useState<JumpRecord[]>([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
  /** 이미 동의했는지. 읽기 전에는 null */
  const [consented, setConsented] = useState<boolean | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [ability, setAbility] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      void Promise.all([jumpRecordStorage.list(), readGateState()]).then(([list, gate]) => {
        if (cancelled) return;
        setRecords(list);
        setConsented(gate.privacyValid);
      });
      return () => {
        cancelled = true;
      };
    }, []),
  );

  const canSave = consented === true || agreed;

  async function save() {
    const cm = parseJumpCm(input);
    setError(cm === null);
    if (cm === null || !canSave) return;
    if (!consented) {
      await privacyStorage.save(PRIVACY_VERSION);
      setConsented(true);
    }
    setRecords(await jumpRecordStorage.add(cm));
    setInput('');
  }

  const open = (p: Program) => router.push(`/workout/${p.id}`);
  const boost = current(JUMP_BOOST_PROGRAMS).find((p) => p.id === ability);

  const latest = records[0];
  const previous = records[1];
  const best = records.length > 0 ? Math.max(...records.map((r) => r.cm)) : null;
  const diff = latest && previous ? Math.round((latest.cm - previous.cm) * 10) / 10 : null;

  const recent = records.slice(0, CHART_COUNT).reverse();
  const min = Math.min(...recent.map((r) => r.cm));
  const max = Math.max(...recent.map((r) => r.cm));
  // 기록 차이가 작아 0부터 그리면 모두 같아 보인다. 가장 낮은 기록을 1/4 높이에 둔다.
  const barHeight = (cm: number) =>
    max === min ? CHART_HEIGHT / 2 : CHART_HEIGHT * (0.25 + 0.75 * ((cm - min) / (max - min)));

  return (
    <Screen>
      <Text style={styles.title} accessibilityRole="header">
        제자리멀리뛰기
      </Text>

      <Card title="내 기록">
        {latest ? (
          <>
            <Text style={styles.latest}>{latest.cm}cm</Text>
            <Text style={styles.note}>
              {diff === null
                ? '다음에 다시 재면 변화를 보여 드려요.'
                : diff === 0
                  ? '지난 기록과 같아요'
                  : `지난 기록보다 ${Math.abs(diff)}cm ${diff > 0 ? '늘었어요' : '줄었어요'}`}
              {best !== null ? ` · 최고 ${best}cm` : ''}
            </Text>
          </>
        ) : (
          <Text style={styles.note}>지금 기록을 넣으면 훈련 뒤 변화를 볼 수 있어요.</Text>
        )}

        {recent.length > 1 ? (
          <View style={styles.chart}>
            {recent.map((r) => (
              <View key={r.id} style={styles.barWrap}>
                <Text style={styles.barValue}>{r.cm}</Text>
                <View style={[styles.bar, { height: barHeight(r.cm) }]} />
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.inputRow}>
          <TextInput
            value={input}
            onChangeText={(t) => {
              setInput(t);
              setError(false);
            }}
            onSubmitEditing={() => void save()}
            keyboardType="decimal-pad"
            placeholder="예: 235"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="제자리멀리뛰기 기록, 센티미터"
            style={styles.input}
          />
          <Text style={styles.unit}>cm</Text>
          <Button label="저장" onPress={() => void save()} disabled={!canSave} />
        </View>
        {consented === false && !agreed ? (
          <Text style={styles.note}>처음 저장할 때만 아래 개인정보 동의가 필요해요.</Text>
        ) : null}
        {error ? (
          <Text style={styles.error} accessibilityRole="alert">
            {JUMP_MIN_CM}~{JUMP_MAX_CM} 사이 숫자를 cm로 넣어 주세요. 2m 35cm는 235예요.
          </Text>
        ) : null}

        {records.slice(0, CHART_COUNT).map((r) => (
          <View key={r.id} style={styles.recordRow}>
            <Text style={styles.recordText}>
              {formatKoreanDate(r.date)} · {r.cm}cm
            </Text>
            <Pressable
              onPress={() => void jumpRecordStorage.remove(r.id).then(setRecords)}
              accessibilityRole="button"
              accessibilityLabel={`${r.cm}센티미터 기록 지우기`}
              style={styles.remove}
            >
              <Text style={styles.removeText}>지우기</Text>
            </Pressable>
          </View>
        ))}
        <Text style={styles.note}>기록은 이 기기 안에만 저장됩니다.</Text>
      </Card>

      {consented === false ? (
        <PrivacyConsentCard agreed={agreed} onToggle={() => setAgreed((v) => !v)} />
      ) : null}

      <Text style={styles.sectionTitle}>시기별 훈련</Text>
      <Text style={styles.sectionDesc}>
        1국면부터 순서대로 합니다. 다음 국면 기준은 각 훈련 안에 있어요.
      </Text>
      {current(JUMP_PHASE_PROGRAMS).map((p) => (
        <ProgramRow key={p.id} program={p} onPress={() => open(p)} />
      ))}

      <Text style={styles.sectionTitle}>부족한 능력 보강</Text>
      <View style={styles.abilityRow}>
        {ABILITIES.map((a) => {
          const active = ability === a.id;
          return (
            <Pressable
              key={a.id}
              onPress={() => setAbility(a.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={[styles.ability, active && styles.abilityActive]}
            >
              <Text style={[styles.abilityText, active && styles.abilityTextActive]}>
                {a.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {boost ? <ProgramRow program={boost} onPress={() => open(boost)} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.heading, color: colors.text, marginBottom: spacing.lg },
  latest: { ...typography.exerciseName, color: colors.primary },
  note: { ...typography.small, color: colors.textMuted, marginTop: spacing.xs },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, marginTop: spacing.lg },
  barWrap: { flex: 1, alignItems: 'center' },
  barValue: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.xxs },
  bar: { width: '100%', borderRadius: radius.sm, backgroundColor: colors.primary },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  input: {
    ...typography.body,
    flex: 1,
    minWidth: 0,
    minHeight: MIN_TOUCH_SIZE,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    color: colors.text,
  },
  unit: { ...typography.body, color: colors.textMuted },
  error: { ...typography.small, color: colors.dangerText },
  recordRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  recordText: { ...typography.body, color: colors.text, flex: 1 },
  remove: { minHeight: MIN_TOUCH_SIZE, minWidth: MIN_TOUCH_SIZE, justifyContent: 'center' },
  removeText: { ...typography.small, color: colors.textMuted, textAlign: 'right' },
  sectionTitle: {
    ...typography.title,
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionDesc: { ...typography.small, color: colors.textMuted, marginBottom: spacing.md },
  abilityRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  ability: {
    flex: 1,
    minHeight: MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  abilityActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  abilityText: { ...typography.bodyStrong, color: colors.textMuted },
  abilityTextActive: { color: colors.onPrimary },
});
