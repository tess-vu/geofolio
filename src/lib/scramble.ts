/**
 * Scramble-text transition: each character briefly cycles through random glyphs, then settles on target, w/ settle sweeping left to right. Whitespace kept in place so lines don't reflow mid-animation.
 */
export interface ScrambleOptions {
  /** Total time in ms for sweep to finish */
  duration?: number;
  /** How long (ms) each character scrambles before settling */
  scrambleFor?: number;
  /** ms between random-glyph refreshes; lower = more frantic */
  interval?: number;
  chars?: string;
}

const DEFAULT_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzăâđêôơư0123456789' + '.,:;·•∙⋅▪▫■□◼◻◾◽▮▯▰▱○●◦◉◇◆';
const WHITESPACE = /\s/;

export function scrambleText(
  el: HTMLElement,
  from: string,
  to: string,
  { duration = 900, scrambleFor = 260, interval = 45, chars = DEFAULT_CHARS }: ScrambleOptions = {},
): { finished: Promise<void>; cancel: () => void } {
  const src = [...from];
  const dst = [...to];
  const len = Math.max(src.length, dst.length);
  const sweep = Math.max(duration - scrambleFor, 0);
  let raf = 0;
  let lastTick = -Infinity;
  let glyphs: string[] = [];
  let resolve!: () => void;
  const finished = new Promise<void>((r) => (resolve = r));

  const randomGlyph = () => chars[Math.floor(Math.random() * chars.length)] ?? '';

  const frame = (start: number) => (now: number) => {
    const t = now - start;
    if (now - lastTick >= interval || glyphs.length === 0) {
      glyphs = Array.from({ length: len }, randomGlyph);
      lastTick = now;
    }
    let out = '';
    for (let i = 0; i < len; i++) {
      const begin = (i / len) * sweep * 0.5;
      const settle = (i / len) * sweep + scrambleFor;
      if (t < begin) out += src[i] ?? '';
      else if (t >= settle) out += dst[i] ?? '';
      else {
        const ref = dst[i] ?? src[i] ?? '';
        out += WHITESPACE.test(ref) ? ref : glyphs[i];
      }
    }
    el.textContent = out;
    if (t < duration) raf = requestAnimationFrame(frame(start));
    else {
      el.textContent = to;
      resolve();
    }
  };

  raf = requestAnimationFrame((now) => frame(now)(now));
  return {
    finished,
    cancel: () => {
      cancelAnimationFrame(raf);
      el.textContent = to;
      resolve();
    },
  };
}
