import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { CLIP_NOTE, CLIP_OF, CLIPS_3D } from '@/data/clips3d';
import { clipFor, EXERCISE_3D, EXERCISE_CLIPS } from '@/data/exerciseMotions';
import { EXERCISES } from '@/data/exercises';

const ROOT = join(__dirname, '..', '..', '..');
const CLIPS = join(ROOT, 'assets/clips');
const validIds = new Set(EXERCISES.map((e) => e.id));

it('등록한 id 는 모두 실제 운동이다', () => {
  const ids = [EXERCISE_CLIPS, EXERCISE_3D, CLIP_OF, CLIP_NOTE].flatMap((o) => Object.keys(o));
  expect(ids.filter((id) => !validIds.has(id))).toEqual([]);
});

it('모든 운동에 움직이는 그림이 있다', () => {
  expect(EXERCISES.filter((e) => !clipFor(e.id)).map((e) => e.id)).toEqual([]);
});

it.each([
  ['', Object.keys(EXERCISE_CLIPS), 'src/data/exerciseMotions.ts'],
  ['3d/', Object.keys(CLIPS_3D), 'src/data/clips3d.ts'],
])('assets/clips/%s 의 영상과 첫 그림이 자기 파일이고 가볍다', (dir, ids, sourceFile) => {
  const source = readFileSync(join(ROOT, sourceFile), 'utf8');
  const files = ids.flatMap((id) => [`${id}.mp4`, `${id}.jpg`]).sort();
  // 쓰지 않는 파일이 남아 앱이 무거워지지 않게 한다
  const onDisk = readdirSync(join(CLIPS, dir)).filter((f) => /\.(mp4|jpg)$/.test(f));
  expect(onDisk.sort()).toEqual(files);
  for (const file of files) {
    expect(statSync(join(CLIPS, dir, file)).size).toBeLessThan(600_000);
    expect(source).toContain(`assets/clips/${dir}${file}`);
  }
});

it('3D 링크는 우리 3D 화면만 연다', () => {
  for (const { url } of Object.values(EXERCISE_3D)) {
    expect(url).toMatch(/^https:\/\/huhonduk-glitch\.github\.io\/body3d\//);
  }
});

it('3D 모형의 출처를 화면에 적는다', () => {
  const source = readFileSync(join(ROOT, 'src/components/ExerciseFigure.tsx'), 'utf8');
  expect(source).toMatch(/BodyParts3D, © The Database Center for Life Science, CC BY 4\.0/);
});
