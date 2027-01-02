"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthShell from "@/components/AuthShell";
import Field from "@/components/Field";
import PasswordInput from "@/components/PasswordInput";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { friendlyError } from "@/lib/api";
import { homeFor } from "@/lib/routes";
import { authText, commonText } from "@/lib/text";

export default function SignUpPage() {
  const router = useRouter();
  const { user, loading, signUp } = useAuth();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace(homeFor(user.role));
  }, [loading, user, router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    const guardianPhone = String(form.get("guardianPhone") ?? "").trim();

    try {
      const created = await signUp({
        name: String(form.get("name") ?? "").trim(),
        email: String(form.get("email") ?? "").trim(),
        phone: String(form.get("phone") ?? "").trim(),
        guardianPhone: guardianPhone || undefined,
        password: String(form.get("password") ?? ""),
      });
      router.replace(homeFor(created.role));
    } catch (err) {
      setError(friendlyError(err, commonText.somethingWentWrong));
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title={authText.signUpTitle}
      subtitle={authText.signUpSubtitle}
      footer={
        <>
          {authText.alreadyHaveAccount}{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-brand-900 hover:underline"
          >
            {commonText.signIn}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label={authText.fullNameLabel} htmlFor="name">
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder={authText.fullNamePlaceholder}
            className="input"
          />
        </Field>

        <Field label={commonText.email} htmlFor="email">
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={authText.emailPlaceholder}
            className="input"
          />
        </Field>

        <Field label={authText.phoneLabel} htmlFor="phone">
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            pattern="01[3-9][0-9]{8}"
            title={authText.phoneTitle}
            placeholder={authText.phonePlaceholder}
            className="input"
          />
        </Field>

        <Field
          label={authText.guardianPhoneLabel}
          htmlFor="guardianPhone"
          hint={authText.optionalHint}
        >
          <input
            id="guardianPhone"
            name="guardianPhone"
            type="tel"
            inputMode="tel"
            pattern="01[3-9][0-9]{8}"
            title={authText.phoneTitle}
            placeholder={authText.phonePlaceholder}
            className="input"
          />
        </Field>

        <Field label={commonText.password} htmlFor="password" hint={authText.passwordHint}>
          <PasswordInput
            id="password"
            name="password"
            required
            minLength={6}
            autoComplete="new-password"
            placeholder={authText.choosePasswordPlaceholder}
          />
        </Field>

        {error && (
          <div
            role="alert"
            className="animate-fade-up rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary w-full"
        >
          {submitting ? (
            <>
              <Spinner /> {authText.creatingAccount}
            </>
          ) : (
            authText.createAccountButton
          )}
        </button>
      </form>
    </AuthShell>
  );
}