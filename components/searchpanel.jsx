
"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X, ArrowUpRight } from "lucide-react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";
import { useProducts } from "@/context/productcontext";

const popularSearches = [
  "Amber",
  "Oud",
  "Floral",
  "Vanilla",
  "Unisex",
];

export default function SearchPanel({ isOpen, onClose }) {
  const { products } = useProducts();
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const searchTerm = query.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {
    const searchableText = [
      product.name,
      product.category,
      product.family,
      ...product.notes,
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(searchTerm);
  });

  // Automatically focus the search input
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  // Close search with Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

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
            className="fixed inset-x-0 bottom-0 top-16 z-40 bg-black/30 backdrop-blur-[2px]"
          />

          {/* Search panel */}
          <motion.section
            role="dialog"
            aria-label="Search fragrances"
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : -20,
            }}
            animate={{ opacity: 1, y: 0 }}
            exit={{
              opacity: 0,
              y: reduceMotion ? 0 : -20,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.4,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed inset-x-0 top-16 z-[55] max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-neutral-200 bg-[#faf8f4] shadow-lg"
          >

            <div className="relative mx-auto max-w-3xl px-6 py-10 md:px-10 md:py-12">

              {/* Close button */}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="absolute right-5 top-5 cursor-pointer transition-opacity hover:opacity-50"
              >
                <X size={22} strokeWidth={1.5} />
              </button>

              {/* Heading */}
              <p className="mb-3 text-center text-[10px] uppercase tracking-[0.35em] text-neutral-500">
                The Velora Collection
              </p>

              <h2 className="text-center font-serif text-3xl md:text-4xl">
                Discover your fragrance
              </h2>

              {/* Search input */}
              <div className="mt-8 flex items-center gap-4 border-b border-neutral-400 pb-3">

                <Search
                  size={21}
                  strokeWidth={1.5}
                  className="shrink-0 text-neutral-500"
                />

                <input
                  ref={inputRef}
                  type="search"
                  aria-label="Search fragrances"
                  value={query}
                  onChange={(event) =>
                    setQuery(event.target.value)
                  }
                  placeholder="Search fragrances, notes, families..."
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400 [&::-webkit-search-cancel-button]:hidden"
                />

                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    className="cursor-pointer text-xs text-neutral-500 hover:text-black"
                  >
                    Clear
                  </button>
                )}

              </div>

              {/* Popular searches */}
              <div className="mt-6">
                <p className="mb-3 text-xs text-neutral-500">
                  Popular searches
                </p>

                <div className="flex flex-wrap gap-2">
                  {popularSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="cursor-pointer border border-neutral-300 px-4 py-2 text-xs transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              {/* Results */}
              <div className="mt-8">

                <p
                  aria-live="polite"
                  className="mb-4 text-xs uppercase tracking-[0.15em] text-neutral-500"
                >
                  {searchTerm
                    ? `${filteredProducts.length} fragrances found`
                    : "Explore our collection"}
                </p>

                {filteredProducts.length > 0 ? (
                  <div className="grid gap-x-8 md:grid-cols-2">

                    {filteredProducts.map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/${product.id}`}
                        onClick={onClose}
                        className="group flex items-center gap-4 border-b border-neutral-200 py-4"
                      >

                        <div className="relative h-24 w-18 shrink-0 overflow-hidden bg-[#f1eee6]">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="72px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-serif text-lg">
                            {product.name}
                          </h3>

                          <p className="mt-1 text-xs text-neutral-500">
                            {product.family} · {product.category}
                          </p>

                          <p className="mt-2 text-sm">
                            ${product.price}
                          </p>
                        </div>

                        <ArrowUpRight
                          size={17}
                          strokeWidth={1.5}
                          className="shrink-0 text-neutral-400 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-black"
                        />

                      </Link>
                    ))}

                  </div>
                ) : (
                  <div className="py-12 text-center">

                    <Search
                      size={32}
                      strokeWidth={1}
                      className="mx-auto mb-4 text-neutral-400"
                    />

                    <h3 className="font-serif text-2xl">
                      No fragrances found
                    </h3>

                    <p className="mt-3 text-sm text-neutral-500">
                      Try a different fragrance name or scent note.
                    </p>

                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="mt-5 cursor-pointer text-xs underline underline-offset-4"
                    >
                      View all fragrances
                    </button>

                  </div>
                )}

              </div>

            </div>

          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}
