import { getExercise } from '@/data/exercises';
import { PROGRAMS } from '@/data/programs';
import { blockOf, exercisesFor, groupByBlock } from '@/features/exercise/workoutBuilder';

import { makeAssessment } from './fixtures';

// 웜업 루틴은 그 자체가 웜업이고, 5분 루틴은 짧아서 나누지 않는다
const FULL = PROGRAMS.filter((p) => p.category !== 'dynamicWarmup' && p.category !== 'quick');
const minutes = (list: { estimatedSeconds: number }[]) =>
  list.reduce((s, e) => s + e.estimatedSeconds, 0) / 60;

describe('웜업 → 본운동 → 쿨다운', () => {
  it.each(FULL.map((p) => [p.id, p] as const))('%s 는 세 부분이 순서대로 있다', (_, p) => {
    const list = exercisesFor(p, null);
    expect(new Set(p.exerciseIds).size).toBe(p.exerciseIds.length);
    expect(groupByBlock(p, list).map((g) => g.block)).toEqual(['warmup', 'main', 'cooldown']);
    // 묶어도 순서가 그대로여야 진행 화면과 목록이 어긋나지 않는다
    expect(groupByBlock(p, list).flatMap((g) => g.exercises)).toEqual(list);
    expect(minutes(list)).toBeGreaterThanOrEqual(14);
  });

  it('안내한 시간이 실제 계산과 같다', () => {
    const off = PROGRAMS.map((p) => [p.id, p.durationMinutes, minutes(exercisesFor(p, null))]);
    expect(off.filter(([, said, real]) => Math.abs(Number(said) - Number(real)) > 1)).toEqual([]);
  });

  it('「좌우 각」이라고 적은 운동만 시간을 두 배로 센다', () => {
    for (const p of PROGRAMS) {
      for (const dose of Object.values(p.doses ?? {})) {
        expect(dose.perSide === true).toBe(dose.note?.includes('좌우 각') ?? false);
      }
    }
  });

  it('재활은 다음 단계 운동을 미리 당겨 쓰지 않고, 1 · 2단계에 덤벨을 쓰지 않는다', () => {
    for (const p of PROGRAMS) {
      if (p.phase === null) continue;
      for (const id of p.exerciseIds) {
        const e = getExercise(id)!;
        expect({ p: p.id, id, ok: (e.phase ?? 0) <= p.phase }).toMatchObject({ ok: true });
        if (p.phase <= 2) expect(e.equipment).not.toContain('dumbbell');
      }
    }
  });

  it('설문에서 10분이라고 해도 쿨다운까지 남고 본운동은 3개 이상이다', () => {
    const a = makeAssessment({ availableTime: 10, equipment: ['bodyweight'] });
    for (const p of FULL) {
      const blocks = exercisesFor(p, a).map((e) => blockOf(p, e.id));
      expect(blocks[0]).toBe('warmup');
      expect(blocks.at(-1)).toBe('cooldown');
      expect(blocks.filter((b) => b === 'main').length).toBeGreaterThanOrEqual(
        p.category === 'cardio' ? 1 : 3,
      );
    }
  });
});
