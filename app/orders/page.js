"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/authcontext";
import { getOrders } from "@/lib/api";

export default function OrdersPage() {
  const { user, logout } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }

    let active = true;

    setLoading(true);
    setError("");

    getOrders()
      .then((data) => {
        if (active) {
          setOrders(
            Array.isArray(data) ? data : data.orders
          );
        }
      })
      .catch((error) => {
        if (active) setError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  if (!user) {
    return (
      <main className="min-h-[70vh] bg-[#f8f5ef] px-6 py-24 text-center">
        <h1 className="font-serif text-4xl">
          Your Account
        </h1>

        <p className="mt-4 text-sm">
          Sign in to view your orders.
        </p>

        <Link
          href="/login"
          className="mt-8 inline-block bg-[#352a22] px-8 py-4 text-xs uppercase tracking-widest text-white"
        >
          Sign In
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f5ef] px-6 py-20 text-[#352a22]">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#9b826b]">
              Your Account
            </p>

            <h1 className="mt-4 font-serif text-5xl">
              Hello, {user.name}
            </h1>
          </div>

          <button
            onClick={logout}
            className="border border-[#352a22] px-5 py-3 text-xs uppercase tracking-widest"
          >
            Sign Out
          </button>
        </div>

        <h2 className="mb-6 mt-16 font-serif text-3xl">
          Order History
        </h2>

        {loading && <p>Loading orders...</p>}

        {error && (
          <p className="text-red-700">{error}</p>
        )}

        {!loading && !error && orders.length === 0 && (
          <p className="text-sm text-[#8a7867]">
            You haven't placed any orders yet.
          </p>
        )}

        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="border border-[#d8ccbd] bg-[#eee7dd] p-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-2xl">
                  VEL-{order.id}
                </h3>

                <span className="border border-[#9b826b] px-4 py-2 text-xs uppercase">
                  {order.status}
                </span>
              </div>

              <p className="mt-4 text-xs text-[#8a7867]">
                {new Date(
                  order.createdAt
                ).toLocaleDateString()}
              </p>

              <p className="mt-4 text-xl">
                ${Number(order.total).toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}