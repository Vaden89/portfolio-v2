import type { GlyphGrid, ToneTable } from "../grid";
import { clamp, smoothstep, TAU } from "../noise";
import type { MaterialName } from "../palette";
import type { Body, Placement } from "./body";

/** An equirectangular surface map, built once per planet type. */
export type Surface = {
  width: number;
  height: number;
  /** Index into `materials` for each texel. */
  material: Uint8Array;
  /** Brightness of each texel before lighting, 0..1. */
  albedo: Float32Array;
  materials: MaterialName[];
  /** Optional cloud layer (same size), which drifts at its own speed. */
  clouds?: Float32Array;
};

export type SphereOptions = {
  /** Seconds per full turn. */
  spinPeriod: number;
  /** Seconds for the cloud layer to turn once, if any. */
  cloudPeriod?: number;
  /** Axial tilt in radians, in the screen plane. */
  tilt: number;
  /** Thin glow just outside the limb. */
  atmosphere?: boolean;
};

// Light from the upper left, slightly in front of the scene.
const LIGHT = (() => {
  const v = [-0.55, -0.4, 0.73];
  const n = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / n, v[1] / n, v[2] / n];
})();
const RIM = 1.14;

export function createSphere(
  grid: GlyphGrid,
  tones: ToneTable,
  at: Placement,
  surface: Surface,
  opts: SphereOptions,
): Body {
  const slots = surface.materials.map((m) => tones.slot(m, at.opacity));
  const cloudSlot = tones.slot("cloud", at.opacity);
  const atmoSlot = tones.slot("atmosphere", at.opacity);

  const R = at.size;
  const reach = opts.atmosphere ? R * RIM : R;
  const { c0, c1, r0, r1 } = grid.span(at.x - reach, at.y - reach, at.x + reach, at.y + reach);

  const disc: number[] = [];
  const lonU: number[] = [];
  const row: number[] = [];
  const light: number[] = [];
  const rim: number[] = [];
  const rimValue: number[] = [];

  const cos = Math.cos(opts.tilt);
  const sin = Math.sin(opts.tilt);

  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const nx = (grid.cx(c) - at.x) / R;
      const ny = (grid.cy(r) - at.y) / R;
      const d2 = nx * nx + ny * ny;
      const i = r * grid.cols + c;
      if (d2 < 1) {
        const nz = Math.sqrt(1 - d2);
        // Rotate into the planet's own frame so its poles lean by `tilt`.
        const ux = nx * cos + ny * sin;
        const uy = -nx * sin + ny * cos;
        const lat = Math.asin(clamp(-uy, -1, 1));
        const lon = Math.atan2(ux, nz);
        const dot = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];
        disc.push(i);
        lonU.push(lon / TAU + 0.5);
        row.push(Math.min(surface.height - 1, Math.floor((lat / Math.PI + 0.5) * surface.height)));
        light.push(0.03 + 0.97 * smoothstep(-0.08, 0.9, dot));
      } else if (opts.atmosphere) {
        const d = Math.sqrt(d2);
        if (d >= RIM) continue;
        const fade = (1 - (d - 1) / (RIM - 1)) ** 2;
        const lit = smoothstep(-0.4, 0.7, (nx * LIGHT[0] + ny * LIGHT[1]) / d);
        const v = 0.55 * fade * lit;
        if (v > 0.03) {
          rim.push(i);
          rimValue.push(v);
        }
      }
    }
  }

  const discIdx = Int32Array.from(disc);
  const discLon = Float32Array.from(lonU);
  const discRow = Int32Array.from(row);
  const discLight = Float32Array.from(light);
  const rimIdx = Int32Array.from(rim);
  const rimVal = Float32Array.from(rimValue);

  const W = surface.width;
  const { albedo, material, clouds } = surface;

  return {
    draw(g, t) {
      for (let k = 0; k < rimIdx.length; k++) g.put(rimIdx[k], rimVal[k], atmoSlot);

      const spin = t / opts.spinPeriod;
      const cloudSpin = opts.cloudPeriod ? t / opts.cloudPeriod : 0;
      for (let k = 0; k < discIdx.length; k++) {
        const base = discRow[k] * W;
        const u = discLon[k] + spin;
        const tx = base + (((Math.floor(u * W) % W) + W) % W);
        const l = discLight[k];
        let value = albedo[tx] * l;
        let slot = slots[material[tx]];
        if (clouds) {
          const cu = discLon[k] + cloudSpin;
          const cd = clouds[base + (((Math.floor(cu * W) % W) + W) % W)];
          if (cd > 0) {
            value = value + (0.95 * l - value) * cd;
            if (cd > 0.45) slot = cloudSlot;
          }
        }
        g.put(discIdx[k], value, slot);
      }
    },
  };
}
