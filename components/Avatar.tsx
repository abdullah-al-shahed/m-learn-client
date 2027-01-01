"use client";

import { useState } from "react";
import { avatarInitial, getAvatar } from "@/lib/avatars";
import { cldThumb } from "@/lib/cloudinary";

type AvatarProps = {
  name: string;
  avatar?: string | null;
  photo?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeClass: Record<NonNullable<AvatarProps["size"]>, string> = {
  sm: "h-9 w-9 text-sm",
  md: "h-14 w-14 text-xl",
  lg: "h-20 w-20 text-3xl",
};

const photoPx: Record<NonNullable<AvatarProps["size"]>, number> = {
  sm: 64,
  md: 160,
  lg: 160,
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
          <path d="M13.5 18.5c1.5 1 3.5 1 5 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case "a4":
      return (
        <g className={common}>
          <circle cx="13" cy="13" r="1.4" />
          <circle cx="19" cy="13" r="1.4" />
          <path d="M11.5 10.5 14 11.2M20.5 10.5 18 11.2" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M13 19c1.8-1.2 4.2-1.2 6 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case "a5":
      return (
        <g className={common}>
          <path d="M11.2 13.2c.7-1 2-1 2.8 0M18 13.2c.7-1 2-1 2.8 0" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M13.5 18.5h5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case "a6":
      return (
        <g className={common}>
          <circle cx="13" cy="13" r="1.2" />
          <circle cx="19" cy="13" r="1.2" />
          <circle cx="16" cy="16" r="0.8" />
          <path d="M13.5 18c1.5 1.6 3.5 1.6 5 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M10 18.5h2M20 18.5h2" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
        </g>
      );
    case "a7":
      return (
        <g className={common}>
          <circle cx="13" cy="13" r="1.3" />
          <circle cx="19" cy="13" r="1.3" />
          <path d="M14.5 10.5h-3M20.5 10.5h-3" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="16" cy="18.2" rx="2.2" ry="1.2" />
        </g>
      );
    case "a8":
      return (
        <g className={common}>
          <circle cx="13" cy="13" r="1.2" />
          <circle cx="19" cy="13" r="1.2" />
          <path d="M13 18.5c1.8 1.2 4.2 1.2 6 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M21.5 10.5 24 9" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );
    case "a9":
      return (
        <g className={common}>
          <path d="M11.5 12.5h3M17.5 12.5h3" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="13" cy="14.2" r="0.9" />
          <circle cx="19" cy="14.2" r="0.9" />
          <path d="M14.2 18.5c1-.8 2.6-.8 3.6 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case "a10":
      return (
        <g className={common}>
          <circle cx="13" cy="13" r="1.2" />
          <circle cx="19" cy="13" r="1.2" />
          <path d="M14 18c1.2-1 2.8-1 4 0  -1.2 1.4-2.8 1.4-4 0Z" />
        </g>
      );
    case "a11":
      return (
        <g className={common}>
          <circle cx="13" cy="13" r="1.2" />
          <path d="M17.8 13c.7-1 2-1 2.8 0" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M13.5 18.2c1.6 1 3.4 1 5 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case "a12":
      return (
        <g className={common}>
          <path d="m13 12 1 1-1 1-1-1 1-1Zm6 0 1 1-1 1-1-1 1-1Z" />
          <path d="M14 18.5h4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case "a2":
    default:
      return (
        <g className={common}>
          <circle cx="13" cy="13" r="1.3" />
          <circle cx="19" cy="13" r="1.3" />
          <path d="M13.5 18.2c1.4 1.4 3.6 1.4 5 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
  }
}

export default function Avatar({
  name,
  avatar,
  photo,
  size = "md",
  className = "",
}: AvatarProps) {
  const [broken, setBroken] = useState(false);
  const chosen = getAvatar(avatar);
  const initial = avatarInitial(name);
  const photoUrl = typeof photo === "string" ? photo.trim() : "";
  const showPhoto = photoUrl && !broken;

  if (showPhoto) {
    return (
      <div
        aria-label={name}
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 ${sizeClass[size]} ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- user-configured Cloudinary photo URL */}
        <img
          src={cldThumb(photoUrl, photoPx[size])}
          alt={name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      </div>
    );
  }

  if (!chosen) {
    return (
      <div
        aria-label={name}
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-600 font-bold text-white ${sizeClass[size]} ${className}`}
      >
        {initial}
      </div>
    );
  }

  return (
    <div
      aria-label={name}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${chosen.bg} ${chosen.fg} ${sizeClass[size]} ${className}`}
    >
      <svg
        viewBox="0 0 32 32"
        className="h-[82%] w-[82%]"
        role="img"
        aria-hidden="true"
      >
        <circle cx="16" cy="16" r="14" fill="currentColor" opacity="0.12" />
        <Face id={chosen.id} />
      </svg>
    </div>
  );
}
