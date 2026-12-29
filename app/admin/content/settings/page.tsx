"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Field from "@/components/Field";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import { normalizeStoredSettings } from "@/lib/content";
import { TEXT_DEFAULTS } from "@/lib/siteDefaults";
import type { LinkItem, SiteSettings, WhyCard } from "@/lib/types";

const DEFAULT_TEXT_HINT = "Leave empty to use the default text";
const IMAGE_HELP =
  "Paste an image link. If empty, the default icon / teacher photo is used. Image upload will be added later.";
const LINK_HELP = "Use /courses, #faq, or a full https:// link.";

const SECTION_LINKS = [
  { id: "branding", label: "Branding" },
  { id: "hero", label: "Hero" },
  { id: "numbers", label: "Numbers" },
  { id: "why", label: "Why us" },
  { id: "teacher", label: "Teacher" },
  { id: "teacher-section", label: "Teacher section" },
  { id: "cta", label: "CTA" },
  { id: "footer-links", label: "Footer links" },
  { id: "sections", label: "Headings" },
  { id: "auth-brand", label: "Sign-in" },
  { id: "contact", label: "Contact" },
  { id: "social", label: "Social" },
];

function SectionCard({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="card scroll-mt-24 space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Counter({ value, max }: { value: number; max: number }) {
  return <span className="text-xs text-muted">{value}/{max}</span>;
}

function checkLength(
  fields: [string, string][],
  max: number
): string {
  for (const [name, value] of fields) {
    if (value.trim().length > max) return `${name} must be ${max} characters or fewer`;
  }
  return "";
}

function validateSettings(form: SiteSettings): string {
  const siteName = form.siteName.trim();
  if (siteName.length < 2 || siteName.length > 60) {
    return "Site name must be between 2 and 60 characters";
  }

  const images: [string, string][] = [
    ["Logo image URL", form.logoUrl],
    ["Hero image URL", form.heroImageUrl],
    ["Teacher photo URL", form.teacher.photoUrl],
  ];
  for (const [name, value] of images) {
    if (value.trim() && !/^https?:\/\//i.test(value.trim())) {
      return `${name} must start with http:// or https://`;
    }
  }

  const links: [string, string][] = [
    ["Hero primary button link", form.heroPrimaryCta.href],
    ["Hero secondary button link", form.heroSecondaryCta.href],
    ["Facebook", form.social.facebook],
    ["YouTube", form.social.youtube],
    ...form.footerLinks.map((item, i): [string, string] => [`Footer link ${i + 1} URL`, item.href]),
  ];
  for (const [name, value] of links) {
    const trimmed = value.trim();
    if (trimmed && !/^\/|^#|^https?:\/\//i.test(trimmed)) {
      return `${name} must be empty, start with / or #, or start with http(s)://`;
    }
  }

  const labelError = checkLength(
    [
      ["Hero primary button label", form.heroPrimaryCta.label],
      ["Hero secondary button label", form.heroSecondaryCta.label],
      ["CTA join button label", form.cta.joinLabel],
      ["CTA WhatsApp button label", form.cta.whatsappLabel],
      ...form.footerLinks.map((item, i): [string, string] => [`Footer link ${i + 1} label`, item.label]),
      ...form.stats.map((stat, i): [string, string] => [`Stat ${i + 1} label`, stat.label]),
    ],
    40
  );
  if (labelError) return labelError;

  const titleError = checkLength(
    [
      ["Hero title", form.heroTitle],
      ["Why choose us title", form.why.title],
      ["Teacher section title", form.teacherSection.title],
      ["CTA title", form.cta.title],
      ["Courses heading", form.sections.coursesTitle],
      ["Guardian reviews heading", form.sections.guardianTitle],
      ["Student stories heading", form.sections.storiesTitle],
      ["FAQ heading", form.sections.faqTitle],
      ["Sign-in headline", form.authBrand.headline],
      ...form.why.cards.map((card, i): [string, string] => [`Why card ${i + 1} title`, card.title]),
    ],
    120
  );
  if (titleError) return titleError;

  const longError = checkLength(
    [
      ["Why choose us subtitle", form.why.subtitle],
      ["Teacher section subtitle", form.teacherSection.subtitle],
      ["CTA body", form.cta.body],
      ["Sign-in body", form.authBrand.body],
      ["Courses subtitle", form.sections.coursesSubtitle],
      ["Guardian reviews subtitle", form.sections.guardianSubtitle],
      ["Student stories subtitle", form.sections.storiesSubtitle],
      ["FAQ subtitle", form.sections.faqSubtitle],
      ...form.why.cards.map((card, i): [string, string] => [`Why card ${i + 1} body`, card.body]),
    ],
    400
  );
  if (longError) return longError;

  if (form.tagline.trim().length > 160) return "Tagline must be 160 characters or fewer";
  if (form.heroSubtitle.trim().length > 300) return "Hero subtitle must be 300 characters or fewer";
  if (form.teacher.bio.trim().length > 800) return "Bio must be 800 characters or fewer";
  for (let i = 0; i < form.stats.length; i++) {
    if (form.stats[i].value.trim().length > 20) {
      return `Stat ${i + 1} value must be 20 characters or fewer`;
    }
  }

  for (let i = 0; i < form.why.cards.length; i++) {
    const title = form.why.cards[i].title.trim();
    const body = form.why.cards[i].body.trim();
    if (Boolean(title) !== Boolean(body)) {
      return `Why card ${i + 1}: fill in both title and body, or leave both empty`;
    }
  }
  for (let i = 0; i < form.footerLinks.length; i++) {
    const label = form.footerLinks[i].label.trim();
    const href = form.footerLinks[i].href.trim();
    if (Boolean(label) !== Boolean(href)) {
      return `Footer link ${i + 1}: fill in both label and link, or leave both empty`;
    }
  }

  return "";
}

function cleanRows<T extends { title: string; body: string }>(rows: T[]): T[] {
  return rows.filter((row) => row.title.trim() || row.body.trim());
}

function cleanLinks(rows: LinkItem[]): LinkItem[] {
  return rows.filter((row) => row.label.trim() || row.href.trim());
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [photoPreviewOk, setPhotoPreviewOk] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await api<{ settings: Partial<SiteSettings> }>("/api/admin/settings");
        if (cancelled) return;
        // Raw stored values: empty stays empty, client falls back to Bengali defaults.
        setSettings(normalizeStoredSettings(data.settings));
        setPhotoPreviewOk(true);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "Could not load settings");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  function retry() {
    setError("");
    setSettings(null);
    setRetryKey((n) => n + 1);
  }

  function update<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setSettings((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  function updateNested<K extends "teacher" | "contact" | "social" | "teacherSection" | "cta" | "authBrand">(
    section: K,
    key: keyof SiteSettings[K],
    value: string
  ) {
    setSettings((prev) =>
      prev
        ? {
            ...prev,
            [section]: { ...prev[section], [key]: value },
          }
        : prev
    );
  }

  function updateWhy(key: "title" | "subtitle", value: string) {
    setSettings((prev) =>
      prev ? { ...prev, why: { ...prev.why, [key]: value } } : prev
    );
  }

  function updateSections(key: keyof SiteSettings["sections"], value: string) {
    setSettings((prev) =>
      prev ? { ...prev, sections: { ...prev.sections, [key]: value } } : prev
    );
  }

  function updateWhyCard(index: number, field: keyof WhyCard, value: string) {
    setSettings((prev) => {
      if (!prev) return prev;
      const cards = prev.why.cards.map((card, i) =>
        i === index ? { ...card, [field]: value } : card
      );
      return { ...prev, why: { ...prev.why, cards } };
    });
  }

  function addWhyCard() {
    setSettings((prev) => {
      if (!prev || prev.why.cards.length >= 6) return prev;
      return {
        ...prev,
        why: { ...prev.why, cards: [...prev.why.cards, { title: "", body: "" }] },
      };
    });
  }

  function removeWhyCard(index: number) {
    setSettings((prev) =>
      prev
        ? {
            ...prev,
            why: {
              ...prev.why,
              cards: prev.why.cards.filter((_, i) => i !== index),
            },
          }
        : prev
    );
  }

  function moveWhyCardUp(index: number) {
    setSettings((prev) => {
      if (!prev || index === 0) return prev;
      const cards = [...prev.why.cards];
      [cards[index - 1], cards[index]] = [cards[index], cards[index - 1]];
      return { ...prev, why: { ...prev.why, cards } };
    });
  }

  function resetWhyCards() {
    setSettings((prev) =>
      prev ? { ...prev, why: { ...prev.why, cards: [] } } : prev
    );
  }

  function updateFooterLink(index: number, field: keyof LinkItem, value: string) {
    setSettings((prev) => {
      if (!prev) return prev;
      const footerLinks = prev.footerLinks.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      );
      return { ...prev, footerLinks };
    });
  }

  function addFooterLink() {
    setSettings((prev) => {
      if (!prev || prev.footerLinks.length >= 6) return prev;
      return {
        ...prev,
        footerLinks: [...prev.footerLinks, { label: "", href: "" }],
      };
    });
  }

  function removeFooterLink(index: number) {
    setSettings((prev) =>
      prev
        ? { ...prev, footerLinks: prev.footerLinks.filter((_, i) => i !== index) }
        : prev
    );
  }

  function resetFooterLinks() {
    setSettings((prev) => (prev ? { ...prev, footerLinks: [] } : prev));
  }

  function updateStat(index: number, field: "value" | "label", value: string) {
    setSettings((prev) => {
      if (!prev) return prev;
      const stats = prev.stats.map((stat, i) =>
        i === index ? { ...stat, [field]: value } : stat
      );
      return { ...prev, stats };
    });
  }

  function addStat() {
    setSettings((prev) => {
      if (!prev || prev.stats.length >= 4) return prev;
      return { ...prev, stats: [...prev.stats, { value: "", label: "" }] };
    });
  }

  function removeStat(index: number) {
    setSettings((prev) =>
      prev ? { ...prev, stats: prev.stats.filter((_, i) => i !== index) } : prev
    );
  }

  async function handleSave() {
    if (!settings) return;
    const validationError = validateSettings(settings);
    if (validationError) {
      setSaveError(validationError);
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const payload: SiteSettings = {
        ...settings,
        stats: settings.stats.map((stat) => ({
          value: stat.value.trim(),
          label: stat.label.trim(),
        })),
        why: { ...settings.why, cards: cleanRows(settings.why.cards) },
        footerLinks: cleanLinks(settings.footerLinks),
      };
      const data = await api<{ settings: Partial<SiteSettings> }>("/api/admin/settings", {
        method: "PUT",
        body: payload,
      });
      setSettings(normalizeStoredSettings(data.settings));
      setPhotoPreviewOk(true);
      toast.success("Settings saved");
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not save settings";
      setSaveError(message);
      if (err instanceof ApiError && err.status === 400) toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  const form = settings ?? TEXT_DEFAULTS;

  return (
    <div>
      <Link
        href="/admin/content"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-brand-900"
      >
        <ArrowLeft size={16} /> Content
      </Link>

      <div className="mt-3">
        <h1 className="text-2xl font-bold text-ink">Site settings</h1>
        <p className="mt-1 text-muted">
          Leave a field empty to show the built-in Bengali default on the site.
        </p>
      </div>

      {error ? (
        <div className="card mt-6 text-center">
          <p className="font-medium text-ink">We couldn&apos;t load the settings</p>
          <p className="mt-1 text-sm text-muted">{error}</p>
          <button onClick={retry} className="btn btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : !settings ? (
        <div className="mt-6 space-y-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="card space-y-3">
              <div className="h-5 w-1/3 animate-pulse rounded bg-slate-200" />
              <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200" />
              <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200" />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 space-y-4 pb-24 sm:pb-0">
          <nav className="card flex flex-wrap gap-2" aria-label="Settings sections">
            {SECTION_LINKS.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition hover:border-brand-600 hover:text-brand-900"
              >
                {label}
              </a>
            ))}
          </nav>

          <SectionCard
            id="branding"
            title="Branding"
            description="Site identity and images."
          >
            <Field
              label="Site name"
              htmlFor="siteName"
              hint="Required, 2-60 characters."
            >
              <input
                id="siteName"
                className="input"
                value={form.siteName}
                onChange={(e) => update("siteName", e.target.value)}
                placeholder={TEXT_DEFAULTS.siteName}
              />
            </Field>
            <Field
              label="Tagline"
              htmlFor="tagline"
              hint={DEFAULT_TEXT_HINT}
            >
              <input
                id="tagline"
                className="input"
                value={form.tagline}
                onChange={(e) => update("tagline", e.target.value)}
                placeholder={TEXT_DEFAULTS.tagline}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Logo image URL" htmlFor="logoUrl" hint={IMAGE_HELP}>
                <input
                  id="logoUrl"
                  className="input"
                  value={form.logoUrl}
                  onChange={(e) => update("logoUrl", e.target.value)}
                  placeholder="https://..."
                />
              </Field>
              <Field label="Hero image URL" htmlFor="heroImageUrl" hint={IMAGE_HELP}>
                <input
                  id="heroImageUrl"
                  className="input"
                  value={form.heroImageUrl}
                  onChange={(e) => update("heroImageUrl", e.target.value)}
                  placeholder="https://..."
                />
              </Field>
            </div>
          </SectionCard>

          <SectionCard
            id="hero"
            title="Hero"
            description="The main message at the top of the home page."
          >
            <Field label="Badge" htmlFor="heroBadge" hint={`Small label above the title. ${DEFAULT_TEXT_HINT}.`}>
              <input
                id="heroBadge"
                className="input"
                value={form.heroBadge}
                onChange={(e) => update("heroBadge", e.target.value)}
                placeholder={TEXT_DEFAULTS.heroBadge}
              />
            </Field>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="heroTitle" className="text-sm font-medium text-ink">
                  Title
                </label>
                <Counter value={form.heroTitle.length} max={120} />
              </div>
              <input
                id="heroTitle"
                className="input"
                value={form.heroTitle}
                onChange={(e) => update("heroTitle", e.target.value)}
                placeholder={TEXT_DEFAULTS.heroTitle}
              />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="heroSubtitle" className="text-sm font-medium text-ink">
                  Subtitle
                </label>
                <Counter value={form.heroSubtitle.length} max={300} />
              </div>
              <textarea
                id="heroSubtitle"
                className="input min-h-24 resize-y"
                rows={3}
                value={form.heroSubtitle}
                onChange={(e) => update("heroSubtitle", e.target.value)}
                placeholder={TEXT_DEFAULTS.heroSubtitle}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Primary button label" htmlFor="heroPrimaryLabel" hint={DEFAULT_TEXT_HINT}>
                <input
                  id="heroPrimaryLabel"
                  className="input"
                  value={form.heroPrimaryCta.label}
                  onChange={(e) =>
                    update("heroPrimaryCta", { ...form.heroPrimaryCta, label: e.target.value })
                  }
                  placeholder={TEXT_DEFAULTS.heroPrimaryCta.label}
                />
              </Field>
              <Field label="Primary button link" htmlFor="heroPrimaryHref" hint={LINK_HELP}>
                <input
                  id="heroPrimaryHref"
                  className="input"
                  value={form.heroPrimaryCta.href}
                  onChange={(e) =>
                    update("heroPrimaryCta", { ...form.heroPrimaryCta, href: e.target.value })
                  }
                  placeholder={TEXT_DEFAULTS.heroPrimaryCta.href}
                />
              </Field>
              <Field label="Secondary button label" htmlFor="heroSecondaryLabel" hint={DEFAULT_TEXT_HINT}>
                <input
                  id="heroSecondaryLabel"
                  className="input"
                  value={form.heroSecondaryCta.label}
                  onChange={(e) =>
                    update("heroSecondaryCta", { ...form.heroSecondaryCta, label: e.target.value })
                  }
                  placeholder={TEXT_DEFAULTS.heroSecondaryCta.label}
                />
              </Field>
              <Field label="Secondary button link" htmlFor="heroSecondaryHref" hint={LINK_HELP}>
                <input
                  id="heroSecondaryHref"
                  className="input"
                  value={form.heroSecondaryCta.href}
                  onChange={(e) =>
                    update("heroSecondaryCta", { ...form.heroSecondaryCta, href: e.target.value })
                  }
                  placeholder={TEXT_DEFAULTS.heroSecondaryCta.href}
                />
              </Field>
            </div>
          </SectionCard>

          <SectionCard
            id="numbers"
            title="Numbers strip"
            description="Short highlights like student count or years of teaching. Leave this empty to hide the strip on the home page."
          >
            <div className="space-y-3">
              {form.stats.map((stat, index) => (
                <div key={index} className="flex flex-col gap-3 rounded-xl border border-line p-3 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <Field label="Value" htmlFor={`stat-value-${index}`}>
                      <input
                        id={`stat-value-${index}`}
                        className="input"
                        value={stat.value}
                        onChange={(e) => updateStat(index, "value", e.target.value)}
                        placeholder="e.g. 500+"
                      />
                    </Field>
                  </div>
                  <div className="flex-1">
                    <Field label="Label" htmlFor={`stat-label-${index}`}>
                      <input
                        id={`stat-label-${index}`}
                        className="input"
                        value={stat.label}
                        onChange={(e) => updateStat(index, "label", e.target.value)}
                        placeholder="e.g. Happy students"
                      />
                    </Field>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeStat(index)}
                    aria-label={`Remove stat ${index + 1}`}
                    className="btn btn-outline min-h-11 border-red-200 px-3 text-danger hover:border-danger hover:bg-red-50 sm:mb-0"
                  >
                    <Trash2 size={18} />
                    <span className="sm:hidden">Remove</span>
                  </button>
                </div>
              ))}
            </div>
            {form.stats.length < 4 && (
              <button type="button" onClick={addStat} className="btn btn-outline">
                <Plus size={18} /> Add number
              </button>
            )}
          </SectionCard>

          <SectionCard
            id="why"
            title="Why choose us"
            description="Section heading and up to 6 feature cards."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" htmlFor="whyTitle" hint={DEFAULT_TEXT_HINT}>
                <input
                  id="whyTitle"
                  className="input"
                  value={form.why.title}
                  onChange={(e) => updateWhy("title", e.target.value)}
                  placeholder={TEXT_DEFAULTS.why.title}
                />
              </Field>
              <Field label="Subtitle" htmlFor="whySubtitle" hint={DEFAULT_TEXT_HINT}>
                <input
                  id="whySubtitle"
                  className="input"
                  value={form.why.subtitle}
                  onChange={(e) => updateWhy("subtitle", e.target.value)}
                  placeholder={TEXT_DEFAULTS.why.subtitle}
                />
              </Field>
            </div>
            <div className="space-y-3">
              {form.why.cards.map((card, index) => (
                <div key={index} className="space-y-3 rounded-xl border border-line p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-ink">Card {index + 1}</p>
                    <div className="flex items-center gap-2">
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => moveWhyCardUp(index)}
                          aria-label={`Move card ${index + 1} up`}
                          className="btn btn-outline min-h-9 px-2.5 py-1"
                        >
                          <ArrowUp size={16} /> <span className="hidden sm:inline">Up</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeWhyCard(index)}
                        aria-label={`Remove card ${index + 1}`}
                        className="btn btn-outline min-h-9 border-red-200 px-2.5 py-1 text-danger hover:border-danger hover:bg-red-50"
                      >
                        <Trash2 size={16} /> <span className="hidden sm:inline">Remove</span>
                      </button>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Card title" htmlFor={`why-card-title-${index}`} hint={DEFAULT_TEXT_HINT}>
                      <input
                        id={`why-card-title-${index}`}
                        className="input"
                        value={card.title}
                        onChange={(e) => updateWhyCard(index, "title", e.target.value)}
                        placeholder={TEXT_DEFAULTS.why.cards[index]?.title ?? ""}
                      />
                    </Field>
                    <Field label="Card body" htmlFor={`why-card-body-${index}`} hint={DEFAULT_TEXT_HINT}>
                      <textarea
                        id={`why-card-body-${index}`}
                        className="input min-h-20 resize-y"
                        rows={2}
                        value={card.body}
                        onChange={(e) => updateWhyCard(index, "body", e.target.value)}
                        placeholder={TEXT_DEFAULTS.why.cards[index]?.body ?? ""}
                      />
                    </Field>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-4">
              {form.why.cards.length < 6 && (
                <button type="button" onClick={addWhyCard} className="btn btn-outline">
                  <Plus size={18} /> Add card
                </button>
              )}
              {form.why.cards.length > 0 && (
                <button
                  type="button"
                  onClick={resetWhyCards}
                  className="text-sm font-medium text-muted underline transition hover:text-danger"
                >
                  Reset
                </button>
              )}
            </div>
          </SectionCard>

          <SectionCard
            id="teacher"
            title="Teacher"
            description="Shown in the teacher section on the home page."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" htmlFor="teacherName">
                <input
                  id="teacherName"
                  className="input"
                  value={form.teacher.name}
                  onChange={(e) => updateNested("teacher", "name", e.target.value)}
                  placeholder="Mamun Sir"
                />
              </Field>
              <Field label="Title" htmlFor="teacherTitle" hint="Optional, e.g. Math Teacher">
                <input
                  id="teacherTitle"
                  className="input"
                  value={form.teacher.title}
                  onChange={(e) => updateNested("teacher", "title", e.target.value)}
                  placeholder="Math & Science Teacher"
                />
              </Field>
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="teacherBio" className="text-sm font-medium text-ink">
                  Bio
                </label>
                <Counter value={form.teacher.bio.length} max={800} />
              </div>
              <textarea
                id="teacherBio"
                className="input min-h-28 resize-y"
                rows={4}
                value={form.teacher.bio}
                onChange={(e) => updateNested("teacher", "bio", e.target.value)}
                placeholder="A short introduction for students and parents."
              />
            </div>
            <Field
              label="Photo URL"
              htmlFor="teacherPhoto"
              hint="A full https:// link to a photo. Leave empty to hide."
            >
              <input
                id="teacherPhoto"
                className="input"
                value={form.teacher.photoUrl}
                onChange={(e) => {
                  setPhotoPreviewOk(true);
                  updateNested("teacher", "photoUrl", e.target.value);
                }}
                placeholder="https://..."
              />
            </Field>
            {form.teacher.photoUrl.trim() && photoPreviewOk && (
              <div className="flex items-center gap-4 rounded-xl border border-line bg-canvas p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={form.teacher.photoUrl.trim()}
                  alt="Teacher preview"
                  className="h-20 w-20 rounded-xl object-cover bg-slate-100"
                  onError={() => setPhotoPreviewOk(false)}
                />
                <p className="text-sm text-muted">Photo preview</p>
              </div>
            )}
          </SectionCard>

          <SectionCard
            id="teacher-section"
            title="Teacher section"
            description="Heading above the teacher details."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" htmlFor="teacherSectionTitle" hint={DEFAULT_TEXT_HINT}>
                <input
                  id="teacherSectionTitle"
                  className="input"
                  value={form.teacherSection.title}
                  onChange={(e) => updateNested("teacherSection", "title", e.target.value)}
                  placeholder={TEXT_DEFAULTS.teacherSection.title}
                />
              </Field>
              <Field label="Subtitle" htmlFor="teacherSectionSubtitle" hint={DEFAULT_TEXT_HINT}>
                <input
                  id="teacherSectionSubtitle"
                  className="input"
                  value={form.teacherSection.subtitle}
                  onChange={(e) => updateNested("teacherSection", "subtitle", e.target.value)}
                  placeholder={TEXT_DEFAULTS.teacherSection.subtitle}
                />
              </Field>
            </div>
          </SectionCard>

          <SectionCard
            id="cta"
            title="Call-to-action block"
            description="The join / WhatsApp banner on the home page."
          >
            <Field label="Title" htmlFor="ctaTitle" hint={DEFAULT_TEXT_HINT}>
              <input
                id="ctaTitle"
                className="input"
                value={form.cta.title}
                onChange={(e) => updateNested("cta", "title", e.target.value)}
                placeholder={TEXT_DEFAULTS.cta.title}
              />
            </Field>
            <Field label="Body" htmlFor="ctaBody" hint={DEFAULT_TEXT_HINT}>
              <textarea
                id="ctaBody"
                className="input min-h-20 resize-y"
                rows={2}
                value={form.cta.body}
                onChange={(e) => updateNested("cta", "body", e.target.value)}
                placeholder={TEXT_DEFAULTS.cta.body}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Join button label" htmlFor="ctaJoinLabel" hint={DEFAULT_TEXT_HINT}>
                <input
                  id="ctaJoinLabel"
                  className="input"
                  value={form.cta.joinLabel}
                  onChange={(e) => updateNested("cta", "joinLabel", e.target.value)}
                  placeholder={TEXT_DEFAULTS.cta.joinLabel}
                />
              </Field>
              <Field label="WhatsApp button label" htmlFor="ctaWhatsappLabel" hint={DEFAULT_TEXT_HINT}>
                <input
                  id="ctaWhatsappLabel"
                  className="input"
                  value={form.cta.whatsappLabel}
                  onChange={(e) => updateNested("cta", "whatsappLabel", e.target.value)}
                  placeholder={TEXT_DEFAULTS.cta.whatsappLabel}
                />
              </Field>
            </div>
          </SectionCard>

          <SectionCard
            id="footer-links"
            title="Footer links"
            description="Up to 6 quick links in the footer."
          >
            <div className="space-y-3">
              {form.footerLinks.map((item, index) => (
                <div key={index} className="flex flex-col gap-3 rounded-xl border border-line p-3 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <Field label="Label" htmlFor={`footer-link-label-${index}`}>
                      <input
                        id={`footer-link-label-${index}`}
                        className="input"
                        value={item.label}
                        onChange={(e) => updateFooterLink(index, "label", e.target.value)}
                        placeholder={TEXT_DEFAULTS.footerLinks[index]?.label ?? ""}
                      />
                    </Field>
                  </div>
                  <div className="flex-1">
                    <Field label="Link" htmlFor={`footer-link-href-${index}`} hint={`${DEFAULT_TEXT_HINT}. ${LINK_HELP}`}>
                      <input
                        id={`footer-link-href-${index}`}
                        className="input"
                        value={item.href}
                        onChange={(e) => updateFooterLink(index, "href", e.target.value)}
                        placeholder={TEXT_DEFAULTS.footerLinks[index]?.href ?? ""}
                      />
                    </Field>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFooterLink(index)}
                    aria-label={`Remove footer link ${index + 1}`}
                    className="btn btn-outline min-h-11 border-red-200 px-3 text-danger hover:border-danger hover:bg-red-50 sm:mb-0"
                  >
                    <Trash2 size={18} />
                    <span className="sm:hidden">Remove</span>
                  </button>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-4">
              {form.footerLinks.length < 6 && (
                <button type="button" onClick={addFooterLink} className="btn btn-outline">
                  <Plus size={18} /> Add link
                </button>
              )}
              {form.footerLinks.length > 0 && (
                <button
                  type="button"
                  onClick={resetFooterLinks}
                  className="text-sm font-medium text-muted underline transition hover:text-danger"
                >
                  Reset
                </button>
              )}
            </div>
          </SectionCard>

          <SectionCard
            id="sections"
            title="Home section headings"
            description="Titles and subtitles for the home page sections."
          >
            {(
              [
                ["Courses", "coursesTitle", "coursesSubtitle"],
                ["Guardian reviews", "guardianTitle", "guardianSubtitle"],
                ["Student stories", "storiesTitle", "storiesSubtitle"],
                ["FAQ", "faqTitle", "faqSubtitle"],
              ] as const
            ).map(([group, titleKey, subtitleKey]) => (
              <div key={group} className="space-y-3 rounded-xl border border-line p-3">
                <p className="text-sm font-semibold text-ink">{group}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Title" htmlFor={titleKey} hint={DEFAULT_TEXT_HINT}>
                    <input
                      id={titleKey}
                      className="input"
                      value={form.sections[titleKey]}
                      onChange={(e) => updateSections(titleKey, e.target.value)}
                      placeholder={TEXT_DEFAULTS.sections[titleKey]}
                    />
                  </Field>
                  <Field label="Subtitle" htmlFor={subtitleKey} hint={DEFAULT_TEXT_HINT}>
                    <input
                      id={subtitleKey}
                      className="input"
                      value={form.sections[subtitleKey]}
                      onChange={(e) => updateSections(subtitleKey, e.target.value)}
                      placeholder={TEXT_DEFAULTS.sections[subtitleKey]}
                    />
                  </Field>
                </div>
              </div>
            ))}
          </SectionCard>

          <SectionCard
            id="auth-brand"
            title="Sign-in page text"
            description="Message shown beside the sign-in and sign-up forms."
          >
            <Field label="Headline" htmlFor="authBrandHeadline" hint={DEFAULT_TEXT_HINT}>
              <input
                id="authBrandHeadline"
                className="input"
                value={form.authBrand.headline}
                onChange={(e) => updateNested("authBrand", "headline", e.target.value)}
                placeholder={TEXT_DEFAULTS.authBrand.headline}
              />
            </Field>
            <Field label="Body" htmlFor="authBrandBody" hint={DEFAULT_TEXT_HINT}>
              <textarea
                id="authBrandBody"
                className="input min-h-20 resize-y"
                rows={2}
                value={form.authBrand.body}
                onChange={(e) => updateNested("authBrand", "body", e.target.value)}
                placeholder={TEXT_DEFAULTS.authBrand.body}
              />
            </Field>
          </SectionCard>

          <SectionCard title="Contact" id="contact" description="How students and parents can reach you.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone" htmlFor="contactPhone">
                <input
                  id="contactPhone"
                  className="input"
                  value={form.contact.phone}
                  onChange={(e) => updateNested("contact", "phone", e.target.value)}
                  placeholder="01XXXXXXXXX"
                />
              </Field>
              <Field
                label="WhatsApp"
                htmlFor="contactWhatsapp"
                hint="Digits with country code, e.g. 8801XXXXXXXXX"
              >
                <input
                  id="contactWhatsapp"
                  className="input"
                  value={form.contact.whatsapp}
                  onChange={(e) => updateNested("contact", "whatsapp", e.target.value)}
                  placeholder="8801XXXXXXXXX"
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" htmlFor="contactEmail">
                <input
                  id="contactEmail"
                  type="email"
                  className="input"
                  value={form.contact.email}
                  onChange={(e) => updateNested("contact", "email", e.target.value)}
                  placeholder="you@example.com"
                />
              </Field>
              <Field label="Hours" htmlFor="contactHours">
                <input
                  id="contactHours"
                  className="input"
                  value={form.contact.hours}
                  onChange={(e) => updateNested("contact", "hours", e.target.value)}
                  placeholder="Sat - Thu, 4 PM - 9 PM"
                />
              </Field>
            </div>
            <Field label="Address" htmlFor="contactAddress">
              <input
                id="contactAddress"
                className="input"
                value={form.contact.address}
                onChange={(e) => updateNested("contact", "address", e.target.value)}
                placeholder="Chakaria, Cox's Bazar, Bangladesh"
              />
            </Field>
          </SectionCard>

          <SectionCard
            id="social"
            title="Social links"
            description="Full links to your pages. Leave empty to hide."
          >
            <Field label="Facebook" htmlFor="socialFacebook">
              <input
                id="socialFacebook"
                className="input"
                value={form.social.facebook}
                onChange={(e) => updateNested("social", "facebook", e.target.value)}
                placeholder="https://www.facebook.com/..."
              />
            </Field>
            <Field label="YouTube" htmlFor="socialYoutube">
              <input
                id="socialYoutube"
                className="input"
                value={form.social.youtube}
                onChange={(e) => updateNested("social", "youtube", e.target.value)}
                placeholder="https://www.youtube.com/..."
              />
            </Field>
          </SectionCard>

          {saveError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">
              {saveError}
            </div>
          )}

          <div className="sticky bottom-20 z-10 -mx-1 rounded-2xl border border-line bg-white/95 p-3 shadow-lg backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted">Changes apply after saving.</p>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="btn btn-primary w-full sm:w-auto"
              >
                {saving && <Spinner />}
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
