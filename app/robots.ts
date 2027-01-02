import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
    .trim()
    .replace(/\/+$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/change-password",
        "/dashboard",
        "/profile",
        "/results",
        "/resources",
        "/notices",
        "/guide",
        // Only exam-taking pages (/exams/<id>) are login-only; the /exams list is public.
        "/exams/",
        "/courses/*/learn",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
