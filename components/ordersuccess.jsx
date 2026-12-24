
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  ArrowUpRight,
  ShoppingBag,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

export default function OrderSuccess() {
  const [order, setOrder] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const reduceMotion = useReducedMotion();

  useEffect(() => {
    try {
      const savedOrder = sessionStorage.getItem(
        "velora-last-order"
      );

      if (savedOrder) {
        setOrder(JSON.parse(savedOrder));
      }
    } catch (error) {
      console.error("Failed to load order:", error);
    } finally {
      setLoaded(true);
    }
  }, []);

  if (!loaded) {
    return (
      <main className="min-h-[60vh] bg-[#f8f5ef]" />
    );
  }

  if (!order) {
    return (
      <main className="flex min-h-[65vh] flex-col items-center justify-center bg-[#f8f5ef] px-6 text-center text-[#352a22]">

        <ShoppingBag
          size={40}
          strokeWidth={1}
          className="mb-6 text-[#9b826b]"
        />

        <h1 className="font-serif text-4xl">
          No recent order found.
        </h1>

        <Link
          href="/#collection"
          className="mt-8 bg-[#352a22] px-8 py-4 text-xs uppercase tracking-widest text-white"
        >
          Explore Collection
        </Link>

      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f5ef] px-6 py-16 text-[#352a22] md:py-24">

      <motion.div
        initial={{
          opacity: 0,
          y: reduceMotion ? 0 : 20,
        }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.8,
        }}
        className="mx-auto max-w-2xl"
      >

        {/* Confirmation heading */}
        <div className="text-center">

          <motion.div
            initial={{
              scale: reduceMotion ? 1 : 0.5,
              opacity: 0,
            }}
            animate={{
              scale: 1,
              opacity: 1,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
            }}
            className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full border border-[#9b826b] bg-[#eee7dd]"
          >
            <Check
              size={36}
              strokeWidth={1}
              className="text-[#78695c]"
            />
          </motion.div>

          <p className="text-[10px] uppercase tracking-[0.3em] text-[#9b826b]">
            Order Confirmed
          </p>

          <h1 className="mt-5 font-serif text-5xl leading-tight md:text-6xl">
            Thank you for
            <br />
            <span className="italic">choosing Velora.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-[#8a7867]">
            Your order has been placed successfully.
            Thank you for discovering the art of fragrance.
          </p>

        </div>

        {/* Order information */}
        <div className="mt-12 border border-[#d8ccbd] bg-[#eee7dd] p-6 md:p-8">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d8ccbd] pb-6">

            <div>
              <p className="text-xs text-[#8a7867]">
                Order Reference
              </p>

              <p className="mt-2 font-serif text-2xl">
                {order.orderNumber}
              </p>
            </div>

            <span className="border border-[#9b826b] px-4 py-2 text-[10px] uppercase tracking-widest">
              {order.status}
            </span>

          </div>

          <div className="mt-6 space-y-6">

            {order.items.map((product) => (
              <div
                key={product.productId}
                className="flex items-center gap-4"
              >

                <div className="relative h-24 w-20 shrink-0 bg-[#e2d9cd]">

                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />

                </div>

                <div className="flex-1">

                  <h2 className="font-serif text-xl">
                    {product.name}
                  </h2>

                  <p className="mt-2 text-xs text-[#8a7867]">
                    Quantity: {product.quantity}
                  </p>

                </div>

                <p className="text-sm">
                  ${(product.price * product.quantity).toFixed(2)}
                </p>

              </div>
            ))}

          </div>

          <div className="my-6 h-px bg-[#d8ccbd]" />

          <div className="flex justify-between text-sm">
            <span>Payment Method</span>
            <span>{order.paymentMethod}</span>
          </div>

          <div className="mt-4 flex justify-between text-sm">
            <span>Shipping</span>
            <span>Complimentary</span>
          </div>

          <div className="my-6 h-px bg-[#d8ccbd]" />

          <div className="flex items-center justify-between">

            <span className="font-serif text-2xl">
              Total
            </span>

            <span className="font-serif text-3xl">
              ${order.total.toFixed(2)}
            </span>

          </div>

        </div>

        <p className="mt-6 text-center text-xs leading-relaxed text-[#8a7867]">
          Your order has been recorded. No online payment
has been collected. This store is currently in testing.
        </p>

        <div className="mt-10 flex justify-center">

          <Link
            href="/#collection"
            className="inline-flex items-center gap-4 bg-[#352a22] px-8 py-5 text-xs uppercase tracking-widest text-white transition-colors hover:bg-[#594536]"
          >
            Continue Exploring
            <ArrowUpRight size={16} />
          </Link>

        </div>

      </motion.div>
    </main>
  );
}
