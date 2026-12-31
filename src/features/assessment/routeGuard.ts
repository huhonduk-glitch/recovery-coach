/**
 * 라우트 접근 판정.
 *
 * 둘러보기는 자유롭게 열어 두고, 운동을 시작하는 순간에만 확인한다.
 * 딥링크나 주소 직접 입력으로 바로 들어올 수 있으므로 화면이 바뀔 때마다 검사한다.
 * (docs/SAFETY_POLICY.md §2, §24 — 게이트 우회 금지)
 */

export interface GateState {
  consentValid: boolean;
  /** 개인정보 수집·이용 동의 */
  privacyValid: boolean;
  /** 설문을 마쳤는지 */
  hasAssessment: boolean;
  /** 위험 신호로 차단된 상태인지 */
  blocked: boolean;
  /** 시작하려는 운동에 필요한 안전 확인이 유효한지 */
  checkValid: boolean;
}

export type GateRoute =
  | '/onboarding/safety'
  | '/onboarding/privacy'
  | '/safety-check'
  | '/assessment/blocked'
  | '/(tabs)';

function isPlayer(segments: readonly string[]): boolean {
  return segments[0] === 'workout' && segments[1] === 'player';
}

/** 지금 화면에 머물 수 없을 때 가야 할 화면 */
export function resolveGateRoute(state: GateState, segments: readonly string[] = []): GateRoute {
  if (state.blocked) return '/assessment/blocked';
  if (segments[0] === 'assessment') {
    // 설문은 건강 정보를 저장하므로 동의가 먼저다
    if (!state.consentValid) return '/onboarding/safety';
    if (!state.privacyValid) return '/onboarding/privacy';
  }
  if (isPlayer(segments)) return '/safety-check';
  return '/(tabs)';
}

/**
 * 현재 화면에 머물러도 되는지.
 *
 * @param segments expo-router 의 useSegments() 결과
 */
export function isRouteAllowed(state: GateState, segments: readonly string[]): boolean {
  const group = segments[0];
  const screen = segments[1];

  // 진입 분기 화면은 스스로 이동하므로 통과시킨다
  if (group === undefined) return true;

  // 차단 상태에서는 상담 안내와 설문 재시도만 허용한다.
  // 대체 루틴으로 빠져나가는 경로를 만들지 않는다.
  if (state.blocked) {
    return group === 'assessment' && (screen === 'blocked' || screen === undefined);
  }

  if (group === 'assessment' && screen !== 'blocked') {
    if (!state.consentValid || !state.privacyValid) return false;
    return screen !== 'result' || state.hasAssessment;
  }

  if (isPlayer(segments)) {
    return state.consentValid && state.privacyValid && state.checkValid;
  }

  return true;
}
