# 움직이는 동작 그림

## 3D 근육 영상 (`3d/`)

- 만드는 법: [tools/motion3d/README.md](../../tools/motion3d/README.md). 파일 이름은 동작 이름이고, 같은 동작은 여러 운동이 함께 쓴다.
- 등록: `src/data/clips3d.ts` (운동 → 동작은 `CLIP_OF`)
- 모형: BodyParts3D, © The Database Center for Life Science, CC BY 4.0. 자세와 색을 바꿨다. 앱 화면에도 출처를 적는다.

## 손으로 그린 그림 5개

- 원본: 비공개 저장소 `deoktt_rehab`의 `instatoon/output/move_web/` (만드는 코드 `instatoon/scripts/move_web.py`).
  책 · 캘린더와 같은 원본을 쓴다. 동작을 고칠 때는 **원본을 고친 뒤** 여기로 다시 복사한다.
- `knee-p1-01` ← `quadset`(앞 14.6초만. 뒤쪽 「1초 간격」 구간은 앱 설명에 없어서 뺌) · `knee-p1-02` ← `bend` · `knee-p1-03` ← `slr` · `ankle-p1-02` ← `ankle` · `ankle-p2-02` ← `calf`
- 직접 만든 그림이다. 이 저장소는 공개라 여기 넣은 파일은 누구나 받을 수 있다. 책에만 넣을 내용은 넣지 않는다.
- 등록: `src/data/exerciseMotions.ts`
