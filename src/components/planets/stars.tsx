import { mulberry32 } from "./noise";

type Layer = {
  count: number;
  size: number;
  duration: number;
  delay: number;
  className?: string;
};

const LAYERS: Layer[] = [
  { count: 45, size: 1, duration: 7, delay: 0 },
  { count: 35, size: 1, duration: 11, delay: -4 },
  { count: 30, size: 1, duration: 9, delay: -2, className: "hidden sm:block" },
  { count: 14, size: 2, duration: 13, delay: -7 },
  {
    count: 10,
    size: 2,
    duration: 17,
    delay: -11,
    className: "hidden lg:block",
  },
];

// Box-shadow lists, generated once with a fixed seed so every load looks the same.
const shadows = (() => {
  const rand = mulberry32(4242);
  return LAYERS.map(({ count }) =>
    Array.from({ length: count }, () => {
      const x = (rand() * 100).toFixed(2);
      const y = (rand() * 85).toFixed(2);
      const a = (0.35 + rand() * 0.65).toFixed(2);
      return `${x}vw ${y}vh 0 color-mix(in oklab, currentColor ${Math.round(+a * 100)}%, transparent)`;
    }).join(","),
  );
})();

/**
 * The starfield, in CSS only: one tiny element per layer whose box-shadow paints every star.
 * The twinkle animates opacity alone, so it runs on the compositor and never touches JS.
 */
export function Stars() {
  return (
    <div className="absolute inset-0 text-foreground/70">
      {LAYERS.map((l, k) => (
        <div
          key={k}
          className={`absolute left-0 top-0 rounded-full motion-safe:animate-[twinkle_var(--d)_ease-in-out_infinite] ${l.className ?? ""}`}
          style={
            {
              width: l.size,
              height: l.size,
              boxShadow: shadows[k],
              animationDelay: `${l.delay}s`,
              "--d": `${l.duration}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
