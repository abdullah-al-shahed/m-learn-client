"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import Avatar from "@/components/Avatar";
import SiteLogo from "@/components/SiteLogo";
import { useAuth } from "@/components/AuthProvider";
import { useStudentSidebar } from "@/components/StudentSidebarContext";
import { homeFor } from "@/lib/routes";
import { isStudentAreaPath } from "@/lib/studentRoutes";
import { studentText, text } from "@/lib/text";
import { useSiteSettings } from "@/lib/useSiteSettings";

const navLinks = [
  { href: "/", label: text.nav.home, kind: "route" as const },
  { href: "/courses", label: text.nav.courses, kind: "route" as const },
  { href: "/exams", label: text.nav.exams, kind: "route" as const },
  { href: "/#teacher", label: text.nav.teacher, kind: "section" as const },
  { href: "/#stories", label: text.nav.stories, kind: "section" as const },
  { href: "/#faq", label: text.nav.faq, kind: "section" as const },
  { href: "/#contact", label: text.nav.contact, kind: "section" as const },
];

function isRouteActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const { user, loading } = useAuth();
  const sidebar = useStudentSidebar();
  const pathname = usePathname();
  const settings = useSiteSettings();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  useEffect(() => {
    const timer = setTimeout(() => setOpen(false), 0);
    return () => clearTimeout(timer);
  }, [pathname]);

  const siteName = settings.siteName;
  const showMobileAvatar =
    !loading && !!user && user.role !== "admin" && !isStudentAreaPath(pathname);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-5">
        <Link
          href="/"
          className={`inline-flex min-w-0 flex-1 items-center overflow-hidden font-display text-lg font-semibold text-brand-900 ${
            sidebar?.showSidebar ? "md:hidden" : ""
          }`}
          aria-label={siteName}
        >
          <SiteLogo
            name={siteName}
            logoUrl={settings.logoUrl}
            iconClassName="shrink-0 text-brand-600"
            imageClassName="h-9 w-auto shrink-0"
            textClassName="min-w-0 flex-1 truncate max-[340px]:hidden"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-1.5 text-sm font-medium md:flex" aria-label={text.nav.menu}>
          {navLinks.map((link) => {
            const active = link.kind === "route" && isRouteActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-lg border-b-2 px-3 py-2 transition ${
                  active
                    ? "border-accent-400 bg-brand-50 font-semibold text-brand-800"
                    : "border-transparent text-muted hover:bg-brand-50/70 hover:text-brand-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-2 flex shrink-0 items-center gap-2 md:ml-0">
          <div className="hidden items-center gap-2 md:flex">
            {loading ? (
              <div className="h-11 w-24 animate-pulse rounded-xl bg-slate-200" />
            ) : user ? (
              user.role === "admin" ? (
                <Link href={homeFor(user.role)} className="btn btn-primary">
                  {text.nav.dashboard}
                </Link>
              ) : (
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3 transition hover:border-brand-200 hover:bg-brand-50"
                >
                  <Avatar name={user.name} avatar={user.avatar} photo={user.photo} size="sm" />
                  <span className="max-w-28 truncate text-sm font-semibold text-brand-900">
                    {user.name.split(" ")[0] || user.name}
                  </span>
                </Link>
              )
            ) : (
              <>
                <Link href="/sign-in" className="btn btn-outline">
                  {text.nav.signIn}
                </Link>
                <Link href="/sign-up" className="btn btn-accent">
                  {text.nav.join}
                </Link>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2 md:hidden">
            {showMobileAvatar && (
              <Link
                href="/profile"
                aria-label={studentText.profile.title}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
              >
                <Avatar name={user.name} avatar={user.avatar} photo={user.photo} size="sm" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={text.nav.menu}
              aria-expanded={open}
              aria-controls="mobile-nav"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-brand-900 transition hover:bg-brand-50 md:hidden"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label={text.nav.close}
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setOpen(false)}
          />
          <div
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label={text.nav.menu}
            className="absolute inset-y-0 right-0 flex w-[min(20rem,85vw)] flex-col bg-white shadow-2xl"
          >
            <div className="flex h-16 items-center justify-between border-b border-line px-5">
              <span className="font-display font-semibold text-brand-900">
                {text.nav.menu}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={text.nav.close}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-muted transition hover:bg-brand-50"
              >
                <X size={22} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-4 py-4">
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => {
                  const active =
                    link.kind === "route" && isRouteActive(pathname, link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`rounded-xl border-l-[3px] px-4 py-3 text-sm font-medium transition ${
                        active
                          ? "border-accent-400 bg-brand-50 font-semibold text-brand-800"
                          : "border-transparent text-muted hover:bg-brand-50 hover:text-brand-900"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            </nav>

            <div className="border-t border-line p-4">
              {loading ? (
                <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200" />
              ) : user ? (
                user.role === "admin" ? (
                  <Link
                    href={homeFor(user.role)}
                    onClick={() => setOpen(false)}
                    className="btn btn-primary w-full"
                  >
                    {text.nav.dashboard}
                  </Link>
                ) : (
                  <Link
                    href="/profile"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-xl border border-line bg-white px-3 py-3"
                  >
                    <Avatar name={user.name} avatar={user.avatar} photo={user.photo} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-brand-900">{user.name}</p>
                      <p className="text-xs text-muted">{studentText.profile.title}</p>
                    </div>
                  </Link>
                )
              ) : (
                <div className="grid gap-2">
                  <Link
                    href="/sign-in"
                    onClick={() => setOpen(false)}
                    className="btn btn-outline w-full"
                  >
                    {text.nav.signIn}
                  </Link>
                  <Link
                    href="/sign-up"
                    onClick={() => setOpen(false)}
                    className="btn btn-accent w-full"
                  >
                    {text.nav.join}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
