import Link from "next/link";
import { File, Mail } from "lucide-react";
import { HeroHighlight } from "../common/hero-highlight";
import { SolarSystem } from "../planets";

export const HeroSection = () => {
  return (
    <section className="relative isolate h-[80vh] text-sm flex justify-end sm:text-[13px] flex-col gap-4">
      <SolarSystem className="absolute -z-10 -top-20 bottom-0 left-1/2 w-screen -translate-x-1/2" />
      <span>Hallo! I&apos;m</span>
      <div>
        <h1 className="font-bitcount text-8xl leading-[60%]">Isaac</h1>
      </div>

      <div>
        I am a software engineer at{" "}
        <HeroHighlight
          org="Akawopay"
          header="Software Engineer"
          site="https://akawopay.com"
          logo="/icons/work/akawopay.png"
          description="Petty credit and Loan repayment engine"
        >
          Akawopay
        </HeroHighlight>
        , obsessed with how complex systems tick and focused on building the
        infrastructure that powers what's next.
      </div>
      <div>
        Currently shipping loan and credit risk infrastructure by day, and
        building{" "}
        <HeroHighlight
          org="Prism"
          header="Chief Software Engineer"
          description="AI powered ticket management system, allowing ai agents to provide more insight into how a change affects code"
          site="https://prisim-ten.vercel.app"
          logo="/icons/personal/prism-logo.svg"
        >
          Prism
        </HeroHighlight>{" "}
        and{" "}
        <HeroHighlight
          header="Founder"
          org="Buymeayard"
          site="https://buymeayard.com"
          description="A financial support platform, allowing creators and influencers to receive financial support for their work to their local accounts"
          logo="/icons/personal/buymeayard-logo.png"
        >
          Buymeayard
        </HeroHighlight>{" "}
        by night. Off-screen, you'll find me playing semi-pro table tennis,
        exploring AI, taking photos, or mentoring at{" "}
        <HeroHighlight
          header="Mentor"
          org="HNG Tech"
          site="https://hng.tech"
          description="A financial support platform, allowing creators and influencers to receive financial support for their work to their local accounts"
          logo="/icons/work/hng.png"
        >
          HNG
        </HeroHighlight>
        .
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <Link href="#">
          <span className="text-[13px] underline underline-offset-2 font-medium">
            Learn more about my experience
          </span>
        </Link>
        <div className="flex gap-2 text-xs">
          <Link
            href="mailto:isaacshosanya89@gmail.com"
            className="px-2 py-1 shadow-sm border border-[#212529] rounded-lg flex items-center gap-2"
          >
            <Mail size={14} />
            Email me
          </Link>
          <Link
            href="https://drive.google.com/file/d/1vX5IbMix-zyaR9x7MAVq5U6mYMeQuLFP/view?usp=sharing"
            target="_blank"
            className="px-2 py-1 shadow-sm border border-[#212529] rounded-lg flex items-center gap-2"
          >
            <File size={14} />
            My resume
          </Link>
        </div>
      </div>
    </section>
  );
};
