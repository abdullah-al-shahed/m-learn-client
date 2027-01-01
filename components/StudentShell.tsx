"use client";

import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import StudentSidebar from "@/components/StudentSidebar";
import { StudentSidebarProvider } from "@/components/StudentSidebarContext";
import { useAuth } from "@/components/AuthProvider";
import { isStudentAreaPath } from "@/lib/studentRoutes";

export default function StudentShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const showSidebar =
    !loading && !!user && user.role === "student" && isStudentAreaPath(pathname);
  // Bottom nav padding uses path only (harmless on public pages; nav itself is auth-gated).
  const showBottomPad = isStudentAreaPath(pathname);

  const leftPad = showSidebar ? (collapsed ? "md:pl-[4.5rem]" : "md:pl-64") : "";
  const bottomPad = showBottomPad ? "pb-24 md:pb-0" : "";

  return (
    <StudentSidebarProvider value={{ showSidebar, collapsed, setCollapsed }}>
      <StudentSidebar />
      {/* md: prefix keeps sidebar offset off phones; overflow-x-clip is a last-resort safety net after root-cause fixes below. */}
      <div className={`min-w-0 w-full overflow-x-clip ${bottomPad} ${leftPad}`.trim()}>{children}</div>
    </StudentSidebarProvider>
  );
}
