import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, MIN_TOUCH_SIZE, spacing, typography } from '@/theme';
import { PRIVACY_MINOR_NOTICE, PRIVACY_NOTICE } from '@/utils/privacy';

import { Card } from './Card';
import { OptionButton } from './OptionButton';

interface Props {
  agreed?: boolean;
  /** 없으면 동의 칸 없이 안내만 보여 준다 (화면의 단추가 동의를 겸할 때) */
  onToggle?: () => void;
}

/** 개인정보 동의 한 칸. 무엇이든 저장하기 전에 보여 준다. */
export function PrivacyConsentCard({ agreed = false, onToggle }: Props) {
  return (
    <Card title="개인정보 수집·이용">
      <Text style={styles.body}>
        위험 신호 답, 통증 점수, 운동·실기 기록을 맞는 운동을 안내하는 데 씁니다. 이 기기 안에만
        저장되고, 내정보에서 지울 때까지 남습니다. 동의하지 않아도 둘러보기는 할 수 있지만 운동
        시작과 기록은 할 수 없습니다.
      </Text>
      <FullText
        lines={PRIVACY_NOTICE.flatMap((s) => s.lines.map((line) => `${s.title}: ${line}`))}
        label="개인정보 안내 전문"
      />
      <Text style={styles.note}>{PRIVACY_MINOR_NOTICE}</Text>
      {onToggle ? (
        <OptionButton
          label="개인정보 수집·이용에 동의합니다"
          multi
          selected={agreed}
          onPress={onToggle}
        />
      ) : null}
    </Card>
  );
}

/** 눌러서 펼치는 안내 전문 */
export function FullText({ lines, label }: { lines: readonly string[]; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.full}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.fullToggle}
      >
        <Text style={styles.fullLabel}>{open ? `${label} 접기` : `${label} 보기`}</Text>
      </Pressable>
      {open
        ? lines.map((line) => (
            <Text key={line} style={styles.note}>
              · {line}
            </Text>
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { ...typography.body, color: colors.text },
  note: { ...typography.small, color: colors.textMuted, marginBottom: spacing.sm },
  full: { marginBottom: spacing.sm },
  fullToggle: { minHeight: MIN_TOUCH_SIZE, justifyContent: 'center' },
  fullLabel: { ...typography.bodyStrong, color: colors.primary },
});
