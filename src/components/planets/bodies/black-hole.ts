import type { GlyphGrid, ToneTable } from "../grid";
import { smoothstep } from "../noise";
import type { Body, Placement } from "./body";

/*
 * Port of design/blackhole.js to the shared glyph grid. Geometry is in units of the horizon
 * radius (Placement.size, in px), so it stays round whatever the cell size. Only the disk
 * texture moves: each ring orbits at its own Keplerian speed, inner rings faster.
 */
const TILT = 0.14;
const DISK_IN = 1.55;
const DISK_OUT = 4.6;
const INNER_PERIOD = 14; // seconds for the innermost ring to orbit once
const BANDS = 6; // rings per unit radius that rotate independently

/** Half-extent of the drawn area, in horizon radii. */
export const BLACK_HOLE_EXTENT = { x: 4.8, y: 1.9 };

const streaks = (r: number, th: number) =>
  0.62 + 0.22 * Math.sin(r * 9 + th * 1.5) + 0.12 * Math.sin(r * 23 - th * 3) + 0.08 * Math.sin(r * 41 + th * 5);

function diskProfile(r: number) {
  if (r < DISK_IN * 0.92 || r > DISK_OUT) return 0;
  const inner = smoothstep(DISK_IN * 0.92, DISK_IN * 1.12, r);
  const outer = 1 - smoothstep(DISK_OUT * 0.55, DISK_OUT, r);
  return inner * outer * Math.pow(DISK_IN / r, 1.35);
}

// Angular speed of a ring, quantised into bands so the texture never shears into noise.
function omegaFor(r: number) {
  const rb = Math.max(DISK_IN, (Math.floor(r * BANDS) + 0.5) / BANDS);
  return ((2 * Math.PI) / INNER_PERIOD) * Math.pow(DISK_IN / rb, 1.5);
}

export function createBlackHole(grid: GlyphGrid, tones: ToneTable, at: Placement): Body {
  const diskSlot = tones.slot("disk", at.opacity);
  const ringSlot = tones.slot("ring", at.opacity);
  const R = at.size;
  const { c0, c1, r0, r1 } = grid.span(
    at.x - R * BLACK_HOLE_EXTENT.x,
    at.y - R * BLACK_HOLE_EXTENT.y,
    at.x + R * BLACK_HOLE_EXTENT.x,
    at.y + R * BLACK_HOLE_EXTENT.y,
  );

  const idx: number[] = [];
  const front: number[] = []; // 1 where the near side of the disk crosses the shadow
  const rDisk: number[] = [];
  const theta: number[] = [];
  const directK: number[] = [];
  const wDisk: number[] = [];
  const rl: number[] = [];
  const thLens: number[] = [];
  const lensK: number[] = [];
  const wLens: number[] = [];
  const base: number[] = [];
  const dopp: number[] = [];

  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const u = (grid.cx(c) - at.x) / R;
      const v = (grid.cy(r) - at.y) / R;
      const b = Math.hypot(u, v);
      const doppler = 1 + 0.45 * (-u / Math.max(b, 0.001));
      const rd = Math.hypot(u, v / TILT);
      const dk = 1.5 * diskProfile(rd) * (1 + 0.35 * (-u / Math.max(rd, 0.001)));

      let lk = 0;
      let r2 = 0;
      let tl = 0;
      if (b > 1) {
        r2 = 1 + (b - 1) * 1.9;
        const polar = Math.abs(v) / b;
        const side = v < 0 ? 1 : 0.5;
        const width = 1 - smoothstep(1.1, 1.75, b);
        tl = Math.atan2(v, u) * 0.6;
        lk = diskProfile(r2 * 1.25) * side * (0.2 + 0.8 * Math.pow(polar, 1.2)) * width * 1.7;
      }

      const ring = 1.25 * Math.exp(-(((b - 1.07) / 0.045) ** 2)) * (0.8 + 0.2 * doppler);
      const halo = b > 1 ? 0.09 * Math.exp(-Math.max(0, b - 1) * 3.2) : 0;
      const isFront = v > 0 && rd > DISK_IN;

      if (b < 1 && !isFront) continue; // inside the shadow: nothing to draw
      if (dk <= 0 && lk <= 0 && ring + halo < 0.03) continue;

      idx.push(r * grid.cols + c);
      front.push(b < 1 ? 1 : 0);
      rDisk.push(rd);
      theta.push(Math.atan2(v / TILT, u));
      directK.push(dk);
      wDisk.push(omegaFor(rd));
      rl.push(r2);
      thLens.push(tl);
      lensK.push(lk);
      wLens.push(omegaFor(r2 * 1.25));
      base.push(ring + halo);
      dopp.push(doppler);
    }
  }

  const n = idx.length;
  const I = Int32Array.from(idx);
  const F = Uint8Array.from(front);
  const RD = Float32Array.from(rDisk);
  const TH = Float32Array.from(theta);
  const DK = Float32Array.from(directK);
  const WD = Float32Array.from(wDisk);
  const RL = Float32Array.from(rl);
  const TL = Float32Array.from(thLens);
  const LK = Float32Array.from(lensK);
  const WL = Float32Array.from(wLens);
  const B = Float32Array.from(base);
  const D = Float32Array.from(dopp);

  return {
    draw(g, t) {
      for (let k = 0; k < n; k++) {
        const direct = DK[k] > 0 ? DK[k] * streaks(RD[k], TH[k] + WD[k] * t) : 0;
        let val: number;
        if (F[k]) {
          val = direct > 0.02 ? direct * D[k] : 0;
        } else {
          const lens = LK[k] > 0 ? LK[k] * streaks(RL[k], TL[k] + WL[k] * t * 0.6) : 0;
          val = Math.max(direct, lens) * D[k] + B[k];
        }
        g.put(I[k], val, B[k] > 0.35 ? ringSlot : diskSlot);
      }
    },
  };
}
