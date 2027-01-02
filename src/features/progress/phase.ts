import { getJSON, setJSON, STORAGE_KEYS } from '@/utils/storage';

import { decidePhase, PAIN_STOP_THRESHOLD } from '../assessment/assessmentEngine';
import type { PainScore } from '../assessment/assessmentTypes';
import type { Phase, Program } from '../exercise/exerciseTypes';
import type { WorkoutLog } from '../logs/logTypes';

/** 프로그램 id → 체크한 통과 기준 문장. 문장이 바뀌면 그 기준은 다시 확인한다. */
export type PhaseChecks = Record<string, string[]>;

export function criteriaOf(program: Program): readonly string[] {
  return program.passCriteria ?? [program.progressionRule];
}

export function isPassed(program: Program, checks: PhaseChecks): boolean {
  const done = checks[program.id] ?? [];
  return criteriaOf(program).every((c) => done.includes(c));
}

/**
 * 오늘 시작할 회복 단계.
 *
 * 통증이 있으면 통증 점수로만 정한다(4~6점 1단계, 1~3점 2단계).
 * 0점이면 하던 단계를 잇고, 통과 기준을 모두 채웠으면 다음 단계를 권한다.
 * 기록이 없으면 2단계부터. ⚠️ 이 기본값은 제작자가 정한 것이며 검수 전이다.
 *
 * @param programs 한 부위의 1~4단계 프로그램
 * @param logs 최근 기록이 앞에 오는 목록
 */
export function suggestPhase(
  pain: PainScore,
  programs: readonly Program[],
  logs: readonly WorkoutLog[],
  checks: PhaseChecks,
): Phase | null {
  if (pain >= PAIN_STOP_THRESHOLD) return null;
  if (pain > 0) return decidePhase(pain);

  const last = logs
    .map((log) => programs.find((p) => p.id === log.programId))
    .find((p) => p !== undefined && p.phase !== null);
  if (last === undefined || last.phase === null) return 2;
  if (last.phase < 4 && isPassed(last, checks)) return (last.phase + 1) as Phase;
  return last.phase;
}

/** 주소로 넘어온 통증 점수. 0~10 정수가 아니면 버린다. */
export function parsePain(raw: string | undefined): PainScore | null {
  return raw !== undefined && /^(10|[0-9])$/.test(raw) ? (Number(raw) as PainScore) : null;
}

export const phaseCheckStorage = {
  async get(): Promise<PhaseChecks> {
    return getJSON<PhaseChecks>(STORAGE_KEYS.phaseChecks, {});
  },
  async toggle(programId: string, criterion: string): Promise<PhaseChecks> {
    const all = await this.get();
    const done = all[programId] ?? [];
    const next = {
      ...all,
      [programId]: done.includes(criterion)
        ? done.filter((c) => c !== criterion)
        : [...done, criterion],
    };
    await setJSON(STORAGE_KEYS.phaseChecks, next);
    return next;
  },
};

export interface TodayProgram {
  program: Program;
  /** 왜 이 운동인지 한 문장 */
  reason: string;
}

const FIRST_PROGRAM = 'functional_basic';

/**
 * 홈에 바로 띄울 오늘 운동 하나. 고르게 하지 않고 앱이 정한다.
 *
 * 지난번 운동을 잇되, 재활은 통과 기준을 채웠으면 다음 단계로 올리고
 * 지난번에 통증이 늘었으면 한 단계 내린다. 웜업이나 5분 루틴만 한 날은 건너뛴다.
 * ⚠️ 제작자가 정한 규칙이며 검수 전이다.
 */
export function todayProgram(
  programs: readonly Program[],
  logs: readonly WorkoutLog[],
  checks: PhaseChecks,
  recommendedId: string | null = null,
): TodayProgram | null {
  const find = (id: string) => programs.find((p) => p.id === id);
  const log = logs.find((l) => {
    const p = find(l.programId);
    return p !== undefined && p.category !== 'dynamicWarmup' && p.category !== 'quick';
  });
  const last = log && find(log.programId);

  if (log === undefined || last === undefined) {
    const recommended = recommendedId ? find(recommendedId) : undefined;
    if (recommended) return { program: recommended, reason: '설문 답에 맞춘 운동이에요' };
    const first = find(FIRST_PROGRAM) ?? programs[0];
    return first ? { program: first, reason: '처음이라면 이 운동부터' } : null;
  }

  const phase = last.phase;
  if (phase !== null) {
    const at = (n: number) => programs.find((p) => p.category === last.category && p.phase === n);
    const worse =
      log.beforePainScore !== null &&
      log.afterPainScore !== null &&
      log.afterPainScore > log.beforePainScore;

    const easier = worse ? at(phase - 1) : undefined;
    if (easier) return { program: easier, reason: '지난번에 통증이 늘어 한 단계 낮췄어요' };

    if (!worse && isPassed(last, checks)) {
      const next = at(phase + 1) ?? find(FIRST_PROGRAM);
      if (next) return { program: next, reason: '통과 기준을 채워서 다음으로 넘어왔어요' };
    }
  }
  return { program: last, reason: '지난번에 이어서' };
}
