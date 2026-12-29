"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const PAD_PATHS = [
  "/dashboard",
  "/dashboard/results",
  "/courses",
  "/exams",
  "/notices",
  "/profile",
  "/guide",
];

function needsPad(pathname: string): boolean {
  if (PAD_PATHS.includes(pathname)) return true;
  if (/^\/courses\/[^/]+$/.test(pathname)) return true; // course detail, not /learn
  if (/^\/results\/[^/]+$/.test(pathname)) return true;
  return false;
}

export default function MobilePagePadding({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // Bottom nav is student-only but padding is harmless on these specific routes;
  // we avoid coupling to auth here. Hidden on md where nav is hidden.
  const pad = needsPad(pathname);
  return <div className={pad ? "pb-24 md:pb-0" : ""}>{children}</div>;
}
