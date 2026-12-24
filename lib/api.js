const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

let authToken = null;

// Authentication token

export function setToken(token) {
  authToken = token || null;
}

export function getToken() {
  return authToken;
}

// API request handler

async function request(path, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.error ||
      data?.message ||
      `Request failed: ${response.status}`
    );
  }

  return data;
}

// Product normalization

export function normalizeProduct(product) {
  return {
    ...product,
    id: Number(product.id),
    price: Number(product.price),
    stock: Number(product.stock ?? 0),
    family: product.family || "Other",
    notes: Array.isArray(product.notes) ? product.notes : [],
    occasions: Array.isArray(product.occasions)
      ? product.occasions
      : [],
    size: product.size || "",
    concentration: product.concentration || "",
    mood: product.mood || "",
  };
}

// Products

export async function getProducts() {
  const data = await request("/products");

  const products = Array.isArray(data)
    ? data
    : data?.products || [];

  return products.map(normalizeProduct);
}

export async function getProduct(slug) {
  const data = await request(
    `/products/${encodeURIComponent(slug)}`
  );

  return normalizeProduct(data.product || data);
}

// Authentication

export function register(name, email, password) {
  const body =
    typeof name === "object"
      ? name
      : { name, email, password };

  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function login(email, password) {
  const body =
    typeof email === "object"
      ? email
      : { email, password };

  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function getCurrentUser() {
  return request("/auth/me");
}

// Cart

export function getCart() {
  return request("/cart");
}

export function addToCart(productId, quantity = 1) {
  return request("/cart", {
    method: "POST",
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCart(productId, quantity) {
  return request(`/cart/${productId}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}

export function removeFromCart(productId) {
  return request(`/cart/${productId}`, {
    method: "DELETE",
  });
}

export function clearCart() {
  return request("/cart", {
    method: "DELETE",
  });
}

// Orders

export function checkout(address, phone) {
  const body =
    typeof address === "object"
      ? address
      : { address, phone };

  return request("/orders", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function getOrders() {
  return request("/orders");
}

export function getOrder(id) {
  return request(`/orders/${id}`);
}

// Admin products

export function createProduct(product) {
  return request("/products", {
    method: "POST",
    body: JSON.stringify(product),
  });
}

export function updateProduct(slug, product) {
  return request(`/products/${encodeURIComponent(slug)}`, {
    method: "PATCH",
    body: JSON.stringify(product),
  });
}

export function deleteProduct(slug) {
  return request(`/products/${encodeURIComponent(slug)}`, {
    method: "DELETE",
  });
}

// Admin orders

export function getAdminOrders() {
  return request("/admin/orders");
}

export function updateOrderStatus(id, status) {
  return request(`/admin/orders/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function getAdminDashboard() {
  return request("/admin/dashboard");
}