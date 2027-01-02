import { getExercise } from '@/data/exercises';
import { getProgram } from '@/data/programs';

import { decideExerciseLevel } from '../assessment/assessmentEngine';
import type { Assessment, Equipment } from '../assessment/assessmentTypes';
import { estimateSeconds } from '../library/exerciseLibrary';

import type { Exercise, ExerciseCategory, Program } from './exerciseTypes';

/**
 * 프로그램의 운동 목록을 사용자에 맞춰 걸러 낸다.
 *
 * 규칙
 * - 사용자가 가진 장비로 할 수 있는 운동만 남긴다 (맨몸만 있으면 밴드·덤벨 운동 제외)
 * - 운동 경험이 적으면 초급 운동만 남긴다
 * - 하루 가능 시간을 넘기지 않는 선까지만 담는다
 * - 정렬은 프로그램에 정의된 순서를 그대로 쓴다 (무작위 섞기 금지)
 */

/** 최소한 이 개수는 보장한다. 시간이 모자라도 루틴이 비지 않게 한다. */
const MIN_EXERCISE_COUNT = 3;

export function canDoWithEquipment(
  exercise: Exercise,
  userEquipment: readonly Equipment[],
): boolean {
  // 맨몸 운동은 언제나 가능
  if (exercise.equipment.every((e) => e === 'bodyweight')) return true;

  const needed = exercise.equipment.filter((e) => e !== 'bodyweight');
  if (needed.length === 0) return true;

  // 매트는 없어도 바닥에서 할 수 있으므로 필수 장비로 보지 않는다
  const required = needed.filter((e) => e !== 'mat');
  if (required.length === 0) return true;

  return required.some((e) => userEquipment.includes(e));
}

/** 프로그램이 정한 양을 얹은 운동. 이 프로그램에서 쓰는 실제 세트·횟수다. */
export function getProgramExercise(program: Program, id: string): Exercise | undefined {
  const exercise = getExercise(id);
  const dose = program.doses?.[id];
  if (exercise === undefined || dose === undefined) return exercise;

  const { note, perSide, ...amount } = dose;
  const dosed: Exercise = { ...exercise, ...amount };
  if (note !== undefined) dosed.doseNote = note;
  // 다음 운동으로 넘어갈 때도 한 번 쉰다. 유산소는 마지막 세트 뒤에 바로 넘어간다
  const between = dosed.category === 'cardio' ? 0 : dosed.restSeconds;
  const otherSide = perSide ? estimateSeconds({ ...dosed, restSeconds: 0 }) : 0;
  return { ...dosed, estimatedSeconds: estimateSeconds(dosed) + between + otherSide };
}

const FIXED_CATEGORIES: readonly ExerciseCategory[] = [
  'peExam',
  'resistance',
  'cardio',
  'quick',
];

/**
 * 화면에 보여 줄 운동 목록.
 *
 * 설문을 했으면 장비·수준·시간에 맞춰 줄인다. 체대입시·저항성·유산소·5분 루틴은 직접 고른
 * 훈련이고 순서와 양이 짜여 있으므로 줄이지 않는다.
 */
export function exercisesFor(program: Program, assessment: Assessment | null): Exercise[] {
  if (assessment !== null && !FIXED_CATEGORIES.includes(program.category)) {
    const built = buildWorkout(program.id, assessment, decideExerciseLevel(assessment));
    if (built) return built.exercises;
  }
  return program.exerciseIds
    .map((id) => getProgramExercise(program, id))
    .filter((e): e is Exercise => e !== undefined);
}

export type Block = 'warmup' | 'main' | 'cooldown';
export const BLOCK_LABEL: Record<Block, string> = {
  warmup: '웜업',
  main: '본운동',
  cooldown: '쿨다운',
};

export function blockOf(program: Program, exerciseId: string): Block {
  if (program.warmupIds?.includes(exerciseId)) return 'warmup';
  if (program.cooldownIds?.includes(exerciseId)) return 'cooldown';
  return 'main';
}

export interface BlockGroup {
  block: Block;
  label: string;
  exercises: Exercise[];
  seconds: number;
}

/** 웜업 · 본운동 · 쿨다운으로 묶는다. 빈 묶음은 뺀다. */
export function groupByBlock(program: Program, exercises: readonly Exercise[]): BlockGroup[] {
  return (['warmup', 'main', 'cooldown'] as const)
    .map((block) => {
      const list = exercises.filter((e) => blockOf(program, e.id) === block);
      return {
        block,
        label: BLOCK_LABEL[block],
        exercises: list,
        seconds: list.reduce((s, e) => s + e.estimatedSeconds, 0),
      };
    })
    .filter((g) => g.exercises.length > 0);
}

/** 시간 안에 드는 만큼 앞에서부터 담는다. min 개까지는 넘쳐도 담는다. */
function takeWithin(list: Exercise[], seconds: number, min: number): Exercise[] {
  const picked: Exercise[] = [];
  let total = 0;
  for (const e of list) {
    if (picked.length >= min && total + e.estimatedSeconds > seconds) break;
    picked.push(e);
    total += e.estimatedSeconds;
  }
  return picked;
}

export interface BuiltWorkout {
  program: Program;
  exercises: Exercise[];
  totalSeconds: number;
  /** 시간이나 장비 때문에 제외된 운동 수 */
  excludedCount: number;
  notes: string[];
}

export function buildWorkout(
  programId: string,
  assessment: Assessment,
  level: 'beginner' | 'intermediate',
): BuiltWorkout | null {
  const program = getProgram(programId);
  if (!program) return null;

  const notes: string[] = [];
  // 앱에서 고친 내용이 루틴 조립에도 반영되도록 조회 함수를 쓴다
  const all = program.exerciseIds
    .map((id) => getProgramExercise(program, id))
    .filter((e): e is Exercise => e !== undefined);

  // 1) 장비 필터
  const byEquipment = all.filter((e) => canDoWithEquipment(e, assessment.equipment));
  if (byEquipment.length < all.length) {
    notes.push('가지고 계신 장비로 할 수 있는 운동만 담았어요.');
  }

  // 2) 난이도 필터 (초급자에게는 중급 운동을 넣지 않는다)
  const byLevel =
    level === 'beginner' ? byEquipment.filter((e) => e.level === 'beginner') : byEquipment;
  if (level === 'beginner' && byLevel.length < byEquipment.length) {
    notes.push('운동 경험에 맞춰 초급 동작 위주로 담았어요.');
  }

  // 본운동이 너무 많이 빠졌으면 장비 필터까지만 적용한 목록을 쓴다
  const isMain = (e: Exercise) => blockOf(program, e.id) === 'main';
  const pool = byLevel.filter(isMain).length >= MIN_EXERCISE_COUNT ? byLevel : byEquipment;

  // 3) 시간 예산. 뒤에서부터 자르면 쿨다운이 사라지므로 웜업 · 쿨다운 몫을 먼저 떼어 둔다
  const budgetSeconds = assessment.availableTime * 60;
  const sum = (list: Exercise[]) => list.reduce((s, e) => s + e.estimatedSeconds, 0);
  let picked = pool;
  if (sum(pool) > budgetSeconds) {
    const inBlock = (b: Block) => pool.filter((e) => blockOf(program, e.id) === b);
    const warmup = takeWithin(inBlock('warmup'), budgetSeconds * 0.2, 1);
    // 마무리 호흡이 맨 뒤에 있으므로 뒤에서부터 담는다
    const cooldown = takeWithin(inBlock('cooldown').reverse(), budgetSeconds * 0.15, 1).reverse();
    const main = takeWithin(
      inBlock('main'),
      budgetSeconds - sum(warmup) - sum(cooldown),
      MIN_EXERCISE_COUNT,
    );
    picked = [...warmup, ...main, ...cooldown];
  }
  const total = sum(picked);

  if (picked.length < pool.length) {
    notes.push(`하루 ${assessment.availableTime}분에 맞춰 루틴을 줄였어요.`);
  }

  return {
    program,
    exercises: picked,
    totalSeconds: total,
    excludedCount: all.length - picked.length,
    notes,
  };
}

/** 초 단위를 '18분' 형태로 */
export function formatDuration(seconds: number): string {
  const minutes = Math.max(1, Math.round(seconds / 60));
  return `${minutes}분`;
}

/** 화면에 적는 시간. 2분부터 딱 떨어지면 '4분', 아니면 '90초' */
export function formatSeconds(seconds: number): string {
  return seconds >= 120 && seconds % 60 === 0 ? `${seconds / 60}분` : `${seconds}초`;
}

export interface SetPosition {
  index: number;
  /** 지금 몇 번째 세트인지 (1부터) */
  set: number;
  /** 시작하기 전에 쉴 초. 0이면 바로 한다 */
  rest: number;
}

/**
 * 세트 하나를 마친 뒤 어디로 가는지. 끝까지 했으면 null.
 *
 * 마지막 세트 뒤에는 다음 운동으로 먼저 넘어가서, 쉬는 동안 다음 동작 설명을 볼 수 있게 한다.
 * 유산소는 달리기와 쉬기를 시계가 넘기므로 세트로 나누지 않고, 앞뒤로 따로 쉬지도 않는다.
 */
export function afterSet(
  exercises: readonly Exercise[],
  index: number,
  set: number,
): SetPosition | null {
  const current = exercises[index];
  if (!current) return null;
  const isCardio = current.category === 'cardio';
  if (!isCardio && set < (current.sets ?? 1)) {
    return { index, set: set + 1, rest: current.restSeconds };
  }
  const next = exercises[index + 1];
  if (!next) return null;
  const rest = isCardio || next.category === 'cardio' ? 0 : current.restSeconds;
  return { index: index + 1, set: 1, rest };
}

export interface IntervalState {
  /** 지금 몇 번째인지 (1부터) */
  set: number;
  stage: 'work' | 'rest' | 'done';
  /** 이 구간의 남은 초 */
  left: number;
}

/** 시작하고 elapsed 초가 지났을 때 인터벌의 어디쯤인지. 마지막 세트 뒤에는 쉬는 구간이 없다. */
export function intervalAt(
  elapsed: number,
  sets: number,
  work: number,
  rest: number,
): IntervalState {
  const cycle = work + rest;
  const index = Math.floor(elapsed / cycle);
  if (elapsed >= sets * cycle - rest) return { set: sets, stage: 'done', left: 0 };
  const into = elapsed % cycle;
  return into < work
    ? { set: index + 1, stage: 'work', left: work - into }
    : { set: index + 1, stage: 'rest', left: cycle - into };
}
