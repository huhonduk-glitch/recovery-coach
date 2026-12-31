import { FONT_FAMILY } from './fonts';

/**
 * 타이포 토큰
 * - 본문 16 이상. 운동 실행 화면 동작명은 24 이상 (팔 뻗은 거리에서 읽혀야 함)
 * - 굵기는 400 · 600 · 800 세 가지만 쓴다 (글꼴 파일이 세 개다)
 */
export const fontSize = {
  caption: 13,
  small: 14,
  body: 16,
  bodyLarge: 18,
  title: 19,
  heading: 28,
  display: 36,
  exercise: 34,
} as const;

const regular = { fontFamily: FONT_FAMILY, fontWeight: '400' as const };
const strong = { fontFamily: FONT_FAMILY, fontWeight: '600' as const };
const heavy = { fontFamily: FONT_FAMILY, fontWeight: '800' as const };

export const typography = {
  display: { ...heavy, fontSize: 36, lineHeight: 44, letterSpacing: -1 },
  heading: { ...heavy, fontSize: 28, lineHeight: 36, letterSpacing: -0.7 },
  title: { ...heavy, fontSize: 19, lineHeight: 26, letterSpacing: -0.3 },
  bodyLarge: { ...regular, fontSize: 18, lineHeight: 28 },
  body: { ...regular, fontSize: 16, lineHeight: 25 },
  bodyStrong: { ...strong, fontSize: 16, lineHeight: 24 },
  small: { ...regular, fontSize: 14, lineHeight: 21 },
  smallStrong: { ...strong, fontSize: 14, lineHeight: 21 },
  caption: { ...regular, fontSize: 13, lineHeight: 18 },
  exerciseName: { ...heavy, fontSize: 34, lineHeight: 42, letterSpacing: -1 },
  /** 재는 값 (타이머 · 기록). 숫자 폭을 맞춰 바뀔 때 흔들리지 않게 한다 */
  measure: {
    ...heavy,
    fontSize: 56,
    lineHeight: 64,
    letterSpacing: -2,
    fontVariant: ['tabular-nums' as const],
  },
};
