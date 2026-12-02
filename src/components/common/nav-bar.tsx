"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "./theme-toggle";
import {
  AnimatePresence,
  motion,
  Transition,
  useReducedMotion,
} from "motion/react";

const routes = [
  { path: "/", name: "Home" },
  { path: "/work", name: "Work" },
  { path: "/projects", name: "Projects" },
  { path: "/skills", name: "Skills" },
  { path: "/blog", name: "Blog" },
];

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

export const Navbar = () => {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isMobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileNavOpen(false);
    };
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node))
        setIsMobileNavOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [isMobileNavOpen]);

  return (
    <nav
      ref={navRef}
      className="fixed top-4 right-6 left-6 z-45 box-border border border-primary-dark-gray px-4 bg-background/70 backdrop-blur-md flex flex-col overflow-hidden max-w-[40rem] mx-auto rounded-xl"
    >
      <div className="w-full flex items-center justify-between py-3">
        <Image
          src="/images/logo.png"
          alt="Logo"
          width={28}
          height={28}
          className="w-auto h-auto hidden dark:block"
        />
        <Image
          src="/images/logo-dark.png"
          alt="Logo"
          width={28}
          height={28}
          className="w-auto h-auto block dark:hidden"
        />

        <DesktopMenu />
        <MobileMenu isOpen={isMobileNavOpen} setIsOpen={setIsMobileNavOpen} />
      </div>

      <AnimatePresence initial={false}>
        {isMobileNavOpen && (
          <motion.div
            key="mobile-menu"
            id="mobile-menu"
            initial={{ height: 0 }}
            animate={{
              height: "auto",
              transition: reduceMotion
                ? { duration: 0 }
                : { type: "spring", duration: 0.35, bounce: 0 },
            }}
            exit={{
              height: 0,
              transition: reduceMotion
                ? { duration: 0 }
                : { duration: 0.2, ease: EASE_OUT },
            }}
            className="overflow-hidden sm:hidden"
          >
            <motion.ul
              initial="closed"
              animate="open"
              exit="closed"
              variants={{
                open: {
                  transition: { staggerChildren: 0.04, delayChildren: 0.05 },
                },
                closed: {},
              }}
              className="flex flex-col gap-3 pb-3 text-[15px]"
            >
              {routes.map((route) => (
                <motion.li
                  key={route.name}
                  variants={{
                    open: {
                      opacity: 1,
                      transform: "translateY(0px)",
                      transition: { duration: 0.2, ease: EASE_OUT },
                    },
                    closed: {
                      opacity: 0,
                      transform: "translateY(-4px)",
                      transition: { duration: 0.12, ease: EASE_OUT },
                    },
                  }}
                  className=" font-medium text-primary-gray uppercase"
                >
                  <Link
                    href={route.path}
                    onClick={() => setIsMobileNavOpen(false)}
                  >
                    {route.name}
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const MobileMenu = ({
  isOpen,
  setIsOpen,
}: {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const topLineVariants = {
    closed: { transform: "translateY(-5px) rotate(0deg)" },
    open: { transform: "translateY(0px) rotate(45deg)" },
  };

  const middleLineVariants = {
    closed: { opacity: 1 },
    open: { opacity: 0 },
  };

  const bottomLineVariants = {
    closed: { transform: "translateY(5px) rotate(0deg)" },
    open: { transform: "translateY(0px) rotate(-45deg)" },
  };

  const transition: Transition = { duration: 0.2, ease: EASE_IN_OUT };
  const line =
    "absolute left-1/2 top-1/2 -ml-2 -mt-px w-4 h-0.5 bg-foreground origin-center";

  return (
    <div className="flex gap-4 sm:hidden items-center ">
      <ThemeToggle />
      <button
        type="button"
        onClick={() => setIsOpen((p) => !p)}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        aria-controls="mobile-menu"
        className="relative size-6 -m-1"
      >
        <motion.span
          aria-hidden
          initial={false}
          variants={topLineVariants}
          animate={isOpen ? "open" : "closed"}
          transition={transition}
          className={line}
        />
        <motion.span
          aria-hidden
          initial={false}
          variants={middleLineVariants}
          animate={isOpen ? "open" : "closed"}
          transition={transition}
          className={line}
        />
        <motion.span
          aria-hidden
          initial={false}
          variants={bottomLineVariants}
          animate={isOpen ? "open" : "closed"}
          transition={transition}
          className={line}
        />
      </button>
    </div>
  );
};

const DesktopMenu = () => {
  return (
    <ul className="items-center gap-4 hidden sm:flex">
      {routes.map((route) => (
        <li
          key={route.name}
          className="text-[13px] font-medium text-primary-gray hover:text-[#0d6efd] transition-colors duration-150 ease"
        >
          <Link href={route.path}>{route.name}</Link>
        </li>
      ))}
      <ThemeToggle />
    </ul>
  );
};
