"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Field from "@/components/Field";
import Modal from "@/components/Modal";
import Spinner from "@/components/Spinner";
import StarRating from "@/components/StarRating";
import Toggle from "@/components/Toggle";
import { api, ApiError } from "@/lib/api";
import type { Review } from "@/lib/types";

type ReviewType = "guardian" | "student";
type Filter = "all" | "guardian" | "student";

type FormState = {
  name: string;
  role: string;
  text: string;
  rating: number;
  type: ReviewType;
  isVisible: boolean;
};

const emptyForm: FormState = {
  name: "",
  role: "",
  text: "",
  rating: 5,
  type: "guardian",
  isVisible: true,
};

function ReviewForm({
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
      <Field label="Name" htmlFor="review-name">
        <input
          id="review-name"
          className="input"
          value={form.name}
          maxLength={80}
          required
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. Rahim Uddin"
        />
      </Field>

      <div>
        <p className="mb-1.5 block text-sm font-medium text-ink">Type</p>
        <div className="grid grid-cols-2 gap-2">
          {(["guardian", "student"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setForm({ ...form, type: value })}
              className={`btn min-h-11 ${
                form.type === value ? "btn-primary" : "btn-outline"
              }`}
            >
              {value === "guardian" ? "Parent / Guardian" : "Student"}
            </button>
          ))}
        </div>
      </div>

      <Field label="Role / relation" htmlFor="review-role" hint="Optional, e.g. Parent of Class 9 student">
        <input
          id="review-role"
          className="input"
          value={form.role}
          maxLength={100}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          placeholder="e.g. Class 10 student"
        />
      </Field>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="review-text" className="text-sm font-medium text-ink">
            Review
          </label>
          <span className="text-xs text-muted">{form.text.length}/600</span>
        </div>
        <textarea
          id="review-text"
          className="input min-h-28 resize-y"
          value={form.text}
          maxLength={600}
          required
          rows={4}
          onChange={(e) => setForm({ ...form, text: e.target.value })}
          placeholder="What did they say about the classes?"
        />
      </div>

      <StarRating
        value={form.rating}
        onChange={(rating) => setForm({ ...form, rating })}
      />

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
          Save review
        </button>
      </div>
    </form>
  );
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");
  const [modal, setModal] = useState<{ mode: "add" } | { mode: "edit"; review: Review } | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await api<{ reviews: Review[] }>("/api/admin/reviews");
        if (cancelled) return;
        setReviews(data.reviews);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "Could not load reviews");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  function retry() {
    setError("");
    setReviews(null);
    setRetryKey((n) => n + 1);
  }

  const filtered =
    reviews?.filter((review) => (filter === "all" ? true : review.type === filter)) ?? [];

  async function handleSave(values: FormState) {
    setSaving(true);
    setFormError("");
    try {
      if (modal?.mode === "edit") {
        const data = await api<{ review: Review }>(`/api/admin/reviews/${modal.review._id}`, {
          method: "PATCH",
          body: values,
        });
        setReviews((prev) => prev?.map((r) => (r._id === data.review._id ? data.review : r)) ?? prev);
        toast.success("Review updated");
      } else {
        const highest = (reviews ?? []).reduce((max, r) => Math.max(max, r.order), -1);
        const data = await api<{ review: Review }>("/api/admin/reviews", {
          method: "POST",
          body: { ...values, order: highest + 1 },
        });
        setReviews((prev) => [...(prev ?? []), data.review]);
        toast.success("Review added");
      }
      setModal(null);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function toggleVisible(review: Review) {
    setBusyId(review._id);
    try {
      const data = await api<{ review: Review }>(`/api/admin/reviews/${review._id}`, {
        method: "PATCH",
        body: { isVisible: !review.isVisible },
      });
      setReviews((prev) => prev?.map((r) => (r._id === review._id ? data.review : r)) ?? prev);
      toast.success(data.review.isVisible ? "Review is now visible" : "Review hidden");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(review: Review) {
    if (!window.confirm(`Delete the review by "${review.name}"? This cannot be undone.`)) return;
    setBusyId(review._id);
    try {
      await api(`/api/admin/reviews/${review._id}`, { method: "DELETE" });
      setReviews((prev) => prev?.filter((r) => r._id !== review._id) ?? prev);
      toast.success("Review deleted");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  async function move(reviewId: string, direction: -1 | 1) {
    if (!reviews || moving) return;
    const index = reviews.findIndex((r) => r._id === reviewId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= reviews.length) return;

    const next = [...reviews];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);

    const previous = reviews;
    const changed = next.filter((r, i) => r.order !== i);
    const renumbered = next.map((r, i) => ({ ...r, order: i }));
    setReviews(renumbered);
    setMoving(true);

    try {
      await Promise.all(
        changed.map((r) => {
          const newIndex = renumbered.findIndex((n) => n._id === r._id);
          return api<{ review: Review }>(`/api/admin/reviews/${r._id}`, {
            method: "PATCH",
            body: { order: newIndex },
          });
        })
      );
    } catch (err) {
      setReviews(previous);
      toast.error(err instanceof ApiError ? err.message : "Could not reorder reviews");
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
          <h1 className="text-2xl font-bold text-ink">Reviews</h1>
          <p className="mt-1 text-muted">Show real words from parents and students.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError("");
            setModal({ mode: "add" });
          }}
          className="btn btn-primary"
        >
          <Plus size={18} /> Add review
        </button>
      </div>

      <div role="tablist" aria-label="Filter reviews" className="mt-6 flex gap-2">
        {([
          { value: "all", label: "All" },
          { value: "guardian", label: "Parents" },
          { value: "student", label: "Students" },
        ] as const).map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={filter === tab.value}
            onClick={() => setFilter(tab.value)}
            className={`btn min-h-10 flex-1 px-3 py-2 text-sm sm:flex-none sm:px-5 ${
              filter === tab.value ? "btn-primary" : "btn-outline"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {error ? (
          <div className="card text-center">
            <p className="font-medium text-ink">We couldn&apos;t load the reviews</p>
            <p className="mt-1 text-sm text-muted">{error}</p>
            <button onClick={retry} className="btn btn-primary mt-4">Try again</button>
          </div>
        ) : !reviews ? (
          [0, 1, 2].map((i) => (
            <div key={i} className="card space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 animate-pulse rounded-full bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-1/4 animate-pulse rounded bg-slate-200" />
                </div>
              </div>
              <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="card text-center text-muted">
            {filter === "all"
              ? "No reviews yet. Add the first one to show on the home page."
              : `No ${filter === "guardian" ? "parent" : "student"} reviews yet.`}
          </div>
        ) : (
          filtered.map((review) => {
            const index = reviews.findIndex((r) => r._id === review._id);
            const busy = busyId === review._id;
            const initial = review.name.trim().charAt(0).toUpperCase() || "?";
            return (
              <div key={review._id} className="card space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 font-display font-semibold text-brand-900">
                    {initial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-ink">{review.name}</p>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-muted">
                        {review.type === "guardian" ? "Parent" : "Student"}
                      </span>
                      {!review.isVisible && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                          Hidden
                        </span>
                      )}
                    </div>
                    {review.role && <p className="text-sm text-muted">{review.role}</p>}
                    <StarRating value={review.rating} />
                  </div>

                  <div className="flex shrink-0 flex-col gap-1">
                    <button
                      type="button"
                      aria-label="Move up"
                      disabled={moving || index === 0}
                      onClick={() => move(review._id, -1)}
                      className="rounded-lg p-1.5 text-muted transition hover:bg-brand-50 disabled:opacity-40"
                    >
                      <ChevronUp size={18} />
                    </button>
                    <button
                      type="button"
                      aria-label="Move down"
                      disabled={moving || index === reviews.length - 1}
                      onClick={() => move(review._id, 1)}
                      className="rounded-lg p-1.5 text-muted transition hover:bg-brand-50 disabled:opacity-40"
                    >
                      <ChevronDown size={18} />
                    </button>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-muted line-clamp-4">{review.text}</p>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                  <Toggle
                    label="Visible"
                    checked={review.isVisible}
                    disabled={busy}
                    onChange={() => toggleVisible(review)}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setFormError("");
                        setModal({ mode: "edit", review });
                      }}
                      className="btn btn-outline min-h-10 px-3 py-2 text-sm"
                    >
                      <Pencil size={16} /> Edit
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(review)}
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
          title={modal.mode === "edit" ? "Edit review" : "Add review"}
          onClose={() => {
            if (!saving) setModal(null);
          }}
          maxWidth="max-w-lg"
        >
          <ReviewForm
            initial={
              modal.mode === "edit"
                ? {
                    name: modal.review.name,
                    role: modal.review.role,
                    text: modal.review.text,
                    rating: modal.review.rating,
                    type: modal.review.type,
                    isVisible: modal.review.isVisible,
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
