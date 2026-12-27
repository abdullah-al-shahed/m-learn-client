"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  BookOpen,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import Spinner from "@/components/Spinner";

const items = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/exams", label: "Exams", icon: ClipboardList },
  { href: "/admin/students", label: "Students", icon: Users },
];

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();

  // Only signed-in admins may stay here
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/sign-in");
    else if (user.role !== "admin") router.replace("/dashboard");
  }, [loading, user, router]);

  if (loading || !user || user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center text-brand-900">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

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
          {items.map(({ href, label, icon: Icon }) => (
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

      {/* Bottom tab bar: phones */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white/90 backdrop-blur lg:hidden">
        {items.map(({ href, label, icon: Icon }) => (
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
      </nav>
    </div>
  );
}