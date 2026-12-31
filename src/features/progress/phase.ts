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
