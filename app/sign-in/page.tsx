"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthShell from "@/components/AuthShell";
import Field from "@/components/Field";
import PasswordInput from "@/components/PasswordInput";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { ApiError } from "@/lib/api";
import { homeFor, safeNext } from "@/lib/routes";
import { authText, commonText } from "@/lib/text";

// Where to go after signing in (from ?next=/some/path), if anywhere
function getNext(): string | null {
  return safeNext(new URLSearchParams(window.location.search).get("next"));
}

export default function SignInPage() {
  const router = useRouter();
  const { user, loading, signIn } = useAuth();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
    if (!loading && user) router.replace(getNext() ?? homeFor(user.role));
  }, [loading, user, router]);

  // Already signed in? Go straight to the dashboard
  useEffect(() => {
    if (!loading && user) router.replace(homeFor(user.role));
  }, [loading, user, router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    const identifier = String(form.get("identifier") ?? "").trim();
    const password = String(form.get("password") ?? "");

    try {
      const signedIn = await signIn(identifier, password);
      router.replace(getNext() ?? homeFor(signedIn.role));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : commonText.somethingWentWrong);
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title={authText.signInTitle}
      subtitle={authText.signInSubtitle}
      footer={
        <>
          {authText.newHere}{" "}
          <Link
            href="/sign-up"
            className="font-semibold text-brand-900 hover:underline"
          >
            {authText.createAnAccountLink}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label={authText.identifierLabel} htmlFor="identifier">
          <input
            id="identifier"
            name="identifier"
            type="text"
            required
            autoComplete="username"
            placeholder={authText.identifierPlaceholder}
            className="input"
          />
        </Field>

        <Field label={commonText.password} htmlFor="password">
          <PasswordInput
            id="password"
            name="password"
            required
            autoComplete="current-password"
            placeholder={authText.passwordPlaceholder}
          />
        </Field>

        {error && (
          <div
            role="alert"
            className="animate-fade-up rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger"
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
              <Spinner /> {authText.signingIn}
            </>
          ) : (
            commonText.signIn
          )}
        </button>
      </form>
    </AuthShell>
  );
}