import { Image, View } from 'react-native';

import { CLIPS_3D, type Clip3dId } from '@/data/clips3d';
import { clipFor } from '@/data/exerciseMotions';
import { colors, radius } from '@/theme';

interface Props {
  exerciseId?: string | undefined;
  /** 운동이 아니라 메뉴에 붙일 때 동작을 바로 고른다 */
  clipId?: Clip3dId | undefined;
}

/** 목록의 작은 그림. 움직이는 그림의 대표 장면을 쓴다. */
export function ExerciseThumb({ exerciseId, clipId }: Props) {
  const clip = clipId ? CLIPS_3D[clipId] : exerciseId ? clipFor(exerciseId) : undefined;
  if (!clip) return null;
  return (
    <View
      style={{
        width: 76,
        height: 60,
        borderRadius: radius.md,
        overflow: 'hidden',
        backgroundColor: colors.background,
      }}
    >
      <Image
        source={clip.poster}
        style={{ width: '100%', height: '100%' }}
        resizeMode="contain"
        aria-hidden
      />
    </View>
  );
}
