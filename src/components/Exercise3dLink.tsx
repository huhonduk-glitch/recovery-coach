import { Linking, StyleSheet, Text } from 'react-native';

import { EXERCISE_3D } from '@/data/exerciseMotions';
import { colors, spacing, typography } from '@/theme';

import { Button } from './Button';
import { Card } from './Card';

/** 온몸 3D 화면으로 가는 링크. 등록된 운동에만 보인다. */
export function Exercise3dLink({ exerciseId }: { exerciseId: string }) {
  const item = EXERCISE_3D[exerciseId];
  if (!item) return null;
  return (
    <Card title="3D로 근육 보기">
      <Text style={styles.body}>
        뼈와 근육이 함께 움직이는 {item.label} 3D 화면이 새로 열려요. 각도와 속도는 예시라서, 근육을
        이해하는 데만 써요. 자세는 글 설명을 따라 주세요.
      </Text>
      <Button
        label={`${item.label} 3D 열기`}
        variant="outline"
        onPress={() => void Linking.openURL(item.url)}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  body: { ...typography.small, color: colors.textMuted, marginBottom: spacing.md },
});
