
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Minus,
  Plus,
  ShoppingBag,
  ArrowLeft,
} from "lucide-react";
import { useCart } from "@/context/cartcontext";

const container = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.15,
    },
  },
};

const item = {
  hidden: {
    opacity: 0,
    y: 20,
    filter: "blur(6px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default function ProductDetails({ product }) {
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  const increaseQuantity = () => {
    setQuantity((prev) => Math.min(prev + 1, 10));
  };

  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(prev - 1, 1));
  };

  return (
    <main className="min-h-screen bg-[#f8f5ef] text-[#352a22]">
      <div className="mx-auto max-w-7xl px-6 pb-20 pt-28 md:px-12 md:pt-32">

        {/* Back to collection */}
        <Link
          href="/#collection"
          className="mb-10 inline-flex items-center gap-2 text-sm text-[#8a7867] transition-colors hover:text-[#352a22]"
        >
          <ArrowLeft size={16} />
          Back to collection
        </Link>

        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-20">

          {/* Product image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="group relative aspect-[4/5] overflow-hidden bg-[#eae3d8]"
          >
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </motion.div>

          {/* Product information */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="visible"
            className="flex flex-col py-2 lg:py-8"
          >

            <motion.p
              variants={item}
              className="mb-4 text-xs uppercase tracking-[0.35em] text-[#9b826b]"
            >
              Velora — {product.family} Collection
            </motion.p>

            <motion.h1
              variants={item}
              className="font-serif text-4xl leading-tight md:text-6xl"
            >
              {product.name}
            </motion.h1>

            <motion.p
              variants={item}
              className="mt-3 text-sm tracking-wide text-[#8a7867]"
            >
              {product.concentration} · {product.category}
            </motion.p>

            <motion.p
              variants={item}
              className="mt-6 text-2xl"
            >
              ${product.price.toFixed(2)}
            </motion.p>

            <motion.div
              variants={item}
              className="my-7 h-px bg-[#dcd2c5]"
            />

            <motion.p
              variants={item}
              className="text-base leading-8 text-[#78695c]"
            >
              {product.description}
            </motion.p>

            {/* Fragrance notes */}
            <motion.div variants={item} className="mt-8">
              <h2 className="mb-4 text-xs uppercase tracking-[0.2em]">
                Fragrance Notes
              </h2>

              <div className="flex flex-wrap gap-3">
                {product.notes.map((note) => (
                  <span
                    key={note}
                    className="border border-[#d8ccbd] px-4 py-2 text-sm text-[#78695c]"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Bottle size */}
            <motion.div variants={item} className="mt-8">
              <h2 className="mb-4 text-xs uppercase tracking-[0.2em]">
                Bottle Size
              </h2>

              <span className="inline-block border border-[#352a22] px-6 py-3 text-sm">
                {product.size}
              </span>
            </motion.div>

            {/* Quantity selector */}
            <motion.div variants={item} className="mt-8">
              <h2 className="mb-4 text-xs uppercase tracking-[0.2em]">
                Quantity
              </h2>

              <div className="inline-flex items-center border border-[#d8ccbd]">

                <button
                  type="button"
                  onClick={decreaseQuantity}
                  disabled={quantity === 1}
                  aria-label="Decrease quantity"
                  className="cursor-pointer p-4 transition-colors hover:bg-[#eae3d8] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Minus size={16} />
                </button>

                <span className="w-10 text-center text-sm">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={increaseQuantity}
                  disabled={quantity === 10}
                  aria-label="Increase quantity"
                  className="cursor-pointer p-4 transition-colors hover:bg-[#eae3d8] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Plus size={16} />
                </button>

              </div>
            </motion.div>

            {/* Add to bag */}
            <motion.div variants={item} className="mt-8">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => addToCart(product, quantity)}
                className="flex w-full cursor-pointer items-center justify-center gap-3 bg-[#352a22] px-6 py-5 text-sm uppercase tracking-[0.15em] text-white transition-colors duration-300 hover:bg-[#594536]"
              >
                <ShoppingBag size={18} />
                Add to Bag — $
                {(product.price * quantity).toFixed(2)}
              </motion.button>
            </motion.div>

            <motion.p
              variants={item}
              className="mt-5 text-center text-xs tracking-wide text-[#9b826b]"
            >
              Crafted to leave a lasting impression.
            </motion.p>

          </motion.div>
        </div>
      </div>
    </main>
  );
}
