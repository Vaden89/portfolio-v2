export const TAU = Math.PI * 2;

export const clamp = (x: number, lo: number, hi: number) =>
  x < lo ? lo : x > hi ? hi : x;

export function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Integer hash to [0, 1]. */
export function hash3(x: number, y: number, seed: number) {
  let n = (x * 374761393 + y * 668265263 + seed * 1442695041) % 4294967296;
  n = Math.imul((n ^ (n >>> 13)) >>> 0, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) & 0xffff) / 0xffff;
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Value noise; with periodX > 0 it tiles horizontally, so planet textures wrap seamlessly. */
export function valueNoise(x: number, y: number, seed: number, periodX = 0) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = smoothstep(0, 1, x - xi);
  const v = smoothstep(0, 1, y - yi);
  const x0 = periodX > 0 ? ((xi % periodX) + periodX) % periodX : xi;
  const x1 = periodX > 0 ? (x0 + 1) % periodX : xi + 1;
  const a = hash3(x0, yi, seed);
  const b = hash3(x1, yi, seed);
  const c = hash3(x0, yi + 1, seed);
  const d = hash3(x1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Fractal noise in [0, 1]. periodX is the tiling period of the first octave. */
export function fbm(
  x: number,
  y: number,
  seed: number,
  octaves = 4,
  periodX = 0,
) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let f = 1;
  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoise(x * f, y * f, seed + o * 17, periodX * f);
    norm += amp;
    amp *= 0.5;
    f *= 2;
  }
  return sum / norm;
}
