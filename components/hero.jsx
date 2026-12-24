"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

export default function Hero() {
  const reduceMotion = useReducedMotion();

  const reveal = {
    hidden: {
      opacity: 0,
      y: reduceMotion ? 0 : 30,
      filter: reduceMotion ? "blur(0px)" : "blur(5px)",
    },
    visible: (delay = 0) => ({
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: reduceMotion ? 0 : 0.9,
        delay: reduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      },
    }),
  };

  return (
    <section className="relative mx-4 h-[460px] md:h-[520px] lg:h-[580px] overflow-hidden bg-[#e4cbb1]">

      {/* Background image */}
      <motion.div
        initial={{
          scale: reduceMotion ? 1 : 1.08,
          opacity: 0,
        }}
        animate={{
          scale: 1,
          opacity: 1,
        }}
        transition={{
          duration: reduceMotion ? 0 : 1.8,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="absolute inset-0"
      >
        <Image
          src="/images/hero.webp"
          alt="Velora fragrance collection"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center md:object-[75%_35%]"
        />
      </motion.div>

      {/* Hero content */}
      <div className="relative z-10 flex h-full flex-col justify-center px-6 md:px-20 lg:px-28">

        <motion.p
          variants={reveal}
          initial="hidden"
          animate="visible"
          custom={0.2}
          className="mb-5 text-[10px] uppercase tracking-[0.3em]"
        >
          The art of fragrance
        </motion.p>

        <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl leading-[1.05] tracking-tight">

          <motion.span
            variants={reveal}
            initial="hidden"
            animate="visible"
            custom={0.4}
            className="block"
          >
            Scent Beyond
          </motion.span>

          <motion.span
            variants={reveal}
            initial="hidden"
            animate="visible"
            custom={0.55}
            className="block italic"
          >
            Ordinary.
          </motion.span>

        </h1>

        <motion.p
          variants={reveal}
          initial="hidden"
          animate="visible"
          custom={0.75}
          className="mt-6 max-w-[280px] text-sm text-neutral-700 leading-relaxed"
        >
          Crafted to linger. Made to be remembered.
        </motion.p>

        <motion.div
          variants={reveal}
          initial="hidden"
          animate="visible"
          custom={0.95}
          className="mt-8 w-fit"
        >
          <a
            href="#collection"
            className="inline-block border-b border-black pb-2 text-xs uppercase tracking-[0.15em] hover:opacity-50 transition-opacity"
          >
            Explore the fragrances
          </a>
        </motion.div>

      </div>
    </section>
  );
}