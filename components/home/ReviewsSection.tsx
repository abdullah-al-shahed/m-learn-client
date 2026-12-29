import type { Review, SiteSettings } from "@/lib/types";
import Reveal from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import ReviewCards from "@/components/home/ReviewCards";

type ReviewsSectionProps = {
  id: string;
  title: string;
  subtitle: string;
  reviews: Review[];
  background?: "white" | "canvas";
};

export default function ReviewsSection({
  id,
  title,
  subtitle,
  reviews,
  background = "white",
}: ReviewsSectionProps) {
  if (reviews.length === 0) return null;

  return (
    <section
      id={id}
      className={`${background === "white" ? "bg-white" : "bg-canvas"} py-16 sm:py-20`}
    >
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading title={title} subtitle={subtitle} />
        </Reveal>
        <Reveal delay={80}>
          <ReviewCards reviews={reviews} />
        </Reveal>
      </div>
    </section>
  );
}

export function GuardianReviews({
  reviews,
  settings,
}: {
  reviews: Review[];
  settings: SiteSettings;
}) {
  const items = reviews.filter((review) => review.type === "guardian");
  return (
    <ReviewsSection
      id="guardians"
      title={settings.sections.guardianTitle}
      subtitle={settings.sections.guardianSubtitle}
      reviews={items}
      background="white"
    />
  );
}

export function StudentStories({
  reviews,
  settings,
}: {
  reviews: Review[];
  settings: SiteSettings;
}) {
  const items = reviews.filter((review) => review.type === "student");
  return (
    <ReviewsSection
      id="stories"
      title={settings.sections.storiesTitle}
      subtitle={settings.sections.storiesSubtitle}
      reviews={items}
      background="canvas"
    />
  );
}
