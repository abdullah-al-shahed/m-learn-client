import type { Notice } from "@/lib/types";
import { text } from "@/lib/text";

type NoticeTickerProps = {
  notices: Notice[];
};

export default function NoticeTicker({ notices }: NoticeTickerProps) {
  const first = notices[0];
  if (!first) return null;

  return (
    <div className="border-b border-accent-400/30 bg-accent-400/15">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-2.5">
        <span className="shrink-0 rounded-full bg-accent-400 px-3 py-1 text-xs font-semibold text-ink">
          {text.nav.notice}
        </span>
        <p className="min-w-0 truncate text-sm font-medium text-ink">
          {first.title}
        </p>
      </div>
    </div>
  );
}
