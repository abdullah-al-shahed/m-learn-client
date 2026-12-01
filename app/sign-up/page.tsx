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
import { homeFor } from "@/lib/routes";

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
      setError(err instanceof ApiError ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join the academy in less than a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-brand-900 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Full name" htmlFor="name">
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Your name"
            className="input"
          />
        </Field>

        <Field label="Email" htmlFor="email">
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="input"
          />
        </Field>

        <Field label="Phone" htmlFor="phone">
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            pattern="01[3-9][0-9]{8}"
            title="11-digit mobile number, like 01712345678"
            placeholder="01XXXXXXXXX"
            className="input"
          />
        </Field>

        <Field
          label="Guardian's phone"
          htmlFor="guardianPhone"
          hint="Optional"
        >
          <input
            id="guardianPhone"
            name="guardianPhone"
            type="tel"
            pattern="01[3-9][0-9]{8}"
            title="11-digit mobile number, like 01712345678"
            placeholder="01XXXXXXXXX"
            className="input"
          />
        </Field>

        <Field label="Password" htmlFor="password" hint="At least 6 characters">
          <PasswordInput
            id="password"
            name="password"
            required
            minLength={6}
            autoComplete="new-password"
            placeholder="Choose a password"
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
              <Spinner /> Creating account...
            </>
          ) : (
            "Create account"
          )}
        </button>
      </form>
    </AuthShell>
  );
}