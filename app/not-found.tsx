import Link from "next/link";
import { errorPageText } from "@/lib/text";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-10">
      <div className="card w-full text-center">
        <p className="text-sm font-semibold text-brand-700">404</p>
        <h1 className="mt-2 text-2xl font-bold text-ink">{errorPageText.notFoundTitle}</h1>
        <p className="mt-2 text-sm text-muted">{errorPageText.notFoundText}</p>
        <Link href="/" className="btn btn-primary mt-6 min-h-11">
          {errorPageText.home}
        </Link>
      </div>
    </main>
  );
}
