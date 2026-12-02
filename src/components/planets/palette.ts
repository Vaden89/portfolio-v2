export type Rgb = [number, number, number];

/** A colour ramp for one surface type: `from` is the faintest glyph, `to` the strongest. */
export type Material = { from: Rgb; to: Rgb; alpha: [number, number] };

export type MaterialName =
  | "ocean"
  | "land"
  | "ice"
  | "cloud"
  | "atmosphere"
  | "haze"
  | "rock"
  | "disk"
  | "ring"
  | "gasA"
  | "gasB"
  | "star";

export type Palette = Record<MaterialName, Material>;

/** Brightness levels per material; each (material, level) pair is one fillStyle. */
export const LEVELS = 5;

/** Dense glyphs where a body is bright, sparse where it fades. From design/blackhole.js. */
export const RAMP = " .'`,:;-~=+*tS%X8#@";

const DARK: Palette = {
  ocean: { from: [28, 58, 112], to: [92, 156, 236], alpha: [0.45, 0.95] },
  land: { from: [52, 82, 46], to: [150, 196, 112], alpha: [0.45, 0.95] },
  ice: { from: [120, 132, 148], to: [236, 242, 250], alpha: [0.45, 0.95] },
  cloud: { from: [130, 138, 150], to: [244, 246, 250], alpha: [0.35, 0.9] },
  atmosphere: { from: [60, 110, 200], to: [130, 186, 255], alpha: [0.15, 0.5] },
  haze: { from: [120, 84, 40], to: [244, 206, 140], alpha: [0.45, 0.95] },
  rock: { from: [84, 82, 86], to: [206, 200, 196], alpha: [0.45, 0.95] },
  disk: { from: [120, 46, 20], to: [255, 214, 160], alpha: [0.4, 1] },
  ring: { from: [200, 150, 110], to: [255, 246, 230], alpha: [0.5, 1] },
  gasA: { from: [90, 60, 150], to: [196, 156, 255], alpha: [0.35, 0.9] },
  gasB: { from: [40, 110, 136], to: [130, 226, 240], alpha: [0.35, 0.9] },
  star: { from: [200, 200, 220], to: [255, 255, 255], alpha: [0.6, 1] },
};

// On a paper background, strong glyphs are dark ink and faint ones a pale wash.
const LIGHT: Palette = {
  ocean: { from: [140, 172, 214], to: [22, 70, 150], alpha: [0.5, 0.95] },
  land: { from: [150, 180, 130], to: [44, 98, 40], alpha: [0.5, 0.95] },
  ice: { from: [176, 186, 198], to: [84, 100, 122], alpha: [0.5, 0.9] },
  cloud: { from: [184, 190, 200], to: [100, 110, 126], alpha: [0.4, 0.85] },
  atmosphere: { from: [150, 186, 236], to: [60, 120, 210], alpha: [0.15, 0.45] },
  haze: { from: [222, 186, 128], to: [150, 92, 24], alpha: [0.5, 0.95] },
  rock: { from: [180, 176, 172], to: [70, 66, 66], alpha: [0.5, 0.95] },
  disk: { from: [236, 160, 110], to: [140, 40, 10], alpha: [0.45, 1] },
  ring: { from: [180, 100, 50], to: [60, 20, 8], alpha: [0.55, 1] },
  gasA: { from: [190, 160, 232], to: [96, 48, 176], alpha: [0.35, 0.85] },
  gasB: { from: [140, 204, 214], to: [20, 104, 124], alpha: [0.35, 0.85] },
  star: { from: [120, 120, 140], to: [30, 30, 40], alpha: [0.6, 1] },
};

export const PALETTES = { dark: DARK, light: LIGHT };
