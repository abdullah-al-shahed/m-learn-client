import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NoticeTicker from "@/components/NoticeTicker";
import Hero from "@/components/home/Hero";
import StatsStrip from "@/components/home/StatsStrip";
import CoursesSection from "@/components/home/CoursesSection";
import WhySection from "@/components/home/WhySection";
import TeacherSection from "@/components/home/TeacherSection";
import { GuardianReviews, StudentStories } from "@/components/home/ReviewsSection";
import FaqSection from "@/components/home/FaqSection";
import CtaSection from "@/components/home/CtaSection";
import { fetchHomeContent } from "@/lib/content";
import { API_URL } from "@/lib/config";
import type { Course } from "@/lib/types";

export const revalidate = 60;

async function fetchCourses(): Promise<Course[]> {
  const base = API_URL;
  if (!base) return [];

  try {
    const res = await fetch(`${base}/api/courses`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { courses?: unknown };
    return Array.isArray(data.courses) ? (data.courses as Course[]) : [];
  } catch {
    return [];
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await fetchHomeContent();
  return {
    title: { absolute: settings.siteName },
    description: settings.tagline,
  };
}

export default async function Home() {
  const [{ settings, reviews, faqs, notices }, courses] = await Promise.all([
    fetchHomeContent(),
    fetchCourses(),
  ]);

  return (
    <>
      <Navbar />
      <NoticeTicker notices={notices} />
      <main>
        <Hero settings={settings} />
        <StatsStrip stats={settings.stats} />
        <CoursesSection courses={courses} settings={settings} />
        <WhySection settings={settings} />
        <TeacherSection settings={settings} />
        <GuardianReviews reviews={reviews} settings={settings} />
        <StudentStories reviews={reviews} settings={settings} />
        <FaqSection faqs={faqs} settings={settings} />
        <CtaSection settings={settings} />
      </main>
      <Footer settings={settings} />
    </>
  );
}
