# 3D 운동 영상 만들기 (견본 단계)

운동 그림을 3D 근육 몸으로 만든다. 앱에는 결과 영상만 들어가고, 이 폴더는 앱에 포함되지 않는다.

1. `my-apps/body-viewer/public/`의 `bones.glb`, `muscles.glb`를 이 폴더의 `public/`에 복사한다.
2. `three`와 `vite`가 필요하다(body-viewer의 `node_modules`를 쓴다).
3. 켠 뒤 주소 끝에 `?grey`를 붙이고 `show('bridge', 1.8)`처럼 부르면 그 시각의 자세가 그려진다. 한 장씩 찍어 ffmpeg로 잇는다(초당 20장).

- 동작은 `src/moves.js`에 적는다. 지금 견본 6개: 브리지, 버드독, 런지, 막대 들기, 옆으로 누워 다리 들기, 스쿼트.
- `src/body.js`는 body-viewer의 것에 손목 젖힘(`ext`)과 발 기울기(`roll`)를 더한 사본이다.
- 모형: BodyParts3D, © The Database Center for Life Science, CC BY 4.0. 앱에 넣을 때 출처를 표시한다.
