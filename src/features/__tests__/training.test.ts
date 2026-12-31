import { JUMP_PHASE_PROGRAMS } from '@/data/jumpPrograms';
import { CARDIO_PROGRAMS, RESISTANCE_PROGRAMS } from '@/data/trainingPrograms';
import type { Assessment } from '@/features/assessment/assessmentTypes';
import type { Exercise } from '@/features/exercise/exerciseTypes';
import {
  afterSet,
  exercisesFor,
  formatSeconds,
  intervalAt,
} from '@/features/exercise/workoutBuilder';

const ALL = [...RESISTANCE_PROGRAMS, ...CARDIO_PROGRAMS];

describe('저항성 · 유산소 프로그램', () => {
  it('양을 정한 운동은 모두 그 프로그램에 들어 있다', () => {
    for (const p of ALL) {
      for (const id of Object.keys(p.doses ?? {})) expect(p.exerciseIds).toContain(id);
    }
  });

  it('적어 둔 시간이 실제 계산과 같다', () => {
    for (const p of [...ALL, ...JUMP_PHASE_PROGRAMS]) {
      const minutes = exercisesFor(p, null).reduce((s, e) => s + e.estimatedSeconds, 0) / 60;
      expect({ id: p.id, ok: Math.abs(minutes - p.durationMinutes) <= 1, minutes }).toMatchObject({
        ok: true,
      });
    }
  });

  it('「좌우 각」이라고 적은 운동은 시간을 두 배로 센다', () => {
    for (const p of [...ALL, ...JUMP_PHASE_PROGRAMS]) {
      for (const dose of Object.values(p.doses ?? {})) {
        expect(dose.perSide === true).toBe(dose.note?.includes('좌우 각') ?? false);
      }
    }
  });

  it('근비대는 주 2회로 가슴 · 등 · 허벅지가 10세트씩이다', () => {
    const doses = RESISTANCE_PROGRAMS.find((p) => p.id === 'resistance_hypertrophy')?.doses ?? {};
    const weekly = (ids: string[]) => ids.reduce((s, id) => s + (doses[id]?.sets ?? 0), 0) * 2;
    expect(weekly(['res-01', 'res-02'])).toBe(10);
    expect(weekly(['res-03', 'res-04'])).toBe(10);
    expect(weekly(['func-02', 'jump-04'])).toBe(10);
  });

  it('설문에서 10분 · 맨몸이라고 했어도 직접 고른 루틴은 줄이지 않는다', () => {
    const short = { availableTime: 10, equipment: ['bodyweight'] } as unknown as Assessment;
    for (const p of ALL) expect(exercisesFor(p, short)).toHaveLength(p.exerciseIds.length);
  });
});

describe('세트와 휴식', () => {
  const e = (category: string, sets: number | undefined, restSeconds: number) =>
    ({ category, sets, restSeconds }) as unknown as Exercise;

  it('세트 사이에 쉬고, 마지막 세트 뒤에는 다음 운동으로 넘어가서 쉰다', () => {
    const list = [e('resistance', 2, 90), e('cooldown', undefined, 10)];
    expect(afterSet(list, 0, 1)).toEqual({ index: 0, set: 2, rest: 90 });
    expect(afterSet(list, 0, 2)).toEqual({ index: 1, set: 1, rest: 90 });
    expect(afterSet(list, 1, 1)).toBeNull();
  });

  it('유산소는 세트로 나누지 않고 앞뒤로 따로 쉬지 않는다', () => {
    const list = [e('resistance', 1, 60), e('cardio', 8, 90), e('cooldown', 1, 10)];
    expect(afterSet(list, 0, 1)).toEqual({ index: 1, set: 1, rest: 0 });
    expect(afterSet(list, 1, 1)).toEqual({ index: 2, set: 1, rest: 0 });
  });
});

describe('인터벌 시계', () => {
  const at = (s: number) => intervalAt(s, 4, 240, 180);

  it('달리기와 쉬기를 번갈아 센다', () => {
    expect(at(0)).toEqual({ set: 1, stage: 'work', left: 240 });
    expect(at(239)).toEqual({ set: 1, stage: 'work', left: 1 });
    expect(at(240)).toEqual({ set: 1, stage: 'rest', left: 180 });
    expect(at(420)).toEqual({ set: 2, stage: 'work', left: 240 });
  });

  it('마지막 달리기 뒤에는 쉬지 않고 끝난다', () => {
    expect(at(4 * 240 + 3 * 180 - 1)).toEqual({ set: 4, stage: 'work', left: 1 });
    expect(at(4 * 240 + 3 * 180).stage).toBe('done');
    expect(at(99999).stage).toBe('done');
  });

  it('한 번만 하는 운동도 센다', () => {
    expect(intervalAt(299, 1, 300, 0)).toEqual({ set: 1, stage: 'work', left: 1 });
    expect(intervalAt(300, 1, 300, 0).stage).toBe('done');
  });

  it('긴 시간은 분으로 적는다', () => {
    expect([60, 90, 120, 1200].map(formatSeconds)).toEqual(['60초', '90초', '2분', '20분']);
  });
});
