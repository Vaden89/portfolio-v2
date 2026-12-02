import type { GlyphGrid } from "../grid";

/** Where a body sits on the canvas, in CSS pixels. `size` is its radius (spheres, black hole horizon). */
export type Placement = { x: number; y: number; size: number; opacity: number };

/** A body that writes itself into the glyph grid. All geometry is precomputed at creation. */
export interface Body {
  draw(grid: GlyphGrid, t: number): void;
}
