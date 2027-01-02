import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, Poppins } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import StudentBottomNav from "@/components/StudentBottomNav";
import StudentShell from "@/components/StudentShell";
import { Toaster } from "sonner";
import VisitTracker from "@/components/VisitTracker";
import { fetchHomeContent } from "@/lib/content";
import { cldThumb } from "@/lib/cloudinary";
import { safeImgSrc } from "@/lib/safeUrl";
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

function metadataBaseUrl(): URL {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").trim().replace(/\/+$/, "");
  try {
    return new URL(raw);
  } catch {
    return new URL("http://localhost:3000");
  }
}

export async function generateMetadata(): Promise<Metadata> {
  let siteName = TEXT_DEFAULTS.siteName;
  let description = TEXT_DEFAULTS.tagline;
  let rawImage = "";

  try {
    const { settings } = await fetchHomeContent();
    siteName = settings.siteName || DEFAULT_SETTINGS.siteName;
    description = settings.tagline;
    rawImage = settings.heroImageUrl?.trim() || settings.logoUrl?.trim() || "";
  } catch {
    // Use built-in defaults if settings cannot be fetched.
  }

  const safeImage = safeImgSrc(rawImage);
  const images = safeImage ? [cldThumb(safeImage, 1200)] : undefined;

  return {
    metadataBase: metadataBaseUrl(),
    title: {
      default: siteName,
      template: `%s | ${siteName}`,
    },
    description,
    openGraph: {
      type: "website",
      locale: "bn_BD",
      siteName,
      title: siteName,
      description,
      url: "/",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: siteName,
      description,
      images,
    },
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
