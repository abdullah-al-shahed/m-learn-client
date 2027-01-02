"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Shield } from "lucide-react";
import { toast } from "sonner";
import AuthShell from "@/components/AuthShell";
import { useAuth } from "@/components/AuthProvider";
import Field from "@/components/Field";
import PasswordInput from "@/components/PasswordInput";
import Spinner from "@/components/Spinner";
import { api, friendlyError, tokenStore } from "@/lib/api";
import { clearStudentSummaryCache } from "@/lib/useStudentSummary";
import { authText, changePasswordText, commonText } from "@/lib/text";
import type { User } from "@/lib/types";

export default function ChangePasswordPage() {
  const router = useRouter();
  const { signOut, updateUser } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError(changePasswordText.mismatch);
      return;
    }

    setSubmitting(true);
    try {
      const result = await api<{ message: string; user?: User; token?: string }>(
        "/api/auth/password",
        {
          method: "PATCH",
          body: { currentPassword, newPassword },
        }
      );

      // Store the new token first: the old token is invalid after password change.
      if (result.token) {
        tokenStore.set(result.token);
      }
      clearStudentSummaryCache();

      let nextUser = result.user;
      if (!nextUser || typeof nextUser.mustChangePassword !== "boolean") {
        const me = await api<{ user: User }>("/api/auth/me");
        nextUser = me.user;
      }

      updateUser(nextUser);
      toast.success(changePasswordText.saved);
      router.replace("/dashboard");
    } catch (err) {
      const msg = friendlyError(err, commonText.somethingWentWrong);
      setError(msg);
      toast.error(msg);
      setSubmitting(false);
    }
  }

  function handleSignOut() {
    signOut();
    router.replace("/sign-in");
  }

  return (
    <AuthShell
      title={changePasswordText.title}
      subtitle={changePasswordText.intro}
      footer={
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center justify-center gap-2 font-semibold text-danger hover:underline"
        >
          <LogOut size={16} className="shrink-0" />
          <span>{changePasswordText.signOut}</span>
        </button>
      }
    >
      <form onSubmit={handleSubmit} className="min-w-0 space-y-5">
        <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-brand-50/50 p-3.5 text-xs leading-relaxed text-muted sm:text-sm">
          <Shield size={18} className="mt-0.5 shrink-0 text-brand-700" />
          <p className="min-w-0 break-words">{changePasswordText.tip}</p>
        </div>

        <Field label={changePasswordText.currentLabel} htmlFor="temp-password">
          <PasswordInput
            id="temp-password"
            name="currentPassword"
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              if (error) setError("");
            }}
            required
            autoComplete="current-password"
          />
        </Field>

        <Field label={changePasswordText.newLabel} htmlFor="new-password">
          <PasswordInput
            id="new-password"
            name="newPassword"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              if (error) setError("");
            }}
            required
            minLength={6}
            autoComplete="new-password"
            placeholder={authText.passwordHint}
          />
        </Field>

        <Field label={changePasswordText.confirmLabel} htmlFor="confirm-password">
          <PasswordInput
            id="confirm-password"
            name="confirmPassword"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (error) setError("");
            }}
            required
            minLength={6}
            autoComplete="new-password"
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

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary min-h-12 w-full"
        >
          {submitting && <Spinner />}
          <span>{changePasswordText.button}</span>
        </button>
      </form>
    </AuthShell>
  );
}
