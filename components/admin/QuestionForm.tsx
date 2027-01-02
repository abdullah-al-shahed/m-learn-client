"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import Field from "@/components/Field";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import type { QuestionType } from "@/lib/types";

const TYPES: { value: QuestionType; label: string }[] = [
  { value: "mcq", label: "MCQ" },
  { value: "truefalse", label: "True / False" },
  { value: "short", label: "Short answer" },
];

export default function QuestionForm({
  examId,
  onAdded,
  locked = false,
  onLocked,
}: {
  examId: string;
  onAdded: () => void;
  locked?: boolean;
  onLocked?: (message: string) => void;
}) {
  const [type, setType] = useState<QuestionType>("mcq");
  const [text, setText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correct, setCorrect] = useState(0);
  const [trueFalse, setTrueFalse] = useState("true");
  const [modelAnswer, setModelAnswer] = useState("");
  const [marks, setMarks] = useState("1");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function updateOption(index: number, value: string) {
    setOptions((prev) => prev.map((o, i) => (i === index ? value : o)));
  }

  function addOption() {
    if (options.length < 6) setOptions((prev) => [...prev, ""]);
  }

  function removeOption(index: number) {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== index));
    // keep the "correct" marker pointing at the right option
    setCorrect((c) => (c === index ? 0 : c > index ? c - 1 : c));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const body: Record<string, unknown> = {
      text: text.trim(),
      type,
      marks: Number(marks),
    };

    if (type === "mcq") {
      const cleaned = options.map((o) => o.trim());
      if (cleaned.some((o) => !o)) {
        setError("Fill in every option, or remove the empty ones");
        return;
      }
      body.options = cleaned;
      body.correctAnswer = String(correct);
    } else if (type === "truefalse") {
      body.correctAnswer = trueFalse;
    } else {
      body.correctAnswer = modelAnswer.trim();
    }

    setError("");
    setSubmitting(true);

    try {
      await api(`/api/exams/${examId}/questions`, { method: "POST", body });
      toast.success("Question added");
      setText("");
      setOptions(["", "", "", ""]);
      setCorrect(0);
      setModelAnswer("");
      onAdded();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Something went wrong";
      setError(msg);
      if (err instanceof ApiError && err.status === 409 && err.code === "EXAM_LOCKED") {
        onLocked?.(msg);
      } else {
        toast.error(msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card animate-fade-up space-y-5">
      <h2 className="text-lg font-semibold text-ink">Add a question</h2>

      {/* Type switcher */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
        {TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => {
              setType(t.value);
              setError("");
            }}
            className={`rounded-lg px-2 py-2 text-sm font-medium transition ${
              type === t.value
                ? "bg-white text-brand-800 shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Field label="Question" htmlFor="q-text">
        <textarea
          id="q-text"
          required
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type the question here"
          className="input resize-none"
        />
      </Field>

      {type === "mcq" && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-ink">
            Options <span className="font-normal text-muted">(select the correct one)</span>
          </p>
          {options.map((option, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="radio"
                name="correct"
                checked={correct === index}
                onChange={() => setCorrect(index)}
                aria-label={`Option ${index + 1} is correct`}
                className="h-5 w-5 shrink-0 accent-green-600"
              />
              <input
                value={option}
                onChange={(e) => updateOption(index, e.target.value)}
                placeholder={`Option ${index + 1}`}
                className="input"
              />
              {options.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeOption(index)}
                  aria-label={`Remove option ${index + 1}`}
                  className="shrink-0 rounded-lg p-2 text-muted hover:bg-slate-100 hover:text-danger"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          ))}
          {options.length < 6 && (
            <button
              type="button"
              onClick={addOption}
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline"
            >
              <Plus size={16} /> Add option
            </button>
          )}
        </div>
      )}

      {type === "truefalse" && (
        <div>
          <p className="mb-2 text-sm font-medium text-ink">Correct answer</p>
          <div className="grid grid-cols-2 gap-3">
            {["true", "false"].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setTrueFalse(value)}
                className={`rounded-xl border-2 py-3 text-sm font-semibold capitalize transition ${
                  trueFalse === value
                    ? "border-success bg-green-50 text-green-800"
                    : "border-line text-muted hover:border-slate-300"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      )}

      {type === "short" && (
        <Field
          label="Model answer (optional)"
          htmlFor="q-model"
          hint="Only you will see this while marking. Short answers are marked by hand."
        >
          <textarea
            id="q-model"
            rows={2}
            value={modelAnswer}
            onChange={(e) => setModelAnswer(e.target.value)}
            className="input resize-none"
          />
        </Field>
      )}

      <div className="max-w-[160px]">
        <Field label="Marks" htmlFor="q-marks">
          <input
            id="q-marks"
            type="number"
            min={1}
            required
            inputMode="numeric"
            value={marks}
            onChange={(e) => setMarks(e.target.value)}
            className="input"
          />
        </Field>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || locked}
        className="btn btn-primary w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? (
          <>
            <Spinner /> Adding...
          </>
        ) : (
          "Add question"
        )}
      </button>
    </form>
  );
}