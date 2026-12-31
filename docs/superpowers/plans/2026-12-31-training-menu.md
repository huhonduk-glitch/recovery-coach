# 설문 없이 여는 통합 운동 앱 — 작업 계획

> 실행: superpowers:executing-plans (이 세션에서 직접). 설계서: `docs/superpowers/specs/2026-12-31-training-menu-design.md`

**목표:** 켜면 바로 홈, 첫 운동 시작 때만 안전 확인 한 화면, 재활/트레이닝 메뉴, 무릎 통과 기준, 제자리멀리뛰기.
**구조:** 접근 판정은 `routeGuard.ts` 한 곳, 안전 확인 유효성은 순수 함수 `safetyCheck.ts`, 메뉴는 `data/menu.ts`.

## 공통 제약
- 새 의존성 없음. 저장은 기기 안에만, 새 저장 키는 「전체 삭제」에 포함.
- 화면에 처방 · 진단 · 치료 표현 금지, 재활 기간을 날짜로 적지 않음.
- 공개 사이트는 main에서 배포되므로 작업 브랜치에만 올림.

## 놓치기 쉬운 것 (시험으로 고정)
1. 주소로 `workout/player`에 바로 들어옴 → 안전 확인으로 보냄
2. 트레이닝만 확인한 사람이 재활 시작 → 12개로 다시 확인
3. 저장된 날짜가 깨졌거나 미래 → 확인 안 된 것으로 봄
4. 설문 없이 영양 결과를 열면 영원히 로딩 → 안내 화면
5. 맨몸 · 10분으로 설문한 사람도 제자리멀리뛰기 운동이 잘려 나가지 않음

## 작업
- [ ] 1. `safetyCheck.ts`(`SafetyScope`, `scopeForCategory`, `flagsForScope`, `isCheckValid(record, scope, now)`), `routeGuard.ts`, `SafetyGate`, `app/safety-check.tsx`, 첫 화면 · 상담 안내 · 소개 · 내정보 · 영양 결과 수정, 시험: `safetyCheck.test.ts` + 기존 safety/reentry 수정
- [ ] 2. `data/menu.ts`, 「운동」 탭, `workout/list/[itemId].tsx`, 홈. 시험: `menu.test.ts`
- [ ] 3. `Program.passCriteria`, `features/progress/phase.ts`(`suggestPhase`), 통과 기준 체크 저장. 시험: `phase.test.ts`
- [ ] 4. `Program.doses`, `exercises/jump.ts`, 4국면 + 보강 3개, `features/records`, `workout/jump.tsx`. 시험: `jump.test.ts`
- [ ] 5. 안전 정책 · 검수 요청서 · 업데이트 기록 · 매뉴얼, 전체 시험, 실제 브라우저 확인, 보안 검사
