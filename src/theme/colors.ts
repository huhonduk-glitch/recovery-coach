/**
 * 리커버핏 Coach 컬러 토큰 — 실기장의 제자리멀리뛰기 매트
 *
 * 규칙
 * - 화면에서 색상 값을 직접 쓰지 않는다. 반드시 이 파일을 거친다.
 * - tape(노랑)는 「시작 · 다음」 단추와 지금 위치 표시에만 쓴다.
 * - danger 는 위험 신호·운동 중단 안내 전용이다. 일반 버튼에 쓰지 않는다.
 */
export const colors = {
  // 매트 초록
  primary: '#0F5A49',
  primaryDark: '#0A4437',
  primaryLight: '#DCEBE4',
  onPrimary: '#FFFFFF',
  /** 매트 위 보조 글자 */
  onPrimaryMuted: '#C3DCD2',
  /** 매트 위 눈금과 선 */
  matLine: 'rgba(255, 255, 255, 0.38)',

  // 바닥 테이프
  tape: '#FFCB2E',
  onTape: '#14231E',

  // 좋아짐
  secondary: '#28794B',
  secondaryLight: '#DDF0E3',

  // 경고
  warning: '#D97706',
  warningLight: '#FDEFD3',

  // 위험 (위험 신호·중단 안내 전용)
  danger: '#D92D20',
  dangerLight: '#FDE4E1',

  /** 연한 배경 위에 올리는 글자색. (대비 4.5:1 이상, 테스트로 고정) */
  dangerText: '#A31B12',
  warningText: '#93480A',
  secondaryText: '#1D5E39',
  primaryText: '#0A4437',

  // 기본
  background: '#EDF1EE',
  surface: '#FFFFFF',
  surfaceAlt: '#E1E8E3',
  border: '#CBD6CF',
  text: '#14231E',
  textMuted: '#51635B',
  textDisabled: '#64766D',
  overlay: 'rgba(20, 35, 30, 0.5)',

  /** 위험도 분류 색상 (Red / Yellow / Green / Performance) */
  risk: {
    red: '#D92D20',
    yellow: '#D97706',
    green: '#28794B',
    performance: '#0F5A49',
  },
} as const;
