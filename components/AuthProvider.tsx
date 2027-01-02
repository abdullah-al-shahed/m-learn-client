"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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

// Pages that require a signed-in user (unlike /exams or /courses, which are public lists).
function isSignedInPath(pathname: string): boolean {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return true;
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) return true;
  if (pathname === "/profile" || pathname === "/change-password") return true;
  if (pathname === "/guide" || pathname === "/notices" || pathname === "/resources") {
    return true;
  }
  if (pathname.startsWith("/results/")) return true;
  if (pathname.startsWith("/exams/")) return true;
  if (pathname.startsWith("/courses/") && pathname.endsWith("/learn")) return true;
  return false;
}

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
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

  // If a mid-session API call returns 401 (e.g. account was deleted), clear auth state.
  // localStorage was already cleared by api.ts when it still held the rejected token;
  // do not wipe a newer token another tab may have written.
  useEffect(() => {
    function handleUnauthorized() {
      clearStudentSummaryCache();
      setUser(null);
    }
    window.addEventListener("mla:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("mla:unauthorized", handleUnauthorized);
    };
  }, []);

  // When another tab changes mla_token (signed out or signed in as someone else),
  // run the same reset as mla:unauthorized and leave pages that require sign-in.
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== "mla_token") return;
      clearStudentSummaryCache();
      setUser(null);
      if (isSignedInPath(window.location.pathname)) {
        router.replace("/sign-in");
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, [router]);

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