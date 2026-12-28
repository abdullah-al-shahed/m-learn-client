import type { Faq } from "@/lib/types";
import Reveal from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import FaqAccordion from "@/components/home/FaqAccordion";
import { text } from "@/lib/text";

type FaqSectionProps = {
  faqs: Faq[];
};

export default function FaqSection({ faqs }: FaqSectionProps) {
  if (faqs.length === 0) return null;

  return (
    <section id="faq" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            title={text.home.faqTitle}
            subtitle={text.home.faqSubtitle}
          />
        </Reveal>
        <Reveal delay={80}>
          <FaqAccordion faqs={faqs} />
        </Reveal>
      </div>
    </section>
  );
}
