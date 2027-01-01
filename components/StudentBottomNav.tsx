"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, BookOpen, ClipboardCheck, Home, UserRound } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { isStudentAreaPath } from "@/lib/studentRoutes";
import { useStudentSummary } from "@/lib/useStudentSummary";
import { commonText, studentText } from "@/lib/text";

const items = [
  { href: "/dashboard", label: studentText.nav.home, icon: Home, match: (p: string) => p === "/dashboard" },
  { href: "/courses", label: studentText.nav.courses, icon: BookOpen, match: (p: string) => p === "/courses" || (p.startsWith("/courses/") && !p.endsWith("/learn")) },
  { href: "/exams", label: studentText.nav.exams, icon: ClipboardCheck, match: (p: string) => p === "/exams" || p === "/written" },
  { href: "/notices", label: studentText.nav.notices, icon: Bell, match: (p: string) => p === "/notices" },
  { href: "/profile", label: studentText.nav.profile, icon: UserRound, match: (p: string) => p === "/profile" },
];



export default function StudentBottomNav() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const visible =
    !loading &&
    !!user &&
    user.role === "student" &&
    user.mustChangePassword !== true &&
    isStudentAreaPath(pathname);
  const summary = useStudentSummary(visible);
  const newNotices = summary?.newNotices ?? 0;

  if (!visible) return null;

  return (
    <nav
      aria-label={commonText.studentNavigation}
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
