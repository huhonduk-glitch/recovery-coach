import { useEffect, useRef, useState } from 'react';

import type { ExerciseClip as Clip } from '@/data/exerciseMotions';

import { Button } from './Button';

/** 웹 빌드에서 파일은 주소 글자이거나 { uri } 로 온다 */
const toUrl = (file: unknown) => (typeof file === 'string' ? file : (file as { uri: string }).uri);

/** 움직이는 동작 그림 (웹). 소리 없이 되풀이한다. 기기에서 「동작 줄이기」를 켰으면 멈춘 채 시작한다. */
export function ExerciseClip({ clip, name }: { clip: Clip; name: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const src = toUrl(clip.video);

  const play = () => void ref.current?.play().catch(() => setPlaying(false));

  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) play();
  }, [src]);

  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={toUrl(clip.poster)}
        muted
        loop
        playsInline
        aria-label={`${name} 움직이는 그림`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        style={{ display: 'block', width: '100%', aspectRatio: '960 / 470' }}
      />
      <Button
        label={playing ? '그림 멈추기' : '그림 움직이기'}
        variant="outline"
        onPress={() => (playing ? ref.current?.pause() : play())}
      />
    </>
  );
}
