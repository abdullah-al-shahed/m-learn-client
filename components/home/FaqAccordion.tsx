"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Faq } from "@/lib/types";

type FaqAccordionProps = {
  faqs: Faq[];
};

export default function FaqAccordion({ faqs }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="mx-auto mt-10 max-w-3xl space-y-3">
      {faqs.map((faq) => {
        const open = openId === faq._id;
        const panelId = `faq-panel-${faq._id}`;
        const buttonId = `faq-button-${faq._id}`;
        return (
          <div key={faq._id} className="card overflow-hidden p-0">
            <button
              id={buttonId}
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenId(open ? null : faq._id)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-brand-50/50 sm:px-6"
            >
              <span className="font-display text-base font-semibold text-ink sm:text-lg">
                {faq.question}
              </span>
              <ChevronDown
                size={20}
                aria-hidden="true"
                className={`shrink-0 text-muted transition-transform duration-200 motion-reduce:transition-none ${
                  open ? "rotate-180" : ""
                }`}
              />
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className="grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none"
              style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
            >
              <div className="overflow-hidden">
                <div className="border-t border-line px-5 py-4 text-sm leading-relaxed text-muted sm:px-6 sm:text-base">
                  {faq.answer}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
