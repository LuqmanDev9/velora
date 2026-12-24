
"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, SearchX } from "lucide-react";
import FadeIn from "@/components/fadein";
import { useCart } from "@/context/cartcontext";

export default function Products({
  active,
  filteredProducts,
  resetFilters,
}) {
  const { addToCart } = useCart();

  return (
    <section className="mx-4 mt-6">

      {filteredProducts.length === 0 ? (
        <FadeIn y={20}>
          <div className="flex flex-col items-center justify-center py-24 text-center">

            <SearchX
              size={40}
              strokeWidth={1}
              className="mb-6 text-neutral-400"
            />

            <h3 className="font-serif text-3xl">
              No fragrances found
            </h3>

            <p className="mt-3 text-sm text-neutral-500">
              Try adjusting your filters to discover more fragrances.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 cursor-pointer border border-neutral-900 px-6 py-3 text-xs uppercase tracking-widest transition-colors hover:bg-neutral-900 hover:text-white"
            >
              Clear Filters
            </button>

          </div>
        </FadeIn>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10">

          {filteredProducts.map((product, index) => (
            <FadeIn
              key={`${active}-${product.id}`}
              delay={index * 0.12}
              y={35}
            >
              <article className="group relative">

                <Link
                  href={`/products/${product.id}`}
                  className="block"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#f1eee6]">

                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                  </div>

                  <FadeIn delay={0.1} y={12}>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">

                      <h3 className="font-serif text-lg md:text-xl">
                        {product.name}
                      </h3>

                      <p className="text-sm text-neutral-600">
                        ${product.price}
                      </p>

                    </div>
                  </FadeIn>

                </Link>

                <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[3/4]">

                  <button
                    type="button"
                    onClick={() => addToCart(product, 1)}
                    aria-label={`Add ${product.name} to bag`}
                    className="pointer-events-auto absolute bottom-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white transition-all duration-300 hover:bg-black hover:text-white active:scale-90"
                  >
                    <Plus size={18} strokeWidth={1.5} />
                  </button>

                </div>

              </article>
            </FadeIn>
          ))}

        </div>
      )}

    </section>
  );
}
