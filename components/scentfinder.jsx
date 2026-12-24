import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import FadeIn from "@/components/fadein";

export default function ScentFinder() {
  return (
    <section className="mt-20 w-full grid md:grid-cols-2 bg-[#eee7dd]">

      <div className="relative w-full h-[350px] md:h-[500px] overflow-hidden">

        <FadeIn
          y={20}
          duration={1.2}
          className="relative h-full w-full"
        >
          <Image
            src="/images/scent-finder-v2.webp"
            alt="Discover your signature fragrance"
            fill
            unoptimized
            className="object-cover object-center"
          />
        </FadeIn>

      </div>

      <div className="flex flex-col items-center justify-center px-8 py-16 md:px-16 text-center">

        <FadeIn delay={0.1} y={15}>
          <p className="text-[10px] uppercase tracking-[0.3em]">
            The scent finder
          </p>
        </FadeIn>

        <FadeIn delay={0.25}>
          <h2 className="mt-5 font-serif text-4xl md:text-5xl lg:text-6xl leading-tight">
            Find what feels
            <br />
            <span className="italic">like you.</span>
          </h2>
        </FadeIn>

        <FadeIn delay={0.4} y={20}>
          <p className="mt-6 max-w-sm text-sm text-neutral-600 leading-relaxed">
            A fragrance as individual as you are.
            Discover yours in a few simple questions.
          </p>
        </FadeIn>

        <FadeIn delay={0.55} y={15}>
          <Link
            href="/quiz"
            className="mt-8 inline-flex items-center gap-5 bg-[#29251f] px-7 py-4 text-xs uppercase tracking-widest text-white hover:bg-neutral-700 transition-colors"
          >
            Find my scent
            <ArrowUpRight size={17} />
          </Link>
        </FadeIn>

      </div>

    </section>
  );
}