import type { SiteSettings } from "@/lib/types";
import Reveal from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import { cldThumb } from "@/lib/cloudinary";
import { safeImgSrc } from "@/lib/safeUrl";
import { text } from "@/lib/text";

type TeacherSectionProps = {
  settings: SiteSettings;
};

export default function TeacherSection({ settings }: TeacherSectionProps) {
  const { teacher, teacherSection } = settings;
  const photoSrc = safeImgSrc(teacher.photoUrl);
  const hasBio = teacher.bio.trim().length > 0;
  const hasTitle = teacher.title.trim().length > 0;
  const hasPhoto = photoSrc.length > 0;
  if (!hasBio && !hasTitle && !hasPhoto) return null;

  const initial = teacher.name.trim().charAt(0).toUpperCase() || "M";

  return (
    <section id="teacher" className="bg-canvas py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            title={teacherSection.title}
            subtitle={teacherSection.subtitle}
          />
        </Reveal>

        <Reveal delay={80}>
          <div className="card mx-auto mt-10 grid max-w-4xl gap-8 overflow-hidden p-6 sm:p-8 md:grid-cols-[16rem_1fr] md:items-center">
            <div className="mx-auto w-full max-w-[16rem]">
              {hasPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cldThumb(photoSrc, 800)}
                  alt={teacher.name}
                  loading="lazy"
                  className="aspect-square w-full rounded-full border-4 border-brand-50 object-cover shadow-md"
                />
              ) : (
                <div className="flex aspect-square w-full items-center justify-center rounded-full bg-linear-to-br from-brand-800 to-brand-600 font-display text-6xl font-bold text-white shadow-md">
                  {initial}
                </div>
              )}
            </div>

            <div className="text-center md:text-left">
              <p className="inline-block rounded-full bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-900">
                {text.nav.teacher}
              </p>
              <h3 className="mt-4 font-display text-3xl font-bold text-ink">
                {teacher.name}
              </h3>
              {hasTitle && (
                <p className="mt-1 text-base font-medium text-brand-600">
                  {teacher.title}
                </p>
              )}
              {hasBio && (
                <p className="mt-4 text-base leading-relaxed text-muted">
                  {teacher.bio}
                </p>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
