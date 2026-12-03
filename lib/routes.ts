import type { Role } from "./types";

// Where each role lands after signing in
export function homeFor(role: Role): string {
 
  return role === "admin" ? "/admin" : "/dashboard";
}