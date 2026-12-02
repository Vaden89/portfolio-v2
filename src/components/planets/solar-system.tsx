"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { cn } from "~/lib/utils";
import { SolarEngine } from "./engine";
import { Stars } from "./stars";

export default function SolarSystem({ className }: { className?: string }) {
  const isLight = useTheme().resolvedTheme === "light";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<SolarEngine | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new SolarEngine(canvas);
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setTheme(isLight);
  }, [isLight]);

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none select-none overflow-hidden [contain:strict]",
        "[mask-image:linear-gradient(to_bottom,black_65%,transparent)]",
        className,
      )}
    >
      <Stars />
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  );
}
