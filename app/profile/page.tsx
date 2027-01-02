"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, LogOut, Save, Shield, Trash2 } from "lucide-react";
import Avatar from "@/components/Avatar";
import { AVATARS } from "@/lib/avatars";
import Field from "@/components/Field";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PasswordInput from "@/components/PasswordInput";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiError, friendlyError, tokenStore } from "@/lib/api";
import { clearStudentSummaryCache } from "@/lib/useStudentSummary";
import { compressImage, uploadToCloudinary, type CloudinarySign, ImageUploadError } from "@/lib/imageUpload";
import type { User } from "@/lib/types";
import { photoText, studentText } from "@/lib/text";
import { toast } from "sonner";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, signOut, updateUser } = useAuth();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [avatar, setAvatar] = useState("");
  const [photo, setPhoto] = useState("");
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState<"idle" | "compressing" | "uploading" | "removing">("idle");
  const [photoProgress, setPhotoProgress] = useState(0);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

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
      setPhoto(user.photo || "");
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
      toast.error(friendlyError(err, studentText.loadError));
    } finally {
      setSaving(false);
    }
  }

  function photoErrorMessage(err: unknown): string {
    if (err instanceof ImageUploadError) {
      if (err.code === "NOT_IMAGE") return photoText.notImage;
      if (err.code === "TOO_BIG") return photoText.tooBig;
    }
    if (err instanceof ApiError && err.message === "Photo upload is not configured") {
      return photoText.notConfigured;
    }
    return friendlyError(err, photoText.failed);
  }

  async function onPhotoFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.currentTarget.value = "";
    if (!file || !user) return;
    setPhotoBusy("compressing");
    setPhotoProgress(0);
    try {
      const blob = await compressImage(file, { maxSide: 512, quality: 0.8, square: true });
      setPhotoBusy("uploading");
      const sign = await api<CloudinarySign>("/api/auth/photo/sign", { method: "POST" });
      const uploaded = await uploadToCloudinary(sign, blob, (p) => setPhotoProgress(p), "photo.jpg");
      const data = await api<{ user: User }>("/api/auth/profile", {
        method: "PATCH",
        body: { photo: uploaded.url },
      });
      updateUser(data.user);
      setPhoto(data.user.photo || uploaded.url);
      toast.success(photoText.saved);
    } catch (err) {
      toast.error(photoErrorMessage(err));
    } finally {
      setPhotoBusy("idle");
      setPhotoProgress(0);
    }
  }

  async function onRemovePhoto() {
    if (!user || !photo) return;
    if (!window.confirm(photoText.confirmRemove)) return;
    setPhotoBusy("removing");
    try {
      const data = await api<{ user: User }>("/api/auth/profile", {
        method: "PATCH",
        body: { photo: "" },
      });
      updateUser(data.user);
      setPhoto("");
      toast.success(photoText.removed);
    } catch (err) {
      toast.error(friendlyError(err, photoText.failed));
    } finally {
      setPhotoBusy("idle");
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
      const result = await api<{ message: string; user?: User; token?: string }>("/api/auth/password", {
        method: "PATCH",
        body: { currentPassword, newPassword },
      });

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

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success(studentText.profile.passwordChanged);
    } catch (err) {
      toast.error(friendlyError(err, studentText.loadError));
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
          <Avatar name={name || user.name} avatar={avatar} photo={photo} size="lg" />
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
            <div className="space-y-3">
              <p className="text-sm font-semibold text-ink">{photoText.title}</p>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={onPhotoFileChange}
                />
                <button
                  type="button"
                  className="btn btn-outline min-h-11"
                  disabled={photoBusy !== "idle"}
                  onClick={() => photoInputRef.current?.click()}
                >
                  <ImagePlus size={16} />
                  {photo ? photoText.change : photoText.upload}
                </button>
                {photo && (
                  <button
                    type="button"
                    className="btn btn-outline min-h-11 border-red-200 text-danger hover:bg-red-50"
                    disabled={photoBusy !== "idle"}
                    onClick={onRemovePhoto}
                  >
                    <Trash2 size={16} />
                    {photoText.remove}
                  </button>
                )}
                {photoBusy !== "idle" && (
                  <span className="inline-flex items-center gap-2 text-sm text-muted">
                    <Spinner className="h-4 w-4" />
                    {photoBusy === "compressing"
                      ? photoText.compressing
                      : photoBusy === "uploading"
                        ? `${photoText.uploading} ${photoProgress}%`
                        : photoText.removing}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted">{photoText.hint}</p>
            </div>

            <div>
              <p className="text-sm font-semibold text-ink">{photoText.orAvatar}</p>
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
