"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/Modal";
import Spinner from "@/components/Spinner";
import Toggle from "@/components/Toggle";
import { api, ApiError } from "@/lib/api";
import type { Faq } from "@/lib/types";

type FormState = {
  question: string;
  answer: string;
  isVisible: boolean;
};

const emptyForm: FormState = { question: "", answer: "", isVisible: true };

function FaqForm({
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
          <label htmlFor="faq-question" className="text-sm font-medium text-ink">
            Question
          </label>
          <span className="text-xs text-muted">{form.question.length}/200</span>
        </div>
        <input
          id="faq-question"
          className="input"
          value={form.question}
          maxLength={200}
          required
          onChange={(e) => setForm({ ...form, question: e.target.value })}
          placeholder="e.g. How do I join a class?"
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="faq-answer" className="text-sm font-medium text-ink">
            Answer
          </label>
          <span className="text-xs text-muted">{form.answer.length}/1500</span>
        </div>
        <textarea
          id="faq-answer"
          className="input min-h-32 resize-y"
          value={form.answer}
          maxLength={1500}
          required
          rows={5}
          onChange={(e) => setForm({ ...form, answer: e.target.value })}
          placeholder="Write a clear, helpful answer."
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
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
          Save FAQ
        </button>
      </div>
    </form>
  );
}

export default function AdminFaqsPage() {
  const [faqs, setFaqs] = useState<Faq[] | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [modal, setModal] = useState<{ mode: "add" } | { mode: "edit"; faq: Faq } | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await api<{ faqs: Faq[] }>("/api/admin/faqs");
        if (cancelled) return;
        setFaqs(data.faqs);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "Could not load FAQs");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  function retry() {
    setError("");
    setFaqs(null);
    setRetryKey((n) => n + 1);
  }

  async function handleSave(values: FormState) {
    setSaving(true);
    setFormError("");
    try {
      if (modal?.mode === "edit") {
        const data = await api<{ faq: Faq }>(`/api/admin/faqs/${modal.faq._id}`, {
          method: "PATCH",
          body: values,
        });
        setFaqs((prev) => prev?.map((f) => (f._id === data.faq._id ? data.faq : f)) ?? prev);
        toast.success("FAQ updated");
      } else {
        const highest = (faqs ?? []).reduce((max, f) => Math.max(max, f.order), -1);
        const data = await api<{ faq: Faq }>("/api/admin/faqs", {
          method: "POST",
          body: { ...values, order: highest + 1 },
        });
        setFaqs((prev) => [...(prev ?? []), data.faq]);
        toast.success("FAQ added");
      }
      setModal(null);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function toggleVisible(faq: Faq) {
    setBusyId(faq._id);
    try {
      const data = await api<{ faq: Faq }>(`/api/admin/faqs/${faq._id}`, {
        method: "PATCH",
        body: { isVisible: !faq.isVisible },
      });
      setFaqs((prev) => prev?.map((f) => (f._id === faq._id ? data.faq : f)) ?? prev);
      toast.success(data.faq.isVisible ? "FAQ is now visible" : "FAQ hidden");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(faq: Faq) {
    if (!window.confirm(`Delete this FAQ? This cannot be undone.`)) return;
    setBusyId(faq._id);
    try {
      await api(`/api/admin/faqs/${faq._id}`, { method: "DELETE" });
      setFaqs((prev) => prev?.filter((f) => f._id !== faq._id) ?? prev);
      toast.success("FAQ deleted");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  async function move(id: string, direction: -1 | 1) {
    if (!faqs || moving) return;
    const index = faqs.findIndex((f) => f._id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= faqs.length) return;

    const next = [...faqs];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);

    const previous = faqs;
    const renumbered = next.map((f, i) => ({ ...f, order: i }));
    const changed = next.filter((f, i) => f.order !== i);
    setFaqs(renumbered);
    setMoving(true);
    try {
      await Promise.all(
        changed.map((f) => {
          const newIndex = renumbered.findIndex((n) => n._id === f._id);
          return api<{ faq: Faq }>(`/api/admin/faqs/${f._id}`, {
            method: "PATCH",
            body: { order: newIndex },
          });
        })
      );
    } catch (err) {
      setFaqs(previous);
      toast.error(err instanceof ApiError ? err.message : "Could not reorder FAQs");
    } finally {
      setMoving(false);
    }
  }

  return (
    <div>
      <Link href="/admin/content" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-brand-900">
        <ArrowLeft size={16} /> Content
      </Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">FAQs</h1>
          <p className="mt-1 text-muted">Answer common questions before they are asked.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError("");
            setModal({ mode: "add" });
          }}
          className="btn btn-primary"
        >
          <Plus size={18} /> Add FAQ
        </button>
      </div>

      <div className="mt-6 space-y-3">
        {error ? (
          <div className="card text-center">
            <p className="font-medium text-ink">We couldn&apos;t load the FAQs</p>
            <p className="mt-1 text-sm text-muted">{error}</p>
            <button onClick={retry} className="btn btn-primary mt-4">Try again</button>
          </div>
        ) : !faqs ? (
          [0, 1, 2].map((i) => (
            <div key={i} className="card space-y-3">
              <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200" />
            </div>
          ))
        ) : faqs.length === 0 ? (
          <div className="card text-center text-muted">
            No FAQs yet. Add common questions to help visitors.
          </div>
        ) : (
          faqs.map((faq, index) => {
            const busy = busyId === faq._id;
            return (
              <div key={faq._id} className="card space-y-4">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-ink">{faq.question}</h2>
                      {!faq.isVisible && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                          Hidden
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted line-clamp-2">
                      {faq.answer}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col gap-1">
                    <button
                      type="button"
                      aria-label="Move up"
                      disabled={moving || index === 0}
                      onClick={() => move(faq._id, -1)}
                      className="rounded-lg p-1.5 text-muted transition hover:bg-brand-50 disabled:opacity-40"
                    >
                      <ChevronUp size={18} />
                    </button>
                    <button
                      type="button"
                      aria-label="Move down"
                      disabled={moving || index === faqs.length - 1}
                      onClick={() => move(faq._id, 1)}
                      className="rounded-lg p-1.5 text-muted transition hover:bg-brand-50 disabled:opacity-40"
                    >
                      <ChevronDown size={18} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                  <Toggle
                    label="Visible"
                    checked={faq.isVisible}
                    disabled={busy}
                    onChange={() => toggleVisible(faq)}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setFormError("");
                        setModal({ mode: "edit", faq });
                      }}
                      className="btn btn-outline min-h-10 px-3 py-2 text-sm"
                    >
                      <Pencil size={16} /> Edit
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(faq)}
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
          title={modal.mode === "edit" ? "Edit FAQ" : "Add FAQ"}
          onClose={() => {
            if (!saving) setModal(null);
          }}
          maxWidth="max-w-lg"
        >
          <FaqForm
            initial={
              modal.mode === "edit"
                ? { question: modal.faq.question, answer: modal.faq.answer, isVisible: modal.faq.isVisible }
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
