import { getJSON, removeKey, setJSON, STORAGE_KEYS } from '@/utils/storage';

import type { ExerciseCategory } from '../exercise/exerciseTypes';

import { assessmentTrack, RED_FLAG_IDS, type Assessment, type RedFlagId } from './assessmentTypes';
import { PURPOSE_TRACK_FLAG_IDS, RECOVERY_CATEGORIES } from './tracks';

/**
 * 첫 운동을 시작할 때 한 번 하는 안전 확인. (docs/SAFETY_POLICY.md §24)
 *
 * 설문 없이도 운동을 시작할 수 있게 하되, 위험 신호 확인은 건너뛰지 않는다.
 * 재활은 12개, 트레이닝은 아픈 부위를 전제로 하지 않는 6개를 묻는다.
 */
export type SafetyScope = 'training' | 'recovery';

export interface SafetyCheck {
  scope: SafetyScope;
  flags: RedFlagId[];
  checkedAt: string;
}

/** 다시 확인하는 간격. ⚠️ 제작자가 정한 값이며 전문가 검수 전이다. */
export const CHECK_VALID_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

export function scopeForCategory(category: ExerciseCategory): SafetyScope {
  return RECOVERY_CATEGORIES.includes(category) ? 'recovery' : 'training';
}

export function flagsForScope(scope: SafetyScope): readonly RedFlagId[] {
  return scope === 'recovery' ? RED_FLAG_IDS : PURPOSE_TRACK_FLAG_IDS;
}

export function isCheckValid(
  check: SafetyCheck | null,
  scope: SafetyScope,
  now: Date = new Date(),
): boolean {
  if (check === null || check.flags.length > 0) return false;
  if (scope === 'recovery' && check.scope !== 'recovery') return false;

  // 날짜가 깨졌으면 NaN 이 되어 아래 비교가 모두 거짓이 된다 → 다시 확인한다
  const age = now.getTime() - new Date(check.checkedAt).getTime();
  return age >= 0 && age <= CHECK_VALID_DAYS * DAY_MS;
}

/** 설문을 마친 사람은 이미 같은 문항에 답했으므로 다시 묻지 않는다 */
export function checkFromAssessment(assessment: Assessment): SafetyCheck {
  return {
    scope: assessmentTrack(assessment) === 'assessment' ? 'recovery' : 'training',
    flags: assessment.redFlags,
    checkedAt: assessment.answeredAt,
  };
}

export const safetyCheckStorage = {
  async get(): Promise<SafetyCheck | null> {
    return getJSON<SafetyCheck | null>(STORAGE_KEYS.safetyCheck, null);
  },
  async save(check: SafetyCheck): Promise<void> {
    await setJSON(STORAGE_KEYS.safetyCheck, check);
  },
  async clear(): Promise<void> {
    return removeKey(STORAGE_KEYS.safetyCheck);
  },
};
