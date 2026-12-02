"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";

export function HeroHighlight({
  children,
  header,
  description,
  site,
  org,
  logo,
}: {
  children: React.ReactNode;
  header?: string;
  description?: string;
  site: string;
  org?: string;
  logo?: string;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      onMouseOver={() => setIsOpen(true)}
      onMouseOut={() => setIsOpen(false)}
      className="relative inline-flex cursor-pointer"
    >
      <span
        onClick={() => setIsOpen(!isOpen)}

        className="underline underline-offset-3"
      >
        {children}
      </span>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            onClick={() => router.push(site)}
            animate={{ opacity: 1, scale: 1 }}
            initial={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="text-xs absolute bottom-5 left-1/2 p-3 w-max max-w-64 shrink-0 flex flex-col gap-2 bg-background rounded-lg border border-border shadow backdrop-blur-lg origin-bottom-left"
          >
            <div className="flex items-center gap-2">
              {logo && <Image src={logo} alt={"org"} width={12} height={12} />}
              {org}
            </div>
            <span>{header}</span>
            <p className="text-[11px] text-primary-gray">{description}</p>
            <div className="w-full text-primary-gray border-t-[0.5px] border-border pt-1 flex items-center justify-between">
              <span>open site</span>
              <Link href={site} target="_blank" className="text-[13px]">
                <ArrowUpRight size={12} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
