export function isStudentAreaPath(pathname: string): boolean {
  if (pathname === "/dashboard") return true;
  if (pathname === "/dashboard/results") return true;
  if (pathname === "/courses") return true;
  if (pathname.startsWith("/courses/") && pathname.endsWith("/learn")) return false;
  if (/^\/courses\/[^/]+$/.test(pathname)) return true; // /courses/[id]
  if (pathname === "/exams") return true;
  if (pathname === "/written") return true;
  if (pathname.startsWith("/exams/")) return false; // exam taking/detail
  if (/^\/results\/[^/]+$/.test(pathname)) return true;
  if (pathname === "/notices") return true;
  if (pathname === "/resources") return true;
  if (pathname === "/profile") return true;
  if (pathname === "/guide") return true;
  return false;
}
