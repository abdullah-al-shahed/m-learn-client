import type { MetadataRoute } from "next";
import type { Course } from "@/lib/types";

export const revalidate = 3600;

function siteBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
    .trim()
    .replace(/\/+$/, "");
}

async function fetchActiveCourseIds(): Promise<string[]> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!apiBase) return [];

  try {
    const res = await fetch(`${apiBase}/api/courses`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { courses?: unknown };
    if (!Array.isArray(data.courses)) return [];

    const ids: string[] = [];
    for (const item of data.courses as Partial<Course>[]) {
      if (
        item &&
        typeof item._id === "string" &&
        item._id &&
        (item.status ?? "active") === "active"
      ) {
        ids.push(item._id);
      }
    }
    return ids;
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteBaseUrl();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/courses`, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/sign-in`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/sign-up`, changeFrequency: "monthly", priority: 0.5 },
  ];

  const courseIds = await fetchActiveCourseIds();
  const courseEntries: MetadataRoute.Sitemap = courseIds.map((id) => ({
    url: `${base}/courses/${encodeURIComponent(id)}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticEntries, ...courseEntries];
}
