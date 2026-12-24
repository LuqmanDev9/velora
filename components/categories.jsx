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
      className="mx-4 mt-10 scroll-mt-24 border-b border-[#d8ccbd] md:mx-12"
    >
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 pb-4 md:gap-x-12">

        {/* Categories */}
        <div className="flex min-w-0 max-w-full items-center gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-10">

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
                aria-pressed={active === category}
                className={`cursor-pointer whitespace-nowrap border-b-2 py-3 text-sm transition-all duration-300 md:text-base ${
                  active === category
                    ? "border-[#352a22] text-[#352a22]"
                    : "border-transparent text-[#8a7867] hover:text-[#352a22]"
                }`}
              >
                {category}
              </button>
            </FadeIn>
          ))}

        </div>

        {/* Filter button */}
        <FadeIn
          delay={0.4}
          y={15}
          className="shrink-0"
        >
          <button
            type="button"
            onClick={onOpenFilters}
            aria-label="Open product filters and sorting"
            className="group flex min-h-12 cursor-pointer items-center justify-center gap-3 border border-[#8a7867] bg-[#f8f5ef] px-6 py-3 text-sm font-medium text-[#352a22] transition-all duration-300 hover:border-[#352a22] hover:bg-[#352a22] hover:text-white"
          >
            <SlidersHorizontal
              size={19}
              strokeWidth={1.5}
              className="transition-transform duration-300 group-hover:rotate-6"
            />

            <span className="whitespace-nowrap">
              Filter & Sort
            </span>

            {filterCount > 0 && (
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#352a22] px-1.5 text-xs text-white transition-colors group-hover:bg-[#f8f5ef] group-hover:text-[#352a22]">
                {filterCount}
              </span>
            )}
          </button>
        </FadeIn>

      </div>
    </section>
  );
}