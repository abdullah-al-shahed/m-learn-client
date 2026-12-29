"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  ClipboardList,
  Ellipsis,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Library,
  LogOut,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import Spinner from "@/components/Spinner";

const primaryItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/exams", label: "Exams", icon: ClipboardList },
  { href: "/admin/students", label: "Students", icon: Users },
];

const moreItems = [
  { href: "/admin/content", label: "Content", icon: FileText },
  { href: "/admin/resources", label: "Resources", icon: Library },
];

const allItems = [...primaryItems, ...moreItems];

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);

  // Only signed-in admins may stay here
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/sign-in");
    else if (user.role !== "admin") router.replace("/dashboard");
  }, [loading, user, router]);

  useEffect(() => {
    if (!moreOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMoreOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [moreOpen]);

  if (loading || !user || user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center text-brand-900">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
  const moreActive = moreItems.some((item) => isActive(item.href));

  function handleSignOut() {
    signOut();
    router.replace("/");
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Sidebar: large screens */}
      <aside className="hidden border-r border-line bg-white lg:flex lg:flex-col lg:p-5">
        <Link
          href="/"
          className="flex items-center gap-2 font-display text-lg font-semibold text-brand-900"
        >
          <GraduationCap size={24} className="text-brand-600" />
          Academy Admin
        </Link>

        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {allItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive(href)
                  ? "bg-brand-900 text-white shadow-sm"
                  : "text-muted hover:bg-brand-50 hover:text-brand-900"
              }`}
            >
              <Icon size={20} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-line pt-4">
          <p className="truncate text-sm font-medium text-ink">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
          <button onClick={handleSignOut} className="btn btn-outline mt-3 w-full">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col pb-20 lg:pb-0">
        {/* Top bar: phones */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white/80 px-4 backdrop-blur lg:hidden">
          <span className="font-display font-semibold text-brand-900">
            Academy Admin
          </span>
          <button
            onClick={handleSignOut}
            aria-label="Sign out"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-muted transition hover:bg-brand-50"
          >
            <LogOut size={20} />
          </button>
        </header>

        <main className="flex-1 px-5 py-8 lg:px-10">
          <div className="mx-auto max-w-5xl animate-fade-up">{children}</div>
        </main>
      </div>

      {/* Mobile "More" sheet */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="More admin pages"
            className="animate-fade-up absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-line bg-white p-5 pb-8 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-ink">More</p>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1 text-muted transition hover:bg-brand-50"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-1">
              {moreItems.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMoreOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive(href)
                      ? "bg-brand-900 text-white"
                      : "text-muted hover:bg-brand-50 hover:text-brand-900"
                  }`}
                >
                  <Icon size={20} />
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom tab bar: phones */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white/90 backdrop-blur lg:hidden">
        {primaryItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition ${
              isActive(href) ? "text-brand-900" : "text-muted"
            }`}
          >
            <Icon size={22} />
            {label}
          </Link>
        ))}
        <button
          type="button"
          onClick={() => setMoreOpen((value) => !value)}
          aria-label="More admin pages"
          aria-expanded={moreOpen}
          className={`flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition ${
            moreActive || moreOpen ? "text-brand-900" : "text-muted"
          }`}
        >
          <Ellipsis size={22} />
          More
        </button>
      </nav>
    </div>
  );
}