import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, Poppins } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import MobilePagePadding from "@/components/MobilePagePadding";
import StudentBottomNav from "@/components/StudentBottomNav";
import { Toaster } from "sonner";
import VisitTracker from "@/components/VisitTracker";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Mamun's Learning Academy",
    template: "%s | Mamun's Learning Academy",
  },
  description: "Video classes, online exams and results in one place.",
};

export const viewport: Viewport = {
  themeColor: "#1e3a8a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn" className={`${hindSiliguri.variable} ${poppins.variable}`}>
      <body className="min-h-screen">
        <VisitTracker />
        <AuthProvider>
          <MobilePagePadding>{children}</MobilePagePadding>
          <StudentBottomNav />
        </AuthProvider>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
