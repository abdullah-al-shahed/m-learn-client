"use client";

import Link from "next/link";
import { useEffect } from "react";
import { errorPageText } from "@/lib/text";

export default function GlobalError({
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
    <html lang="bn">
      <body className="bg-canvas text-ink antialiased">
        <main className="mx-auto flex min-h-screen max-w-xl items-center px-4 py-10">
          <div className="w-full rounded-2xl border border-line bg-white p-6 text-center shadow-sm">
            <h1 className="text-2xl font-bold">{errorPageText.errorTitle}</h1>
            <p className="mt-2 text-sm text-muted">{errorPageText.errorText}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white"
              >
                {errorPageText.retry}
              </button>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-5 py-3 text-sm font-semibold text-ink"
              >
                {errorPageText.home}
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
