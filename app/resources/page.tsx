"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, ExternalLink, FileQuestion, FileText, Library, Search } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { api, friendlyError } from "@/lib/api";
import { safeHref } from "@/lib/safeUrl";
import type { Resource, ResourceCategory } from "@/lib/types";
import { resourceText, studentText } from "@/lib/text";

type CategoryFilter = "all" | ResourceCategory;

type ResourcesResponse = {
  count: number;
  subjects: string[];
  resources: Resource[];
};

const CATEGORY_STYLE: Record<ResourceCategory, { icon: typeof BookOpen; tint: string; iconColor: string; badge: string }> = {
  book: { icon: BookOpen, tint: "bg-sky-50", iconColor: "text-sky-700", badge: "bg-sky-100 text-sky-700" },
  question_paper: { icon: FileQuestion, tint: "bg-rose-50", iconColor: "text-rose-700", badge: "bg-rose-100 text-rose-700" },
  note: { icon: FileText, tint: "bg-emerald-50", iconColor: "text-emerald-700", badge: "bg-emerald-100 text-emerald-700" },
  other: { icon: Library, tint: "bg-violet-50", iconColor: "text-violet-700", badge: "bg-violet-100 text-violet-700" },
};

function ResourceCard({ resource }: { resource: Resource }) {
  const style = CATEGORY_STYLE[resource.category] ?? CATEGORY_STYLE.other;
  const Icon = style.icon;
  return (
    <article className="card flex flex-col justify-between gap-4">
      <div className="flex items-start gap-3">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${style.tint} ${style.iconColor}`}>
          <Icon size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}>
              {resourceText.categories[resource.category]}
            </span>
            {resource.subject && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-muted">
                {resource.subject}
              </span>
            )}
          </div>
          <h2 className="mt-2 text-base font-bold text-ink">{resource.title}</h2>
          {resource.description && (
            <p className="mt-1 text-sm leading-relaxed text-muted">{resource.description}</p>
          )}
        </div>
      </div>

      <a
        href={safeHref(resource.url)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-primary w-full"
      >
        <ExternalLink size={18} />
        {resourceText.open}
      </a>
    </article>
  );
}

function ResourcesSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="card space-y-4">
          <div className="flex gap-3">
            <div className="h-12 w-12 animate-pulse rounded-2xl bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
            </div>
          </div>
          <div className="h-11 animate-pulse rounded-xl bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

export default function ResourcesPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [data, setData] = useState<ResourcesResponse | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [fetching, setFetching] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [subject, setSubject] = useState("all");

  useEffect(() => {
    if (!loading && !user) router.replace("/sign-in?next=%2Fresources");
  }, [loading, user, router]);

  useEffect(() => {
    if (loading || !user) return;
    if (user.role === "admin") router.replace("/admin/resources");
  }, [loading, user, router]);

  useEffect(() => {
    const id = window.setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => window.clearTimeout(id);
  }, [searchInput]);

  useEffect(() => {
    if (loading || !user || user.role === "admin") return;
    let cancelled = false;
    async function load() {
      await Promise.resolve();
      if (cancelled) return;
      setFetching(true);
      try {
        const params = new URLSearchParams();
        if (category !== "all") params.set("category", category);
        if (subject !== "all") params.set("subject", subject);
        if (search) params.set("search", search);
        const qs = params.toString();
        const res = await api<ResourcesResponse>(`/api/resources${qs ? `?${qs}` : ""}`);
        if (cancelled) return;
        setData(res);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(friendlyError(err, studentText.loadError));
      } finally {
        if (!cancelled) setFetching(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [loading, user, category, subject, search, retryKey]);

  const subjects = useMemo(() => {
    const list = data?.subjects ?? [];
    if (subject !== "all" && !list.includes(subject)) return [subject, ...list];
    return list;
  }, [data, subject]);

  const hasFilters = category !== "all" || subject !== "all" || search.length > 0;

  function retry() {
    setError("");
    setData(null);
    setRetryKey((n) => n + 1);
  }

  if (loading || !user || user.role === "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const categoryFilters: { value: CategoryFilter; label: string }[] = [
    { value: "all", label: resourceText.all },
    { value: "book", label: resourceText.categories.book },
    { value: "question_paper", label: resourceText.categories.question_paper },
    { value: "note", label: resourceText.categories.note },
    { value: "other", label: resourceText.categories.other },
  ];

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[70vh] max-w-5xl px-4 py-6 sm:px-5 sm:py-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
            <Library size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-ink">{resourceText.title}</h1>
            <p className="text-sm text-muted">{resourceText.subtitle}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={resourceText.searchPlaceholder}
              aria-label={resourceText.searchPlaceholder}
              className="input !pl-11"
            />
          </div>

          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {categoryFilters.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setCategory(item.value)}
                className={`min-h-11 shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  category === item.value
                    ? "bg-brand-900 text-white"
                    : "bg-white text-muted ring-1 ring-line hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {subjects.length > 0 && (
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              <button
                type="button"
                onClick={() => setSubject("all")}
                className={`min-h-10 shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  subject === "all" ? "bg-accent-400 text-ink" : "bg-slate-100 text-muted hover:text-ink"
                }`}
              >
                {resourceText.allSubjects}
              </button>
              {subjects.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSubject(item)}
                  className={`min-h-10 shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    subject === item ? "bg-accent-400 text-ink" : "bg-slate-100 text-muted hover:text-ink"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={`mt-6 transition ${fetching && data ? "opacity-60" : ""}`}>
          {error && !data ? (
            <div className="card text-center">
              <p className="font-medium text-ink">{studentText.loadError}</p>
              <p className="mt-1 text-sm text-muted">{error}</p>
              <button onClick={retry} className="btn btn-primary mt-4">
                {studentText.retry}
              </button>
            </div>
          ) : !data ? (
            <ResourcesSkeleton />
          ) : data.resources.length === 0 ? (
            <div className="card py-10 text-center">
              <Library size={32} className="mx-auto text-slate-300" />
              <p className="mt-3 font-medium text-ink">
                {hasFilters ? resourceText.emptyFiltered : resourceText.empty}
              </p>
              {error && <p className="mt-2 text-sm text-muted">{error}</p>}
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}
              <p className="mb-4 text-xs font-medium text-muted">{resourceText.openHint}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                {data.resources.map((resource) => (
                  <ResourceCard key={resource.id} resource={resource} />
                ))}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
