"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Truck,
  Gift,
  Wallet,
  LockKeyhole,
  UserRound,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import { useCart } from "@/context/cartcontext";
import { useAuth } from "@/context/authcontext";
import { useProducts } from "@/context/productcontext";
import { checkout as placeOrder } from "@/lib/api";

const initialForm = {
  email: "",
  firstName: "",
  lastName: "",
  address: "",
  apartment: "",
  city: "",
  postalCode: "",
  country: "",
  phone: "",
};

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = true,
  autoComplete,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-xs text-[#78695c]"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        autoComplete={autoComplete}
        className="w-full border border-[#d8ccbd] bg-transparent px-4 py-4 text-sm outline-none transition-colors focus:border-[#352a22]"
      />
    </div>
  );
}

export default function Checkout() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const { user } = useAuth();
  const { refreshProducts } = useProducts();

  const {
    cart,
    cartCount,
    subtotal,
    isLoaded,
    error: cartError,
    refreshCart,
    closeCart,
  } = useCart();

  const [form, setForm] = useState({
    ...initialForm,
    email: user?.email || "",
  });

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  const submittingRef = useRef(false);

  const shipping = 0;
  const total = subtotal + shipping;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit the order to the Express backend
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current || !cart.length) {
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }

    setError("");

    const requiredFields = [
      "email",
      "firstName",
      "lastName",
      "address",
      "city",
      "country",
      "phone",
    ];

    const hasEmptyFields = requiredFields.some(
      (field) => !form[field].trim()
    );

    if (hasEmptyFields) {
      setError(
        "Please complete all required fields."
      );
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      // Combine shipping information
      const fullAddress = [
        `${form.firstName} ${form.lastName}`,
        form.address,
        form.apartment,
        form.city,
        form.postalCode,
        form.country,
      ]
        .map((value) => value.trim())
        .filter(Boolean)
        .join(", ");

      // Create the order in Neon
      const response = await placeOrder(
        fullAddress,
        form.phone.trim()
      );

      const savedOrder =
        response.order || response;

      // Prepare confirmation information
      const order = {
        orderNumber: `VEL-${savedOrder.id}`,

        items: cart.map((product) => ({
          productId: product.id,
          name: product.name,
          price: Number(product.price),
          quantity: Number(product.quantity),
          image: product.image,
        })),

        subtotal,
        shipping: 0,
        total: Number(savedOrder.total),
        paymentMethod: "Cash on delivery",
        status: savedOrder.status || "pending",

        createdAt:
          savedOrder.createdAt ||
          new Date().toISOString(),
      };

      // Store confirmation for the success page
      try {
        sessionStorage.setItem(
          "velora-last-order",
          JSON.stringify(order)
        );
      } catch (storageError) {
        console.error(
          "Could not save order confirmation:",
          storageError
        );
      }

      closeCart();

      // Refresh cart and product stock
      await Promise.allSettled([
        refreshCart(),
        refreshProducts(),
      ]);

      // Navigate to confirmation
      router.replace("/order-success");
    } catch (error) {
      console.error("Order failed:", error);

      setError(
        error.message ||
          "Unable to place your order. Please try again."
      );

      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  // Require authentication
  if (!user) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#f8f5ef] px-6 text-center text-[#352a22]">
        <UserRound
          size={48}
          strokeWidth={0.8}
          className="mb-6 text-[#9b826b]"
        />

        <h1 className="font-serif text-4xl">
          Welcome to Velora.
        </h1>

        <p className="mt-4 text-sm text-[#8a7867]">
          Please sign in to complete your order.
        </p>

        <Link
          href="/login"
          className="mt-8 bg-[#352a22] px-8 py-4 text-xs uppercase tracking-widest text-white"
        >
          Sign In
        </Link>

        <Link
          href="/register"
          className="mt-5 text-xs underline underline-offset-4"
        >
          Create an account
        </Link>
      </main>
    );
  }

  // Wait for the database cart
  if (!isLoaded) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#f8f5ef]">
        <p className="text-xs uppercase tracking-widest text-[#8a7867]">
          Preparing your checkout...
        </p>
      </main>
    );
  }

  // Cart loading error
  if (cartError && !cart.length && !isSubmitting) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#f8f5ef] px-6 text-center text-[#352a22]">
        <h1 className="font-serif text-4xl">
          Unable to load your bag.
        </h1>

        <p className="mt-4 text-sm text-red-700">
          {cartError}
        </p>

        <Link
          href="/"
          className="mt-8 bg-[#352a22] px-8 py-4 text-xs uppercase tracking-widest text-white"
        >
          Return to Collection
        </Link>
      </main>
    );
  }

  // Empty shopping bag
  if (cart.length === 0 && !isSubmitting) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#f8f5ef] px-6 text-center text-[#352a22]">
        <ShoppingBag
          size={48}
          strokeWidth={0.8}
          className="mb-6 text-[#9b826b]"
        />

        <h1 className="font-serif text-4xl">
          Your bag is empty.
        </h1>

        <p className="mt-4 text-sm text-[#8a7867]">
          Discover a fragrance that feels uniquely
          yours.
        </p>

        <Link
          href="/#collection"
          className="mt-8 bg-[#352a22] px-8 py-4 text-xs uppercase tracking-widest text-white"
        >
          Explore Collection
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f5ef] text-[#352a22]">
      <motion.div
        initial={{
          opacity: 0,
          y: reduceMotion ? 0 : 20,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.7,
        }}
        className="mx-auto max-w-7xl px-6 py-12 md:px-12 md:py-20"
      >
        <Link
          href="/#collection"
          className="inline-flex items-center gap-2 text-xs text-[#8a7867] hover:text-[#352a22]"
        >
          <ArrowLeft size={15} />
          Continue Shopping
        </Link>

        {/* Page heading */}
        <div className="mb-12 mt-10">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#9b826b]">
            The final touch
          </p>

          <h1 className="mt-4 font-serif text-5xl md:text-6xl">
            Checkout
          </h1>

          <p className="mt-4 text-sm text-[#8a7867]">
            Your signature fragrance is one step
            closer.
          </p>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">

          {/* Checkout form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-10"
          >
            {/* Contact information */}
            <section>
              <h2 className="mb-6 font-serif text-2xl">
                Contact Information
              </h2>

              <Field
                label="Email address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </section>

            <div className="h-px bg-[#d8ccbd]" />

            {/* Shipping address */}
            <section>
              <h2 className="mb-6 font-serif text-2xl">
                Shipping Address
              </h2>

              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <Field
                    label="First name"
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    autoComplete="given-name"
                  />

                  <Field
                    label="Last name"
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    autoComplete="family-name"
                  />
                </div>

                <Field
                  label="Street address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  autoComplete="address-line1"
                />

                <Field
                  label="Apartment, suite, etc. (optional)"
                  name="apartment"
                  value={form.apartment}
                  onChange={handleChange}
                  required={false}
                  autoComplete="address-line2"
                />

                <div className="grid grid-cols-2 gap-4">
                  <Field
                    label="City"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    autoComplete="address-level2"
                  />

                  <Field
                    label="Postal code (optional)"
                    name="postalCode"
                    value={form.postalCode}
                    onChange={handleChange}
                    required={false}
                    autoComplete="postal-code"
                  />
                </div>

                <Field
                  label="Country"
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  autoComplete="country-name"
                />

                <Field
                  label="Phone number"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                />
              </div>
            </section>

            <div className="h-px bg-[#d8ccbd]" />

            {/* Payment method */}
            <section>
              <h2 className="mb-6 font-serif text-2xl">
                Payment Method
              </h2>

              <div className="flex items-start gap-4 border border-[#352a22] bg-[#eee7dd] p-5">
                <Wallet
                  size={22}
                  strokeWidth={1.3}
                />

                <div className="flex-1">
                  <p className="text-sm">
                    Cash on Delivery
                  </p>

                  <p className="mt-2 text-xs leading-relaxed text-[#78695c]">
                    Your order will be recorded in
                    our system. No online payment
                    is required. This store is
                    currently in testing.
                  </p>
                </div>

                <span className="mt-1 h-3 w-3 rounded-full bg-[#352a22]" />
              </div>
            </section>

            {/* Error message */}
            {error && (
              <p
                role="alert"
                className="border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {/* Submit order */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full cursor-pointer items-center justify-center gap-3 bg-[#352a22] py-5 text-xs uppercase tracking-widest text-white transition-colors hover:bg-[#594536] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting
                ? "Placing your order..."
                : `Place Order — $${total.toFixed(2)}`}

              <ArrowRight size={17} />
            </button>

            <p className="flex items-center justify-center gap-2 text-xs text-[#8a7867]">
              <LockKeyhole size={13} />
              No online payment collected
            </p>
          </form>

          {/* Order summary */}
          <aside className="bg-[#eee7dd] p-6 md:p-8 lg:sticky lg:top-24">
            <h2 className="font-serif text-3xl">
              Order Summary
            </h2>

            <p className="mt-2 text-xs text-[#8a7867]">
              {cartCount}{" "}
              {cartCount === 1 ? "item" : "items"}{" "}
              in your bag
            </p>

            {/* Cart products */}
            <div className="mt-8 max-h-[420px] space-y-6 overflow-y-auto">
              {cart.map((product) => (
                <div
                  key={product.id}
                  className="flex gap-4 border-b border-[#d8ccbd] pb-6"
                >
                  <div className="relative h-28 w-20 shrink-0 bg-[#e2d9cd]">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />

                    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#352a22] px-1 text-[10px] text-white">
                      {product.quantity}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-center">
                    <h3 className="font-serif text-xl">
                      {product.name}
                    </h3>

                    <p className="mt-1 text-xs text-[#8a7867]">
                      {[
                        product.size,
                        product.concentration,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>

                    <p className="mt-3 text-sm">
                      $
                      {(
                        product.price *
                        product.quantity
                      ).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Price breakdown */}
            <div className="mt-8 space-y-4 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>
                  ${subtotal.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Shipping</span>

                <span className="text-[#78695c]">
                  Complimentary
                </span>
              </div>
            </div>

            <div className="my-6 h-px bg-[#d8ccbd]" />

            <div className="flex items-center justify-between">
              <span className="font-serif text-2xl">
                Total
              </span>

              <span className="font-serif text-3xl">
                ${total.toFixed(2)}
              </span>
            </div>

            <div className="mt-2 text-right text-xs text-[#8a7867]">
              USD
            </div>

            <div className="my-8 h-px bg-[#d8ccbd]" />

            {/* Additional information */}
            <div className="space-y-5 text-xs text-[#78695c]">
              <div className="flex items-center gap-3">
                <Truck
                  size={20}
                  strokeWidth={1.2}
                />

                Complimentary delivery
              </div>

              <div className="flex items-center gap-3">
                <Gift
                  size={20}
                  strokeWidth={1.2}
                />

                Signature Velora packaging
              </div>
            </div>
          </aside>
        </div>
      </motion.div>
    </main>
  );
}