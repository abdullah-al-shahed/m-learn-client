import { avatarInitial, getAvatar } from "@/lib/avatars";

type AvatarProps = {
  name: string;
  avatar?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeClass: Record<NonNullable<AvatarProps["size"]>, string> = {
  sm: "h-9 w-9 text-sm",
  md: "h-14 w-14 text-xl",
  lg: "h-20 w-20 text-3xl",
};

function Face({ id }: { id: string }) {
  // Simple friendly face marks; color comes from parent text color.
  const common = "fill-current";
  switch (id) {
    case "a1":
      return (
        <g className={common}>
          <circle cx="12" cy="9" r="4.5" opacity="0.25" />
          <circle cx="20" cy="9" r="4.5" opacity="0.25" />
          <circle cx="13" cy="13" r="1.2" />
          <circle cx="19" cy="13" r="1.2" />
          <path d="M14 18c1.2 1.2 2.8 1.2 4 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="16" cy="16" r="1" />
        </g>
      );
    case "a3":
      return (
        <g className={common}>
          <circle cx="10" cy="13" r="3.2" opacity="0.2" />
          <circle cx="22" cy="13" r="3.2" opacity="0.2" />
          <circle cx="13" cy="13" r="1.1" />
          <circle cx="19" cy="13" r="1.1" />
          <ellipse cx="16" cy="17" rx="2.2" ry="1.6" />
        </g>
      );
    case "a5":
      return (
        <g className={common}>
          <path d="M9 9l3 3-4 1zM23 9l-3 3 4 1z" opacity="0.35" />
          <circle cx="13" cy="14" r="1.1" />
          <circle cx="19" cy="14" r="1.1" />
          <path d="M14 18l2 1.5 2-1.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      );
    case "a9":
      return (
        <g className={common}>
          <circle cx="12" cy="11" r="2.5" opacity="0.25" />
          <circle cx="20" cy="11" r="2.5" opacity="0.25" />
          <circle cx="12" cy="11" r="1" />
          <circle cx="20" cy="11" r="1" />
          <path d="M12 19c2.2 2 5.8 2 8 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case "a12":
      return (
        <g className={common}>
          <ellipse cx="16" cy="18" rx="6" ry="5" opacity="0.18" />
          <circle cx="13" cy="13" r="1.1" />
          <circle cx="19" cy="13" r="1.1" />
          <path d="M14.5 16l1.5 1 1.5-1z" />
        </g>
      );
    default:
      return (
        <g className={common}>
          <circle cx="13" cy="14" r="1.2" />
          <circle cx="19" cy="14" r="1.2" />
          <path d="M13.5 18.5c1.5 1.3 3.5 1.3 5 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
  }
}

export default function Avatar({ name, avatar, size = "md", className = "" }: AvatarProps) {
  const option = getAvatar(avatar);
  const dimension = sizeClass[size];

  if (!option) {
    return (
      <div
        aria-label={name}
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-800 ${dimension} ${className}`}
      >
        {avatarInitial(name)}
      </div>
    );
  }

  return (
    <div
      aria-label={option.label}
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${dimension} ${className}`}
      style={{ backgroundColor: option.bg, color: option.fg }}
    >
      <svg viewBox="0 0 32 32" className="h-[72%] w-[72%]" aria-hidden="true">
        <circle cx="16" cy="16" r="13" fill="currentColor" opacity="0.12" />
        <Face id={option.id} />
      </svg>
    </div>
  );
}
