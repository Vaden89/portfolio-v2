"use client";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "~/components/providers/theme-provider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      disableTransitionOnChange
    >
      <MotionConfig reducedMotion="user">
        <div className="mt-20">{children}</div>
      </MotionConfig>
    </ThemeProvider>
  );
}
