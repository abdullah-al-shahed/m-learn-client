"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import Spinner from "@/components/Spinner";
import StudentSidebar from "@/components/StudentSidebar";
import { StudentSidebarProvider } from "@/components/StudentSidebarContext";
import { useAuth } from "@/components/AuthProvider";
import { homeFor } from "@/lib/routes";
import { isStudentAreaPath } from "@/lib/studentRoutes";

export default function StudentShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const isChangePasswordPage = pathname === "/change-password";
  const mustChangePassword =
    !loading && !!user && user.role === "student" && user.mustChangePassword === true;

  let redirectTo: string | null = null;
  if (!loading) {
    if (mustChangePassword && !isChangePasswordPage) {
      redirectTo = "/change-password";
    } else if (isChangePasswordPage) {
      if (!user) {
        redirectTo = "/sign-in";
      } else if (!mustChangePassword) {
        redirectTo = homeFor(user.role);
      }
    }
  }

  useEffect(() => {
    if (redirectTo) {
      router.replace(redirectTo);
    }
  }, [redirectTo, router]);

  const blockRender = Boolean(redirectTo) || (isChangePasswordPage && loading);

  const showSidebar =
    !loading &&
    !mustChangePassword &&
    !!user &&
    user.role === "student" &&
    isStudentAreaPath(pathname);
  // Bottom nav padding uses path only (harmless on public pages; nav itself is auth-gated).
  const showBottomPad = isStudentAreaPath(pathname) && !mustChangePassword && !blockRender;

  const leftPad = showSidebar ? (collapsed ? "md:pl-[4.5rem]" : "md:pl-64") : "";
  const bottomPad = showBottomPad ? "pb-24 md:pb-0" : "";

  return (
    <StudentSidebarProvider value={{ showSidebar, collapsed, setCollapsed }}>
      <StudentSidebar />
      {/* md: prefix keeps sidebar offset off phones; overflow-x-clip is a last-resort safety net after root-cause fixes below. */}
      <div className={`min-w-0 w-full overflow-x-clip ${bottomPad} ${leftPad}`.trim()}>
        {blockRender ? (
          <div className="flex min-h-screen items-center justify-center text-brand-900">
            <Spinner className="h-8 w-8" />
          </div>
        ) : (
          children
        )}
      </div>
    </StudentSidebarProvider>
  );
}
