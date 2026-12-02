import type { GlyphGrid, ToneTable } from "../grid";
import { fbm, mulberry32, smoothstep } from "../noise";
import { LEVELS, RAMP } from "../palette";
import type { Body, Placement } from "./body";

const FW = 192;
const FH = 96;
const DRIFT = 1.2; // texels per second the gas slides through its envelope

// Tiling gas density, built once.
let field: Float32Array | null = null;
function gasField() {
  if (field) return field;
  field = new Float32Array(FW * FH);
  for (let y = 0; y < FH; y++) {
    for (let x = 0; x < FW; x++) {
      field[y * FW + x] = fbm((x / FW) * 8, (y / FH) * 4, 131, 5, 8);
    }
  }
  return field;
}

function sample(f: Float32Array, x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const x0 = ((xi % FW) + FW) % FW;
  const x1 = (x0 + 1) % FW;
  const y0 = ((yi % FH) + FH) % FH;
  const y1 = (y0 + 1) % FH;
  const a = f[y0 * FW + x0];
  const b = f[y0 * FW + x1];
  const c = f[y1 * FW + x0];
  const d = f[y1 * FW + x1];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** A drifting gas cloud with a small embedded star cluster. `size` is its half-width in px. */
export function createNebula(grid: GlyphGrid, tones: ToneTable, at: Placement): Body {
  const slotA = tones.slot("gasA", at.opacity);
  const slotB = tones.slot("gasB", at.opacity);
  const starSlot = tones.slot("star", at.opacity);
  const f = gasField();

  const hw = at.size;
  const hh = at.size * 0.6;
  const { c0, c1, r0, r1 } = grid.span(at.x - hw, at.y - hh, at.x + hw, at.y + hh);

  // Envelope: a few overlapping soft blobs, so the cloud has an irregular outline.
  const rand = mulberry32(211);
  const blobs = Array.from({ length: 5 }, () => ({
    x: (rand() - 0.5) * 1.1,
    y: (rand() - 0.5) * 0.9,
    r: 0.3 + rand() * 0.35,
  }));

  const idx: number[] = [];
  const mask: number[] = [];
  const sx: number[] = [];
  const sy: number[] = [];
  const tint: number[] = [];
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const u = (grid.cx(c) - at.x) / hw;
      const v = (grid.cy(r) - at.y) / hw;
      let m = 0;
      for (const b of blobs) m = Math.max(m, 1 - Math.hypot(u - b.x, v - b.y) / b.r);
      if (m <= 0) continue;
      idx.push(r * grid.cols + c);
      mask.push(smoothstep(0, 0.6, m));
      // About one texel per cell; offset so the cloud doesn't start at the field's seam.
      sx.push(c * 0.9 + 40);
      sy.push(r * 0.9 + 20);
      tint.push(fbm(u * 2 + 9, v * 2 + 9, 151, 3) > 0.5 ? 1 : 0);
    }
  }
  const I = Int32Array.from(idx);
  const M = Float32Array.from(mask);
  const SX = Float32Array.from(sx);
  const SY = Float32Array.from(sy);
  const T = Uint8Array.from(tint);

  // Cluster stars, grouped near the cloud's densest blob.
  const core = blobs[0];
  const starGlyphs = [RAMP.indexOf("*"), RAMP.indexOf("+"), RAMP.indexOf("."), RAMP.indexOf("+")];
  const stars: { i: number; g: number; phase: number; speed: number }[] = [];
  for (let k = 0; k < 16; k++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * core.r * 0.9;
    const x = at.x + (core.x + Math.cos(a) * d) * hw;
    const y = at.y + (core.y + Math.sin(a) * d * 0.7) * hw;
    const c = Math.floor(x / grid.cw);
    const r = Math.floor(y / grid.ch);
    if (c < 0 || r < 0 || c >= grid.cols || r >= grid.rows) continue;
    stars.push({ i: r * grid.cols + c, g: starGlyphs[k % 4], phase: rand() * 6.28, speed: 0.4 + rand() * 0.8 });
  }

  return {
    draw(g, t) {
      const drift = t * DRIFT;
      for (let k = 0; k < I.length; k++) {
        const d = sample(f, SX[k] + drift, SY[k] + drift * 0.15);
        const v = M[k] * smoothstep(0.4, 0.76, d);
        g.put(I[k], v, T[k] ? slotB : slotA);
      }
      for (const s of stars) {
        const level = Math.round((0.5 + 0.5 * Math.sin(t * s.speed + s.phase)) * (LEVELS - 1));
        g.putChar(s.i, s.g, starSlot, level);
      }
    },
  };
}
