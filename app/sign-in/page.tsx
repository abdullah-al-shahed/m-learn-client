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
import { homeFor, safeNext } from "@/lib/routes";
import { authText, commonText, forgotText } from "@/lib/text";

// Where to go after signing in (from ?next=/some/path), if anywhere
function getNext(): string | null {
  const raw = new URLSearchParams(window.location.search).get("next");
  return raw ? safeNext(raw) : null;
}

export default function SignInPage() {
  const router = useRouter();
  const { user, loading, signIn } = useAuth();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Already signed in? Go straight to the dashboard (or forced password change)
  useEffect(() => {
    if (!loading && user) {
      if (user.role === "student" && user.mustChangePassword) {
        router.replace("/change-password");
      } else {
        router.replace(getNext() ?? homeFor(user.role));
      }
    }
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
      if (signedIn.role === "student" && signedIn.mustChangePassword) {
        router.replace("/change-password");
      } else {
        router.replace(getNext() ?? homeFor(signedIn.role));
      }
    } catch (err) {
      setError(friendlyError(err, commonText.somethingWentWrong));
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

        <div className="space-y-2">
          <Field label={commonText.password} htmlFor="password">
            <PasswordInput
              id="password"
              name="password"
              required
              autoComplete="current-password"
              placeholder={authText.passwordPlaceholder}
            />
          </Field>
          <div className="text-right">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-brand-700 hover:text-brand-900 hover:underline"
            >
              {forgotText.link}
            </Link>
          </div>
        </div>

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