
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ShoppingBag,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";
import { getRecommendations } from "@/lib/recommendations";
import { useCart } from "@/context/cartcontext";

const questions = [
  {
    key: "category",
    title: "Who are you shopping for?",
    subtitle: "Let's begin with something simple.",
    options: [
      "Men's",
      "Women's",
      "Unisex",
      "Anyone",
    ],
  },
  {
    key: "family",
    title: "Which scents draw you in?",
    subtitle: "Choose the fragrance family that speaks to you.",
    options: [
      "Woody",
      "Floral",
      "Fresh",
      "Amber",
    ],
  },
  {
    key: "mood",
    title: "How do you want to feel?",
    subtitle: "A fragrance can be an expression of your personality.",
    options: [
      "Warm & Sophisticated",
      "Soft & Romantic",
      "Fresh & Energetic",
      "Bold & Mysterious",
    ],
  },
  {
    key: "occasion",
    title: "When will you wear it?",
    subtitle: "Find a fragrance for the moments that matter.",
    options: [
      "Everyday",
      "Special occasions",
      "Evening",
      "Any occasion",
    ],
  },
  {
    key: "budget",
    title: "What is your preferred budget?",
    subtitle: "Find something beautiful within your range.",
    options: [
      "Under $150",
      "$150 – $170",
      "Above $170",
      "Any budget",
    ],
  },
];

export default function ScentQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [direction, setDirection] = useState(1);

  const reduceMotion = useReducedMotion();
  const { addToCart } = useCart();

  const question = questions[step];

  const progress = finished
    ? 100
    : ((step + 1) / questions.length) * 100;

  const recommendations = finished
    ? getRecommendations(answers)
    : [];

  const bestMatch = recommendations[0];
  const alternatives = recommendations.slice(1, 3);

  const selectAnswer = (option) => {
    setAnswers((prev) => ({
      ...prev,
      [question.key]: option,
    }));
  };

  const nextQuestion = () => {
    if (!answers[question.key]) return;

    setDirection(1);

    if (step === questions.length - 1) {
      setFinished(true);
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      setStep((prev) => prev + 1);
    }
  };

  const previousQuestion = () => {
    if (step === 0) return;

    setDirection(-1);
    setStep((prev) => prev - 1);
  };

  const restartQuiz = () => {
    setDirection(1);
    setAnswers({});
    setStep(0);
    setFinished(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const questionVariants = {
    enter: (direction) => ({
      opacity: 0,
      x: reduceMotion ? 0 : direction * 30,
      filter: reduceMotion ? "blur(0px)" : "blur(4px)",
    }),
    center: {
      opacity: 1,
      x: 0,
      filter: "blur(0px)",
    },
    exit: (direction) => ({
      opacity: 0,
      x: reduceMotion ? 0 : direction * -30,
      filter: reduceMotion ? "blur(0px)" : "blur(4px)",
    }),
  };

  return (
    <main className="min-h-screen bg-[#f8f5ef] text-[#352a22]">

      <div className="mx-auto max-w-6xl px-6 py-12 md:px-12 md:py-20">

        {/* Back link */}
        <Link
          href="/#scent-finder"
          className="mb-10 inline-flex items-center gap-2 text-xs text-[#8a7867] transition-colors hover:text-[#352a22]"
        >
          <ArrowLeft size={15} />
          Back to Velora
        </Link>

        {!finished ? (
          <div className="grid items-stretch gap-12 lg:grid-cols-2 lg:gap-20">

            {/* Left image */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduceMotion ? 0 : 1 }}
              className="relative hidden min-h-[650px] overflow-hidden lg:block"
            >
              <Image
                src="/images/scent-finder-v2.webp"
                alt="The Velora fragrance experience"
                fill
                priority
                sizes="50vw"
                className="object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

              <div className="absolute bottom-10 left-10 right-10 text-white">
                <p className="text-[10px] uppercase tracking-[0.3em]">
                  The art of fragrance
                </p>

                <h2 className="mt-4 font-serif text-4xl leading-tight">
                  Every scent tells
                  <br />
                  <span className="italic">a story.</span>
                </h2>
              </div>
            </motion.div>

            {/* Quiz content */}
            <div className="flex min-h-[600px] flex-col justify-center py-4">

              <p className="text-[10px] uppercase tracking-[0.3em] text-[#9b826b]">
                The Velora Scent Finder
              </p>

              {/* Progress */}
              <div className="mt-8">
                <div className="mb-3 flex justify-between text-xs text-[#8a7867]">
                  <span>
                    Question {step + 1} of {questions.length}
                  </span>

                  <span>{Math.round(progress)}%</span>
                </div>

                <div
                  role="progressbar"
                  aria-label="Quiz progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                  className="h-1 w-full overflow-hidden bg-[#e2d9cd]"
                >
                  <motion.div
                    initial={false}
                    animate={{ width: `${progress}%` }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.4,
                    }}
                    className="h-full bg-[#9b826b]"
                  />
                </div>
              </div>

              {/* Animated questions */}
              <div className="mt-10 overflow-hidden">
                <AnimatePresence
                  mode="wait"
                  custom={direction}
                >
                  <motion.div
                    key={question.key}
                    custom={direction}
                    variants={questionVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      duration: reduceMotion ? 0 : 0.35,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >

                    <h1 className="font-serif text-4xl leading-tight md:text-5xl">
                      {question.title}
                    </h1>

                    <p className="mt-4 text-sm leading-relaxed text-[#8a7867]">
                      {question.subtitle}
                    </p>

                    {/* Answer options */}
                    <div className="mt-8 space-y-3">
                      {question.options.map((option) => {
                        const selected =
                          answers[question.key] === option;

                        return (
                          <motion.button
                            key={option}
                            type="button"
                            whileTap={{
                              scale: reduceMotion ? 1 : 0.98,
                            }}
                            aria-pressed={selected}
                            onClick={() => selectAnswer(option)}
                            className={`flex w-full cursor-pointer items-center justify-between border px-5 py-5 text-left text-sm transition-colors duration-300 ${
                              selected
                                ? "border-[#352a22] bg-[#eae3d8]"
                                : "border-[#d8ccbd] hover:border-[#9b826b]"
                            }`}
                          >
                            {option}

                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                selected
                                  ? "border-[#352a22] bg-[#352a22] text-white"
                                  : "border-[#c9bcad]"
                              }`}
                            >
                              {selected && (
                                <Check size={12} />
                              )}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>

                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Navigation buttons */}
              <div className="mt-10 flex items-center justify-between gap-4">

                <button
                  type="button"
                  onClick={previousQuestion}
                  disabled={step === 0}
                  className="flex cursor-pointer items-center gap-2 text-xs text-[#8a7867] transition-colors hover:text-[#352a22] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ArrowLeft size={16} />
                  Back
                </button>

                <button
                  type="button"
                  onClick={nextQuestion}
                  disabled={!answers[question.key]}
                  className="flex cursor-pointer items-center justify-center gap-3 bg-[#352a22] px-6 py-4 text-xs uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#594536] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {step === questions.length - 1
                    ? "Reveal My Scent"
                    : "Continue"}

                  <ArrowRight size={16} />
                </button>

              </div>
            </div>
          </div>
        ) : (
          /* Recommendation results */
          <motion.div
            initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.8 }}
          >

            {/* Result heading */}
            <div className="mb-12 text-center">

              <Sparkles
                size={30}
                strokeWidth={1}
                className="mx-auto mb-5 text-[#9b826b]"
              />

              <p className="text-[10px] uppercase tracking-[0.3em] text-[#9b826b]">
                A fragrance uniquely yours
              </p>

              <h1 className="mt-4 font-serif text-4xl md:text-6xl">
                Meet your signature scent.
              </h1>

              <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#8a7867]">
                Based on your preferences, we've discovered
                a fragrance that reflects your individuality.
              </p>

            </div>

            {/* Best recommendation */}
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">

              <div className="relative aspect-[4/5] overflow-hidden bg-[#eae3d8]">

                <Image
                  src={bestMatch.image}
                  alt={bestMatch.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />

                <div className="absolute left-4 top-4 bg-[#faf8f4] px-4 py-3 text-xs uppercase tracking-widest">
                  Your Best Match
                </div>

              </div>

              <div>

                <p className="text-xs uppercase tracking-[0.25em] text-[#9b826b]">
                  {bestMatch.family} Collection
                </p>

                <h2 className="mt-4 font-serif text-4xl md:text-6xl">
                  {bestMatch.name}
                </h2>

                <p className="mt-3 text-sm text-[#8a7867]">
                  {bestMatch.concentration} · {bestMatch.size}
                </p>

                {/* Compatibility score */}
                <div className="mt-8">

                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs uppercase tracking-widest">
                      Preference Match
                    </span>

                    <span className="font-serif text-2xl">
                      {bestMatch.matchPercentage}%
                    </span>
                  </div>

                  <div className="h-1.5 overflow-hidden bg-[#e2d9cd]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${bestMatch.matchPercentage}%`,
                      }}
                      transition={{
                        duration: reduceMotion ? 0 : 1.2,
                        delay: reduceMotion ? 0 : 0.3,
                      }}
                      className="h-full bg-[#9b826b]"
                    />
                  </div>

                </div>

                <p className="mt-8 text-sm leading-8 text-[#78695c]">
                  {bestMatch.description}
                </p>

                {!bestMatch.matchesBudget && (
                  <p className="mt-4 text-xs text-[#8a7867]">
                    This fragrance is outside your preferred
                    price range.
                  </p>
                )}

                <div className="mt-6 flex flex-wrap gap-2">
                  {bestMatch.notes.map((note) => (
                    <span
                      key={note}
                      className="border border-[#d8ccbd] px-4 py-2 text-xs"
                    >
                      {note}
                    </span>
                  ))}
                </div>

                <p className="mt-8 font-serif text-3xl">
                  ${bestMatch.price.toFixed(2)}
                </p>

                {/* Shopping bag integration */}
                <button
                  type="button"
                  onClick={() => addToCart(bestMatch, 1)}
                  className="mt-6 flex w-full cursor-pointer items-center justify-center gap-3 bg-[#352a22] py-5 text-xs uppercase tracking-widest text-white transition-colors hover:bg-[#594536]"
                >
                  <ShoppingBag size={17} />
                  Add to Bag
                </button>

                <Link
                  href={`/products/${bestMatch.id}`}
                  className="mt-3 flex w-full items-center justify-center gap-3 border border-[#352a22] py-4 text-xs uppercase tracking-widest transition-colors hover:bg-[#eae3d8]"
                >
                  Discover Fragrance
                  <ArrowUpRight size={16} />
                </Link>

              </div>
            </div>

            {/* Alternative recommendations */}
            <section className="mt-24 border-t border-[#d8ccbd] pt-12">

              <div className="mb-8 text-center">
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#9b826b]">
                  Explore further
                </p>

                <h2 className="mt-3 font-serif text-3xl md:text-4xl">
                  You may also love
                </h2>
              </div>

              <div className="mx-auto grid max-w-2xl grid-cols-2 gap-5 md:gap-8">

                {alternatives.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.id}`}
                    className="group"
                  >

                    <div className="relative aspect-[3/4] overflow-hidden bg-[#eae3d8]">

                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 320px"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />

                      <span className="absolute left-3 top-3 bg-[#faf8f4] px-3 py-2 text-[10px]">
                        {product.matchPercentage}% Match
                      </span>

                    </div>

                    <h3 className="mt-4 font-serif text-xl">
                      {product.name}
                    </h3>

                    <p className="mt-1 text-sm text-[#8a7867]">
                      ${product.price}
                    </p>

                  </Link>
                ))}

              </div>
            </section>

            {/* Restart quiz */}
            <div className="mt-16 flex justify-center">

              <button
                type="button"
                onClick={restartQuiz}
                className="flex cursor-pointer items-center gap-3 border border-[#352a22] px-8 py-4 text-xs uppercase tracking-widest transition-colors hover:bg-[#eae3d8]"
              >
                <RotateCcw size={16} />
                Retake the Quiz
              </button>

            </div>

          </motion.div>
        )}

      </div>
    </main>
  );
}
