"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, Info, Pencil, Trash2, Trophy } from "lucide-react";
import { toast } from "sonner";
import DeleteExamModal from "@/components/admin/DeleteExamModal";
import ExamForm from "@/components/admin/ExamForm";
import QuestionForm from "@/components/admin/QuestionForm";
import { api, ApiError } from "@/lib/api";
import { examCourseLabel, formatDateTime } from "@/lib/format";
import type { Course, Exam, ExamUsage, Question } from "@/lib/types";

const TYPE_LABEL = {
  mcq: "MCQ",
  truefalse: "True / False",
  short: "Short answer",
} as const;

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-ink break-words">{value}</dd>
    </div>
  );
}

export default function AdminExamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [usage, setUsage] = useState<ExamUsage | null>(null);
  const [lockAlert, setLockAlert] = useState("");
  const [editing, setEditing] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);

  const isWritten = (exam?.kind ?? "mcq") === "written";

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const examData = await api<{ exams: Exam[] }>("/api/exams/admin/all");
        if (cancelled) return;
        const found = examData.exams.find((item) => item._id === id);
        if (!found) {
          setError("Exam not found");
          return;
        }
        setExam(found);

        api<{ courses: Course[] }>("/api/courses/admin/all")
          .then((courseData) => {
            if (!cancelled) setCourses(courseData.courses);
          })
          .catch(() => {});

        if ((found.kind ?? "mcq") === "written") {
          // Written exams have no questions endpoint.
          setQuestions([]);
          return;
        }

        const questionData = await api<{ questions: Question[] }>(
          `/api/exams/${id}/questions`,
        );
        if (!cancelled) setQuestions(questionData.questions);

        // Fetch usage once when opening the questions editor; ignore failures
        try {
          const usageData = await api<ExamUsage>(`/api/exams/${id}/usage`);
          if (!cancelled) setUsage(usageData);
        } catch {
          // Skip locked banner if usage cannot be loaded
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Could not load the exam");
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  function reload() {
    setReloadKey((n) => n + 1);
  }

  function retry() {
    setError("");
    setExam(null);
    setQuestions(null);
    reload();
  }

  function handleExamSaved(updated: Exam) {
    setExam((prev) =>
      prev
        ? {
            ...prev,
            ...updated,
            course:
              updated.course && typeof updated.course === "object" && "title" in updated.course
                ? updated.course
                : prev.course,
          }
        : updated,
    );
    setEditing(false);
    reload();
  }

  async function handleDelete(question: Question) {
    if (!window.confirm("Delete this question?")) return;
    setDeletingId(question._id);
    setLockAlert("");
    try {
      await api(`/api/exams/${id}/questions/${question._id}`, { method: "DELETE" });
      toast.success("Question deleted");
      reload();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Something went wrong";
      if (err instanceof ApiError && err.status === 409 && err.code === "EXAM_LOCKED") {
        setLockAlert(msg);
        setUsage((prev) =>
          prev
            ? { ...prev, attempts: Math.max(prev.attempts, 1) }
            : { questions: (questions ?? []).length, attempts: 1, submitted: 0, inProgress: 0, photos: 0 }
        );
      } else {
        toast.error(msg);
      }
    } finally {
      setDeletingId(null);
    }
  }

  const questionsLocked = (usage?.attempts ?? 0) > 0;
  const totalMarks = (questions ?? []).reduce((sum, q) => sum + q.marks, 0);

  return (
    <div>
      <Link
        href="/admin/exams"
        className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft size={16} /> All exams
      </Link>

      {error ? (
        <div className="card mt-4 text-center">
          <p className="font-medium text-ink">We couldn&apos;t load this exam</p>
          <p className="mt-1 text-sm text-muted">{error}</p>
          <button onClick={retry} className="btn btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : exam === null || (!isWritten && questions === null) ? (
        <div className="mt-4 space-y-3">
          <div className="h-8 w-2/3 animate-pulse rounded bg-slate-200" />
          <div className="card h-40 animate-pulse bg-slate-100" />
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="break-words text-2xl font-bold text-ink">{exam.title}</h1>
                <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                  {isWritten ? "Written" : "MCQ"}
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    exam.isPublished ? "bg-green-100 text-success" : "bg-slate-100 text-muted"
                  }`}
                >
                  {exam.isPublished ? "Published" : "Draft"}
                </span>
              </div>
              <p className="mt-1 break-words text-muted">
                {examCourseLabel(exam)} · {formatDateTime(exam.startAt)} → {formatDateTime(exam.endAt)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setEditing((value) => !value)}
                className="btn btn-outline shrink-0"
              >
                <Pencil size={18} /> {editing ? "Close editor" : "Edit exam"}
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="btn btn-outline shrink-0 border-red-200 text-danger hover:border-danger hover:bg-red-50"
              >
                <Trash2 size={18} /> Delete exam
              </button>
            </div>
          </div>

          {editing && (
            <div className="mt-6">
              <ExamForm
                key={exam._id}
                courses={courses}
                exam={exam}
                onSaved={handleExamSaved}
                onCancelEdit={() => setEditing(false)}
              />
            </div>
          )}

          {isWritten ? (
            <div className="mt-6 card space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-ink">Written exam details</h2>
                  <p className="mt-1 text-sm text-muted">
                    Students see the question paper and upload photos of their answer sheets.
                  </p>
                </div>
                <Link href={`/admin/exams/${id}/results`} className="btn btn-primary">
                  <Trophy size={18} /> View submissions
                </Link>
              </div>

              <dl className="grid gap-4 sm:grid-cols-2">
                <DetailRow label="Total marks" value={exam.totalMarks} />
                <DetailRow label="Pass marks" value={exam.passMarks} />
                <DetailRow label="Duration" value={`${exam.durationMin} minutes`} />
                <DetailRow label="Max photos per student" value={exam.maxPhotos ?? 10} />
                <DetailRow label="Opens" value={formatDateTime(exam.startAt)} />
                <DetailRow label="Closes" value={formatDateTime(exam.endAt)} />
                <div className="sm:col-span-2">
                  <dt className="text-sm text-muted">Question paper</dt>
                  <dd className="mt-1">
                    {exam.questionPaperUrl ? (
                      <a
                        href={exam.questionPaperUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 underline underline-offset-2"
                      >
                        Open question paper <ExternalLink size={14} />
                      </a>
                    ) : (
                      <span className="text-sm text-muted">Not set</span>
                    )}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm text-muted">Instructions</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm text-ink">
                    {exam.instructions?.trim() ? exam.instructions : <span className="text-muted">None</span>}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {questionsLocked && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-blue-200 bg-brand-50 px-4 py-3 text-sm text-brand-900">
                  <Info size={18} className="mt-0.5 shrink-0" />
                  <p className="min-w-0 break-words leading-relaxed">
                    Students have already taken this exam: questions cannot be
                    added or removed, and the correct answer, marks and options
                    are locked. You can still fix typos in the text.
                  </p>
                </div>
              )}

              {lockAlert && (
                <div
                  role="alert"
                  className="break-words rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger"
                >
                  {lockAlert}
                </div>
              )}

              <div className="grid gap-6 lg:grid-cols-2">
                <QuestionForm
                  examId={id}
                  onAdded={reload}
                  locked={questionsLocked}
                  onLocked={(msg) => {
                    setLockAlert(msg);
                    setUsage((prev) =>
                      prev
                        ? { ...prev, attempts: Math.max(prev.attempts, 1) }
                        : {
                            questions: (questions ?? []).length,
                            attempts: 1,
                            submitted: 0,
                            inProgress: 0,
                            photos: 0,
                          }
                    );
                  }}
                />

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-ink">
                    Questions ({(questions ?? []).length})
                  </h2>
                  <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-800">
                    Total: {totalMarks} marks
                  </span>
                </div>

                {(questions ?? []).length === 0 ? (
                  <div className="card text-center text-muted">
                    No questions yet. Add the first one using the form.
                  </div>
                ) : (
                  <ol className="space-y-3">
                    {(questions ?? []).map((question, index) => (
                      <li key={question._id} className="card space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-800">
                              {index + 1}
                            </span>
                            <p className="font-medium text-ink">{question.text}</p>
                          </div>
                          {!questionsLocked && (
                            <button
                              onClick={() => handleDelete(question)}
                              disabled={deletingId === question._id}
                              aria-label="Delete question"
                              className="shrink-0 rounded-lg p-2 text-muted hover:bg-red-50 hover:text-danger disabled:opacity-50"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>

                        {question.type === "mcq" && (
                          <ul className="space-y-1.5 pl-10">
                            {question.options.map((option, i) => (
                              <li
                                key={i}
                                className={`rounded-lg px-3 py-1.5 text-sm ${
                                  String(i) === question.correctAnswer
                                    ? "bg-green-50 font-medium text-success"
                                    : "bg-slate-50 text-muted"
                                }`}
                              >
                                {option}
                              </li>
                            ))}
                          </ul>
                        )}

                        {question.type === "truefalse" && (
                          <p className="pl-10 text-sm text-muted">
                            Answer:{" "}
                            <span className="font-semibold capitalize text-success">
                              {question.correctAnswer}
                            </span>
                          </p>
                        )}

                        {question.type === "short" && question.correctAnswer && (
                          <p className="pl-10 text-sm text-muted">
                            Model answer: {question.correctAnswer}
                          </p>
                        )}

                        <div className="flex gap-2 pl-10 text-xs">
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-muted">
                            {TYPE_LABEL[question.type]}
                          </span>
                          <span className="rounded-full bg-accent-400/20 px-2.5 py-1 font-medium text-ink">
                            {question.marks} {question.marks === 1 ? "mark" : "marks"}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
              </div>
            </div>
          )}
        </>
      )}

      {exam && showDeleteModal && (
        <DeleteExamModal
          exam={exam}
          onClose={() => setShowDeleteModal(false)}
          onDeleted={() => {
            setShowDeleteModal(false);
            router.replace("/admin/exams");
          }}
        />
      )}
    </div>
  );
}
