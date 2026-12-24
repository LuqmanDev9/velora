"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import { useProducts } from "@/context/productcontext";

const sortOptions = [
  { label: "Featured", value: "featured" },
  { label: "Price: Low to High", value: "price-low" },
  { label: "Price: High to Low", value: "price-high" },
  { label: "Name: A–Z", value: "name" },
];

export default function FilterDrawer({
  isOpen,
  onClose,
  filters,
  setFilters,
  resultCount,
  resetFilters,
}) {
  const reduceMotion = useReducedMotion();

  const { products, maxPrice } = useProducts();

  const families = [
    ...new Set(
      products.map((product) => product.family)
    ),
  ];

  const notes = [
    ...new Set(
      products.flatMap((product) => product.notes)
    ),
  ].sort();

  const toggleFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((item) => item !== value)
        : [...prev[key], value],
    }));
  };

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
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
            onClick={onClose}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
            }}
            className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px]"
          />

          {/* Filter drawer */}
          <motion.aside
            role="dialog"
            aria-label="Product filters"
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
                  The Velora Collection
                </p>

                <h2 className="font-serif text-3xl">
                  Refine your selection
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close filters"
                className="cursor-pointer transition-opacity hover:opacity-50"
              >
                <X size={24} strokeWidth={1.5} />
              </button>
            </div>

            {/* Scrollable filters */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6">

              {/* Sorting */}
              <section className="border-b border-neutral-200 py-6">
                <h3 className="mb-5 font-serif text-xl">
                  Sort by
                </h3>

                <div className="space-y-4">
                  {sortOptions.map((option) => (
                    <label
                      key={option.value}
                      className="flex cursor-pointer items-center gap-3 text-sm"
                    >
                      <input
                        type="radio"
                        name="product-sort"
                        value={option.value}
                        checked={
                          filters.sort === option.value
                        }
                        onChange={() =>
                          setFilters((prev) => ({
                            ...prev,
                            sort: option.value,
                          }))
                        }
                        className="h-4 w-4 accent-neutral-900"
                      />

                      {option.label}
                    </label>
                  ))}
                </div>
              </section>

              {/* Fragrance families */}
              <section className="border-b border-neutral-200 py-6">
                <h3 className="mb-5 font-serif text-xl">
                  Fragrance Family
                </h3>

                {families.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    No fragrance families available.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    {families.map((family) => (
                      <label
                        key={family}
                        className="flex cursor-pointer items-center gap-3 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={filters.families.includes(
                            family
                          )}
                          onChange={() =>
                            toggleFilter(
                              "families",
                              family
                            )
                          }
                          className="h-4 w-4 accent-neutral-900"
                        />

                        {family}
                      </label>
                    ))}
                  </div>
                )}
              </section>

              {/* Price range */}
              <section className="border-b border-neutral-200 py-6">
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="font-serif text-xl">
                    Maximum Price
                  </h3>

                  <span className="text-sm">
                    ${filters.maxPrice}
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={maxPrice}
                  step={1}
                  value={Math.min(
                    filters.maxPrice,
                    maxPrice
                  )}
                  disabled={maxPrice === 0}
                  aria-label="Maximum price"
                  onChange={(event) =>
                    setFilters((prev) => ({
                      ...prev,
                      maxPrice: Number(
                        event.target.value
                      ),
                    }))
                  }
                  className="w-full cursor-pointer accent-neutral-900"
                />

                <div className="mt-2 flex justify-between text-xs text-neutral-500">
                  <span>$0</span>
                  <span>${maxPrice}</span>
                </div>
              </section>

              {/* Fragrance notes */}
              <section className="py-6">
                <h3 className="mb-5 font-serif text-xl">
                  Fragrance Notes
                </h3>

                {notes.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    No fragrance notes available.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {notes.map((note) => (
                      <button
                        key={note}
                        type="button"
                        aria-pressed={filters.notes.includes(
                          note
                        )}
                        onClick={() =>
                          toggleFilter("notes", note)
                        }
                        className={`cursor-pointer border px-4 py-2 text-xs transition-colors duration-300 ${
                          filters.notes.includes(note)
                            ? "border-neutral-900 bg-neutral-900 text-white"
                            : "border-neutral-300 text-neutral-600 hover:border-neutral-900"
                        }`}
                      >
                        {note}
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Bottom buttons */}
            <div className="border-t border-neutral-200 px-6 py-6">
              <button
                type="button"
                onClick={onClose}
                className="w-full cursor-pointer bg-neutral-900 py-4 text-xs uppercase tracking-[0.15em] text-white transition-colors hover:bg-neutral-700"
              >
                Show {resultCount}{" "}
                {resultCount === 1
                  ? "Fragrance"
                  : "Fragrances"}
              </button>

              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 w-full cursor-pointer text-center text-xs underline underline-offset-4 hover:opacity-50"
              >
                Clear All Filters
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}