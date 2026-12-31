import { PRIVACY_VERSION } from '@/utils/privacy';
import { DISCLAIMER_VERSION } from '@/utils/safety';

import { assessmentStorage, consentStorage, privacyStorage } from './assessmentStorage';
import { loadRecommendation } from './recommendationService';
import type { GateState } from './routeGuard';
import {
  checkFromAssessment,
  isCheckValid,
  safetyCheckStorage,
  type SafetyScope,
} from './safetyCheck';

/** 저장된 값을 읽어 접근 판정에 쓸 상태를 만든다 */
export async function readGateState(scope: SafetyScope = 'training'): Promise<GateState> {
  const [consentValid, privacyValid, assessment, recommendation, check] = await Promise.all([
    consentStorage.isValid(DISCLAIMER_VERSION),
    privacyStorage.isValid(PRIVACY_VERSION),
    assessmentStorage.get(),
    loadRecommendation(),
    safetyCheckStorage.get(),
  ]);

  return {
    consentValid,
    privacyValid,
    hasAssessment: assessment !== null,
    blocked: recommendation?.riskLevel === 'red' || (check !== null && check.flags.length > 0),
    checkValid:
      isCheckValid(check, scope) ||
      (assessment !== null && isCheckValid(checkFromAssessment(assessment), scope)),
  };
}
