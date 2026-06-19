import { SPEED_MS, type TextSpeed } from './Settings';

/**
 * Reveals text one character at a time into a target element.
 *
 * Click/tap during reveal completes it instantly (a VN convention). Respects
 * the player's text-speed setting and `prefers-reduced-motion`.
 */
export class Typewriter {
  private timer = 0;
  private full = '';
  private done = true;
  private onDone: (() => void) | null = null;
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private target: HTMLElement, private speed: TextSpeed) {}

  setSpeed(speed: TextSpeed): void {
    this.speed = speed;
  }

  isAnimating(): boolean {
    return !this.done;
  }

  play(text: string, onDone?: () => void): void {
    this.cancel();
    this.full = text;
    this.onDone = onDone ?? null;
    this.target.textContent = '';

    const ms = SPEED_MS[this.speed];
    if (ms === 0 || this.reduced) {
      this.finish();
      return;
    }

    this.done = false;
    let i = 0;
    const step = () => {
      // Reveal a few characters per tick at higher speeds for smoothness.
      const chunk = this.speed === 'fast' ? 2 : 1;
      i = Math.min(this.full.length, i + chunk);
      this.target.textContent = this.full.slice(0, i);
      if (i >= this.full.length) {
        this.finish();
        return;
      }
      this.timer = window.setTimeout(step, ms);
    };
    step();
  }

  /** Skip to the end of the current reveal. */
  complete(): void {
    if (this.done) return;
    this.finish();
  }

  private finish(): void {
    window.clearTimeout(this.timer);
    this.target.textContent = this.full;
    this.done = true;
    const cb = this.onDone;
    this.onDone = null;
    cb?.();
  }

  private cancel(): void {
    window.clearTimeout(this.timer);
    this.done = true;
    this.onDone = null;
  }
}
