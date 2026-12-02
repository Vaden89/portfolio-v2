import type { Body } from "./bodies/body";
import { createBlackHole } from "./bodies/black-hole";
import { createNebula } from "./bodies/nebula";
import { createEarth, createMercury, createVenus } from "./bodies/planets";
import { GlyphGrid, ToneTable } from "./grid";
import { layoutFor, type BodyKind } from "./layout";
import { SolarRenderer } from "./renderer";

const FPS = 20;
const FRAME_MS = 1000 / FPS;
/** Scene time at the first frame, so a still (reduced-motion) frame isn't the very first one. */
const START_TIME = 20;

const factories: Record<BodyKind, typeof createEarth> = {
  nebula: createNebula,
  blackHole: createBlackHole,
  mercury: createMercury,
  venus: createVenus,
  earth: createEarth,
};

/**
 * Drives the scene: a fixed-rate loop that only runs while the canvas is on screen, the tab is
 * visible and the user hasn't asked for reduced motion. No input handling, no React state per frame.
 */
export class SolarEngine {
  private grid = new GlyphGrid();
  private tones = new ToneTable();
  private bodies: Body[] = [];
  private renderer: SolarRenderer;
  private isLight = false;

  private raf = 0;
  private prev = 0;
  private lastDraw = 0;
  private time = START_TIME;
  private visible = true;
  private disposed = false;

  private reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  private resizeObserver = new ResizeObserver(() => this.resize());
  private intersectionObserver = new IntersectionObserver(([entry]) => {
    this.visible = entry.isIntersecting;
    this.schedule();
  });

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new SolarRenderer(canvas);
    this.resizeObserver.observe(canvas);
    this.intersectionObserver.observe(canvas);
    this.reducedMotion.addEventListener("change", this.schedule);
    document.addEventListener("visibilitychange", this.schedule);
  }

  destroy() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    this.reducedMotion.removeEventListener("change", this.schedule);
    document.removeEventListener("visibilitychange", this.schedule);
  }

  setTheme(isLight: boolean) {
    this.isLight = isLight;
    this.renderer.setTheme(isLight, this.tones);
    this.draw();
  }

  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    if (rect.width === this.grid.width && rect.height === this.grid.height)
      return;

    this.grid.resize(rect.width, rect.height);
    this.tones = new ToneTable();
    this.bodies = layoutFor(rect.width, rect.height).map(({ kind, at }) =>
      factories[kind](this.grid, this.tones, at),
    );
    this.renderer.resize(this.grid, Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setTheme(this.isLight, this.tones);
    this.draw();
    this.schedule();
  }

  private schedule = () => {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (
      this.disposed ||
      !this.visible ||
      document.hidden ||
      this.reducedMotion.matches
    )
      return;
    this.prev = 0;
    this.raf = requestAnimationFrame(this.frame);
  };

  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    if (this.prev) this.time += Math.min(now - this.prev, 100) / 1000;
    this.prev = now;
    if (now - this.lastDraw < FRAME_MS - 1) return;
    this.lastDraw = now;
    this.draw();
  };

  private draw() {
    if (this.grid.cols === 0) return;
    this.grid.clear();
    for (const body of this.bodies) body.draw(this.grid, this.time);
    this.renderer.render(this.grid);
  }
}
