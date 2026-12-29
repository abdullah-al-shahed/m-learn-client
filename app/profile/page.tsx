"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Save, Shield } from "lucide-react";
import Avatar from "@/components/Avatar";
import { AVATARS } from "@/lib/avatars";
import Field from "@/components/Field";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PasswordInput from "@/components/PasswordInput";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiError } from "@/lib/api";
import type { User } from "@/lib/types";
import { studentText } from "@/lib/text";
import { toast } from "sonner";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, signOut, updateUser } = useAuth();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [avatar, setAvatar] = useState("");
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/sign-in?next=%2Fprofile");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    const id = window.setTimeout(() => {
      setName(user.name || "");
      setPhone(user.phone || "");
      setGuardianPhone(user.guardianPhone || "");
      setAvatar(user.avatar || "");
    }, 0);
    return () => {
      window.clearTimeout(id);
    };
  }, [user]);

  async function onSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const data = await api<{ user: User }>("/api/auth/profile", {
        method: "PATCH",
        body: { name, phone, guardianPhone, avatar },
      });
      updateUser(data.user);
      toast.success(studentText.profile.saved);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : studentText.loadError);
    } finally {
      setSaving(false);
    }
  }

  async function onChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error(studentText.profile.mismatch);
      return;
    }
    setChanging(true);
    try {
      await api<{ message: string }>("/api/auth/password", {
        method: "PATCH",
        body: { currentPassword, newPassword },
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success(studentText.profile.passwordChanged);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : studentText.loadError);
    } finally {
      setChanging(false);
    }
  }

  function handleLogout() {
    signOut();
    router.replace("/");
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[70vh] max-w-3xl px-4 py-6 sm:px-5 sm:py-8">
        <div className="mb-6 flex items-center gap-4">
          <Avatar name={name || user.name} avatar={avatar} size="lg" />
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-ink">{studentText.profile.title}</h1>
            <p className="truncate text-sm text-muted">{user.email}</p>
            {user.studentId && (
              <p className="mt-1 text-xs font-medium text-brand-700">
                {studentText.studentId}: {user.studentId}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <form onSubmit={onSaveProfile} className="card space-y-5">
            <div>
              <p className="text-sm font-semibold text-ink">{studentText.profile.chooseAvatar}</p>
              <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
                {AVATARS.map((item) => {
                  const selected = avatar === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAvatar(item.id)}
                      aria-label={item.label}
                      aria-pressed={selected}
                      className={`flex min-h-14 items-center justify-center rounded-2xl border-2 p-1 transition ${
                        selected
                          ? "border-brand-600 bg-brand-50 ring-2 ring-brand-100"
                          : "border-transparent bg-slate-50 hover:border-slate-200"
                      }`}
                    >
                      <Avatar name={item.label} avatar={item.id} size="sm" />
                    </button>
                  );
                })}
              </div>
            </div>

            <Field label={studentText.profile.name} htmlFor="name">
              <input
                id="name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={studentText.profile.phone} htmlFor="phone">
                <input
                  id="phone"
                  className="input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="tel"
                />
              </Field>
              <Field label={studentText.profile.guardianPhone} htmlFor="guardianPhone">
                <input
                  id="guardianPhone"
                  className="input"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  inputMode="tel"
                />
              </Field>
            </div>

            <Field label={studentText.profile.email} htmlFor="email">
              <input id="email" className="input bg-slate-50 text-muted" value={user.email} disabled readOnly />
            </Field>

            <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={saving}>
              {saving ? <Spinner /> : <Save size={18} />}
              {studentText.profile.save}
            </button>
          </form>

          <form onSubmit={onChangePassword} className="card space-y-4">
            <div className="flex items-center gap-2">
              <Shield size={18} className="text-brand-700" />
              <h2 className="text-lg font-bold text-ink">{studentText.profile.passwordTitle}</h2>
            </div>

            <Field label={studentText.profile.currentPassword} htmlFor="currentPassword">
              <PasswordInput
                id="currentPassword"
                className="input"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </Field>

            <Field label={studentText.profile.newPassword} htmlFor="newPassword">
              <PasswordInput
                id="newPassword"
                className="input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
              />
            </Field>

            <Field label={studentText.profile.confirmPassword} htmlFor="confirmPassword">
              <PasswordInput
                id="confirmPassword"
                className="input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
              />
            </Field>

            <button type="submit" className="btn btn-outline w-full sm:w-auto" disabled={changing}>
              {changing ? <Spinner /> : null}
              {studentText.profile.changePassword}
            </button>
          </form>

          <div className="card">
            <button type="button" onClick={handleLogout} className="btn btn-outline w-full border-red-200 text-danger hover:bg-red-50 sm:w-auto">
              <LogOut size={18} />
              {studentText.profile.logout}
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
