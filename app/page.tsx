import { Smartphone, Trophy, Video } from "lucide-react";
import Navbar from "@/components/Navbar";
import HeroActions from "@/components/HeroActions";
import CourseList from "@/components/CourseList";
import Footer from "@/components/Footer";

const features = [
  {
    icon: Video,
    title: "Video classes",
    text: "Watch lessons any time, as many times as you need.",
  },
  {
    icon: Smartphone,
    title: "Exams on your phone",
    text: "Take exams from anywhere. No computer needed.",
  },
  {
    icon: Trophy,
    title: "Instant results",
    text: "See your marks as soon as your exam is checked.",
  },
];

export default function Home() {
  return (
    <>
      <Navbar />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-linear-to-br from-brand-900 via-brand-800 to-brand-600">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-accent-400/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-brand-100/20 blur-3xl" />

          <div className="relative mx-auto max-w-6xl animate-fade-up px-5 py-20 sm:py-28">
            <span className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium text-white backdrop-blur">
              Online classes &amp; exams
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight text-white sm:text-6xl">
              Learn smarter with
              <span className="block text-accent-400">
                Mamun&apos;s Learning Academy
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-blue-100">
              Watch video classes, take exams on your phone and see your
              results instantly. All in one place.
            </p>
            <HeroActions />
          </div>
        </section>

        {/* Courses */}
        <section id="courses" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
          <h2 className="text-3xl font-bold text-ink">Our courses</h2>
          <p className="mt-2 mb-8 text-muted">
            Pick a course and start learning today.
          </p>
          <CourseList />
        </section>

        {/* Why us */}
        <section id="why" className="scroll-mt-20 bg-white py-16">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="text-3xl font-bold text-ink">Why learn with us</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {features.map(({ icon: Icon, title, text }) => (
                <div key={title} className="card">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-900">
                    <Icon size={24} />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-ink">
                    {title}
                  </h3>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}