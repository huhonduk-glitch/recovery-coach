import { useGlobalSearchParams, useRouter, useSegments } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';

import { getProgram } from '@/data/programs';
import { readGateState } from '@/features/assessment/gateState';
import { isRouteAllowed, resolveGateRoute } from '@/features/assessment/routeGuard';
import { scopeForCategory } from '@/features/assessment/safetyCheck';
import { ensureLibraryLoaded } from '@/features/library/useLibrary';

import { LoadingScreen } from './LoadingScreen';

/**
 * 전역 안전 가드.
 *
 * 화면이 바뀔 때마다 저장된 상태를 다시 읽어 접근 가능한 화면인지 확인한다.
 * 저장소 읽기 비용보다 게이트 우회를 막는 것이 중요하다.
 */
export function SafetyGate({ children }: { children: ReactNode }) {
  const segments = useSegments() as unknown as string[];
  const router = useRouter();
  const { programId, pain } = useGlobalSearchParams<{ programId?: string; pain?: string }>();
  const [ready, setReady] = useState(false);

  const key = segments.join('/');

  useEffect(() => {
    let cancelled = false;

    (async () => {
      // 앱에서 고친 운동·프로그램을 조회 함수에 미리 얹어 둔다.
      // 이걸 하지 않으면 새로고침 직후 화면마다 원래 내용이 나온다.
      await ensureLibraryLoaded();
      const program = programId ? getProgram(programId) : undefined;
      const state = await readGateState(program ? scopeForCategory(program.category) : 'training');
      if (cancelled) return;

      const current = key.length > 0 ? key.split('/') : [];
      if (!isRouteAllowed(state, current)) {
        const target = resolveGateRoute(state, current);
        if (target === '/safety-check') {
          // 확인을 마치면 하려던 운동으로 돌아올 수 있게 넘겨 준다
          router.replace({ pathname: target, params: { programId, pain } });
        } else {
          router.replace(target);
        }
      }
      setReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [key, programId, pain, router]);

  if (!ready) {
    return <LoadingScreen />;
  }

  return <>{children}</>;
}
