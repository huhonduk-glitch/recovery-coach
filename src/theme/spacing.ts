/** 간격·모서리 토큰. 4의 배수를 기본 단위로 쓴다. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

/** 접근성 최소 터치 영역. 버튼 높이는 이 값 아래로 두지 않는다. */
export const MIN_TOUCH_SIZE = 48;
