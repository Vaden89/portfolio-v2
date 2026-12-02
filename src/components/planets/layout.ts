import { clamp } from "./noise";
import type { Placement } from "./bodies/body";

export type BodyKind = "nebula" | "blackHole" | "mercury" | "venus" | "earth";

const COLUMN = 672;
const LG = 1024;
const XXL = 1536;

export function layoutFor(
  w: number,
  h: number,
): { kind: BodyKind; at: Placement }[] {
  if (w < LG) {
    const wide = w >= 640;
    return [
      {
        kind: "blackHole",
        at: {
          x: w * (wide ? 0.58 : 0.5),
          y: h * 0.36,
          size: clamp(w * 0.1, 30, 64),
          opacity: 0.9,
        },
      },
      {
        kind: "earth",
        at: {
          x: w * (wide ? 0.14 : 0.22),
          y: Math.max(140, h * 0.17),
          size: clamp(w * 0.12, 40, 72),
          opacity: 0.9,
        },
      },
    ];
  }

  const m = (w - COLUMN) / 2; // free margin either side of the content column
  const bodies: { kind: BodyKind; at: Placement }[] = [];
  if (w >= XXL) {
    bodies.push({
      kind: "nebula",
      at: {
        x: w - m * 0.45,
        y: h * 0.22,
        size: Math.min(m * 0.42, 280),
        opacity: 0.95,
      },
    });
  }
  bodies.push(
    {
      kind: "blackHole",
      at: {
        x: w * 0.5,
        y: h * 0.3,
        size: clamp(w * 0.05, 50, 90),
        opacity: 0.9,
      },
    },
    {
      kind: "mercury",
      at: {
        x: m * 0.78,
        y: h * 0.7,
        size: clamp(m * 0.1, 18, 36),
        opacity: 0.9,
      },
    },
    {
      kind: "venus",
      at: {
        x: m * 0.42,
        y: h * 0.36,
        size: clamp(m * 0.24, 36, 90),
        opacity: 0.9,
      },
    },
    {
      kind: "earth",
      at: {
        x: w - m * 0.5,
        y: h * (w >= XXL ? 0.68 : 0.55),
        size: clamp(m * 0.33, 50, 120),
        opacity: 0.9,
      },
    },
  );
  return bodies;
}
