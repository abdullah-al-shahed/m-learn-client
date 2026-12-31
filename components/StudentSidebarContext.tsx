"use client";

import { createContext, useContext } from "react";

export type StudentSidebarState = {
  showSidebar: boolean;
  collapsed: boolean;
  setCollapsed: (value: boolean | ((prev: boolean) => boolean)) => void;
};

const StudentSidebarContext = createContext<StudentSidebarState | null>(null);

export function StudentSidebarProvider({
  value,
  children,
}: {
  value: StudentSidebarState;
  children: React.ReactNode;
}) {
  return (
    <StudentSidebarContext.Provider value={value}>
      {children}
    </StudentSidebarContext.Provider>
  );
}

export function useStudentSidebar() {
  return useContext(StudentSidebarContext);
}
