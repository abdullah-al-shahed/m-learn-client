"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, ChevronDown, ChevronUp, Pin } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiError } from "@/lib/api";
import { formatDateTime, isNewNoticeAt } from "@/lib/format";
import type { Notice } from "@/lib/types";
import { studentText } from "@/lib/text";

function currentTime(): number {
  return Date.now();
}

function NoticeCard({
  notice,
  now,
}: {
  notice: Notice;
  now: number;
}) {
  const [open, setOpen] = useState(false);
  const long = notice.body.length > 180;
  const isNew = isNewNoticeAt(notice.createdAt, now);

  return (
    <article className={`card ${notice.isImportant ? "border-amber-200 bg-amber-50/40" : ""}`}>
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            notice.isImportant ? "bg-amber-100 text-amber-700" : "bg-brand-50 text-brand-700"
          }`}
        >
          {notice.isImportant ? <Pin size={18} /> : <Bell size={18} />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-ink">{notice.title}</h2>
            {notice.isImportant && (
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-danger">
                {studentText.important}
              </span>
            )}
            {isNew && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                {studentText.newBadge}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-muted">{formatDateTime(notice.createdAt)}</p>
          <div className="mt-3 text-sm leading-relaxed text-slate-700">
            <p className={open || !long ? "whitespace-pre-line" : "line-clamp-3 whitespace-pre-line"}>
              {notice.body}
            </p>
            {long && (
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-900"
              >
                {open ? studentText.notices.less : studentText.notices.more}
                {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function NoticesPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [notices, setNotices] = useState<Notice[] | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!loading && !user) router.replace("/sign-in?next=%2Fnotices");
  }, [loading, user, router]);

  useEffect(() => {
    if (loading || !user) return;
    let cancelled = false;
    // defer now to avoid sync Date access in effect body? compute via helper outside render; but effect body can call helper.
    Promise.resolve().then(() => {
      if (!cancelled) setNow(currentTime());
    });
    api<{ notices: Notice[] }>("/api/content/notices")
      .then((data) => {
        if (!cancelled) setNotices(data.notices);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : studentText.loadError);
      });
    return () => {
      cancelled = true;
    };
  }, [loading, user, retryKey]);

  function retry() {
    setError("");
    setNotices(null);
    setRetryKey((n) => n + 1);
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
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
            <Bell size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-ink">{studentText.notices.title}</h1>
            <p className="text-sm text-muted">{user.name}</p>
          </div>
        </div>

        {error ? (
          <div className="card text-center">
            <p className="font-medium text-ink">{studentText.loadError}</p>
            <p className="mt-1 text-sm text-muted">{error}</p>
            <button onClick={retry} className="btn btn-primary mt-4">
              {studentText.retry}
            </button>
          </div>
        ) : notices === null ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card h-28 animate-pulse bg-slate-100" />
            ))}
          </div>
        ) : notices.length === 0 ? (
          <div className="card py-10 text-center">
            <Bell size={32} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium text-ink">{studentText.notices.empty}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notices.map((notice) => (
              <NoticeCard key={notice._id} notice={notice} now={now} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
