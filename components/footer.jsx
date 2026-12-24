import Link from "next/link";
import { Camera, Mail } from "lucide-react";
import FadeIn from "@/components/fadein";

export default function Footer() {
  return (
    <footer className="px-6 md:px-16 pt-14 pb-6 bg-white">

      <div className="grid grid-cols-2 md:grid-cols-4 gap-10">

        <div className="col-span-2">

          <FadeIn y={15}>
            <Link
              href="/"
              className="font-serif text-4xl tracking-[0.2em]"
            >
              VELORA
            </Link>
          </FadeIn>

          <FadeIn delay={0.1} y={15}>
            <p className="mt-4 text-sm text-neutral-500">
              Fragrance beyond the ordinary.
            </p>
          </FadeIn>

          <FadeIn delay={0.2} y={10}>
            <div className="mt-6 flex gap-5">
              <Camera size={20} strokeWidth={1.5} />
              <Mail size={20} strokeWidth={1.5} />
            </div>
          </FadeIn>

        </div>

        <div className="flex flex-col gap-3 text-sm text-neutral-600">

          <FadeIn delay={0.1} y={12}>
            <h3 className="mb-2 text-xs uppercase tracking-widest text-black">
              Explore
            </h3>
          </FadeIn>

          <FadeIn delay={0.2} y={12}>
            <Link href="/#collection" className="hover:text-black transition-colors">
              Collection
            </Link>
          </FadeIn>

          <FadeIn delay={0.3} y={12}>
            <Link href="/quiz" className="hover:text-black transition-colors">
              Scent finder
            </Link>
          </FadeIn>

          <FadeIn delay={0.4} y={12}>
            <Link href="/#philosophy" className="hover:text-black transition-colors">
              Our philosophy
            </Link>
          </FadeIn>

        </div>

        <div className="flex flex-col gap-3 text-sm text-neutral-600">

          <FadeIn delay={0.2} y={12}>
            <h3 className="mb-2 text-xs uppercase tracking-widest text-black">
              Information
            </h3>
          </FadeIn>

          <FadeIn delay={0.3} y={12}>
            <span>Contact</span>
          </FadeIn>

          <FadeIn delay={0.4} y={12}>
            <span>Shipping & returns</span>
          </FadeIn>

          <FadeIn delay={0.5} y={12}>
            <span>Privacy policy</span>
          </FadeIn>

        </div>

      </div>

      <FadeIn delay={0.15} y={10}>
        <div className="mt-12 flex flex-wrap justify-between gap-4 border-t border-neutral-200 pt-6 text-xs text-neutral-500">
          <p>© 2026 VELORA</p>
          <p>Designed to be remembered.</p>
        </div>
      </FadeIn>

    </footer>
  );
}