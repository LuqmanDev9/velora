"use client";

import {
  useState,
  useCallback,
  useEffect,
  Suspense,
} from "react";

import { useSearchParams } from "next/navigation";

import Hero from "@/components/hero";
import Categories from "@/components/categories";
import Products from "@/components/products";
import ScentFinder from "@/components/scentfinder";
import Philosophy from "@/components/philosophy";
import Newsletter from "@/components/newsletter";
import FilterDrawer from "@/components/filterdrawer";

import { useProducts } from "@/context/productcontext";

const validCategories = [
  "All Perfumes",
  "Men's",
  "Women's",
  "Unisex",
];

function HomeContent() {
  const searchParams = useSearchParams();
  const category = searchParams.get("category");

  const {
    products,
    loading,
    error,
    maxPrice,
    refreshProducts,
  } = useProducts();

  const defaultFilters = {
    families: [],
    notes: [],
    maxPrice,
    sort: "featured",
  };

  const [active, setActive] = useState(
    validCategories.includes(category)
      ? category
      : "All Perfumes"
  );

  const [filters, setFilters] = useState(defaultFilters);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    setActive(
      validCategories.includes(category)
        ? category
        : "All Perfumes"
    );

    setFilters({
      families: [],
      notes: [],
      maxPrice,
      sort: "featured",
    });
  }, [category, maxPrice]);

  function handleCategoryChange(nextCategory) {
    setActive(nextCategory);

    const url = new URL(window.location.href);

    url.searchParams.set("category", nextCategory);

    window.history.replaceState(null, "", url);
  }

  const closeFilters = useCallback(() => {
    setIsFilterOpen(false);
  }, []);

  function resetFilters() {
    setFilters(defaultFilters);
  }

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      active === "All Perfumes" ||
      product.category === active;

    const matchesFamily =
      filters.families.length === 0 ||
      filters.families.includes(product.family);

    const matchesPrice =
      product.price <= filters.maxPrice;

    const matchesNotes =
      filters.notes.length === 0 ||
      filters.notes.some((note) =>
        product.notes.includes(note)
      );

    return (
      matchesCategory &&
      matchesFamily &&
      matchesPrice &&
      matchesNotes
    );
  });

  const sortedProducts = [...filteredProducts];

  if (filters.sort === "price-low") {
    sortedProducts.sort((a, b) => a.price - b.price);
  }

  if (filters.sort === "price-high") {
    sortedProducts.sort((a, b) => b.price - a.price);
  }

  if (filters.sort === "name") {
    sortedProducts.sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  const filterCount =
    filters.families.length +
    filters.notes.length +
    (filters.maxPrice < maxPrice ? 1 : 0) +
    (filters.sort !== "featured" ? 1 : 0);

  return (
    <main>
      <Hero />

      <Categories
        active={active}
        setActive={handleCategoryChange}
        onOpenFilters={() => setIsFilterOpen(true)}
        filterCount={filterCount}
      />

      {loading ? (
        <div className="py-24 text-center text-sm tracking-widest text-neutral-500">
          Discovering fragrances...
        </div>
      ) : error ? (
        <div className="py-24 text-center">
          <p className="text-sm text-red-700">{error}</p>

          <button
            onClick={refreshProducts}
            className="mt-5 border px-6 py-3 text-xs uppercase"
          >
            Try Again
          </button>
        </div>
      ) : (
        <Products
          active={active}
          filteredProducts={sortedProducts}
          resetFilters={resetFilters}
        />
      )}

      <div id="scent-finder" className="scroll-mt-24">
        <ScentFinder />
      </div>

      <div id="philosophy" className="scroll-mt-24">
        <Philosophy />
      </div>

      <div id="newsletter" className="scroll-mt-24">
        <Newsletter />
      </div>

      <FilterDrawer
        isOpen={isFilterOpen}
        onClose={closeFilters}
        filters={filters}
        setFilters={setFilters}
        resultCount={sortedProducts.length}
        resetFilters={resetFilters}
      />
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <HomeContent />
    </Suspense>
  );
}