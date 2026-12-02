import { clamp, hash3 } from "./noise";
import { LEVELS, RAMP, type MaterialName } from "./palette";

const GAMMA = 0.8;
const MIN_VALUE = 0.04;

/**
 * The character grid every body draws into. A cell holds a glyph (an index into RAMP, 0 for empty)
 * and a tone: one (material, opacity, brightness level) combination, i.e. one fillStyle.
 * Bodies are drawn back to front and simply overwrite what is behind them.
 */
export class GlyphGrid {
  cw = 8;
  ch = 12;
  cols = 0;
  rows = 0;
  width = 0;
  height = 0;

  glyph = new Uint8Array(0);
  tone = new Uint8Array(0);
  /** Per-cell offset of -1, 0 or +1 glyph steps, so flat areas don't look printed by a stamp. */
  private jitter = new Int8Array(0);

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    // Small cells on phones, slightly larger on wide screens; a glyph is roughly 2:3.
    this.cw = Math.round(clamp(width / 220, 5, 7));
    this.ch = Math.round(this.cw * 1.5);
    this.cols = Math.ceil(width / this.cw);
    this.rows = Math.ceil(height / this.ch);
    const n = this.cols * this.rows;
    this.glyph = new Uint8Array(n);
    this.tone = new Uint8Array(n);
    this.jitter = new Int8Array(n);
    for (let i = 0; i < n; i++) {
      this.jitter[i] = Math.floor(hash3(i % this.cols, (i / this.cols) | 0, 7) * 3) - 1;
    }
  }

  clear() {
    this.glyph.fill(0);
  }

  /** Cells (column/row ranges, clamped to the grid) whose centres fall in a pixel rectangle. */
  span(x0: number, y0: number, x1: number, y1: number) {
    return {
      c0: Math.max(0, Math.floor(x0 / this.cw)),
      c1: Math.min(this.cols - 1, Math.ceil(x1 / this.cw)),
      r0: Math.max(0, Math.floor(y0 / this.ch)),
      r1: Math.min(this.rows - 1, Math.ceil(y1 / this.ch)),
    };
  }

  cx(c: number) {
    return c * this.cw + this.cw / 2;
  }

  cy(r: number) {
    return r * this.ch + this.ch / 2;
  }

  /** Write brightness `value` (0..1) with a tone slot from ToneTable; too-dim values clear the cell. */
  put(i: number, value: number, slot: number) {
    const v = Math.pow(clamp(value, 0, 1), GAMMA);
    if (v < MIN_VALUE) {
      this.glyph[i] = 0;
      return;
    }
    const g = Math.floor(v * (RAMP.length - 1.01)) + this.jitter[i];
    this.glyph[i] = clamp(g, 1, RAMP.length - 1);
    this.tone[i] = slot * LEVELS + Math.min(LEVELS - 1, Math.floor(v * LEVELS));
  }

  /** Write a fixed glyph (for stars). */
  putChar(i: number, glyphIndex: number, slot: number, level: number) {
    this.glyph[i] = glyphIndex;
    this.tone[i] = slot * LEVELS + level;
  }
}

/** The (material, opacity) slots in use; the renderer turns each into LEVELS fill styles. */
export class ToneTable {
  slots: { material: MaterialName; opacity: number }[] = [];

  slot(material: MaterialName, opacity: number) {
    const found = this.slots.findIndex((s) => s.material === material && s.opacity === opacity);
    if (found >= 0) return found;
    this.slots.push({ material, opacity });
    return this.slots.length - 1;
  }
}
