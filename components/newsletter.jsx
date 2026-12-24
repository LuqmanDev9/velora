import { ArrowUpRight } from "lucide-react";
import FadeIn from "@/components/fadein";

export default function Newsletter() {
  return (
    <section className="bg-[#f3eee7] px-6 py-16 md:py-20 text-center">

      <FadeIn y={15}>
        <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-500">
          The inner circle
        </p>
      </FadeIn>

      <FadeIn delay={0.15}>
        <h2 className="mt-5 font-serif text-3xl md:text-5xl">
          Good things come to those
          <br />
          who <span className="italic">linger.</span>
        </h2>
      </FadeIn>

      <FadeIn delay={0.3} y={20}>
        <p className="mt-5 text-sm text-neutral-600">
          Be the first to discover new fragrances and exclusive releases.
        </p>
      </FadeIn>

      <FadeIn delay={0.45} y={15}>

        <div className="mx-auto mt-8 flex max-w-md">

          <input
            type="email"
            aria-label="Email address"
            placeholder="Your email address"
            className="w-full min-w-0 border-b border-neutral-800 bg-transparent px-3 py-4 text-sm outline-none"
          />

          <button
            type="button"
            className="flex items-center gap-3 bg-[#29251f] px-5 text-[10px] uppercase tracking-widest text-white hover:bg-neutral-700 transition-colors"
          >
            Subscribe
            <ArrowUpRight size={15} />
          </button>

        </div>

      </FadeIn>

    </section>
  );
}