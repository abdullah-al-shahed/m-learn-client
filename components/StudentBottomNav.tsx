"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, BookOpen, ClipboardCheck, Home, UserRound } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/api";
import type { StudentSummary } from "@/lib/types";
import { studentText } from "@/lib/text";

const items = [
  { href: "/dashboard", label: studentText.nav.home, icon: Home, match: (p: string) => p === "/dashboard" },
  { href: "/courses", label: studentText.nav.courses, icon: BookOpen, match: (p: string) => p === "/courses" || (p.startsWith("/courses/") && !p.endsWith("/learn")) },
  { href: "/exams", label: studentText.nav.exams, icon: ClipboardCheck, match: (p: string) => p === "/exams" },
  { href: "/notices", label: studentText.nav.notices, icon: Bell, match: (p: string) => p === "/notices" },
  { href: "/profile", label: studentText.nav.profile, icon: UserRound, match: (p: string) => p === "/profile" },
];

function shouldShow(pathname: string): boolean {
  if (pathname === "/dashboard") return true;
  if (pathname === "/dashboard/results") return true;
  if (pathname === "/courses") return true;
  if (pathname.startsWith("/courses/") && pathname.endsWith("/learn")) return false;
  if (/^\/courses\/[^/]+$/.test(pathname)) return true;
  if (pathname === "/exams") return true;
  if (pathname.startsWith("/exams/")) return false; // exam taking/detail
  if (/^\/results\/[^/]+$/.test(pathname)) return true;
  if (pathname === "/notices") return true;
  if (pathname === "/profile") return true;
  if (pathname === "/guide") return true;
  return false;
}

export default function StudentBottomNav() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [newNotices, setNewNotices] = useState(0);

  const visible = !loading && !!user && user.role === "student" && shouldShow(pathname);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    api<StudentSummary>("/api/student/summary")
      .then((data) => {
        if (!cancelled) setNewNotices(data.newNotices || 0);
      })
      .catch(() => {
        // badge is non-critical
      });
    return () => {
      cancelled = true;
    };
  }, [visible, pathname]);

  if (!visible) return null;

  return (
    <nav
      aria-label="Student navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 px-2 pb-1 pt-2">
        {items.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          const showBadge = item.href === "/notices" && newNotices > 0;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-medium transition ${
                active ? "text-brand-900" : "text-muted hover:text-brand-900"
              }`}
            >
              <span className="relative">
                <Icon size={22} className={active ? "text-brand-700" : ""} />
                {showBadge && (
                  <span className="absolute -right-2 -top-1.5 flex min-w-[18px] items-center justify-center rounded-full bg-danger px-1 py-0.5 text-[10px] font-bold leading-none text-white">
                    {newNotices > 9 ? "9+" : newNotices}
                  </span>
                )}
              </span>
              <span className={active ? "font-semibold" : ""}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
