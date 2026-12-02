import type { GlyphGrid, ToneTable } from "../grid";
import { fbm, hash3, mulberry32, smoothstep } from "../noise";
import type { Body, Placement } from "./body";
import { createSphere, type Surface } from "./sphere";

const W = 128;
const H = 64;

/** Fill a W×H map; f gets tiling noise coordinates (x wraps at `period`) and the latitude in -1..1. */
function build(period: number, f: (x: number, y: number, lat: number, i: number) => void) {
  for (let ty = 0; ty < H; ty++) {
    const lat = (ty + 0.5) / H * 2 - 1;
    for (let tx = 0; tx < W; tx++) {
      f(((tx + 0.5) / W) * period, ((ty + 0.5) / H) * (period / 2), lat, ty * W + tx);
    }
  }
}

// Surfaces are built on first use and shared by every resize after that.
const cache = new Map<string, Surface>();
function surface(key: string, make: () => Surface) {
  let s = cache.get(key);
  if (!s) {
    s = make();
    cache.set(key, s);
  }
  return s;
}

const earthSurface = () =>
  surface("earth", () => {
    const material = new Uint8Array(W * H);
    const albedo = new Float32Array(W * H);
    const clouds = new Float32Array(W * H);
    // materials: 0 ocean, 1 land, 2 ice
    build(5, (x, y, lat, i) => {
      const h = fbm(x, y, 11, 5, 5);
      const ice = Math.abs(lat) > 0.8 - 0.06 * fbm(x * 2, y * 2, 3, 2, 10);
      if (ice) {
        material[i] = 2;
        albedo[i] = 0.95;
      } else if (h > 0.53) {
        material[i] = 1;
        albedo[i] = 0.7 + 0.3 * fbm(x * 3, y * 3, 5, 3, 15);
      } else {
        material[i] = 0;
        albedo[i] = 0.5 + 0.25 * (h / 0.53);
      }
      // Streaky clouds: stretched along latitude lines.
      const c = fbm(x * 2, y * 4, 29, 4, 10);
      clouds[i] = smoothstep(0.56, 0.74, c) * 0.9;
    });
    return { width: W, height: H, material, albedo, clouds, materials: ["ocean", "land", "ice"] };
  });

const venusSurface = () =>
  surface("venus", () => {
    const material = new Uint8Array(W * H);
    const albedo = new Float32Array(W * H);
    build(4, (x, y, lat, i) => {
      // Sulphuric cloud bands that ripple across latitude.
      const swirl = fbm(x * 1.5, y * 1.5, 41, 4, 6);
      const bands = 0.5 + 0.5 * Math.sin(lat * 9 + swirl * 5);
      albedo[i] = 0.62 + 0.3 * bands * swirl + 0.08 * fbm(x * 4, y * 4, 43, 2, 16);
    });
    return { width: W, height: H, material, albedo, materials: ["haze"] };
  });

const mercurySurface = () =>
  surface("mercury", () => {
    const material = new Uint8Array(W * H);
    const albedo = new Float32Array(W * H);
    build(6, (x, y, _lat, i) => {
      albedo[i] = 0.55 + 0.3 * fbm(x * 1.5, y * 1.5, 61, 5, 9);
    });
    // Craters: dark floors with a bright rim.
    const rand = mulberry32(97);
    for (let k = 0; k < 46; k++) {
      const cx = rand() * W;
      const cy = 6 + rand() * (H - 12);
      const cr = 1.5 + rand() ** 2 * 6;
      for (let dy = -cr - 1; dy <= cr + 1; dy++) {
        for (let dx = -(cr + 1) * 2; dx <= (cr + 1) * 2; dx++) {
          // Texels are twice as wide on the sphere near the equator, so stretch craters to stay round.
          const d = Math.hypot(dx / 2, dy) / cr;
          const ty = Math.round(cy + dy);
          if (ty < 0 || ty >= H || d > 1.25) continue;
          const tx = (((Math.round(cx + dx) % W) + W) % W);
          const i = ty * W + tx;
          if (d < 0.85) albedo[i] *= 0.6 + 0.15 * hash3(tx, ty, 5);
          else albedo[i] = Math.min(1, albedo[i] + 0.25 * (1.25 - d) * 4);
        }
      }
    }
    return { width: W, height: H, material, albedo, materials: ["rock"] };
  });

export const createEarth = (grid: GlyphGrid, tones: ToneTable, at: Placement): Body =>
  createSphere(grid, tones, at, earthSurface(), {
    spinPeriod: 90,
    cloudPeriod: 70,
    tilt: 0.41,
    atmosphere: true,
  });

export const createVenus = (grid: GlyphGrid, tones: ToneTable, at: Placement): Body =>
  createSphere(grid, tones, at, venusSurface(), { spinPeriod: -160, tilt: 0.05, atmosphere: false });

export const createMercury = (grid: GlyphGrid, tones: ToneTable, at: Placement): Body =>
  createSphere(grid, tones, at, mercurySurface(), { spinPeriod: 120, tilt: 0.02 });
