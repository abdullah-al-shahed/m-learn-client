import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Course } from "@/lib/types";
import CourseCard from "@/components/CourseCard";
import Reveal from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import { text } from "@/lib/text";

type CoursesSectionProps = {
  courses: Course[];
};

export default function CoursesSection({ courses }: CoursesSectionProps) {
  const visible = courses.slice(0, 6);

  return (
    <section id="courses" className="bg-canvas py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            title={text.home.coursesTitle}
            subtitle={text.home.coursesSubtitle}
          />
        </Reveal>

        {visible.length === 0 ? (
          <div className="card mx-auto mt-10 max-w-md text-center text-muted">
            {text.coursesPage.noCourses}
          </div>
        ) : (
          <>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((course, index) => (
                <Reveal key={course._id} delay={index * 60}>
                  <CourseCard course={course} />
                </Reveal>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link href="/courses" className="btn btn-primary">
                {text.home.allCourses}
                <ArrowRight size={18} />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
