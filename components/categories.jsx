
"use client";

import { SlidersHorizontal } from "lucide-react";
import FadeIn from "@/components/fadein";

const categories = [
  "All Perfumes",
  "Men's",
  "Women's",
  "Unisex",
];

export default function Categories({
  active,
  setActive,
  onOpenFilters,
  filterCount,
}) {
  return (
    <section
      id="collection"
      className="mx-4 mt-10 border-b border-neutral-200 scroll-mt-24"
    >
      <div className="flex items-center justify-between gap-5">

        <div className="flex min-w-0 items-center gap-6 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-10">

          {categories.map((category, index) => (
            <FadeIn
              key={category}
              delay={index * 0.1}
              y={15}
              className="shrink-0"
            >
              <button
                type="button"
                onClick={() => setActive(category)}
                className={`cursor-pointer whitespace-nowrap pb-4 text-sm transition-colors border-b-2 ${
                  active === category
                    ? "border-black text-black"
                    : "border-transparent text-neutral-500 hover:text-black"
                }`}
              >
                {category}
              </button>
            </FadeIn>
          ))}

        </div>

        <FadeIn delay={0.4} y={15} className="shrink-0">
          <button
            type="button"
            onClick={onOpenFilters}
            aria-label="Open product filters"
            className="flex cursor-pointer items-center gap-2 pb-4 text-sm hover:opacity-50 transition-opacity"
          >
            <SlidersHorizontal size={17} strokeWidth={1.5} />

            <span className="hidden sm:block">
              Filters
            </span>

            {filterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-900 px-1 text-[10px] text-white">
                {filterCount}
              </span>
            )}

          </button>
        </FadeIn>

      </div>
    </section>
  );
}
