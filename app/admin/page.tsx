"use client";

import Link from "next/link";
import { BookOpen, ClipboardList } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const shortcuts = [
  {
    href: "/admin/courses",
    title: "Manage courses",
    text: "Create courses and add video lessons.",
    icon: BookOpen,
  },
  {
    href: "/admin/exams",
    title: "Manage exams",
    text: "Create exams, add questions and check results.",
    icon: ClipboardList,
  },
];

export default function AdminOverviewPage() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink">Hello, {user?.name}</h1>
      <p className="mt-1 text-muted">Here is your academy at a glance.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {shortcuts.map(({ href, title, text, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="card group flex items-start gap-4 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-900">
              <Icon size={24} />
            </div>
            <div>
              <h2 className="font-semibold text-ink">{title}</h2>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}