"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { homeFor } from "@/lib/routes";

export default function HeroActions() {
  const { user, loading } = useAuth();

  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
      <a href="#courses" className="btn btn-accent">
        Browse courses
      </a>
      {!loading && user ? (
        <Link
          href={homeFor(user.role)}
          className="btn border border-white/40 text-white hover:bg-white/10"
        >
          Go to dashboard
        </Link>
      ) : (
        <Link
          href="/sign-up"
          className="btn border border-white/40 text-white hover:bg-white/10"
        >
          Create free account
        </Link>
      )}
    </div>
  );
}