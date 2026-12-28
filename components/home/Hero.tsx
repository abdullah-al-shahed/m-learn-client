import Link from "next/link";
import { BookOpen, GraduationCap, Trophy } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { text } from "@/lib/text";

type HeroProps = {
  settings: SiteSettings;
};

export default function Hero({ settings }: HeroProps) {
  const hasPhoto = settings.teacher.photoUrl.trim().length > 0;

  return (
    <section className="relative overflow-hidden bg-linear-to-br from-brand-900 via-brand-800 to-brand-600">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent-400/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute right-1/3 top-1/2 h-40 w-40 rounded-full bg-accent-400/10 blur-2xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:py-20 lg:grid-cols-2 lg:gap-10 lg:py-24">
        <div className="animate-fade-up">
          <span className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium text-white backdrop-blur">
            {settings.heroBadge}
          </span>
          <h1 className="mt-6 font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            {settings.heroTitle}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-blue-100">
            {settings.heroSubtitle}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/sign-up" className="btn btn-accent px-7">
              {text.home.heroPrimary}
            </Link>
            <Link
              href="/#faq"
              className="btn border border-white/40 text-white hover:bg-white/10"
            >
              {text.home.heroSecondary}
            </Link>
          </div>
        </div>

        <div className="relative animate-fade-up lg:justify-self-end">
          {hasPhoto ? (
            <div className="relative mx-auto max-w-md">
              <div className="absolute -right-4 -top-4 h-full w-full rounded-[2rem] bg-accent-400/20" />
              <div className="absolute -bottom-4 -left-4 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] border-4 border-white/20 shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.teacher.photoUrl}
                  alt={settings.teacher.name || settings.siteName}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <div className="absolute -left-3 bottom-8 rounded-2xl bg-white px-4 py-3 shadow-lg sm:-left-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-900">
                    <GraduationCap size={20} />
                  </div>
                  <p className="text-sm font-semibold text-ink">
                    {settings.teacher.name}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative mx-auto aspect-square max-w-[28rem]">
              <div className="absolute inset-6 rounded-full bg-white/10 blur-sm" />
              <div className="absolute inset-10 rounded-full bg-linear-to-br from-accent-400/30 to-brand-600/40 ring-1 ring-white/20" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-white/15 text-white shadow-xl backdrop-blur sm:h-36 sm:w-36">
                  <GraduationCap size={64} />
                </div>
              </div>

              <div className="absolute left-0 top-10 rounded-2xl bg-white p-4 shadow-xl sm:left-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-900">
                    <BookOpen size={20} />
                  </div>
                  <p className="text-sm font-semibold text-ink">{text.nav.courses}</p>
                </div>
              </div>

              <div className="absolute bottom-10 right-0 rounded-2xl bg-white p-4 shadow-xl sm:right-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-accent-500">
                    <Trophy size={20} />
                  </div>
                  <p className="text-sm font-semibold text-ink">{text.nav.exams}</p>
                </div>
              </div>

              <div className="absolute right-4 top-4 h-4 w-4 rounded-full bg-accent-400" />
              <div className="absolute bottom-16 left-6 h-3 w-3 rounded-full bg-white/60" />
            </div>
          )}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-canvas to-transparent" />
    </section>
  );
}
