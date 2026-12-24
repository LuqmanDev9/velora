"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuth } from "@/context/authcontext";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      await login(email, password);
      router.replace("/");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#f8f5ef] px-6 py-20 text-[#352a22]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <p className="text-center text-[10px] uppercase tracking-[0.35em] text-[#9b826b]">
          The Velora Experience
        </p>

        <h1 className="mt-5 text-center font-serif text-5xl">
          Welcome Back
        </h1>

        <p className="mt-4 text-center text-sm text-[#8a7867]">
          Rediscover your signature fragrance.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 space-y-6"
        >
          <div>
            <label className="mb-2 block text-xs">
              Email address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              className="w-full border border-[#d8ccbd] bg-transparent p-4 text-sm outline-none focus:border-[#352a22]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="w-full border border-[#d8ccbd] bg-transparent p-4 text-sm outline-none focus:border-[#352a22]"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            disabled={loading}
            className="w-full cursor-pointer bg-[#352a22] py-5 text-xs uppercase tracking-widest text-white hover:bg-[#594536] disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm">
          New to Velora?{" "}
          <Link
            href="/register"
            className="underline underline-offset-4"
          >
            Create an account
          </Link>
        </p>
      </motion.div>
    </main>
  );
}