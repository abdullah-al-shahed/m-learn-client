import type { Faq, Notice, Review, SiteSettings } from "@/lib/types";
import { DEFAULT_SETTINGS } from "@/lib/siteDefaults";

export type HomeContent = {
  settings: SiteSettings;
  reviews: Review[];
  faqs: Faq[];
  notices: Notice[];
};

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function mergeSettings(value: unknown): SiteSettings {
  const raw = isRecord(value) ? value : {};
  const teacher = isRecord(raw.teacher) ? raw.teacher : {};
  const contact = isRecord(raw.contact) ? raw.contact : {};
  const social = isRecord(raw.social) ? raw.social : {};
  const stats = Array.isArray(raw.stats)
    ? raw.stats
        .filter(isRecord)
        .map((item) => ({
          value: asString(item.value, ""),
          label: asString(item.label, ""),
        }))
        .filter((item) => item.value || item.label)
        .slice(0, 4)
    : DEFAULT_SETTINGS.stats;

  return {
    ...DEFAULT_SETTINGS,
    siteName: asString(raw.siteName, DEFAULT_SETTINGS.siteName),
    tagline: asString(raw.tagline, DEFAULT_SETTINGS.tagline),
    heroBadge: asString(raw.heroBadge, DEFAULT_SETTINGS.heroBadge),
    heroTitle: asString(raw.heroTitle, DEFAULT_SETTINGS.heroTitle),
    heroSubtitle: asString(raw.heroSubtitle, DEFAULT_SETTINGS.heroSubtitle),
    stats,
    teacher: {
      ...DEFAULT_SETTINGS.teacher,
      name: asString(teacher.name, DEFAULT_SETTINGS.teacher.name),
      title: asString(teacher.title, DEFAULT_SETTINGS.teacher.title),
      bio: asString(teacher.bio, DEFAULT_SETTINGS.teacher.bio),
      photoUrl: asString(teacher.photoUrl, DEFAULT_SETTINGS.teacher.photoUrl),
    },
    contact: {
      ...DEFAULT_SETTINGS.contact,
      phone: asString(contact.phone, DEFAULT_SETTINGS.contact.phone),
      whatsapp: asString(contact.whatsapp, DEFAULT_SETTINGS.contact.whatsapp),
      email: asString(contact.email, DEFAULT_SETTINGS.contact.email),
      address: asString(contact.address, DEFAULT_SETTINGS.contact.address),
      hours: asString(contact.hours, DEFAULT_SETTINGS.contact.hours),
    },
    social: {
      ...DEFAULT_SETTINGS.social,
      facebook: asString(social.facebook, DEFAULT_SETTINGS.social.facebook),
      youtube: asString(social.youtube, DEFAULT_SETTINGS.social.youtube),
    },
  };
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export async function fetchHomeContent(): Promise<HomeContent> {
  const fallback: HomeContent = {
    settings: DEFAULT_SETTINGS,
    reviews: [],
    faqs: [],
    notices: [],
  };

  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) return fallback;

  try {
    const res = await fetch(`${base}/api/content/home`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return fallback;

    const data: unknown = await res.json();
    if (!isRecord(data)) return fallback;

    return {
      settings: mergeSettings(data.settings),
      reviews: asArray<Review>(data.reviews),
      faqs: asArray<Faq>(data.faqs),
      notices: asArray<Notice>(data.notices),
    };
  } catch {
    return fallback;
  }
}
