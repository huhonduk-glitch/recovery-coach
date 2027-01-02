import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { MOTIONS } from '@/data/motions';
import {
  drawFigure,
  frameOf,
  keyPose,
  motionLength,
  poseAt,
  type Motion,
} from '@/features/motion/figure';
import { colors, MIN_TOUCH_SIZE, radius, spacing, typography } from '@/theme';

const FRAME_MS = 33;

function Figure({ motion, seconds }: { motion: Motion; seconds: number | null }) {
  const frame = useMemo(() => frameOf(motion), [motion]);
  const shapes = drawFigure(motion, seconds === null ? keyPose(motion) : poseAt(motion, seconds));
  return (
    <Svg width="100%" height="100%" viewBox={frame} aria-hidden>
      {shapes.map((s, i) => {
        switch (s.k) {
          case 'line':
            return (
              <Line
                key={i}
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke={s.c}
                strokeWidth={s.w}
                strokeLinecap="round"
                opacity={s.o ?? 1}
              />
            );
          case 'circle':
            return <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.c} opacity={s.o ?? 1} />;
          case 'rect':
            return <Rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} fill={s.c} />;
          case 'path':
            return (
              <Path
                key={i}
                d={s.d}
                fill={s.w ? 'none' : s.c}
                stroke={s.w ? s.c : 'none'}
                strokeWidth={s.w ?? 0}
                strokeLinecap="round"
              />
            );
        }
      })}
    </Svg>
  );
}

/** 목록에 쓰는 작은 정지 그림 */
export function MotionThumb({ motionId }: { motionId: string | undefined }) {
  const motion = motionId ? MOTIONS[motionId] : undefined;
  if (!motion) return null;
  return (
    <View style={styles.thumb}>
      <Figure motion={motion} seconds={null} />
    </View>
  );
}

/** 움직이는 동작 그림. 기기에서 「동작 줄이기」를 켰으면 멈춘 채 시작한다. */
export function MotionFigure({ motionId, name }: { motionId: string; name: string }) {
  const motion = MOTIONS[motionId]!;
  const length = useMemo(() => motionLength(motion), [motion]);
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const at = useRef(0);

  useEffect(() => {
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!cancelled) setPlaying(!reduce);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      at.current = (at.current + (now - last) / 1000) % length;
      last = now;
      setSeconds(at.current);
    }, FRAME_MS);
    return () => clearInterval(timer);
  }, [playing, length]);

  return (
    <View style={styles.root}>
      <View
        style={styles.stage}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${name} 움직이는 그림`}
      >
        <Figure motion={motion} seconds={seconds} />
      </View>
      <Pressable
        onPress={() => setPlaying((p) => !p)}
        accessibilityRole="button"
        accessibilityLabel={playing ? '그림 멈추기' : '그림 움직이기'}
        style={styles.toggle}
      >
        <Text style={styles.toggleText}>{playing ? '멈추기' : '움직이기'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: colors.background, borderRadius: radius.md, overflow: 'hidden' },
  stage: { width: '100%', aspectRatio: 200 / 156 },
  toggle: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: MIN_TOUCH_SIZE,
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  toggleText: { ...typography.smallStrong, color: colors.textMuted },
  thumb: {
    width: 76,
    height: 60,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
});
