/**
 * Scramble-text transition: each character briefly cycles through random glyphs, then settles on target at a random moment of its own. Whitespace kept in place so lines don't reflow mid-animation.
 */
export interface ScrambleOptions {
  /** Total time in ms for sweep to finish */
  duration?: number;
  /** How long (ms) each character scrambles before settling */
  scrambleFor?: number;
  /** ms between random-glyph refreshes; lower = more frantic */
  interval?: number;
  chars?: string;
  /** font-family for scrambling glyphs, applied per character while it scrambles */
  font?: string;
}

// ASCII pool matching HINO Aloraglyphs coverage (U+0021–U+007E)
const DEFAULT_CHARS =
  '!"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~';
const WHITESPACE = /\s/;

export function scrambleText(
  el: HTMLElement,
  from: string,
  to: string,
  { duration = 900, scrambleFor = 260, interval = 45, chars = DEFAULT_CHARS, font }: ScrambleOptions = {},
): { finished: Promise<void>; cancel: () => void } {
  const src = [...from];
  const dst = [...to];
  const len = Math.max(src.length, dst.length);
  const sweep = Math.max(duration - scrambleFor, 0);
  const begins = Array.from({ length: len }, () => Math.random() * sweep);
  let raf = 0;
  let lastTick = -Infinity;
  let glyphs: string[] = [];
  let resolve!: () => void;
  const finished = new Promise<void>((r) => (resolve = r));

  const randomGlyph = () => chars[Math.floor(Math.random() * chars.length)] ?? '';

  // One span per char so scrambling chars have glyph font while rest keep page font
  const cells = Array.from({ length: len }, (_, i) => {
    const cell = document.createElement('span');
    cell.textContent = src[i] ?? '';
    return cell;
  });
  const states = cells.map((cell) => ({ text: cell.textContent ?? '', glyph: false }));
  el.replaceChildren(...cells);

  const done = () => {
    el.textContent = to;
    resolve();
  };

  const frame = (start: number) => (now: number) => {
    const t = now - start;
    if (now - lastTick >= interval || glyphs.length === 0) {
      glyphs = Array.from({ length: len }, randomGlyph);
      lastTick = now;
    }
    for (let i = 0; i < len; i++) {
      const cell = cells[i];
      const state = states[i];
      if (!cell || !state) continue;
      const begin = begins[i] ?? 0;
      const settle = begin + scrambleFor;
      let text: string;
      let glyph = false;
      if (t < begin) text = src[i] ?? '';
      else if (t >= settle) text = dst[i] ?? '';
      else {
        const ref = dst[i] ?? src[i] ?? '';
        if (WHITESPACE.test(ref)) text = ref;
        else {
          text = glyphs[i] ?? '';
          glyph = true;
        }
      }
      if (text === state.text && glyph === state.glyph) continue;
      state.text = text;
      state.glyph = glyph;
      cell.textContent = text;
      cell.style.fontFamily = glyph && font ? font : '';
    }
    if (t < duration) raf = requestAnimationFrame(frame(start));
    else done();
  };

  raf = requestAnimationFrame((now) => frame(now)(now));
  return {
    finished,
    cancel: () => {
      cancelAnimationFrame(raf);
      done();
    },
  };
}
