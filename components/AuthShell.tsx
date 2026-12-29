"use client";

import Link from "next/link";
import SiteLogo from "@/components/SiteLogo";
import { useSiteSettings } from "@/lib/useSiteSettings";

type AuthShellProps = {
  title: string;
  subtitle: string;
  footer: React.ReactNode;
  children: React.ReactNode;
};

export default function AuthShell({
  title,
  subtitle,
  footer,
  children,
}: AuthShellProps) {
  const settings = useSiteSettings();
  const siteName = settings.siteName;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel: only on large screens */}
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-brand-900 via-brand-800 to-brand-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-accent-400/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-brand-100/20 blur-3xl" />

        <Link
          href="/"
          className="relative font-display text-xl font-semibold"
          aria-label={siteName}
        >
          <SiteLogo
            name={siteName}
            logoUrl={settings.logoUrl}
            iconClassName="text-accent-400"
            imageClassName="h-10 w-auto"
            textClassName="truncate"
            priority
          />
        </Link>

        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight">
            {settings.authBrand.headline}
          </h2>
          <p className="mt-4 max-w-md text-blue-100">
            {settings.authBrand.body}
          </p>
        </div>

        <p className="relative text-sm text-blue-200">{siteName}</p>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md animate-fade-up">
          <Link
            href="/"
            className="mb-8 font-display font-semibold text-brand-900 lg:hidden"
            aria-label={siteName}
          >
            <SiteLogo
              name={siteName}
              logoUrl={settings.logoUrl}
              iconClassName="text-brand-600"
              imageClassName="h-9 w-auto"
              textClassName="truncate"
              priority
            />
          </Link>

          <h1 className="text-3xl font-bold text-ink">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>

          <div className="mt-8">{children}</div>

          <p className="mt-6 text-center text-sm text-muted">{footer}</p>
        </div>
      </main>
    </div>
  );
}
