"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageCircle } from "lucide-react";
import AuthShell from "@/components/AuthShell";
import Field from "@/components/Field";
import { useSiteSettings } from "@/lib/useSiteSettings";
import { waLink } from "@/lib/whatsapp";
import { authText, forgotMessage, forgotText } from "@/lib/text";

const STEPS = [forgotText.step1, forgotText.step2, forgotText.step3];

export default function ForgotPasswordPage() {
  const settings = useSiteSettings();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  const hasWhatsapp = Boolean(waLink(settings.contact.whatsapp));

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName || !trimmedPhone) {
      setError(forgotText.required);
      return;
    }

    const message = forgotMessage(trimmedName, trimmedPhone);
    const href = waLink(settings.contact.whatsapp, message);
    if (!href) return;

    setError("");
    window.open(href, "_blank", "noopener,noreferrer");
  }

  return (
    <AuthShell
      title={forgotText.title}
      subtitle={forgotText.intro}
      footer={
        <Link
          href="/sign-in"
          className="font-semibold text-brand-900 hover:underline"
        >
          {forgotText.back}
        </Link>
      }
    >
      <div className="min-w-0 space-y-6">
        <ol className="space-y-2.5 rounded-2xl border border-line bg-brand-50/50 p-4 text-sm text-ink">
          {STEPS.map((step, index) => (
            <li key={step} className="flex min-w-0 items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-900 text-xs font-bold text-white">
                {index + 1}
              </span>
              <span className="min-w-0 break-words leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <Field label={forgotText.nameLabel} htmlFor="forgot-name">
            <input
              id="forgot-name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              autoComplete="name"
              placeholder={authText.fullNamePlaceholder}
              className="input w-full"
            />
          </Field>

          <Field label={forgotText.phoneLabel} htmlFor="forgot-phone">
            <input
              id="forgot-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (error) setError("");
              }}
              autoComplete="tel"
              placeholder={authText.phonePlaceholder}
              className="input w-full"
            />
          </Field>

          {error && (
            <div
              role="alert"
              className="animate-fade-up break-words rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {hasWhatsapp ? (
            <button type="submit" className="btn btn-primary min-h-12 w-full">
              <MessageCircle size={18} className="shrink-0" />
              <span className="break-words">{forgotText.button}</span>
            </button>
          ) : (
            <div className="break-words rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">
              {forgotText.noWhatsapp}
            </div>
          )}
        </form>
      </div>
    </AuthShell>
  );
}
