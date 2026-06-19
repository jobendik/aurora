/**
 * Lightweight moonlight particle field rendered on a <canvas>.
 *
 * Pure decoration — drifting motes + the occasional drifting "memory spark".
 * Respects `prefers-reduced-motion` and pauses when the tab is hidden so it
 * never burns battery on mobile. Self-contained: no dependencies.
 */
interface Mote {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  a: number;
  tw: number; // twinkle phase
}

export class ParticleField {
  private ctx: CanvasRenderingContext2D;
  private motes: Mote[] = [];
  private raf = 0;
  private running = false;
  private dpr = Math.min(window.devicePixelRatio || 1, 2);
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private onResize = () => this.resize();
  private onVisibility = () => (document.hidden ? this.stop() : this.start());

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    this.ctx = ctx;
    this.resize();
    window.addEventListener('resize', this.onResize);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  private resize(): void {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    this.canvas.width = Math.max(1, Math.floor(w * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(h * this.dpr));
    const count = this.reduced ? 26 : Math.min(90, Math.floor((w * h) / 14000));
    this.motes = Array.from({ length: count }, () => this.spawn(w, h, true));
  }

  private spawn(w: number, h: number, anywhere: boolean): Mote {
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: 0.6 + Math.random() * 2.2,
      vy: -(0.08 + Math.random() * 0.35),
      vx: (Math.random() - 0.5) * 0.18,
      a: 0.15 + Math.random() * 0.55,
      tw: Math.random() * Math.PI * 2,
    };
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    const loop = () => {
      this.frame();
      if (this.running) this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private frame(): void {
    const { ctx } = this;
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';

    for (const m of this.motes) {
      m.y += m.vy;
      m.x += m.vx;
      m.tw += 0.02;
      if (m.y < -10 || m.x < -10 || m.x > w + 10) {
        Object.assign(m, this.spawn(w, h, false));
      }
      const alpha = m.a * (0.6 + 0.4 * Math.sin(m.tw));
      const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4);
      grad.addColorStop(0, `rgba(220,232,255,${alpha})`);
      grad.addColorStop(1, 'rgba(220,232,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  destroy(): void {
    this.stop();
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVisibility);
  }
}
