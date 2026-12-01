import type { Role } from "./types";

// Where each role lands after signing in
export function homeFor(role: Role): string {
  // TODO: admins will go to "/admin" once that page is built
  return role === "admin" ? "/dashboard" : "/dashboard";
}