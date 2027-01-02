# 3D 운동 영상 만들기

운동 그림을 3D 근육 몸으로 만든다. 앱에는 결과 영상(`assets/clips/3d/`)만 들어가고, 이 폴더는 앱에 포함되지 않는다.

1. `my-apps/body-viewer/public/`의 `bones.glb`, `muscles.glb`를 이 폴더의 `public/`에 복사한다.
2. `three`와 `vite`가 필요하다(body-viewer의 `node_modules`를 쓴다). `node node_modules/vite/bin/vite.js --port 8131`
3. 화면 크기 960×720으로 열고 `window.ready`를 기다린 뒤, `window.plans`의 `[동작, 길이, 장수]`대로 `show(동작, i * 길이 / 장수)`를 부르며 한 장씩 `frames/<동작>/000.jpg`부터 찍는다(Playwright). 105개 약 9,000장에 13분쯤 걸린다.
4. `node clips.mjs [동작 …]` → `clips/<동작>.mp4 · .jpg`. 이것을 `assets/clips/3d/`로 옮긴다.

## 동작 고치기

- 동작은 `src/moves/`에 적는다: `floor.js`(바닥) · `stand.js`(서기 · 앉기 · 기구) · `go.js`(걷기 · 뛰기 · 점프 · 발목). 짧게 적는 도구와 바탕 자세는 `kit.js`.
- 각도(도)나 손발이 닿을 자리(m) 중 하나로 적는다. 뜻은 `src/rig.js` 위쪽 설명을 본다. 왼쪽이 +x, 위가 +y, 앞이 +z.
- `hot` 붉은 근육(힘을 쓰는 곳), `stretch` 파란 근육(늘어나는 곳).
- 고친 뒤 `check(동작)`으로 확인한다: `miss` 손발이 못 닿은 거리, `low` 바닥을 뚫은 깊이, `jump` 한 장면 사이 튐. 그다음 `s-<동작>-0~2.jpg`를 찍어 `python sheet.py 표.jpg <동작 …>`로 **눈으로 꼭 본다**.

모형: BodyParts3D, © The Database Center for Life Science, CC BY 4.0.
