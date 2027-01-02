import type { Faq, LinkItem, Notice, Review, SiteSettings, WhyCard } from "@/lib/types";
import { API_URL } from "@/lib/config";
import { DEFAULT_SETTINGS, TEXT_DEFAULTS } from "@/lib/siteDefaults";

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

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function pickText(value: unknown, fallback: string): string {
  const text = asString(value).trim();
  return text ? asString(value) : fallback;
}

function pickLink(value: unknown, fallback: LinkItem): LinkItem {
  const raw = isRecord(value) ? value : {};
  const label = asString(raw.label).trim();
  const href = asString(raw.href).trim();
  return {
    label: label ? asString(raw.label) : fallback.label,
    href: href ? asString(raw.href) : fallback.href,
  };
}

function pickCards(value: unknown, fallback: WhyCard[]): WhyCard[] {
  if (!Array.isArray(value)) return fallback;
  const cards = value
    .filter(isRecord)
    .map((item) => ({ title: asString(item.title).trim(), body: asString(item.body).trim() }))
    .filter((item) => item.title || item.body)
    .map((item) => ({ title: item.title, body: item.body }));
  return cards.length > 0 ? cards : fallback;
}

function pickLinks(value: unknown, fallback: LinkItem[]): LinkItem[] {
  if (!Array.isArray(value)) return fallback;
  const links = value
    .filter(isRecord)
    .map((item) => ({ label: asString(item.label).trim(), href: asString(item.href).trim() }))
    .filter((item) => item.label || item.href)
    .map((item) => ({ label: item.label, href: item.href }));
  return links.length > 0 ? links : fallback;
}

function normalizeLink(value: unknown): LinkItem {
  const raw = isRecord(value) ? value : {};
  return { label: asString(raw.label), href: asString(raw.href) };
}

function normalizeCards(value: unknown): WhyCard[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isRecord)
    .map((item) => ({ title: asString(item.title), body: asString(item.body) }));
}

function normalizeLinks(value: unknown): LinkItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isRecord)
    .map((item) => ({ label: asString(item.label), href: asString(item.href) }));
}

// Ensures full shape but preserves stored values (empty stays empty). For admin form.
export function normalizeStoredSettings(value: unknown): SiteSettings {
  const raw = isRecord(value) ? value : {};
  const teacher = isRecord(raw.teacher) ? raw.teacher : {};
  const contact = isRecord(raw.contact) ? raw.contact : {};
  const social = isRecord(raw.social) ? raw.social : {};
  const why = isRecord(raw.why) ? raw.why : {};
  const teacherSection = isRecord(raw.teacherSection) ? raw.teacherSection : {};
  const cta = isRecord(raw.cta) ? raw.cta : {};
  const sections = isRecord(raw.sections) ? raw.sections : {};
  const authBrand = isRecord(raw.authBrand) ? raw.authBrand : {};
  const stats = Array.isArray(raw.stats)
    ? raw.stats
        .filter(isRecord)
        .map((item) => ({ value: asString(item.value), label: asString(item.label) }))
        .slice(0, 4)
    : [];

  return {
    ...DEFAULT_SETTINGS,
    siteName: asString(raw.siteName) || DEFAULT_SETTINGS.siteName,
    tagline: asString(raw.tagline),
    logoUrl: asString(raw.logoUrl),
    heroImageUrl: asString(raw.heroImageUrl),
    heroBadge: asString(raw.heroBadge),
    heroTitle: asString(raw.heroTitle),
    heroSubtitle: asString(raw.heroSubtitle),
    heroPrimaryCta: normalizeLink(raw.heroPrimaryCta),
    heroSecondaryCta: normalizeLink(raw.heroSecondaryCta),
    stats,
    why: {
      title: asString(why.title),
      subtitle: asString(why.subtitle),
      cards: normalizeCards(why.cards),
    },
    teacher: {
      name: asString(teacher.name),
      title: asString(teacher.title),
      bio: asString(teacher.bio),
      photoUrl: asString(teacher.photoUrl),
    },
    teacherSection: {
      title: asString(teacherSection.title),
      subtitle: asString(teacherSection.subtitle),
    },
    cta: {
      title: asString(cta.title),
      body: asString(cta.body),
      joinLabel: asString(cta.joinLabel),
      whatsappLabel: asString(cta.whatsappLabel),
    },
    footerLinks: normalizeLinks(raw.footerLinks),
    sections: {
      coursesTitle: asString(sections.coursesTitle),
      coursesSubtitle: asString(sections.coursesSubtitle),
      guardianTitle: asString(sections.guardianTitle),
      guardianSubtitle: asString(sections.guardianSubtitle),
      storiesTitle: asString(sections.storiesTitle),
      storiesSubtitle: asString(sections.storiesSubtitle),
      faqTitle: asString(sections.faqTitle),
      faqSubtitle: asString(sections.faqSubtitle),
    },
    authBrand: {
      headline: asString(authBrand.headline),
      body: asString(authBrand.body),
    },
    contact: {
      phone: asString(contact.phone),
      whatsapp: asString(contact.whatsapp),
      email: asString(contact.email),
      address: asString(contact.address),
      hours: asString(contact.hours),
    },
    social: {
      facebook: asString(social.facebook),
      youtube: asString(social.youtube),
    },
  };
}

export function mergeSettings(value: unknown): SiteSettings {
  const raw = isRecord(value) ? value : {};
  const teacher = isRecord(raw.teacher) ? raw.teacher : {};
  const contact = isRecord(raw.contact) ? raw.contact : {};
  const social = isRecord(raw.social) ? raw.social : {};
  const why = isRecord(raw.why) ? raw.why : {};
  const teacherSection = isRecord(raw.teacherSection) ? raw.teacherSection : {};
  const cta = isRecord(raw.cta) ? raw.cta : {};
  const sections = isRecord(raw.sections) ? raw.sections : {};
  const authBrand = isRecord(raw.authBrand) ? raw.authBrand : {};

  const stats = Array.isArray(raw.stats)
    ? raw.stats
        .filter(isRecord)
        .map((item) => ({
          value: asString(item.value),
          label: asString(item.label),
        }))
        .filter((item) => item.value.trim() || item.label.trim())
        .slice(0, 4)
    : [];

  return {
    ...DEFAULT_SETTINGS,
    siteName: pickText(raw.siteName, TEXT_DEFAULTS.siteName),
    tagline: pickText(raw.tagline, TEXT_DEFAULTS.tagline),
    logoUrl: asString(raw.logoUrl).trim() ? asString(raw.logoUrl) : "",
    heroImageUrl: asString(raw.heroImageUrl).trim() ? asString(raw.heroImageUrl) : "",
    heroBadge: pickText(raw.heroBadge, TEXT_DEFAULTS.heroBadge),
    heroTitle: pickText(raw.heroTitle, TEXT_DEFAULTS.heroTitle),
    heroSubtitle: pickText(raw.heroSubtitle, TEXT_DEFAULTS.heroSubtitle),
    heroPrimaryCta: pickLink(raw.heroPrimaryCta, TEXT_DEFAULTS.heroPrimaryCta),
    heroSecondaryCta: pickLink(raw.heroSecondaryCta, TEXT_DEFAULTS.heroSecondaryCta),
    stats,
    why: {
      title: pickText(why.title, TEXT_DEFAULTS.why.title),
      subtitle: pickText(why.subtitle, TEXT_DEFAULTS.why.subtitle),
      cards: pickCards(why.cards, TEXT_DEFAULTS.why.cards),
    },
    teacher: {
      name: asString(teacher.name).trim() ? asString(teacher.name) : TEXT_DEFAULTS.teacher.name,
      title: asString(teacher.title),
      bio: asString(teacher.bio),
      photoUrl: asString(teacher.photoUrl),
    },
    teacherSection: {
      title: pickText(teacherSection.title, TEXT_DEFAULTS.teacherSection.title),
      subtitle: pickText(teacherSection.subtitle, TEXT_DEFAULTS.teacherSection.subtitle),
    },
    cta: {
      title: pickText(cta.title, TEXT_DEFAULTS.cta.title),
      body: pickText(cta.body, TEXT_DEFAULTS.cta.body),
      joinLabel: pickText(cta.joinLabel, TEXT_DEFAULTS.cta.joinLabel),
      whatsappLabel: pickText(cta.whatsappLabel, TEXT_DEFAULTS.cta.whatsappLabel),
    },
    footerLinks: pickLinks(raw.footerLinks, TEXT_DEFAULTS.footerLinks),
    sections: {
      coursesTitle: pickText(sections.coursesTitle, TEXT_DEFAULTS.sections.coursesTitle),
      coursesSubtitle: pickText(sections.coursesSubtitle, TEXT_DEFAULTS.sections.coursesSubtitle),
      guardianTitle: pickText(sections.guardianTitle, TEXT_DEFAULTS.sections.guardianTitle),
      guardianSubtitle: pickText(sections.guardianSubtitle, TEXT_DEFAULTS.sections.guardianSubtitle),
      storiesTitle: pickText(sections.storiesTitle, TEXT_DEFAULTS.sections.storiesTitle),
      storiesSubtitle: pickText(sections.storiesSubtitle, TEXT_DEFAULTS.sections.storiesSubtitle),
      faqTitle: pickText(sections.faqTitle, TEXT_DEFAULTS.sections.faqTitle),
      faqSubtitle: pickText(sections.faqSubtitle, TEXT_DEFAULTS.sections.faqSubtitle),
    },
    authBrand: {
      headline: pickText(authBrand.headline, TEXT_DEFAULTS.authBrand.headline),
      body: pickText(authBrand.body, TEXT_DEFAULTS.authBrand.body),
    },
    contact: {
      phone: asString(contact.phone),
      whatsapp: asString(contact.whatsapp),
      email: asString(contact.email),
      address: asString(contact.address),
      hours: asString(contact.hours),
    },
    social: {
      facebook: asString(social.facebook),
      youtube: asString(social.youtube),
    },
  };
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export async function fetchHomeContent(): Promise<HomeContent> {
  const fallback: HomeContent = {
    settings: mergeSettings(DEFAULT_SETTINGS),
    reviews: [],
    faqs: [],
    notices: [],
  };

  const base = API_URL;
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
