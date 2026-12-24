import FadeIn from "@/components/fadein";

export default function Philosophy() {
  return (
    <section
      id="philosophy"
      className="relative overflow-hidden bg-[#211d19] px-6 py-12 md:py-16 text-center scroll-mt-16"
    >

      <div className="relative z-10">

        <FadeIn y={15}>
          <p className="text-[10px] uppercase tracking-[0.4em] text-[#b59a72]">
            The essence of Velora
          </p>
        </FadeIn>

        <h2 className="mt-4 font-serif text-3xl md:text-5xl lg:text-6xl leading-[1.15] text-[#eee4d6]">

          <FadeIn delay={0.15}>
            Some things are felt,
          </FadeIn>

          <FadeIn delay={0.3}>
            <span className="italic">
              not explained.
            </span>
          </FadeIn>

        </h2>

        <FadeIn delay={0.45} y={15}>
          <p className="mt-4 text-sm md:text-base tracking-wide text-[#b8afa3]">
            An invisible signature. An unforgettable presence.
          </p>
        </FadeIn>

        <FadeIn delay={0.55} y={10} duration={1.2}>

          <svg
            viewBox="0 0 800 120"
            className="mx-auto mt-5 w-full max-w-lg h-12"
            aria-hidden="true"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                d={`M 0 ${60 + i * 3}
                    C 200 ${-60 + i * 10},
                    280 ${160 - i * 5},
                    440 ${50 + i * 3}
                    S 680 ${-20 + i * 8},
                    800 ${60 + i * 3}`}
                fill="none"
                stroke="#b59a72"
                strokeWidth="0.7"
                opacity={0.15 + i * 0.035}
              />
            ))}
          </svg>

        </FadeIn>

        <FadeIn delay={0.7} y={10}>
          <p className="mt-4 font-serif text-lg tracking-[0.6em] text-[#d9c6aa]">
            VELORA
          </p>
        </FadeIn>

      </div>

    </section>
  );
}