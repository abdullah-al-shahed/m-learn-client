import type { Faq, SiteSettings } from "@/lib/types";
import Reveal from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import FaqAccordion from "@/components/home/FaqAccordion";

type FaqSectionProps = {
  faqs: Faq[];
  settings: SiteSettings;
};

export default function FaqSection({ faqs, settings }: FaqSectionProps) {
  if (faqs.length === 0) return null;

  return (
    <section id="faq" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            title={settings.sections.faqTitle}
            subtitle={settings.sections.faqSubtitle}
          />
        </Reveal>
        <Reveal delay={80}>
          <FaqAccordion faqs={faqs} />
        </Reveal>
      </div>
    </section>
  );
}
