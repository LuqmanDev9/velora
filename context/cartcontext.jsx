"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import * as api from "@/lib/api";
import { useAuth } from "@/context/authcontext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();

  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState("");

  const busy = useRef(false);
  const currentUser = useRef(user);
  currentUser.current = user;

  const openCart = useCallback(() => {
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsCartOpen(false);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart([]);
      return;
    }

    const data = await api.getCart();

    const items = Array.isArray(data)
      ? data
      : data.items || data.cart;

    const normalized = items.map((item) => ({
      ...api.normalizeProduct(item.product || item),
      id: Number(
        item.productId || item.product?.id || item.id
      ),
      quantity: Number(item.quantity),
    }));

    if (currentUser.current === user) {
      setCart(normalized);
    }
  }, [user]);

  useEffect(() => {
    setCart([]);
    setIsLoaded(false);
    setError("");

    refreshCart()
      .catch((error) => setError(error.message))
      .finally(() => setIsLoaded(true));
  }, [refreshCart]);

  async function mutate(action) {
    if (!user) {
      window.alert("Please sign in to use your bag.");
      return;
    }

    if (busy.current) return;

    busy.current = true;
    setError("");

    try {
      await action();
      await refreshCart();
    } catch (error) {
      setError(error.message);
      window.alert(error.message);
    } finally {
      busy.current = false;
    }
  }

  async function addToCart(product, quantity = 1) {
    if (!user) {
      window.alert("Please sign in before adding products.");
      return;
    }

    await mutate(() =>
      api.addToCart(product.id, quantity)
    );

    openCart();
  }

  function removeFromCart(id) {
    return mutate(() => api.removeFromCart(id));
  }

  function increaseQuantity(id) {
    const item = cart.find((item) => item.id === id);

    if (!item || item.quantity >= 10) return;

    return mutate(() =>
      api.updateCart(id, item.quantity + 1)
    );
  }

  function decreaseQuantity(id) {
    const item = cart.find((item) => item.id === id);

    if (!item || item.quantity <= 1) return;

    return mutate(() =>
      api.updateCart(id, item.quantity - 1)
    );
  }

  function clearCart() {
    return mutate(() => api.clearCart());
  }

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        subtotal,
        isLoaded,
        isCartOpen,
        error,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}