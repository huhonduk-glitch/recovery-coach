/**
 * 리커버핏 Coach 컬러 토큰. PE LOG 와 같은 계열: 연한 바탕, 흰 카드, 파랑 하나.
 *
 * 규칙
 * - 화면에서 색상 값을 직접 쓰지 않는다. 반드시 이 파일을 거친다.
 * - danger 는 위험 신호·운동 중단 안내 전용이다. 일반 버튼에 쓰지 않는다.
 */
export const colors = {
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#EFF6FF',
  onPrimary: '#FFFFFF',

  // 좋아짐
  secondary: '#047857',
  secondaryLight: '#ECFDF5',

  // 경고
  warning: '#D97706',
  warningLight: '#FFFBEB',

  // 위험 (위험 신호·중단 안내 전용)
  danger: '#DC2626',
  dangerLight: '#FEF2F2',

  /** 연한 배경 위에 올리는 글자색. (대비 4.5:1 이상, 테스트로 고정) */
  dangerText: '#B91C1C',
  warningText: '#92400E',
  secondaryText: '#065F46',
  primaryText: '#1D4ED8',

  // 기본
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F5F9',
  border: '#E2E8F0',
  text: '#0F172A',
  textMuted: '#475569',
  textDisabled: '#64748B',
  overlay: 'rgba(15, 23, 42, 0.5)',

  /** 위험도 분류 색상 (Red / Yellow / Green / Performance) */
  risk: {
    red: '#DC2626',
    yellow: '#D97706',
    green: '#047857',
    performance: '#2563EB',
  },
} as const;
