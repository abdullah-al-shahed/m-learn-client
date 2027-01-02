"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Megaphone, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/Modal";
import Spinner from "@/components/Spinner";
import Toggle from "@/components/Toggle";
import { api, ApiError } from "@/lib/api";
import type { Notice } from "@/lib/types";

type FormState = {
  title: string;
  body: string;
  isImportant: boolean;
  isVisible: boolean;
};

const emptyForm: FormState = {
  title: "",
  body: "",
  isImportant: false,
  isVisible: true,
};

function NoticeForm({
  initial,
  saving,
  error,
  onCancel,
  onSave,
}: {
  initial: FormState;
  saving: boolean;
  error: string;
  onCancel: () => void;
  onSave: (values: FormState) => void;
}) {
  const [form, setForm] = useState<FormState>(initial);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(form);
      }}
    >
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="notice-title" className="text-sm font-medium text-ink">
            Title
          </label>
          <span className="text-xs text-muted">{form.title.length}/150</span>
        </div>
        <input
          id="notice-title"
          className="input"
          value={form.title}
          maxLength={150}
          required
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="e.g. Class routine updated"
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="notice-body" className="text-sm font-medium text-ink">
            Body
          </label>
          <span className="text-xs text-muted">{form.body.length}/2000</span>
        </div>
        <textarea
          id="notice-body"
          className="input min-h-32 resize-y"
          value={form.body}
          maxLength={2000}
          rows={5}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          placeholder="Add details for students (optional)."
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <Toggle
          label="Mark as important"
          checked={form.isImportant}
          onChange={(isImportant) => setForm({ ...form, isImportant })}
        />
        <Toggle
          label="Visible on the website"
          checked={form.isVisible}
          onChange={(isVisible) => setForm({ ...form, isVisible })}
        />
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} disabled={saving} className="btn btn-outline">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving && <Spinner />}
          Save notice
        </button>
      </div>
    </form>
  );
}

export default function AdminNoticesPage() {
  const [notices, setNotices] = useState<Notice[] | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [modal, setModal] = useState<{ mode: "add" } | { mode: "edit"; notice: Notice } | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await api<{ notices: Notice[] }>("/api/admin/notices");
        if (cancelled) return;
        setNotices(data.notices);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "Could not load notices");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  function retry() {
    setError("");
    setNotices(null);
    setRetryKey((n) => n + 1);
  }

  async function handleSave(values: FormState) {
    setSaving(true);
    setFormError("");
    try {
      if (modal?.mode === "edit") {
        const data = await api<{ notice: Notice }>(`/api/admin/notices/${modal.notice._id}`, {
          method: "PATCH",
          body: values,
        });
        setNotices((prev) => prev?.map((n) => (n._id === data.notice._id ? data.notice : n)) ?? prev);
        toast.success("Notice updated");
      } else {
        const data = await api<{ notice: Notice }>("/api/admin/notices", {
          method: "POST",
          body: values,
        });
        setNotices((prev) => [data.notice, ...(prev ?? [])]);
        toast.success("Notice added");
      }
      setModal(null);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function toggleVisible(notice: Notice) {
    setBusyId(notice._id);
    try {
      const data = await api<{ notice: Notice }>(`/api/admin/notices/${notice._id}`, {
        method: "PATCH",
        body: { isVisible: !notice.isVisible },
      });
      setNotices((prev) => prev?.map((n) => (n._id === notice._id ? data.notice : n)) ?? prev);
      toast.success(data.notice.isVisible ? "Notice is now visible" : "Notice hidden");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(notice: Notice) {
    if (!window.confirm(`Delete "${notice.title}"? This cannot be undone.`)) return;
    setBusyId(notice._id);
    try {
      await api(`/api/admin/notices/${notice._id}`, { method: "DELETE" });
      setNotices((prev) => prev?.filter((n) => n._id !== notice._id) ?? prev);
      toast.success("Notice deleted");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <Link href="/admin/content" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-brand-900">
        <ArrowLeft size={16} /> Content
      </Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Notices</h1>
          <p className="mt-1 text-muted">Post announcements and important updates.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError("");
            setModal({ mode: "add" });
          }}
          className="btn btn-primary"
        >
          <Plus size={18} /> Add notice
        </button>
      </div>

      <div className="mt-6 space-y-3">
        {error ? (
          <div className="card text-center">
            <p className="font-medium text-ink">We couldn&apos;t load the notices</p>
            <p className="mt-1 text-sm text-muted">{error}</p>
            <button onClick={retry} className="btn btn-primary mt-4">Try again</button>
          </div>
        ) : !notices ? (
          [0, 1, 2].map((i) => (
            <div key={i} className="card space-y-3">
              <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
            </div>
          ))
        ) : notices.length === 0 ? (
          <div className="card text-center text-muted">
            <Megaphone size={28} className="mx-auto mb-2 text-slate-400" />
            No notices yet. Add an announcement for your students.
          </div>
        ) : (
          notices.map((notice) => {
            const busy = busyId === notice._id;
            return (
              <div key={notice._id} className="card space-y-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-ink">{notice.title}</h2>
                    {notice.isImportant && (
                      <span className="rounded-full bg-accent-400/20 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        Important
                      </span>
                    )}
                    {!notice.isVisible && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                        Hidden
                      </span>
                    )}
                  </div>
                  {notice.body && (
                    <p className="mt-2 text-sm leading-relaxed text-muted line-clamp-3">
                      {notice.body}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                  <Toggle
                    label="Visible"
                    checked={notice.isVisible}
                    disabled={busy}
                    onChange={() => toggleVisible(notice)}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setFormError("");
                        setModal({ mode: "edit", notice });
                      }}
                      className="btn btn-outline min-h-10 px-3 py-2 text-sm"
                    >
                      <Pencil size={16} /> Edit
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(notice)}
                      className="btn btn-outline min-h-10 border-red-200 px-3 py-2 text-sm text-danger hover:border-danger hover:bg-red-50"
                    >
                      {busy ? <Spinner /> : <Trash2 size={16} />} Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {modal && (
        <Modal
          title={modal.mode === "edit" ? "Edit notice" : "Add notice"}
          onClose={() => {
            if (!saving) setModal(null);
          }}
          maxWidth="max-w-lg"
        >
          <NoticeForm
            initial={
              modal.mode === "edit"
                ? {
                    title: modal.notice.title,
                    body: modal.notice.body,
                    isImportant: modal.notice.isImportant,
                    isVisible: modal.notice.isVisible,
                  }
                : emptyForm
            }
            saving={saving}
            error={formError}
            onCancel={() => setModal(null)}
            onSave={handleSave}
          />
        </Modal>
      )}
    </div>
  );
}
