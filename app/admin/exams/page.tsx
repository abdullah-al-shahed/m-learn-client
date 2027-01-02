"use client";

import { useEffect, useState } from "react";
import { ClipboardList, Pencil, Plus, Trash2, Trophy, X } from "lucide-react";
import { toast } from "sonner";
import DeleteExamModal from "@/components/admin/DeleteExamModal";
import ExamForm from "@/components/admin/ExamForm";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import { examCourseLabel, formatDateTime } from "@/lib/format";
import type { Course, Exam } from "@/lib/types";
import Link from "next/link";

export default function AdminExamsPage() {
  const [exams, setExams] = useState<Exam[] | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Exam | null>(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      api<{ exams: Exam[] }>("/api/exams/admin/all"),
      api<{ courses: Course[] }>("/api/courses/admin/all"),
    ])
      .then(([examData, courseData]) => {
        if (cancelled) return;
        setExams(examData.exams);
        setCourses(courseData.courses);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Could not load exams",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  function retry() {
    setError("");
    setExams(null);
    setAttempt((n) => n + 1);
  }

  function handleCreated(exam: Exam) {
    setExams((previous) => [exam, ...(previous ?? [])]);
    setShowForm(false);
  }

  function handleUpdated(exam: Exam) {
    setExams((previous) =>
      previous
        ? previous.map((item) => (item._id === exam._id ? { ...item, ...exam } : item))
        : previous,
    );
    setEditingExam(null);
    // Refresh from server so populated fields (e.g. course) stay accurate
    api<{ exams: Exam[] }>("/api/exams/admin/all")
      .then((data) => setExams(data.exams))
      .catch(() => {});
  }

  async function togglePublish(exam: Exam) {
    setBusyId(exam._id);
    try {
      const data = await api<{ exam: Exam }>(`/api/exams/${exam._id}`, {
        method: "PATCH",
        body: { isPublished: !exam.isPublished },
      });
      setExams((previous) =>
        previous
          ? previous.map((item) =>
              item._id === exam._id
                ? { ...item, isPublished: data.exam.isPublished }
                : item,
            )
          : previous,
      );
      toast.success(
        data.exam.isPublished ? "Exam published" : "Exam unpublished",
      );
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Something went wrong",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Exams</h1>
          <p className="mt-1 text-muted">
            Create exams and publish them to students.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingExam(null);
            setShowForm((value) => !value);
          }}
          className={`btn shrink-0 ${showForm ? "btn-outline" : "btn-primary"}`}
        >
          {showForm ? (
            <>
              <X size={18} /> Close
            </>
          ) : (
            <>
              <Plus size={18} /> New exam
            </>
          )}
        </button>
      </div>

      {showForm && (
        <div className="mt-6">
          <ExamForm courses={courses} onCreated={handleCreated} />
        </div>
      )}

      {editingExam && (
        <div className="mt-6">
          <ExamForm
            key={editingExam._id}
            courses={courses}
            exam={editingExam}
            onSaved={handleUpdated}
            onCancelEdit={() => setEditingExam(null)}
          />
        </div>
      )}

      <div className="mt-6 space-y-3">
        {error ? (
          <div className="card text-center">
            <p className="font-medium text-ink">
              We couldn&apos;t load the exams
            </p>
            <p className="mt-1 text-sm text-muted">{error}</p>
            <button onClick={retry} className="btn btn-primary mt-4">
              Try again
            </button>
          </div>
        ) : exams === null ? (
          <>
            {[0, 1, 2].map((i) => (
              <div key={i} className="card space-y-3">
                <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
              </div>
            ))}
          </>
        ) : exams.length === 0 ? (
          <div className="card text-center text-muted">
            No exams yet. Press <strong>New exam</strong> to create the first
            one.
          </div>
        ) : (
          exams.map((exam) => {
            const noQuestions = exam.totalMarks === 0;
            const busy = busyId === exam._id;

            const isWritten = (exam.kind ?? "mcq") === "written";

            return (
              <div key={exam._id} className="card space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-ink">
                      {exam.title}
                    </h3>
                    <p className="mt-0.5 truncate text-sm text-muted">
                      {examCourseLabel(exam)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        isWritten
                          ? "bg-violet-100 text-violet-700"
                          : "bg-sky-100 text-sky-700"
                      }`}
                    >
                      {isWritten ? "Written" : "MCQ"}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        exam.isPublished
                          ? "bg-green-100 text-green-800"
                          : "bg-slate-100 text-muted"
                      }`}
                    >
                      {exam.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-4">
                  <div>
                    <dt className="text-muted">Opens</dt>
                    <dd className="font-medium text-ink">
                      {formatDateTime(exam.startAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Closes</dt>
                    <dd className="font-medium text-ink">
                      {formatDateTime(exam.endAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Duration</dt>
                    <dd className="font-medium text-ink">
                      {exam.durationMin} min
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Total marks</dt>
                    <dd className="font-medium text-ink">{exam.totalMarks}</dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => togglePublish(exam)}
                    disabled={busy || (!exam.isPublished && noQuestions && !isWritten)}
                    className={`btn ${exam.isPublished ? "btn-outline" : "btn-primary"}`}
                  >
                    {busy ? (
                      <Spinner />
                    ) : exam.isPublished ? (
                      "Unpublish"
                    ) : (
                      "Publish"
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingExam(exam);
                    }}
                    className="btn btn-outline"
                  >
                    <Pencil size={18} /> Edit
                  </button>

                  <Link
                    href={`/admin/exams/${exam._id}`}
                    className="btn btn-outline"
                  >
                    <ClipboardList size={18} /> {isWritten ? "Details" : "Questions"}
                  </Link>

                  <Link
                    href={`/admin/exams/${exam._id}/results`}
                    className="btn btn-outline"
                  >
                    <Trophy size={18} /> Results
                  </Link>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(exam)}
                    disabled={busy}
                    className="btn btn-outline border-red-200 text-danger hover:border-danger hover:bg-red-50"
                  >
                    <Trash2 size={18} /> Delete exam
                  </button>

                  {!exam.isPublished && noQuestions && !isWritten && (
                    <p className="text-xs text-muted">
                      Add questions before publishing.
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {deleteTarget && (
        <DeleteExamModal
          exam={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={() => {
            const removedId = deleteTarget._id;
            setDeleteTarget(null);
            setExams((previous) =>
              previous ? previous.filter((item) => item._id !== removedId) : previous
            );
          }}
        />
      )}
    </div>
  );
}
