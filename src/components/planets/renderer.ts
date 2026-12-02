import type { GlyphGrid, ToneTable } from "./grid";
import { LEVELS, PALETTES, RAMP, type Palette } from "./palette";

const FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/**
 * Draws the glyph grid to a 2D canvas. Every (glyph, tone) pair is rasterised once into an atlas,
 * so a frame is just sprite copies with drawImage: no text shaping and no fillStyle changes.
 */
export class SolarRenderer {
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private palette: Palette = PALETTES.dark;
  private styles: string[] = [];
  private atlas: HTMLCanvasElement | null = null;
  private sw = 0;
  private sh = 0;
  private colX = new Int32Array(0);
  private rowY = new Int32Array(0);
  private cw = 0;
  private ch = 0;
  /** What each cell showed in the last frame. */
  private prevGlyph = new Uint8Array(0);
  private prevTone = new Uint8Array(0);

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("2D canvas unavailable");
    this.ctx = ctx;
  }

  /** Pick the palette and rebuild the atlas; call after the tone table changes too. */
  setTheme(isLight: boolean, tones: ToneTable) {
    this.palette = isLight ? PALETTES.light : PALETTES.dark;
    this.styles = [];
    for (const { material, opacity } of tones.slots) {
      const m = this.palette[material];
      for (let l = 0; l < LEVELS; l++) {
        const k = l / (LEVELS - 1);
        const c = (j: 0 | 1 | 2) =>
          Math.round(m.from[j] + (m.to[j] - m.from[j]) * k);
        const a = (m.alpha[0] + (m.alpha[1] - m.alpha[0]) * k) * opacity;
        this.styles.push(`rgba(${c(0)},${c(1)},${c(2)},${a.toFixed(3)})`);
      }
    }
    this.buildAtlas();
  }

  resize(grid: GlyphGrid, dpr: number) {
    this.dpr = dpr;
    this.cw = grid.cw;
    this.ch = grid.ch;
    this.ctx.canvas.width = Math.round(grid.width * dpr);
    this.ctx.canvas.height = Math.round(grid.height * dpr);
    this.prevGlyph = new Uint8Array(grid.cols * grid.rows);
    this.prevTone = new Uint8Array(grid.cols * grid.rows);
    this.sw = Math.floor(grid.cw * dpr);
    this.sh = Math.floor(grid.ch * dpr);
    this.colX = Int32Array.from({ length: grid.cols }, (_, c) =>
      Math.round(c * grid.cw * dpr),
    );
    this.rowY = Int32Array.from({ length: grid.rows }, (_, r) =>
      Math.round(r * grid.ch * dpr),
    );
  }

  private buildAtlas() {
    const { sw, sh, styles } = this;
    if (!sw || !styles.length) return;
    const atlas = this.atlas ?? document.createElement("canvas");
    atlas.width = sw * RAMP.length;
    atlas.height = sh * styles.length;
    const a = atlas.getContext("2d");
    if (!a) return;
    a.clearRect(0, 0, atlas.width, atlas.height);
    a.font = `600 ${Math.round(this.ch * 0.82 * this.dpr)}px ${FONT}`;
    a.textAlign = "center";
    a.textBaseline = "middle";
    for (let t = 0; t < styles.length; t++) {
      a.fillStyle = styles[t];
      for (let g = 1; g < RAMP.length; g++)
        a.fillText(RAMP[g], g * sw + sw / 2, t * sh + sh / 2);
    }
    this.atlas = atlas;
    this.invalidate();
  }

  render(grid: GlyphGrid) {
    const { ctx, atlas, sw, sh, colX, rowY, prevGlyph, prevTone } = this;
    const { glyph, tone, cols } = grid;
    if (!atlas) return;
    for (let i = 0, n = glyph.length; i < n; i++) {
      const g = glyph[i];
      const t = tone[i];
      if (g === prevGlyph[i] && (g === 0 || t === prevTone[i])) continue;
      const r = (i / cols) | 0;
      const x = colX[i - r * cols];
      const y = rowY[r];
      if (prevGlyph[i]) ctx.clearRect(x, y, sw, sh);
      if (g) ctx.drawImage(atlas, g * sw, t * sh, sw, sh, x, y, sw, sh);
      prevGlyph[i] = g;
      prevTone[i] = t;
    }
  }

  /** Forget what is on the canvas, so the next render repaints every cell. */
  private invalidate() {
    this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
    this.prevGlyph.fill(0);
  }
}
