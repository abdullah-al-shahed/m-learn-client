"use client";

import Link from "next/link";
import { useEffect } from "react";
import { errorPageText } from "@/lib/text";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-10">
      <div className="card w-full text-center">
        <h1 className="text-2xl font-bold text-ink">{errorPageText.errorTitle}</h1>
        <p className="mt-2 text-sm text-muted">{errorPageText.errorText}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button type="button" onClick={reset} className="btn btn-primary min-h-11">
            {errorPageText.retry}
          </button>
          <Link href="/" className="btn btn-outline min-h-11">
            {errorPageText.home}
          </Link>
        </div>
      </div>
    </main>
  );
}
