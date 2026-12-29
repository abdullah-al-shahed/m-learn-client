import { commonText } from "@/lib/text";

export default function ComingSoon({ title }: { title: string }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-ink">{title}</h1>
      <div className="card mt-6 text-center text-muted">
        {commonText.comingSoon}
      </div>
    </div>
  );
}