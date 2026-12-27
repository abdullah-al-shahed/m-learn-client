import type { Role } from "./types";

// Where each role lands after signing in
export function homeFor(role: Role): string {
 
  return role === "admin" ? "/admin" : "/dashboard";
}

// Only allow redirects to paths inside this site
export function safeNext(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value;
}