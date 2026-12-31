import extraBold from '../../assets/fonts/Pretendard-ExtraBold.subset.woff2';
import regular from '../../assets/fonts/Pretendard-Regular.subset.woff2';
import semiBold from '../../assets/fonts/Pretendard-SemiBold.subset.woff2';

export const FONT_FAMILY: string | undefined =
  "Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";

const FACES = [
  [400, regular],
  [600, semiBold],
  [800, extraBold],
] as const;

/** 굵기마다 @font-face 를 등록한다. 받는 동안에는 기기 글꼴로 먼저 보여 준다. */
export function installFonts(): void {
  if (typeof document === 'undefined' || document.getElementById('rfc-fonts')) return;
  const style = document.createElement('style');
  style.id = 'rfc-fonts';
  style.textContent = FACES.map(([weight, file]) => {
    const url = typeof file === 'string' ? file : file.uri;
    return `@font-face{font-family:Pretendard;font-weight:${weight};font-display:swap;src:url("${url}") format("woff2")}`;
  }).join('');
  document.head.appendChild(style);
}
