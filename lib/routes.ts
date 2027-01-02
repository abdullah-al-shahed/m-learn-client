import type { Role } from "./types";

// Where each role lands after signing in
export function homeFor(role: Role): string {
 
  return role === "admin" ? "/admin" : "/dashboard";
}

// Only allow redirects to paths inside this site
export function safeNext(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/dashboard";
  }
  try {
    const url = new URL(value, "https://same.origin");
    if (url.origin !== "https://same.origin") return "/dashboard";
    if (url.pathname === "/sign-in" || url.pathname === "/sign-up") return "/dashboard";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/dashboard";
  }
}