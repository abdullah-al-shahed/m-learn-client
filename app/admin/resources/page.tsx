"use client";

import { useEffect, useState } from "react";
import { BookOpen, ExternalLink, FileQuestion, FileText, Library, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Field from "@/components/Field";
import Modal from "@/components/Modal";
import Spinner from "@/components/Spinner";
import Toggle from "@/components/Toggle";
import { api, ApiError } from "@/lib/api";
import { safeHref } from "@/lib/safeUrl";
import type { AdminResource, ResourceCategory } from "@/lib/types";

type Filter = "all" | ResourceCategory;

type FormState = {
  title: string;
  description: string;
  category: ResourceCategory;
  subject: string;
  url: string;
  isPublished: boolean;
};

const emptyForm: FormState = {
  title: "",
  description: "",
  category: "book",
  subject: "",
  url: "",
  isPublished: true,
};

const CATEGORY_LABELS: Record<ResourceCategory, string> = {
  book: "Book",
  question_paper: "Question paper",
  note: "Note",
  other: "Other",
};

const CATEGORY_BADGE: Record<ResourceCategory, string> = {
  book: "bg-sky-100 text-sky-700",
  question_paper: "bg-rose-100 text-rose-700",
  note: "bg-emerald-100 text-emerald-700",
  other: "bg-violet-100 text-violet-700",
};

function categoryIcon(category: ResourceCategory) {
  if (category === "book") return BookOpen;
  if (category === "question_paper") return FileQuestion;
  if (category === "note") return FileText;
  return Library;
}

function isHttpUrl(value: string): boolean {
  return /^https?:\/\/.+/i.test(value.trim());
}

function ResourceForm({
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
  const [localError, setLocalError] = useState("");

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!isHttpUrl(form.url)) {
          setLocalError("URL must start with http:// or https://");
          return;
        }
        setLocalError("");
        onSave({ ...form, url: form.url.trim() });
      }}
    >
      <Field label="Title" htmlFor="resource-title">
        <input
          id="resource-title"
          className="input"
          value={form.title}
          maxLength={180}
          required
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="e.g. HSC Physics Question 2024"
        />
      </Field>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="resource-description" className="text-sm font-medium text-ink">
            Description <span className="font-normal text-muted">(optional)</span>
          </label>
          <span className="text-xs text-muted">{form.description.length}/500</span>
        </div>
        <textarea
          id="resource-description"
          className="input min-h-24 resize-y"
          value={form.description}
          maxLength={500}
          rows={3}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Short note about this resource"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="resource-category" className="mb-1.5 block text-sm font-medium text-ink">
            Category
          </label>
          <select
            id="resource-category"
            className="input"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as ResourceCategory })}
          >
            <option value="book">Book</option>
            <option value="question_paper">Question paper</option>
            <option value="note">Note</option>
            <option value="other">Other</option>
          </select>
        </div>
        <Field label="Subject (optional)" htmlFor="resource-subject">
          <input
            id="resource-subject"
            className="input"
            value={form.subject}
            maxLength={80}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="e.g. Physics"
          />
        </Field>
      </div>

      <Field
        label="Link URL"
        htmlFor="resource-url"
        hint="Paste a link. For Google Drive: Share -> Anyone with the link -> Viewer, then copy the link."
      >
        <input
          id="resource-url"
          className="input"
          type="url"
          value={form.url}
          required
          onChange={(e) => setForm({ ...form, url: e.target.value })}
          placeholder="https://..."
        />
      </Field>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <Toggle
          label="Published (visible to students)"
          checked={form.isPublished}
          onChange={(isPublished) => setForm({ ...form, isPublished })}
        />
      </div>

      {(localError || error) && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {localError || error}
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} disabled={saving} className="btn btn-outline">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving && <Spinner />}
          Save resource
        </button>
      </div>
    </form>
  );
}

export default function AdminResourcesPage() {
  const [resources, setResources] = useState<AdminResource[] | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ mode: "add" } | { mode: "edit"; resource: AdminResource } | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => window.clearTimeout(id);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const params = new URLSearchParams();
        if (filter !== "all") params.set("category", filter);
        if (search) params.set("search", search);
        const qs = params.toString();
        const data = await api<{ resources: AdminResource[] }>(`/api/admin/resources${qs ? `?${qs}` : ""}`);
        if (cancelled) return;
        setResources(data.resources);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "Could not load resources");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [retryKey, filter, search]);

  function retry() {
    setError("");
    setResources(null);
    setRetryKey((n) => n + 1);
  }

  async function handleSave(values: FormState) {
    setSaving(true);
    setFormError("");
    try {
      if (modal?.mode === "edit") {
        const data = await api<{ resource: AdminResource }>(`/api/admin/resources/${modal.resource.id}`, {
          method: "PATCH",
          body: values,
        });
        setResources((prev) => prev?.map((r) => (r.id === data.resource.id ? data.resource : r)) ?? prev);
        toast.success("Resource updated");
      } else {
        const data = await api<{ resource: AdminResource }>("/api/admin/resources", {
          method: "POST",
          body: values,
        });
        setResources((prev) => [data.resource, ...(prev ?? [])]);
        toast.success("Resource added");
      }
      setModal(null);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(resource: AdminResource) {
    setBusyId(resource.id);
    try {
      const data = await api<{ resource: AdminResource }>(`/api/admin/resources/${resource.id}`, {
        method: "PATCH",
        body: { isPublished: !resource.isPublished },
      });
      setResources((prev) => prev?.map((r) => (r.id === resource.id ? data.resource : r)) ?? prev);
      toast.success(data.resource.isPublished ? "Resource published" : "Resource hidden");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(resource: AdminResource) {
    if (!window.confirm(`Delete "${resource.title}"? This cannot be undone.`)) return;
    setBusyId(resource.id);
    try {
      await api(`/api/admin/resources/${resource.id}`, { method: "DELETE" });
      setResources((prev) => prev?.filter((r) => r.id !== resource.id) ?? prev);
      toast.success("Resource deleted");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "book", label: "Books" },
    { value: "question_paper", label: "Question papers" },
    { value: "note", label: "Notes" },
    { value: "other", label: "Other" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Resources</h1>
          <p className="mt-1 text-muted">Share books, question papers, and notes with students.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError("");
            setModal({ mode: "add" });
          }}
          className="btn btn-primary"
        >
          <Plus size={18} /> Add resource
        </button>
      </div>

      <div className="mt-6 space-y-4">
        <div className="relative max-w-md">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search resources..."
            aria-label="Search resources"
            className="input !pl-11"
          />
        </div>

        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                filter === item.value ? "bg-brand-800 text-white" : "bg-white text-muted ring-1 ring-line hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {error ? (
          <div className="card text-center">
            <p className="font-medium text-ink">We couldn&apos;t load the resources</p>
            <p className="mt-1 text-sm text-muted">{error}</p>
            <button onClick={retry} className="btn btn-primary mt-4">Try again</button>
          </div>
        ) : !resources ? (
          [0, 1, 2].map((i) => (
            <div key={i} className="card space-y-3">
              <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
              <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
            </div>
          ))
        ) : resources.length === 0 ? (
          <div className="card text-center text-muted">
            <Library size={28} className="mx-auto mb-2 text-slate-400" />
            {search || filter !== "all" ? "No resources match these filters." : "No resources yet. Add one to share with students."}
          </div>
        ) : (
          resources.map((resource) => {
            const busy = busyId === resource.id;
            const Icon = categoryIcon(resource.category);
            return (
              <div key={resource.id} className="card space-y-4">
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${CATEGORY_BADGE[resource.category]}`}>
                    <Icon size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-ink">{resource.title}</h2>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${CATEGORY_BADGE[resource.category]}`}>
                        {CATEGORY_LABELS[resource.category]}
                      </span>
                      {resource.subject && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-muted">
                          {resource.subject}
                        </span>
                      )}
                      {resource.isSample && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          Sample
                        </span>
                      )}
                      {!resource.isPublished && (
                        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          Hidden
                        </span>
                      )}
                    </div>
                    {resource.description && (
                      <p className="mt-2 text-sm leading-relaxed text-muted line-clamp-2">{resource.description}</p>
                    )}
                    <p className="mt-2 truncate text-xs text-muted">{resource.url}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-line pt-3 sm:flex-row sm:items-center sm:justify-between">
                  <Toggle
                    label="Published"
                    checked={resource.isPublished}
                    disabled={busy}
                    onChange={() => togglePublished(resource)}
                  />
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={safeHref(resource.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline min-h-10 px-3 py-2 text-sm"
                    >
                      <ExternalLink size={16} /> Open link
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setFormError("");
                        setModal({ mode: "edit", resource });
                      }}
                      className="btn btn-outline min-h-10 px-3 py-2 text-sm"
                    >
                      <Pencil size={16} /> Edit
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(resource)}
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
          title={modal.mode === "edit" ? "Edit resource" : "Add resource"}
          onClose={() => {
            if (!saving) setModal(null);
          }}
          maxWidth="max-w-lg"
        >
          <ResourceForm
            initial={
              modal.mode === "edit"
                ? {
                    title: modal.resource.title,
                    description: modal.resource.description,
                    category: modal.resource.category,
                    subject: modal.resource.subject,
                    url: modal.resource.url,
                    isPublished: modal.resource.isPublished,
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
