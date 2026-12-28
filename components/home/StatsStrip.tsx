import type { SiteSettings } from "@/lib/types";

type StatsStripProps = {
  stats: SiteSettings["stats"];
};

export default function StatsStrip({ stats }: StatsStripProps) {
  if (stats.length === 0) return null;

  return (
    <section className="bg-brand-900 py-10 text-white">
      <div className="mx-auto max-w-6xl px-5">
        <div
          className={`grid grid-cols-2 gap-8 ${
            stats.length === 1
              ? "md:grid-cols-1"
              : stats.length === 2
                ? "md:grid-cols-2"
                : stats.length === 3
                  ? "md:grid-cols-3"
                  : "md:grid-cols-4"
          }`}
        >
          {stats.map((stat, index) => (
            <div key={`${stat.label}-${index}`} className="text-center">
              <p className="font-display text-3xl font-bold text-accent-400 sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-2 text-sm font-medium text-blue-100 sm:text-base">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
