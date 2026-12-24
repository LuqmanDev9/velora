"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuth } from "@/context/authcontext";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await register(
        form.name,
        form.email,
        form.password
      );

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
          Your Fragrance Journey
        </p>

        <h1 className="mt-5 text-center font-serif text-5xl">
          Join Velora
        </h1>

        <p className="mt-4 text-center text-sm text-[#8a7867]">
          A world of timeless fragrances awaits.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 space-y-6"
        >
          {[
            {
              name: "name",
              label: "Full name",
              type: "text",
              autoComplete: "name",
            },
            {
              name: "email",
              label: "Email address",
              type: "email",
              autoComplete: "email",
            },
            {
              name: "password",
              label: "Password",
              type: "password",
              autoComplete: "new-password",
            },
          ].map((field) => (
            <div key={field.name}>
              <label
                htmlFor={field.name}
                className="mb-2 block text-xs"
              >
                {field.label}
              </label>

              <input
                id={field.name}
                name={field.name}
                type={field.type}
                value={form[field.name]}
                onChange={handleChange}
                autoComplete={field.autoComplete}
                minLength={
                  field.name === "password" ? 8 : undefined
                }
                required
                className="w-full border border-[#d8ccbd] bg-transparent p-4 text-sm outline-none focus:border-[#352a22]"
              />
            </div>
          ))}

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            disabled={loading}
            className="w-full cursor-pointer bg-[#352a22] py-5 text-xs uppercase tracking-widest text-white hover:bg-[#594536] disabled:opacity-50"
          >
            {loading
              ? "Creating account..."
              : "Create Account"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm">
          Already a member?{" "}
          <Link
            href="/login"
            className="underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      </motion.div>
    </main>
  );
}