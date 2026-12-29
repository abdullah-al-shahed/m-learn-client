import type { SiteSettings } from "@/lib/types";
import { text } from "@/lib/text";

// Server-shape defaults (empty means "not set" -> client falls back to TEXT_DEFAULTS).
export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "Mamun's Learning Academy",
  tagline: "",
  logoUrl: "",
  heroImageUrl: "",
  heroBadge: "",
  heroTitle: "",
  heroSubtitle: "",
  heroPrimaryCta: { label: "", href: "" },
  heroSecondaryCta: { label: "", href: "" },
  stats: [],
  why: {
    title: "",
    subtitle: "",
    cards: [],
  },
  teacher: {
    name: "",
    title: "",
    bio: "",
    photoUrl: "",
  },
  teacherSection: {
    title: "",
    subtitle: "",
  },
  cta: {
    title: "",
    body: "",
    joinLabel: "",
    whatsappLabel: "",
  },
  footerLinks: [],
  sections: {
    coursesTitle: "",
    coursesSubtitle: "",
    guardianTitle: "",
    guardianSubtitle: "",
    storiesTitle: "",
    storiesSubtitle: "",
    faqTitle: "",
    faqSubtitle: "",
  },
  authBrand: {
    headline: "",
    body: "",
  },
  contact: {
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    hours: "",
  },
  social: {
    facebook: "",
    youtube: "",
  },
};

// Built-in Bengali fallbacks used when the admin leaves a field empty.
export const TEXT_DEFAULTS: SiteSettings = {
  siteName: "Mamun's Learning Academy",
  tagline: text.site.tagline,
  logoUrl: "",
  heroImageUrl: "",
  heroBadge: text.home.heroBadge,
  heroTitle: text.home.heroTitle,
  heroSubtitle: text.home.heroSubtitle,
  heroPrimaryCta: { label: text.home.heroPrimary, href: "/sign-up" },
  heroSecondaryCta: { label: text.home.heroSecondary, href: "/#faq" },
  stats: [],
  why: {
    title: text.home.whyTitle,
    subtitle: text.home.whySubtitle,
    cards: text.home.why.map((item) => ({ title: item.title, body: item.body })),
  },
  teacher: {
    name: "Mamun Sir",
    title: "",
    bio: "",
    photoUrl: "",
  },
  teacherSection: {
    title: text.home.teacherTitle,
    subtitle: text.home.teacherSubtitle,
  },
  cta: {
    title: text.home.ctaTitle,
    body: text.home.ctaBody,
    joinLabel: text.home.ctaJoin,
    whatsappLabel: text.home.ctaWhatsapp,
  },
  footerLinks: [
    { label: text.nav.courses, href: "/courses" },
    { label: text.nav.exams, href: "/exams" },
    { label: text.nav.signIn, href: "/sign-in" },
    { label: text.footer.createAccount, href: "/sign-up" },
  ],
  sections: {
    coursesTitle: text.home.coursesTitle,
    coursesSubtitle: text.home.coursesSubtitle,
    guardianTitle: text.home.guardianTitle,
    guardianSubtitle: text.home.guardianSubtitle,
    storiesTitle: text.home.storiesTitle,
    storiesSubtitle: text.home.storiesSubtitle,
    faqTitle: text.home.faqTitle,
    faqSubtitle: text.home.faqSubtitle,
  },
  authBrand: {
    headline: text.authBrand.headline,
    body: text.authBrand.body,
  },
  contact: {
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    hours: "",
  },
  social: {
    facebook: "",
    youtube: "",
  },
};
