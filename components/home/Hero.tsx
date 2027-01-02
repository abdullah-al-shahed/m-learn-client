"use client";

import Link from "next/link";
import { useState } from "react";
import { BookOpen, GraduationCap, Trophy } from "lucide-react";
import { cldThumb } from "@/lib/cloudinary";
import { safeHref, safeImgSrc } from "@/lib/safeUrl";
import type { LinkItem, SiteSettings } from "@/lib/types";
import { text } from "@/lib/text";

type HeroProps = {
  settings: SiteSettings;
};

function HeroCtaLink({ cta, className }: { cta: LinkItem; className: string }) {
  const href = safeHref(cta.href, "");
  if (!href) return null;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(href)) {
    const isHttp = /^https?:\/\//i.test(href);
    return (
      <a
        href={href}
        target={isHttp ? "_blank" : undefined}
        rel={isHttp ? "noopener noreferrer" : undefined}
        className={className}
      >
        {cta.label}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {cta.label}
    </Link>
  );
}

export default function Hero({ settings }: HeroProps) {
  const [failedHeroUrl, setFailedHeroUrl] = useState("");
  const [failedPhotoUrl, setFailedPhotoUrl] = useState("");
  const heroImageUrl = safeImgSrc(settings.heroImageUrl);
  const photoUrl = safeImgSrc(settings.teacher.photoUrl);
  const showHeroImage = heroImageUrl.length > 0 && failedHeroUrl !== heroImageUrl;
  const hasPhoto = photoUrl.length > 0 && failedPhotoUrl !== photoUrl;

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
            <HeroCtaLink
              cta={settings.heroPrimaryCta}
              className="btn btn-accent px-7"
            />
            <HeroCtaLink
              cta={settings.heroSecondaryCta}
              className="btn border border-white/40 text-white hover:bg-white/10"
            />
          </div>
        </div>

        <div className="relative animate-fade-up lg:justify-self-end">
          {showHeroImage ? (
            <div className="relative mx-auto w-full max-w-lg">
              <div className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-linear-to-br from-accent-400/35 via-brand-600/30 to-brand-900/30 blur-2xl" />
              <div className="pointer-events-none absolute inset-4 rounded-full bg-white/10 blur-xl" />
              <div className="relative flex aspect-[4/3] items-center justify-center rounded-[2rem] border border-white/20 bg-white/10 p-3 shadow-2xl backdrop-blur-sm">
                {/* eslint-disable-next-line @next/next/no-img-element -- admin-configured external hero image URL; next/image needs remote domain config. */}
                <img
                  src={cldThumb(heroImageUrl, 1000)}
                  alt={settings.siteName}
                  width={640}
                  height={480}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="max-h-[320px] w-full object-contain"
                  onError={() => setFailedHeroUrl(heroImageUrl)}
                />
              </div>
            </div>
          ) : hasPhoto ? (
            <div className="relative mx-auto max-w-md">
              <div className="absolute -right-4 -top-4 h-full w-full rounded-[2rem] bg-accent-400/20" />
              <div className="absolute -bottom-4 -left-4 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] border-4 border-white/20 shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element -- admin-configured external teacher photo URL. */}
                <img
                  src={cldThumb(photoUrl, 800)}
                  alt={settings.teacher.name || settings.siteName}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/5] w-full object-cover"
                  onError={() => setFailedPhotoUrl(photoUrl)}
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
