import Link from "next/link";
import {
  ArrowRight,
  HelpCircle,
  Megaphone,
  Settings,
  Star,
} from "lucide-react";

const sections = [
  {
    href: "/admin/content/reviews",
    label: "Reviews",
    description: "Parent and student reviews shown on the home page.",
    icon: Star,
  },
  {
    href: "/admin/content/faqs",
    label: "FAQs",
    description: "Common questions and answers for visitors.",
    icon: HelpCircle,
  },
  {
    href: "/admin/content/notices",
    label: "Notices",
    description: "Announcements and important updates for students.",
    icon: Megaphone,
  },
  {
    href: "/admin/content/settings",
    label: "Site settings",
    description: "Home page text, teacher details, contact and links.",
    icon: Settings,
  },
];

export default function AdminContentPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-ink">Content</h1>
      <p className="mt-1 text-muted">
        Manage what visitors and students see on the website.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {sections.map(({ href, label, description, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="card group flex items-start gap-4 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-900 group-hover:text-white">
              <Icon size={24} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-ink">{label}</h2>
                <ArrowRight
                  size={18}
                  className="shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand-900"
                />
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
