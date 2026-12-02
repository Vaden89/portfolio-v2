"use client";
import { TransitionRouter } from "next-transition-router";
import { LenisProvider } from "~/components/providers/lenis";
import { ThemeProvider } from "~/components/providers/theme-provider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <TransitionRouter auto>
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        disableTransitionOnChange
      >
        <LenisProvider>
          <div className="mt-20">{children}</div>
        </LenisProvider>
      </ThemeProvider>
    </TransitionRouter>
  );
}
