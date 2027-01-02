"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api, ApiError, tokenStore } from "@/lib/api";
import { clearStudentSummaryCache } from "@/lib/useStudentSummary";
import type { SignUpData, User } from "@/lib/types";

type AuthContextValue = {
  user: User | null;
  loading: boolean; // true while we check the saved login on first load
  signIn: (identifier: string, password: string) => Promise<User>;
  signUp: (data: SignUpData) => Promise<User>;
  signOut: () => void;
  updateUser: (user: User) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // On first load: if a token is saved, ask the server who this is
  useEffect(() => {
    let cancelled = false;

    async function restore() {
      if (!tokenStore.get()) {
        setLoading(false);
        return;
      }
      try {
        const data = await api<{ user: User }>("/api/auth/me");
        if (!cancelled) setUser(data.user);
      } catch (error) {
        // Only a 401 means the token is bad. A network problem keeps it.
        if (error instanceof ApiError && error.status === 401) {
          tokenStore.clear();
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  // If a mid-session API call returns 401 (e.g. account was deleted), clear auth state
  useEffect(() => {
    function handleUnauthorized() {
      tokenStore.clear();
      clearStudentSummaryCache();
      setUser(null);
    }
    window.addEventListener("mla:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("mla:unauthorized", handleUnauthorized);
    };
  }, []);

  // Server can require a student to change a temporary password (403 MUST_CHANGE_PASSWORD).
  // Flip the local flag so StudentShell redirects to /change-password. No network call.
  useEffect(() => {
    function handleMustChangePassword() {
      setUser((prev) => {
        if (!prev || prev.mustChangePassword) return prev;
        return { ...prev, mustChangePassword: true };
      });
    }
    window.addEventListener("mla:must-change-password", handleMustChangePassword);
    return () => {
      window.removeEventListener("mla:must-change-password", handleMustChangePassword);
    };
  }, []);

  async function signIn(identifier: string, password: string) {
    const data = await api<{ token: string; user: User }>(
      "/api/auth/sign-in",
      { method: "POST", body: { identifier, password }, auth: false }
    );
    clearStudentSummaryCache();
    tokenStore.set(data.token);
    setUser(data.user);
    return data.user;
  }

  // Our server's sign-up does not return a token, so we sign in right after
  async function signUp(input: SignUpData) {
    await api("/api/auth/sign-up", {
      method: "POST",
      body: input,
      auth: false,
    });
    return signIn(input.email, input.password);
  }

  function signOut() {
    tokenStore.clear();
    clearStudentSummaryCache();
    setUser(null);
  }

  function updateUser(nextUser: User) {
    setUser(nextUser);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, signIn, signUp, signOut, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Use this in any client component: const { user, signOut } = useAuth();
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}