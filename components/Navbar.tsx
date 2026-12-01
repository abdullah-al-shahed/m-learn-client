"use client";

import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { homeFor } from "@/lib/routes";

export default function Navbar() {
  const { user, loading } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link
          href="/"
          className="flex items-center gap-2 font-display text-lg font-semibold text-brand-900"
        >
          <GraduationCap size={26} className="text-brand-600" />
          <span className="hidden sm:inline">Mamun&apos;s Learning Academy</span>
          <span className="sm:hidden">Mamun&apos;s Academy</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-muted md:flex">
          <a href="#courses" className="transition hover:text-brand-900">
            Courses
          </a>
          <a href="#why" className="transition hover:text-brand-900">
            Why us
          </a>
        </nav>

        <div className="flex items-center gap-2">
          {loading ? (
            <div className="h-11 w-24 animate-pulse rounded-xl bg-slate-200" />
          ) : user ? (
            <Link href={homeFor(user.role)} className="btn btn-primary">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/sign-in" className="btn btn-outline">
                Sign in
              </Link>
              <Link href="/sign-up" className="btn btn-accent hidden sm:inline-flex">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}