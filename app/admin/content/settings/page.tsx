"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Field from "@/components/Field";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import type { SiteSettings } from "@/lib/types";

const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "Mamun's Learning Academy",
  tagline: "Learn with video lessons and take exams online, from your phone or computer.",
  heroBadge: "For students of every class",
  heroTitle: "Learn the easy way, grow with joy",
  heroSubtitle: "Video lessons, practice and exams, made simple for children. Join today.",
  stats: [],
  teacher: { name: "Mamun Sir", title: "", bio: "", photoUrl: "" },
  contact: { phone: "", whatsapp: "", email: "", address: "", hours: "" },
  social: { facebook: "", youtube: "" },
};

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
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
        const data = await api<{ settings: SiteSettings }>("/api/admin/settings");
        if (cancelled) return;
        setSettings(data.settings);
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

  function updateTeacher<K extends keyof SiteSettings["teacher"]>(
    key: K,
    value: SiteSettings["teacher"][K]
  ) {
    setSettings((prev) =>
      prev ? { ...prev, teacher: { ...prev.teacher, [key]: value } } : prev
    );
  }

  function updateContact<K extends keyof SiteSettings["contact"]>(
    key: K,
    value: SiteSettings["contact"][K]
  ) {
    setSettings((prev) =>
      prev ? { ...prev, contact: { ...prev.contact, [key]: value } } : prev
    );
  }

  function updateSocial<K extends keyof SiteSettings["social"]>(
    key: K,
    value: SiteSettings["social"][K]
  ) {
    setSettings((prev) =>
      prev ? { ...prev, social: { ...prev.social, [key]: value } } : prev
    );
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
    setSettings((prev) => {
      if (!prev) return prev;
      return { ...prev, stats: prev.stats.filter((_, i) => i !== index) };
    });
  }

  async function handleSave() {
    if (!settings) return;
    setSaving(true);
    setSaveError("");
    try {
      const data = await api<{ settings: SiteSettings }>("/api/admin/settings", {
        method: "PUT",
        body: settings,
      });
      setSettings(data.settings);
      setPhotoPreviewOk(true);
      toast.success("Settings saved");
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  }

  const form = settings ?? DEFAULT_SETTINGS;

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
          Update the home page message, teacher details and contact info.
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
          <SectionCard
            title="Hero"
            description="The main message at the top of the home page."
          >
            <Field label="Badge" htmlFor="heroBadge" hint="Small label above the title.">
              <input
                id="heroBadge"
                className="input"
                value={form.heroBadge}
                onChange={(e) => update("heroBadge", e.target.value)}
                placeholder="For students of every class"
              />
            </Field>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="heroTitle" className="text-sm font-medium text-ink">
                  Title
                </label>
                <span className="text-xs text-muted">{form.heroTitle.length}/120</span>
              </div>
              <input
                id="heroTitle"
                className="input"
                maxLength={120}
                value={form.heroTitle}
                onChange={(e) => update("heroTitle", e.target.value)}
                placeholder="Learn the easy way, grow with joy"
              />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="heroSubtitle" className="text-sm font-medium text-ink">
                  Subtitle
                </label>
                <span className="text-xs text-muted">{form.heroSubtitle.length}/300</span>
              </div>
              <textarea
                id="heroSubtitle"
                className="input min-h-24 resize-y"
                rows={3}
                maxLength={300}
                value={form.heroSubtitle}
                onChange={(e) => update("heroSubtitle", e.target.value)}
                placeholder="A short, friendly explanation for visitors."
              />
            </div>
          </SectionCard>

          <SectionCard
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
                        maxLength={20}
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
                        maxLength={40}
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

          <SectionCard title="Teacher" description="Shown in the teacher section on the home page.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" htmlFor="teacherName">
                <input
                  id="teacherName"
                  className="input"
                  value={form.teacher.name}
                  onChange={(e) => updateTeacher("name", e.target.value)}
                  placeholder="Mamun Sir"
                />
              </Field>
              <Field label="Title" htmlFor="teacherTitle" hint="Optional, e.g. Math Teacher">
                <input
                  id="teacherTitle"
                  className="input"
                  value={form.teacher.title}
                  onChange={(e) => updateTeacher("title", e.target.value)}
                  placeholder="Math & Science Teacher"
                />
              </Field>
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="teacherBio" className="text-sm font-medium text-ink">
                  Bio
                </label>
                <span className="text-xs text-muted">{form.teacher.bio.length}/800</span>
              </div>
              <textarea
                id="teacherBio"
                className="input min-h-28 resize-y"
                rows={4}
                maxLength={800}
                value={form.teacher.bio}
                onChange={(e) => updateTeacher("bio", e.target.value)}
                placeholder="A short introduction for students and parents."
              />
            </div>
            <Field label="Photo URL" htmlFor="teacherPhoto" hint="A full https:// link to a photo. Leave empty to hide.">
              <input
                id="teacherPhoto"
                className="input"
                value={form.teacher.photoUrl}
                onChange={(e) => {
                  setPhotoPreviewOk(true);
                  updateTeacher("photoUrl", e.target.value);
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

          <SectionCard title="Contact" description="How students and parents can reach you.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone" htmlFor="contactPhone">
                <input
                  id="contactPhone"
                  className="input"
                  value={form.contact.phone}
                  onChange={(e) => updateContact("phone", e.target.value)}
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
                  onChange={(e) => updateContact("whatsapp", e.target.value)}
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
                  onChange={(e) => updateContact("email", e.target.value)}
                  placeholder="you@example.com"
                />
              </Field>
              <Field label="Hours" htmlFor="contactHours">
                <input
                  id="contactHours"
                  className="input"
                  value={form.contact.hours}
                  onChange={(e) => updateContact("hours", e.target.value)}
                  placeholder="Sat - Thu, 4 PM - 9 PM"
                />
              </Field>
            </div>
            <Field label="Address" htmlFor="contactAddress">
              <input
                id="contactAddress"
                className="input"
                value={form.contact.address}
                onChange={(e) => updateContact("address", e.target.value)}
                placeholder="Chakaria, Cox's Bazar, Bangladesh"
              />
            </Field>
          </SectionCard>

          <SectionCard title="Social links" description="Full links to your pages. Leave empty to hide.">
            <Field label="Facebook" htmlFor="socialFacebook">
              <input
                id="socialFacebook"
                className="input"
                value={form.social.facebook}
                onChange={(e) => updateSocial("facebook", e.target.value)}
                placeholder="https://www.facebook.com/..."
              />
            </Field>
            <Field label="YouTube" htmlFor="socialYoutube">
              <input
                id="socialYoutube"
                className="input"
                value={form.social.youtube}
                onChange={(e) => updateSocial("youtube", e.target.value)}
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
              <p className="text-sm text-muted">Changes apply to the home page after saving.</p>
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
