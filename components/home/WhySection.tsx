import { ClipboardList, MessageCircle, Smartphone, Video } from "lucide-react";
import Reveal from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import type { SiteSettings } from "@/lib/types";

const icons = [Video, ClipboardList, Smartphone, MessageCircle];
const tones = [
  "bg-brand-50 text-brand-900",
  "bg-amber-50 text-amber-700",
  "bg-green-50 text-green-700",
  "bg-sky-50 text-sky-700",
];

export default function WhySection({ settings }: { settings: SiteSettings }) {
  const { title, subtitle, cards } = settings.why;

  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading title={title} subtitle={subtitle} />
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {cards.map((item, index) => {
            const Icon = icons[index % icons.length];
            const tone = tones[index % tones.length];
            return (
              <Reveal key={`${item.title}-${index}`} delay={index * 70}>
                <div className="card h-full p-6">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${tone}`}
                  >
                    <Icon size={26} />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
                    {item.body}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
