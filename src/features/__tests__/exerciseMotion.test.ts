import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { EXERCISE_3D, EXERCISE_CLIPS } from '@/data/exerciseMotions';
import { EXERCISES } from '@/data/exercises';

const ROOT = join(__dirname, '..', '..', '..');
const validIds = new Set(EXERCISES.map((e) => e.id));

it('등록한 id 는 모두 실제 운동이다', () => {
  const ids = [...Object.keys(EXERCISE_CLIPS), ...Object.keys(EXERCISE_3D)];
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
