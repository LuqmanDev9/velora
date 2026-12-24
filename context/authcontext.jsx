"use client";

import {
  createContext,
  useContext,
  useState,
} from "react";

import * as api from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  async function login(email, password) {
    const data = await api.login(email, password);

    api.setToken(data.token);

    try {
      const profile = data.user
        ? data.user
        : await api.getCurrentUser();

      setUser(profile.user || profile);
    } catch (error) {
      api.setToken(null);
      throw error;
    }

    return data;
  }

  async function register(name, email, password) {
    await api.register(name, email, password);
    return login(email, password);
  }

  function logout() {
    api.setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}