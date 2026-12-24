
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { X, ArrowUpRight } from "lucide-react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

const collectionLinks = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "All Fragrances",
    href: "/?category=All%20Perfumes#collection",
  },
  {
    label: "Men's Fragrances",
    href: "/?category=Men%27s#collection",
  },
  {
    label: "Women's Fragrances",
    href: "/?category=Women%27s#collection",
  },
  {
    label: "Unisex Fragrances",
    href: "/?category=Unisex#collection",
  },
];

const experienceLinks = [
  {
  label: "Find Your Scent",
  href: "/quiz",
},
  {
    label: "Our Philosophy",
    href: "/#philosophy",
  },
  {
    label: "Stay Connected",
    href: "/#newsletter",
  },
];

export default function MenuDrawer({ isOpen, onClose }) {
  const reduceMotion = useReducedMotion();
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [isOpen, onClose]);

  const container = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: reduceMotion ? 0 : 0.15,
        staggerChildren: reduceMotion ? 0 : 0.07,
      },
    },
  };

  const item = {
    hidden: {
      opacity: 0,
      y: reduceMotion ? 0 : 15,
      filter: reduceMotion ? "blur(0px)" : "blur(4px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: reduceMotion ? 0 : 0.5,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Background overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
            }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px]"
          />

          {/* Navigation drawer */}
          <motion.aside
            role="dialog"
            aria-label="Navigation menu"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{
              duration: reduceMotion ? 0 : 0.45,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed left-0 top-0 z-[70] flex h-dvh w-full max-w-md flex-col bg-[#faf8f4] text-neutral-900 shadow-2xl"
          >

            {/* Header */}
            <div className="flex items-center justify-between border-b border-neutral-200 px-8 py-7">

              <Link
                href="/"
                onClick={onClose}
                className="font-serif text-3xl tracking-[0.15em]"
              >
                VELORA
              </Link>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="cursor-pointer transition-opacity hover:opacity-50"
              >
                <X size={24} strokeWidth={1.5} />
              </button>

            </div>

            {/* Navigation links */}
            <motion.nav
              variants={container}
              initial="hidden"
              animate="visible"
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-8 py-8"
            >

              <motion.p
                variants={item}
                className="mb-6 text-[10px] uppercase tracking-[0.3em] text-neutral-500"
              >
                Discover
              </motion.p>

              <div className="space-y-5">

                {collectionLinks.map((link) => (
                  <motion.div
                    key={link.label}
                    variants={item}
                  >
                    <Link
                      href={link.href}
                      onClick={onClose}
                      className="group flex items-center justify-between gap-3 font-serif text-2xl transition-colors hover:text-neutral-500"
                    >
                      {link.label}

                      <ArrowUpRight
                        size={18}
                        strokeWidth={1.2}
                        className="shrink-0 text-neutral-400 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                      />
                    </Link>
                  </motion.div>
                ))}

              </div>

              <motion.div
                variants={item}
                className="my-8 h-px bg-neutral-200"
              />

              <motion.p
                variants={item}
                className="mb-6 text-[10px] uppercase tracking-[0.3em] text-neutral-500"
              >
                The Velora Experience
              </motion.p>

              <div className="space-y-5">

                {experienceLinks.map((link) => (
                  <motion.div
                    key={link.label}
                    variants={item}
                  >
                    <Link
                      href={link.href}
                      onClick={onClose}
                      className="group flex items-center justify-between gap-3 font-serif text-xl transition-colors hover:text-neutral-500"
                    >
                      {link.label}

                      <ArrowUpRight
                        size={16}
                        strokeWidth={1.2}
                        className="shrink-0 text-neutral-400 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                      />
                    </Link>
                  </motion.div>
                ))}

              </div>

            </motion.nav>

            {/* Bottom branding */}
            <div className="border-t border-neutral-200 px-8 py-7">

              <p className="font-serif text-lg italic text-neutral-600">
                Crafted to linger.
              </p>

              <p className="mt-1 text-xs tracking-wide text-neutral-500">
                Made to be remembered.
              </p>

            </div>

          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
