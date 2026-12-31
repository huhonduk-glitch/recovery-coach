import AsyncStorage from '@react-native-async-storage/async-storage';

import { JUMP_BOOST_PROGRAMS, JUMP_PHASE_PROGRAMS } from '@/data/jumpPrograms';
import { MENU } from '@/data/menu';
import { getProgram, PROGRAMS } from '@/data/programs';
import { exercisesFor, getProgramExercise } from '@/features/exercise/workoutBuilder';
import { jumpRecordStorage, parseJumpCm } from '@/features/records/jumpRecords';

import { makeAssessment } from './fixtures';

const JUMP = [...JUMP_PHASE_PROGRAMS, ...JUMP_BOOST_PROGRAMS];

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('메뉴', () => {
  const items = MENU.flatMap((s) => s.groups.flatMap((g) => g.items));

  it('열린 항목에는 프로그램이 있고, 빈 항목은 「준비 중」이라고 적는다', () => {
    for (const item of items) {
      if (item.category === null) expect(item.desc).toBe('준비 중');
      else expect(PROGRAMS.some((p) => p.category === item.category)).toBe(true);
    }
  });

  it('모든 프로그램 분류가 메뉴 어딘가에 있다', () => {
    const open = new Set(items.map((i) => i.category));
    expect(PROGRAMS.filter((p) => !open.has(p.category)).map((p) => p.id)).toEqual([]);
  });
});

describe('프로그램마다 다른 세트·횟수', () => {
  it('국면에 따라 강도가 달라진다', () => {
    const at = (n: number) => getProgramExercise(getProgram(`jump_phase${n}`)!, 'jump-01');
    expect(at(1)).toMatchObject({ sets: 3, reps: 5, doseNote: '절반 힘으로 기술에 집중' });
    expect(at(3)).toMatchObject({ sets: 4, reps: 5, restSeconds: 90 });
    expect(at(4)).toMatchObject({ sets: 3, reps: 3, restSeconds: 120 });
  });

  it('정한 양은 그 프로그램의 운동에만 붙는다', () => {
    for (const p of JUMP) {
      for (const id of Object.keys(p.doses ?? {})) expect(p.exerciseIds).toContain(id);
    }
  });

  it('다른 프로그램에서는 운동의 기본값 그대로다', () => {
    const e = getProgramExercise(getProgram('functional_basic')!, 'func-09');
    expect(e).toMatchObject({ sets: 3, durationSeconds: 25 });
    expect(e?.doseNote).toBeUndefined();
  });

  it('맨몸 · 10분으로 설문한 사람도 훈련이 잘려 나가지 않는다', () => {
    const a = makeAssessment({ equipment: ['bodyweight'], availableTime: 10 });
    for (const p of JUMP) expect(exercisesFor(p, a)).toHaveLength(p.exerciseIds.length);
  });

  it('안내한 소요 시간이 실제 합계와 5분 넘게 차이 나지 않는다', () => {
    const off = JUMP.map((p) => {
      const minutes = exercisesFor(p, null).reduce((s, e) => s + e.estimatedSeconds, 0) / 60;
      return [p.id, p.durationMinutes, Math.round(minutes)] as const;
    }).filter(([, said, real]) => Math.abs(said - real) > 5);
    expect(off).toEqual([]);
  });
});

describe('기록', () => {
  it('cm 숫자만 받고, 미터로 잘못 넣은 값은 돌려보낸다', () => {
    expect(parseJumpCm(' 235 ')).toBe(235);
    expect(parseJumpCm('235.5')).toBe(235.5);
    for (const bad of ['', '2.35', '0', '-200', '401', '2m35', 'abc']) {
      expect(parseJumpCm(bad)).toBeNull();
    }
  });

  it('최근 기록이 앞에 오고 하나씩 지울 수 있다', async () => {
    await jumpRecordStorage.add(230, new Date('2027-01-01'));
    const list = await jumpRecordStorage.add(235, new Date('2027-01-08'));
    expect(list.map((r) => r.cm)).toEqual([235, 230]);
    expect((await jumpRecordStorage.remove(list[0]!.id)).map((r) => r.cm)).toEqual([230]);
  });
});
