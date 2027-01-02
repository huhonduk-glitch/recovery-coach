import { Image, StyleSheet } from 'react-native';

import type { ExerciseClip as Clip } from '@/data/exerciseMotions';

/**
 * 움직이는 동작 그림.
 * shortcut: 웹(ExerciseClip.web.tsx)에서만 움직이고 설치용 앱에서는 멈춘 그림, 스토어에 낼 때 expo-video 로 바꾼다.
 */
export function ExerciseClip({ clip, name }: { clip: Clip; name: string }) {
  return (
    <Image
      source={clip.poster}
      style={[styles.image, { aspectRatio: clip.ratio }]}
      resizeMode="contain"
      accessibilityLabel={`${name} 동작 그림`}
    />
  );
}

const styles = StyleSheet.create({ image: { width: '100%' } });
