import Link from "next/link";
import { GraduationCap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted sm:flex-row">
        <Link
          href="/"
          className="flex items-center gap-2 font-display font-semibold text-brand-900"
        >
          <GraduationCap size={20} />
          Mamun&apos;s Learning Academy
        </Link>
        <p>All rights reserved.</p>
      </div>
    </footer>
  );
}