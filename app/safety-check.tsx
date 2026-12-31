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
 * 위험 신호가 하나라도 있으면 동의 여부와 상관없이 운동을 시작할 수 없다.
 * 동의하지 않은 상태에서는 답을 저장하지 않는다.
 */
export default function SafetyCheckScreen() {
  const { programId, pain } = useLocalSearchParams<{ programId?: string; pain?: string }>();
  const program = programId ? getProgram(programId) : undefined;
  const scope = program ? scopeForCategory(program.category) : 'training';

  const [state, setState] = useState<GateState | null>(null);
  const [flags, setFlags] = useState<RedFlagId[]>([]);
  const [none, setNone] = useState(false);
  const [safetyAgreed, setSafetyAgreed] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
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

  const consented = (state.consentValid || safetyAgreed) && (state.privacyValid || privacyAgreed);
  const flagged = flags.length > 0;
  const ready = flagged || ((state.checkValid || none) && consented);

  async function submit() {
    if (state === null) return;
    setSaving(true);

    if (consented) {
      if (!state.consentValid) await consentStorage.save(DISCLAIMER_VERSION);
      if (!state.privacyValid) await privacyStorage.save(PRIVACY_VERSION);
      if (!state.checkValid) {
        await safetyCheckStorage.save({ scope, flags, checkedAt: new Date().toISOString() });
      }
    }

    if (flagged) router.replace('/assessment/blocked');
    else if (program) {
      router.replace({ pathname: '/workout/player', params: { programId: program.id, pain } });
    } else router.replace('/(tabs)');
  }

  return (
    <Screen
      footer={
        <Button
          label={flagged ? '상담 안내 보기' : '운동 시작하기'}
          onPress={() => void submit()}
          disabled={!ready}
          loading={saving}
        />
      }
    >
      <Text style={styles.title} accessibilityRole="header">
        시작하기 전에 확인해 주세요
      </Text>

      {!state.checkValid ? (
        <>
          <Text style={styles.subtitle}>
            해당하는 것이 있으면 눌러 주세요. 없으면 맨 위를 누르세요.
          </Text>
          <OptionButton
            label="해당하는 것이 없어요"
            selected={none}
            onPress={() => {
              setNone(true);
              setFlags([]);
            }}
          />
          {RED_FLAG_QUESTIONS.filter((q) => flagsForScope(scope).includes(q.id)).map((q) => (
            <OptionButton
              key={q.id}
              label={q.label}
              hint={q.hint}
              multi
              selected={flags.includes(q.id)}
              onPress={() => {
                setNone(false);
                setFlags((f) => (f.includes(q.id) ? f.filter((x) => x !== q.id) : [...f, q.id]));
              }}
            />
          ))}
        </>
      ) : null}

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
          <OptionButton
            label="안전 안내를 확인했습니다"
            multi
            selected={safetyAgreed}
            onPress={() => setSafetyAgreed((v) => !v)}
          />
        </Card>
      ) : null}

      {!state.privacyValid ? (
        <PrivacyConsentCard agreed={privacyAgreed} onToggle={() => setPrivacyAgreed((v) => !v)} />
      ) : null}

      <WebStorageNotice />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.heading, color: colors.text, marginBottom: spacing.sm },
  subtitle: { ...typography.body, color: colors.textMuted, marginBottom: spacing.lg },
  body: { ...typography.body, color: colors.text },
});
