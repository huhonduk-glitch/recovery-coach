import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  assessmentStorage,
  consentStorage,
  privacyStorage,
} from '@/features/assessment/assessmentStorage';
import { RED_FLAG_IDS } from '@/features/assessment/assessmentTypes';
import { readGateState } from '@/features/assessment/gateState';
import { isRouteAllowed, resolveGateRoute } from '@/features/assessment/routeGuard';
import {
  CHECK_VALID_DAYS,
  flagsForScope,
  isCheckValid,
  safetyCheckStorage,
  scopeForCategory,
  type SafetyCheck,
} from '@/features/assessment/safetyCheck';
import { RECOVERY_CATEGORIES } from '@/features/assessment/tracks';
import { PRIVACY_VERSION } from '@/utils/privacy';
import { DISCLAIMER_VERSION } from '@/utils/safety';
import { ALL_STORAGE_KEYS, clearAll, STORAGE_KEYS } from '@/utils/storage';

import { makeAssessment } from './fixtures';

const NOW = new Date('2027-01-31T00:00:00.000Z');
const PLAYER = ['workout', 'player'];
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86400000).toISOString();
const check = (o: Partial<SafetyCheck> = {}): SafetyCheck => ({
  scope: 'recovery',
  flags: [],
  checkedAt: daysAgo(1),
  ...o,
});

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('안전 확인의 유효성', () => {
  it('재활은 12개, 트레이닝은 6개를 묻는다', () => {
    expect(flagsForScope('recovery')).toHaveLength(12);
    expect(flagsForScope('training')).toHaveLength(6);
    for (const c of RECOVERY_CATEGORIES) expect(scopeForCategory(c)).toBe('recovery');
    expect(scopeForCategory('functional')).toBe('training');
    expect(scopeForCategory('peExam')).toBe('training');
  });

  it('30일까지는 다시 묻지 않고, 지나면 다시 묻는다', () => {
    expect(isCheckValid(check({ checkedAt: daysAgo(CHECK_VALID_DAYS) }), 'recovery', NOW)).toBe(
      true,
    );
    expect(isCheckValid(check({ checkedAt: daysAgo(CHECK_VALID_DAYS + 1) }), 'recovery', NOW)).toBe(
      false,
    );
  });

  it('트레이닝만 확인한 사람은 재활을 시작할 때 다시 확인한다', () => {
    expect(isCheckValid(check({ scope: 'training' }), 'training', NOW)).toBe(true);
    expect(isCheckValid(check({ scope: 'training' }), 'recovery', NOW)).toBe(false);
    expect(isCheckValid(check(), 'training', NOW)).toBe(true);
  });

  it('없거나, 날짜가 깨졌거나, 미래 날짜면 확인하지 않은 것으로 본다', () => {
    expect(isCheckValid(null, 'training', NOW)).toBe(false);
    expect(isCheckValid(check({ checkedAt: '???' }), 'training', NOW)).toBe(false);
    expect(isCheckValid(check({ checkedAt: daysAgo(-2) }), 'training', NOW)).toBe(false);
  });
});

describe('설문 없이 열고, 시작할 때만 확인한다', () => {
  it('처음 켜면 설문이나 소개가 아니라 홈이다', async () => {
    const state = await readGateState();
    expect(resolveGateRoute(state)).toBe('/(tabs)');
    expect(isRouteAllowed(state, ['(tabs)'])).toBe(true);
    expect(isRouteAllowed(state, ['workout', '[programId]'])).toBe(true);
  });

  it('주소로 운동 화면에 바로 들어와도 안전 확인으로 보낸다', async () => {
    const state = await readGateState('training');
    expect(isRouteAllowed(state, PLAYER)).toBe(false);
    expect(resolveGateRoute(state, PLAYER)).toBe('/safety-check');
  });

  it('확인과 동의를 모두 마치면 시작할 수 있다', async () => {
    await safetyCheckStorage.save(check({ checkedAt: new Date().toISOString() }));
    expect(isRouteAllowed(await readGateState('recovery'), PLAYER)).toBe(false);

    await consentStorage.save(DISCLAIMER_VERSION);
    await privacyStorage.save(PRIVACY_VERSION);
    expect(isRouteAllowed(await readGateState('recovery'), PLAYER)).toBe(true);
  });

  it.each(RED_FLAG_IDS)('%s 하나만 있어도 운동이 시작되지 않는다', async (flag) => {
    await consentStorage.save(DISCLAIMER_VERSION);
    await privacyStorage.save(PRIVACY_VERSION);
    await safetyCheckStorage.save(check({ flags: [flag], checkedAt: new Date().toISOString() }));

    const state = await readGateState('training');
    expect(isRouteAllowed(state, PLAYER)).toBe(false);
    expect(resolveGateRoute(state, PLAYER)).toBe('/assessment/blocked');
  });

  it('최근에 설문한 사람에게는 같은 것을 다시 묻지 않는다', async () => {
    await assessmentStorage.save(makeAssessment({ answeredAt: new Date().toISOString() }));
    expect((await readGateState('recovery')).checkValid).toBe(true);
  });

  it('설문은 동의한 뒤에만 열린다', async () => {
    const state = await readGateState();
    expect(isRouteAllowed(state, ['assessment'])).toBe(false);
    expect(resolveGateRoute(state, ['assessment'])).toBe('/onboarding/safety');
  });
});

it('새로 저장하는 것도 전체 삭제에 포함된다', async () => {
  for (const key of [
    STORAGE_KEYS.safetyCheck,
    STORAGE_KEYS.phaseChecks,
    STORAGE_KEYS.performanceRecords,
  ]) {
    expect(ALL_STORAGE_KEYS).toContain(key);
  }
  await safetyCheckStorage.save(check());
  await clearAll();
  await expect(safetyCheckStorage.get()).resolves.toBeNull();
});
