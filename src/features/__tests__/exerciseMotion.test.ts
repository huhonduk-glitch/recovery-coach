import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { EXERCISE_3D, EXERCISE_CLIPS } from '@/data/exerciseMotions';
import { EXERCISES } from '@/data/exercises';
import { MOTION_OF, MOTIONS } from '@/data/motions';
import { drawFigure, motionLength, poseAt } from '@/features/motion/figure';

const ROOT = join(__dirname, '..', '..', '..');
const validIds = new Set(EXERCISES.map((e) => e.id));

it('등록한 id 는 모두 실제 운동이다', () => {
  const ids = [
    ...Object.keys(EXERCISE_CLIPS),
    ...Object.keys(EXERCISE_3D),
    ...Object.keys(MOTION_OF),
  ];
  expect(ids.filter((id) => !validIds.has(id))).toEqual([]);
});

it.each(Object.keys(EXERCISE_CLIPS))('%s 의 영상과 첫 그림이 자기 파일이고 가볍다', (id) => {
  const source = readFileSync(join(ROOT, 'src/data/exerciseMotions.ts'), 'utf8');
  for (const ext of ['mp4', 'jpg']) {
    const file = join(ROOT, 'assets/clips', `${id}.${ext}`);
    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBeLessThan(600_000);
    expect(source).toContain(`assets/clips/${id}.${ext}`);
  }
});

it('3D 링크는 우리 3D 화면만 연다', () => {
  for (const { url } of Object.values(EXERCISE_3D)) {
    expect(url).toMatch(/^https:\/\/huhonduk-glitch\.github\.io\/body3d\//);
  }
});

it('준비 운동 안내 하나를 빼고 모든 운동에 움직이는 그림이 있다', () => {
  const missing = EXERCISES.filter((e) => !EXERCISE_CLIPS[e.id] && !MOTION_OF[e.id]).map(
    (e) => e.id,
  );
  expect(missing).toEqual(['prep-01']);
});

it.each(Object.entries(MOTIONS))('%s 그림이 화면 안에서 끊기지 않고 움직인다', (_id, motion) => {
  // 팔다리를 적는 방법이 자세마다 다르면 사이 자세가 엉킨다
  for (const key of ['armN', 'armF', 'legN', 'legF'] as const) {
    expect(new Set(motion.poses.map((p) => p[key].length)).size).toBe(1);
  }
  const problems: string[] = [];
  let before: ReturnType<typeof drawFigure> | null = null;
  for (let t = 0; t <= motionLength(motion); t += 1 / 30) {
    const shapes = drawFigure(motion, poseAt(motion, t));
    shapes.forEach((s, i) => {
      if (s.k === 'path' && s.d.includes('NaN')) problems.push(`${t} NaN`);
      if (s.k !== 'line') return;
      if (!(s.x2 > 0 && s.x2 < 200 && s.y2 > -12 && s.y2 < 141))
        problems.push(`${t} 밖 ${s.x2},${s.y2}`);
      const old = before?.[i];
      const jump = old?.k === 'line' ? Math.hypot(old.x2 - s.x2, old.y2 - s.y2) : 0;
      if (jump > 14 && !motion.cycle) problems.push(`${t} 튐 ${jump}`);
    });
    before = shapes;
  }
  expect(problems.slice(0, 3)).toEqual([]);
});
