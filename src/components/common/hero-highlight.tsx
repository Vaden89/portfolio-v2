"use client";
import Image from "next/image";
import { useEffect, useId, useRef } from "react";
import { ArrowUpRight } from "lucide-react";

type HeroHighlightProps = {
  children: React.ReactNode;
  header?: string;
  description?: string;
  site: string;
  org?: string;
  logo?: string;
};

export function HeroHighlight({
  children,
  header,
  description,
  site,
  org,
  logo,
}: HeroHighlightProps) {
  const id = `hl-${useId().replace(/[^\w-]/g, "")}`;
  const popoverRef = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const hoverTo = (open: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => {
        const el = popoverRef.current;
        if (!el || el.matches(":popover-open") === open) return;
        if (open) el.showPopover();
        else el.hidePopover();
      },
      open ? 80 : 150,
    );
  };

  return (
    <span
      onPointerEnter={hoverTo(true)}
      onPointerLeave={hoverTo(false)}
      style={{ "--hl-anchor": `--${id}` } as React.CSSProperties}
    >
      <button
        type="button"
        popoverTarget={id}
        popoverTargetAction="show"
        className="hl-trigger cursor-pointer underline underline-offset-3"
      >
        {children}
      </button>

      <span
        ref={popoverRef}
        id={id}
        popover="auto"
        className="hl-card w-max max-w-64 rounded-lg border border-border bg-background text-xs text-foreground shadow"
      >
        <a
          href={site}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col gap-2 p-3"
        >
          <span className="flex items-center gap-2">
            {logo && <Image src={logo} alt="" width={12} height={12} />}
            {org}
          </span>
          {header && <span>{header}</span>}
          {description && (
            <span className="block text-[11px] text-primary-gray">
              {description}
            </span>
          )}
          <span className="flex w-full items-center justify-between border-t-[0.5px] border-border pt-1 text-primary-gray">
            open site
            <ArrowUpRight size={12} aria-hidden />
          </span>
        </a>
      </span>
    </span>
  );
}
