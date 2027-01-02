import AsyncStorage from '@react-native-async-storage/async-storage';

import { PROGRAMS } from '@/data/programs';
import type { WorkoutLog } from '@/features/logs/logTypes';
import {
  criteriaOf,
  isPassed,
  parsePain,
  phaseCheckStorage,
  suggestPhase,
  todayProgram,
} from '@/features/progress/phase';

const KNEE = PROGRAMS.filter((p) => p.category === 'kneeRecovery');
const knee = (n: number) => KNEE.find((p) => p.phase === n)!;
const log = (programId: string) => ({ programId }) as WorkoutLog;
const passed = (n: number) => ({ [knee(n).id]: [...criteriaOf(knee(n))] });

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('오늘 시작할 단계', () => {
  it('통증 점수가 먼저다', () => {
    const logs = [log(knee(4).id)];
    expect(suggestPhase(7, KNEE, logs, {})).toBeNull();
    expect(suggestPhase(4, KNEE, logs, {})).toBe(1);
    expect(suggestPhase(1, KNEE, logs, {})).toBe(2);
  });

  it('통증이 없고 기록도 없으면 2단계', () => {
    expect(suggestPhase(0, KNEE, [], {})).toBe(2);
    expect(suggestPhase(0, KNEE, [log('functional_basic')], {})).toBe(2);
  });

  it('통과 기준을 모두 채워야 다음 단계로 간다', () => {
    const logs = [log('functional_basic'), log(knee(2).id), log(knee(1).id)];
    expect(suggestPhase(0, KNEE, logs, {})).toBe(2);
    expect(suggestPhase(0, KNEE, logs, { [knee(2).id]: [criteriaOf(knee(2))[0]!] })).toBe(2);
    expect(suggestPhase(0, KNEE, logs, passed(2))).toBe(3);
  });

  it('4단계를 통과해도 5단계는 없다', () => {
    expect(suggestPhase(0, KNEE, [log(knee(4).id)], passed(4))).toBe(4);
  });
});

describe('통과 기준', () => {
  it('무릎은 단계마다 기준이 세 가지다', () => {
    for (const p of KNEE) expect(criteriaOf(p)).toHaveLength(3);
  });

  it('기간을 숫자로 적지 않고 통증을 참으라고 하지 않는다', () => {
    for (const p of KNEE) {
      for (const c of criteriaOf(p)) {
        expect(c).not.toMatch(/\d+\s*(주|개월|일)/);
        expect(c).not.toMatch(/참고|버티|한계까지|처방|진단|치료/);
      }
    }
  });

  it('눌러서 켜고 끈 것이 저장된다', async () => {
    for (const c of criteriaOf(knee(1))) await phaseCheckStorage.toggle(knee(1).id, c);
    expect(isPassed(knee(1), await phaseCheckStorage.get())).toBe(true);
    await phaseCheckStorage.toggle(knee(1).id, criteriaOf(knee(1))[0]!);
    expect(isPassed(knee(1), await phaseCheckStorage.get())).toBe(false);
  });
});

it('주소로 넘어온 이상한 통증 점수는 버린다', () => {
  expect(parsePain('0')).toBe(0);
  expect(parsePain('10')).toBe(10);
  for (const bad of [undefined, '', '11', '-1', '3.5', 'abc']) expect(parsePain(bad)).toBeNull();
});

describe('홈에 띄울 오늘 운동', () => {
  const day = (programId: string, before = 0, after = 0) =>
    ({ programId, beforePainScore: before, afterPainScore: after }) as WorkoutLog;
  const pick = (logs: WorkoutLog[], checks = {}, rec: string | null = null) =>
    todayProgram(PROGRAMS, logs, checks, rec)?.program.id;

  it('처음 켜도 운동이 정해져 있다', () => {
    expect(pick([])).toBe('functional_basic');
    expect(pick([], {}, knee(1).id)).toBe(knee(1).id);
  });

  it('지난번 운동을 잇고, 웜업만 한 날과 없어진 운동은 건너뛴다', () => {
    const warmup = PROGRAMS.find((p) => p.category === 'dynamicWarmup')!;
    expect(pick([day('jump_phase1')], {}, knee(1).id)).toBe('jump_phase1');
    expect(pick([day(warmup.id), day('gone'), day('jump_phase2')])).toBe('jump_phase2');
  });

  it('5분 루틴을 해도 하던 재활 순서가 바뀌지 않는다', () => {
    const logs = [log('quick_neck'), log(knee(2).id)];
    expect(todayProgram(PROGRAMS, logs, {})?.program.id).toBe(knee(2).id);
  });

  it('통과 기준을 채우면 다음 단계, 4단계 뒤에는 기능성 운동', () => {
    expect(pick([day(knee(2).id)])).toBe(knee(2).id);
    expect(pick([day(knee(2).id)], passed(2))).toBe(knee(3).id);
    expect(pick([day(knee(4).id)], passed(4))).toBe('functional_basic');
  });

  it('지난번에 통증이 늘었으면 기준을 채웠어도 한 단계 내린다', () => {
    expect(pick([day(knee(3).id, 1, 4)], passed(3))).toBe(knee(2).id);
    expect(pick([day(knee(1).id, 1, 4)], passed(1))).toBe(knee(1).id);
  });
});
