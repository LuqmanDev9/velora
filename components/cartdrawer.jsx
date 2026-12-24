
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  X,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ArrowRight,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useCart } from "@/context/cartcontext";

export default function CartDrawer() {
  const reduceMotion = useReducedMotion();
  const closeButtonRef = useRef(null);

  const {
    cart,
    cartCount,
    subtotal,
    isCartOpen,
    closeCart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
  } = useCart();

  // Prevent background scrolling and support Escape
  useEffect(() => {
    if (!isCartOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeCart();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [isCartOpen, closeCart]);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Background overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.3 }}
            onClick={closeCart}
            className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px]"
          />

          {/* Shopping bag drawer */}
          <motion.aside
            role="dialog"
            aria-label="Shopping bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              duration: reduceMotion ? 0 : 0.45,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed right-0 top-0 z-[70] flex h-dvh w-full max-w-md flex-col bg-[#faf8f4] text-neutral-900 shadow-2xl"
          >

            {/* Header */}
            <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-6">
              <div>
                <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-neutral-500">
                  Velora
                </p>

                <h2 className="font-serif text-3xl">
                  Your Bag ({cartCount})
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeCart}
                aria-label="Close shopping bag"
                className="cursor-pointer transition-opacity hover:opacity-50"
              >
                <X size={24} strokeWidth={1.5} />
              </button>
            </div>

            {/* Empty bag */}
            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">

                <ShoppingBag
                  size={48}
                  strokeWidth={0.8}
                  className="mb-6 text-neutral-400"
                />

                <h3 className="font-serif text-2xl">
                  Your bag is empty
                </h3>

                <p className="mt-3 max-w-xs text-sm leading-6 text-neutral-500">
                  Discover a fragrance that feels uniquely yours.
                </p>

                <button
                  type="button"
                  onClick={closeCart}
                  className="mt-8 cursor-pointer bg-neutral-900 px-8 py-4 text-xs uppercase tracking-[0.15em] text-white transition-colors hover:bg-neutral-700"
                >
                  Continue Shopping
                </button>

              </div>
            ) : (
              <>
                {/* Cart products */}
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6">

                  <AnimatePresence initial={false}>
                    {cart.map((product) => (
                      <motion.div
                        key={product.id}
                        layout={!reduceMotion}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: reduceMotion ? 0 : 0.25,
                        }}
                        className="flex gap-4 border-b border-neutral-200 py-6"
                      >

                        {/* Product image */}
                        <div className="relative h-32 w-24 shrink-0 overflow-hidden bg-[#f1eee6]">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        </div>

                        {/* Product details */}
                        <div className="flex min-w-0 flex-1 flex-col justify-between">

                          <div>
                            <h3 className="font-serif text-xl">
                              {product.name}
                            </h3>

                            <p className="mt-1 text-xs text-neutral-500">
                              {product.size} · {product.concentration}
                            </p>

                            <p className="mt-2 text-sm">
                              ${(product.price * product.quantity).toFixed(2)}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">

                            {/* Quantity controls */}
                            <div className="inline-flex items-center border border-neutral-300">

                              <button
                                type="button"
                                aria-label={`Decrease ${product.name} quantity`}
                                onClick={() =>
                                  decreaseQuantity(product.id)
                                }
                                disabled={product.quantity === 1}
                                className="cursor-pointer p-2 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <Minus size={14} strokeWidth={1.5} />
                              </button>

                              <span className="w-7 text-center text-xs">
                                {product.quantity}
                              </span>

                              <button
                                type="button"
                                aria-label={`Increase ${product.name} quantity`}
                                onClick={() =>
                                  increaseQuantity(product.id)
                                }
                                disabled={product.quantity === 10}
                                className="cursor-pointer p-2 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <Plus size={14} strokeWidth={1.5} />
                              </button>

                            </div>

                            {/* Remove product */}
                            <button
                              type="button"
                              onClick={() =>
                                removeFromCart(product.id)
                              }
                              aria-label={`Remove ${product.name}`}
                              className="cursor-pointer text-neutral-400 transition-colors hover:text-black"
                            >
                              <Trash2 size={16} strokeWidth={1.5} />
                            </button>

                          </div>
                        </div>

                      </motion.div>
                    ))}
                  </AnimatePresence>

                </div>

                {/* Bottom summary */}
                <div className="border-t border-neutral-200 bg-[#faf8f4] px-6 py-6">

                  <div className="flex items-center justify-between">
                    <span className="font-serif text-xl">
                      Subtotal
                    </span>

                    <span className="text-lg">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-neutral-500">
                    Shipping calculated at checkout.
                  </p>

                  <Link
  href="/checkout"
  onClick={closeCart}
  className="mt-6 flex w-full cursor-pointer items-center justify-center gap-3 bg-neutral-900 py-4 text-xs uppercase tracking-[0.15em] text-white transition-colors hover:bg-neutral-700"
>
  Proceed to Checkout
  <ArrowRight size={16} strokeWidth={1.5} />
</Link>

                  <button
                    type="button"
                    onClick={closeCart}
                    className="mt-5 w-full cursor-pointer text-center text-xs underline underline-offset-4 transition-opacity hover:opacity-50"
                  >
                    Continue Shopping
                  </button>

                </div>
              </>
            )}

          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
