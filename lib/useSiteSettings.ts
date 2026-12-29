"use client";

import { useEffect, useState } from "react";
import type { SiteSettings } from "@/lib/types";
import { DEFAULT_SETTINGS } from "@/lib/siteDefaults";
import { fetchHomeContent, mergeSettings } from "@/lib/content";

const FALLBACK_SETTINGS = mergeSettings(DEFAULT_SETTINGS);

let cachedSettings: SiteSettings | null = null;
let inFlight: Promise<SiteSettings> | null = null;

function loadSettings(): Promise<SiteSettings> {
  if (cachedSettings) return Promise.resolve(cachedSettings);
  if (!inFlight) {
    inFlight = fetchHomeContent()
      .then((content) => {
        cachedSettings = content.settings;
        return content.settings;
      })
      .catch(() => FALLBACK_SETTINGS)
      .finally(() => {
        inFlight = null;
      });
  }
  return inFlight;
}

export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SETTINGS);

  useEffect(() => {
    let cancelled = false;

    if (cachedSettings) {
      // Defer to avoid synchronous setState in an effect body.
      Promise.resolve(cachedSettings).then((next) => {
        if (!cancelled) setSettings(next);
      });
      return () => {
        cancelled = true;
      };
    }

    loadSettings().then((next) => {
      if (!cancelled) setSettings(next);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return settings;
}
