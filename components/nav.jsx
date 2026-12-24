"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import {
  Menu,
  Search,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useCart } from "@/context/cartcontext";
import SearchPanel from "@/components/searchpanel";
import MenuDrawer from "@/components/menudrawer";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authcontext";

export default function Nav() {
  const router = useRouter();
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();

  const { cartCount, openCart, isCartOpen } = useCart();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const closeSearch = useCallback(() => {
    setIsSearchOpen(false);
  }, []);

  const reveal = {
    hidden: {
      opacity: 0,
      y: reduceMotion ? 0 : -12,
      filter: reduceMotion ? "blur(0px)" : "blur(3px)",
    },
    visible: (delay = 0) => ({
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: reduceMotion ? 0 : 0.7,
        delay: reduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      },
    }),
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-white text-neutral-900 border-b border-neutral-100">
        <nav className="grid grid-cols-3 items-center h-16 px-5 md:px-8">

          {/* Left */}
          <div className="flex items-center gap-6">
            <motion.button
              variants={reveal}
              initial="hidden"
              animate="visible"
              custom={0.15}
              onClick={() => {
                closeSearch();
                setIsMenuOpen(true);
              }}
              aria-label="Open menu"
              aria-expanded={isMenuOpen}
              className="cursor-pointer hover:opacity-50 transition-opacity"
            >
              <Menu size={20} strokeWidth={1.5} />
            </motion.button>

            <motion.button
              variants={reveal}
              initial="hidden"
              animate="visible"
              custom={0.25}
              onClick={() => {
                closeMenu();
                setIsSearchOpen((prev) => !prev);
              }}
              aria-label="Search"
              aria-expanded={isSearchOpen}
              className="flex items-center gap-2 cursor-pointer hover:opacity-50 transition-opacity"
            >
              <Search size={17} strokeWidth={1.5} />

              <span className="hidden sm:block text-xs">
                Search
              </span>
            </motion.button>
          </div>

          {/* Logo */}
          <motion.div
            variants={reveal}
            initial="hidden"
            animate="visible"
            custom={0}
            className="justify-self-center"
          >
            <Link
              href="/"
              onClick={() => {
                closeSearch();
                closeMenu();
              }}
              className="font-serif text-3xl tracking-[0.15em]"
            >
              VELORA
            </Link>
          </motion.div>

          {/* Right */}
          <div className="flex items-center justify-end gap-5">
            <motion.button
              variants={reveal}
              initial="hidden"
              animate="visible"
              custom={0.35}
              onClick={() => {
                closeSearch();
                closeMenu();
                openCart();
              }}
              aria-label={`Shopping bag, ${cartCount} items`}
              aria-expanded={isCartOpen}
              className="relative cursor-pointer hover:opacity-50 transition-opacity"
            >
              <ShoppingBag size={20} strokeWidth={1.5} />

              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-neutral-900 px-1 text-[9px] text-white">
                  {cartCount}
                </span>
              )}
            </motion.button>

            <motion.button
              variants={reveal}
              initial="hidden"
              animate="visible"
              custom={0.45}
              aria-label="Account"
              onClick={() => {
                closeSearch();
                closeMenu();
                router.push(user ? "/orders" : "/login");
              }}
              className="cursor-pointer hover:opacity-50 transition-opacity"
            >
              <UserRound size={20} strokeWidth={1.5} />
            </motion.button>
          </div>

        </nav>
      </header>

      <SearchPanel
        isOpen={isSearchOpen && !isCartOpen && !isMenuOpen}
        onClose={closeSearch}
      />

      <MenuDrawer
        isOpen={isMenuOpen && !isCartOpen}
        onClose={closeMenu}
      />
    </>
  );
}