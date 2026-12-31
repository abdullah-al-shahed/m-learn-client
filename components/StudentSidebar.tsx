"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  HelpCircle,
  LayoutDashboard,
  Library,
  LogOut,
  Sparkles,
  Trophy,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import SiteLogo from "@/components/SiteLogo";
import { useStudentSidebar } from "@/components/StudentSidebarContext";
import { useSiteSettings } from "@/lib/useSiteSettings";
import { useStudentSummary } from "@/lib/useStudentSummary";
import { sidebarText, studentText } from "@/lib/text";

type Item = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  active: (p: string) => boolean;
  badge?: number | null;
  badgeTone?: "red" | "brand";
  disabled?: boolean;
};

export default function StudentSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();
  const settings = useSiteSettings();
  const sidebar = useStudentSidebar();
  const visible = sidebar?.showSidebar ?? false;
  const collapsed = sidebar?.collapsed ?? false;
  const onToggleCollapsed = () => sidebar?.setCollapsed((value) => !value);
  const summary = useStudentSummary(visible);

  if (!visible) return null;

  const newNotices = summary?.newNotices ?? 0;
  const liveExams = summary?.liveExams ?? 0;

  const items: Item[] = [
    {
      href: "/dashboard",
      label: sidebarText.dashboard,
      icon: LayoutDashboard,
      active: (p) => p === "/dashboard",
    },
    {
      href: "/courses",
      label: studentText.tiles.courses.title,
      icon: BookOpen,
      active: (p) => p === "/courses" || (p.startsWith("/courses/") && !p.endsWith("/learn")),
    },
    {
      href: "/resources",
      label: studentText.tiles.resources.title,
      icon: Library,
      active: (p) => p === "/resources",
    },
    {
      href: "/exams",
      label: studentText.tiles.exams.title,
      icon: ClipboardCheck,
      active: (p) => p === "/exams",
      badge: liveExams > 0 ? liveExams : null,
      badgeTone: "brand",
    },
    {
      href: "/dashboard/results",
      label: studentText.tiles.results.title,
      icon: Trophy,
      active: (p) => p === "/dashboard/results" || /^\/results\/[^/]+$/.test(p),
    },
    {
      href: "/notices",
      label: studentText.tiles.notices.title,
      icon: Bell,
      active: (p) => p === "/notices",
      badge: newNotices > 0 ? newNotices : null,
      badgeTone: "red",
    },
    {
      href: "/guide",
      label: studentText.tiles.guide.title,
      icon: HelpCircle,
      active: (p) => p === "/guide",
    },
    {
      href: "/profile",
      label: studentText.tiles.profile.title,
      icon: UserRound,
      active: (p) => p === "/profile",
    },
  ];

  function handleLogout() {
    signOut();
    router.replace("/");
  }

  const widthClass = collapsed ? "md:w-[4.5rem]" : "md:w-64";

  return (
    <aside
      aria-label={sidebarText.menu}
      className={`hidden md:fixed md:inset-y-0 md:left-0 md:top-0 md:z-50 md:flex md:h-[100dvh] md:flex-col md:border-r md:border-line md:bg-white ${widthClass}`}
    >
      <Link
        href="/dashboard"
        title={collapsed ? settings.siteName : undefined}
        className={`flex h-16 shrink-0 items-center border-b border-line transition hover:bg-brand-50 ${
          collapsed ? "justify-center px-2" : "px-4"
        }`}
      >
        {collapsed ? (
          <SiteLogo
            name=""
            logoUrl={settings.logoUrl}
            iconClassName="shrink-0 text-brand-600"
            imageClassName="h-9 w-auto"
            priority
          />
        ) : (
          <span className="flex min-w-0 flex-col justify-center">
            <SiteLogo
              name={settings.siteName}
              logoUrl={settings.logoUrl}
              iconClassName="shrink-0 text-brand-600"
              imageClassName="h-9 w-auto"
              textClassName="truncate font-display text-sm font-semibold text-brand-900"
              priority
            />
            <span className="pl-[34px] text-[11px] leading-tight text-muted">
              {sidebarText.panel}
            </span>
          </span>
        )}
      </Link>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active = item.active(pathname);
            const badge = item.badge ?? 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-brand-900 text-white shadow-sm"
                    : "text-muted hover:bg-brand-50 hover:text-brand-900"
                } ${collapsed ? "justify-center px-0" : ""}`}
              >
                <span className="relative shrink-0">
                  <Icon size={20} />
                  {collapsed && badge > 0 && (
                    <span className={`absolute -right-2 -top-1.5 flex min-w-[18px] items-center justify-center rounded-full px-1 py-0.5 text-[10px] font-bold leading-none text-white ${item.badgeTone === "red" ? "bg-danger" : "bg-accent-500"}`}>
                      {badge > 9 ? "9+" : badge}
                    </span>
                  )}
                </span>
                {!collapsed && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
                {!collapsed && badge > 0 && (
                  <span className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${item.badgeTone === "red" ? "bg-red-100 text-danger" : "bg-accent-400/25 text-brand-900"}`}>
                    {badge > 9 ? "9+" : badge}
                  </span>
                )}
              </Link>
            );
          })}

          <div
            title={collapsed ? studentText.tiles.written.title : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 ${collapsed ? "justify-center px-0" : ""}`}
            aria-disabled="true"
          >
            <Sparkles size={20} className="shrink-0" />
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1 truncate">{studentText.tiles.written.title}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                  {studentText.soon}
                </span>
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="shrink-0 space-y-1 border-t border-line p-3">
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? sidebarText.logout : undefined}
          className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-red-50 hover:text-danger ${collapsed ? "justify-center px-0" : ""}`}
        >
          <LogOut size={20} className="shrink-0" />
          {!collapsed && <span>{sidebarText.logout}</span>}
        </button>
        <button
          type="button"
          onClick={onToggleCollapsed}
          title={collapsed ? sidebarText.expand : sidebarText.collapse}
          aria-label={collapsed ? sidebarText.expand : sidebarText.collapse}
          className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-brand-50 hover:text-brand-900 ${collapsed ? "justify-center px-0" : ""}`}
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          {!collapsed && <span>{sidebarText.collapse}</span>}
        </button>
      </div>
    </aside>
  );
}
