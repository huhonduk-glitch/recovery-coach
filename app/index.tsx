import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';

import { LoadingScreen } from '@/components/LoadingScreen';
import { readGateState } from '@/features/assessment/gateState';
import { resolveGateRoute, type GateRoute } from '@/features/assessment/routeGuard';

/**
 * 앱 진입 분기.
 *
 * 소개·동의·설문을 거치지 않고 바로 홈으로 간다.
 * 안전 확인은 첫 운동을 시작할 때 한다. (docs/SAFETY_POLICY.md §24)
 */
export default function EntryScreen() {
  const [target, setTarget] = useState<GateRoute | null>(null);

  useEffect(() => {
    let cancelled = false;
    void readGateState().then((state) => {
      if (!cancelled) setTarget(resolveGateRoute(state));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (target === null) {
    return <LoadingScreen />;
  }

  return <Redirect href={target} />;
}
