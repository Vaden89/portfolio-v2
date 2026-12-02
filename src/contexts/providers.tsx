"use client";
import { MotionConfig } from "motion/react";
import { LenisProvider } from "~/components/providers/lenis";
import { ThemeProvider } from "~/components/providers/theme-provider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      disableTransitionOnChange
    >
      <MotionConfig reducedMotion="user">
        <LenisProvider>
          <div className="mt-20">{children}</div>
        </LenisProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
