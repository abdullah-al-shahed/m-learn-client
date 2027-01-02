"use client";

import { useState } from "react";
import { GraduationCap } from "lucide-react";
import { cldThumb } from "@/lib/cloudinary";
import { safeImgSrc } from "@/lib/safeUrl";

type SiteLogoProps = {
  name: string;
  logoUrl: string;
  className?: string;
  iconClassName?: string;
  imageClassName?: string;
  textClassName?: string;
  priority?: boolean;
};

export default function SiteLogo({
  name,
  logoUrl,
  className = "",
  iconClassName = "shrink-0",
  imageClassName = "h-9 w-auto",
  textClassName = "truncate",
  priority = false,
}: SiteLogoProps) {
  const [failedUrl, setFailedUrl] = useState("");
  const cleanUrl = safeImgSrc(logoUrl);
  const showImage = cleanUrl.length > 0 && failedUrl !== cleanUrl;

  return (
    <span className={`inline-flex min-w-0 max-w-full items-center gap-2 ${className}`.trim()}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin-configured external logo URL; next/image needs remote domain config.
        <img
          src={cldThumb(cleanUrl, 256)}
          alt={name}
          width={144}
          height={36}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className={`shrink-0 object-contain ${imageClassName}`.trim()}
          onError={() => setFailedUrl(cleanUrl)}
        />
      ) : (
        <GraduationCap size={26} className={iconClassName} aria-hidden="true" />
      )}
      <span className={textClassName}>{name}</span>
    </span>
  );
}
