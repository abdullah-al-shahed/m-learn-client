import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, Poppins } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import StudentBottomNav from "@/components/StudentBottomNav";
import StudentShell from "@/components/StudentShell";
import { Toaster } from "sonner";
import VisitTracker from "@/components/VisitTracker";
import { fetchHomeContent } from "@/lib/content";
import { DEFAULT_SETTINGS, TEXT_DEFAULTS } from "@/lib/siteDefaults";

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

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  let siteName = TEXT_DEFAULTS.siteName;
  let description = TEXT_DEFAULTS.tagline;

  try {
    const { settings } = await fetchHomeContent();
    siteName = settings.siteName || DEFAULT_SETTINGS.siteName;
    description = settings.tagline;
  } catch {
    // Use built-in defaults if settings cannot be fetched.
  }

  return {
    title: {
      default: siteName,
      template: `%s | ${siteName}`,
    },
    description,
  };
}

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
          <StudentShell>{children}</StudentShell>
          <StudentBottomNav />
        </AuthProvider>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
