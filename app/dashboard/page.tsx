"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import Spinner from "@/components/Spinner";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();

  // Not signed in? Send to the sign-in page
  useEffect(() => {
    if (!loading && !user) router.replace("/sign-in");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-brand-900">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="text-3xl font-bold">Welcome, {user.name}</h1>
      <p className="mt-2 text-muted">
        Signed in as {user.role} ({user.email})
      </p>
      <button
        className="btn btn-outline mt-8"
        onClick={() => {
          signOut();
          router.replace("/");
        }}
      >
        Sign out
      </button>
    </main>
  );
}