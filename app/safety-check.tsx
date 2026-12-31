import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import {
  Button,
  Card,
  FullText,
  LoadingScreen,
  OptionButton,
  PrivacyConsentCard,
  SafetyNotice,
  Screen,
  WebStorageNotice,
} from '@/components';
import { getProgram } from '@/data/programs';
import { RED_FLAG_QUESTIONS } from '@/features/assessment/assessmentQuestions';
import { consentStorage, privacyStorage } from '@/features/assessment/assessmentStorage';
import { hasEmergencyFlag } from '@/features/assessment/assessmentEngine';
import type { RedFlagId } from '@/features/assessment/assessmentTypes';
import { readGateState } from '@/features/assessment/gateState';
import type { GateState } from '@/features/assessment/routeGuard';
import {
  flagsForScope,
  safetyCheckStorage,
  scopeForCategory,
} from '@/features/assessment/safetyCheck';
import { colors, spacing, typography } from '@/theme';
import { PRIVACY_VERSION } from '@/utils/privacy';
import {
  BLOCKED_MESSAGE,
  DISCLAIMER_FULL,
  DISCLAIMER_SHORT,
  DISCLAIMER_VERSION,
  EMERGENCY_NOTICE,
} from '@/utils/safety';

/**
 * 첫 운동 전 안전 확인. 한 화면에서 끝낸다.
 *
 * 해당하는 것이 없으면 단추 한 번으로 확인과 동의를 함께 마치고 시작한다.
 * 위험 신호가 하나라도 있으면 운동을 시작할 수 없고, 동의한 적이 없으면 답도 저장하지 않는다.
 */
export default function SafetyCheckScreen() {
  const { programId, pain } = useLocalSearchParams<{ programId?: string; pain?: string }>();
  const program = programId ? getProgram(programId) : undefined;
  const scope = program ? scopeForCategory(program.category) : 'training';

  const [state, setState] = useState<GateState | null>(null);
  const [flags, setFlags] = useState<RedFlagId[]>([]);
  const [choosing, setChoosing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void readGateState(scope).then((s) => {
      if (!cancelled) setState(s);
    });
    return () => {
      cancelled = true;
    };
  }, [scope]);

  if (state === null) return <LoadingScreen />;

  const flagged = flags.length > 0;
  const needsConsent = !state.consentValid || !state.privacyValid;
  const questions = RED_FLAG_QUESTIONS.filter((q) => flagsForScope(scope).includes(q.id));

  async function submit() {
    if (state === null) return;
    setSaving(true);

    // 위험 신호를 고른 사람이 누른 것은 '상담 안내 보기' 이지 동의가 아니다
    if (!flagged) {
      if (!state.consentValid) await consentStorage.save(DISCLAIMER_VERSION);
      if (!state.privacyValid) await privacyStorage.save(PRIVACY_VERSION);
    }
    if (!state.checkValid && (!flagged || state.privacyValid)) {
      await safetyCheckStorage.save({ scope, flags, checkedAt: new Date().toISOString() });
    }

    if (flagged) router.replace('/assessment/blocked');
    else if (program) {
      router.replace({ pathname: '/workout/player', params: { programId: program.id, pain } });
    } else router.replace('/(tabs)');
  }

  return (
    <Screen
      footer={
        <>
          <Button
            label={
              flagged
                ? '상담 안내 보기'
                : `${state.checkValid ? '' : '해당 없음 · '}${needsConsent ? '동의하고 시작' : '바로 시작'}`
            }
            onPress={() => void submit()}
            variant={flagged ? 'primary' : 'go'}
            loading={saving}
          />
          {!state.checkValid && !choosing ? (
            <Button
              label="해당하는 것이 있어요"
              variant="outline"
              onPress={() => setChoosing(true)}
              style={styles.second}
            />
          ) : null}
        </>
      }
    >
      <Text style={styles.title} accessibilityRole="header">
        시작하기 전에 확인해 주세요
      </Text>

      {!state.checkValid && !choosing ? (
        <Card title="이런 증상이 있으면 운동하지 마세요">
          {questions.map((q) => (
            <Text key={q.id} style={styles.item}>
              · {q.label}
            </Text>
          ))}
        </Card>
      ) : null}
      {!state.checkValid && choosing
        ? questions.map((q) => (
            <OptionButton
              key={q.id}
              label={q.label}
              hint={q.hint}
              multi
              selected={flags.includes(q.id)}
              onPress={() =>
                setFlags((f) => (f.includes(q.id) ? f.filter((x) => x !== q.id) : [...f, q.id]))
              }
            />
          ))
        : null}

      {hasEmergencyFlag(flags) ? (
        <SafetyNotice tone="danger" title={EMERGENCY_NOTICE.title} text={EMERGENCY_NOTICE.body} />
      ) : null}
      {flagged ? (
        <SafetyNotice tone="danger" title={BLOCKED_MESSAGE.title} text={BLOCKED_MESSAGE.body} />
      ) : null}

      {!state.consentValid ? (
        <Card title="안전 안내">
          <Text style={styles.body}>{DISCLAIMER_SHORT}</Text>
          <FullText lines={DISCLAIMER_FULL} label="안전 안내 전문" />
        </Card>
      ) : null}

      {!state.privacyValid ? <PrivacyConsentCard /> : null}

      <WebStorageNotice />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.heading, color: colors.text, marginBottom: spacing.sm },
  item: { ...typography.body, color: colors.text },
  second: { marginTop: spacing.sm },
  body: { ...typography.body, color: colors.text },
});
