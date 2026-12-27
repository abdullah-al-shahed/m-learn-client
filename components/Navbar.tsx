"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { homeFor } from "@/lib/routes";

const LINKS = [
  { href: "/courses", label: "Courses" },
  { href: "/exams", label: "Exams" },
];

export default function Navbar() {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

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

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`transition hover:text-brand-900 ${
                isActive(link.href) ? "text-brand-900" : "text-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/#why" className="text-muted transition hover:text-brand-900">
            Why us
          </Link>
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

      {/* Phone: quick links under the header */}
      <nav className="flex border-t border-line md:hidden">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`flex-1 py-2.5 text-center text-sm font-medium transition ${
              isActive(link.href)
                ? "border-b-2 border-brand-600 text-brand-900"
                : "text-muted"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}