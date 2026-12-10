"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { CaseStudy } from "@/data/content";

/**
 * Case studies, ported from the Framer "CaseStudyGallery" component.
 * - md and up: a row of cards; the hovered/focused one grows (flex-grow 1 → 1.85), its image zooms
 *   in slightly and its "View case study" line fades in. The last one hovered stays open.
 * - Below md: an accordion; at most one card is open, showing the large image, description and link.
 *   Tapping the open card's header (its × button) closes it, leaving every card collapsed (active -1).
 * Both layouts are rendered and switched with CSS, so the static export needs no width measuring.
 */

/** Matches the Framer component: cubic-bezier(.22,1,.36,1) over 0.58s. */
const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
      <path
        d="M5 19L19 5M8 5h11v11"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Plus({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`transition-transform duration-400 ${EASE} motion-reduce:transition-none ${open ? "rotate-45" : ""}`}
    >
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

const labelClass = "text-[12px] leading-[1.2] font-semibold tracking-[0.13em] text-ink-soft uppercase";
const ctaClass =
  "flex items-center justify-between gap-3 border-t border-ink/8 pt-3 text-[12px] leading-none font-bold tracking-[0.12em] text-accent uppercase";

/** Cover image that zooms in a touch while its card is open. */
function Cover({ study, open, sizes }: { study: CaseStudy; open: boolean; sizes: string }) {
  return (
    <Image
      src={study.image}
      alt={study.imageAlt}
      fill
      sizes={sizes}
      className={`object-cover transition-transform duration-725 ${EASE} motion-reduce:transition-none ${
        open ? "scale-[1.045]" : "scale-[1.005]"
      }`}
    />
  );
}

/** md and up: an expanding row. */
function Row({ studies, active, setActive }: Props) {
  return (
    <ul className="hidden h-115 gap-3.5 md:flex lg:h-130 2xl:h-140 3xl:h-150">
      {studies.map((study, i) => {
        const open = i === active;
        return (
          <li
            key={study.href}
            onMouseEnter={() => setActive(i)}
            style={{ flexGrow: open ? 1.85 : 1 }}
            className={`min-w-0 shrink basis-0 overflow-hidden rounded-[22px] border border-ink/8 bg-card transition-[flex-grow] duration-580 ${EASE} motion-reduce:transition-none`}
          >
            <Link
              href={study.href}
              onFocus={() => setActive(i)}
              aria-label={`${study.title}: view case study`}
              className="flex size-full flex-col p-2.5"
            >
              <div data-cursor="view" className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-divider">
                <Cover study={study} open={open} sizes="(min-width: 1920px) 820px, (min-width: 768px) 55vw, 1px" />
              </div>
              <div className="flex h-42.5 shrink-0 flex-col gap-2.5 overflow-hidden px-2.5 pt-5 pb-1">
                <p className={labelClass}>{study.label}</p>
                <h3 className="font-display text-[24px] leading-[1.08] font-bold lg:text-[30px] 2xl:text-[32px]">
                  {study.title}
                </h3>
                <span
                  aria-hidden="true"
                  className={`mt-auto transition-[opacity,translate] duration-580 ${EASE} motion-reduce:transition-none ${
                    open ? "opacity-100" : "translate-y-2 opacity-0"
                  }`}
                >
                  <span className={ctaClass}>
                    View case study
                    <Arrow />
                  </span>
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Below md: an accordion, at most one card open. */
function Accordion({ studies, active, setActive }: Props) {
  /** Collapsible area: grid rows 0fr ↔ 1fr animate to the content's height. */
  const collapse = (open: boolean) =>
    `grid transition-[grid-template-rows] duration-580 ${EASE} motion-reduce:transition-none ${
      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
    }`;

  return (
    <ul className="flex flex-col gap-2.5 md:hidden">
      {studies.map((study, i) => {
        const open = i === active;
        const panelId = `case-study-panel-${i}`;
        return (
          <li key={study.href} className="overflow-hidden rounded-[22px] border border-ink/8 bg-card p-2">
            {/* Large image: also links to the case study; hidden from AT/tab order (the CTA is the link) */}
            <div className={collapse(open)}>
              <div className="min-h-0 overflow-hidden">
                <Link
                  href={study.href}
                  tabIndex={-1}
                  aria-hidden="true"
                  data-cursor="view"
                  className="relative mb-1.5 block aspect-[1/0.62] overflow-hidden rounded-xl bg-divider"
                >
                  <Cover study={study} open={open} sizes="100vw" />
                </Link>
              </div>
            </div>

            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setActive(open ? -1 : i)}
                className={`flex w-full items-center text-left transition-[gap] duration-580 ${EASE} motion-reduce:transition-none ${
                  open ? "gap-0" : "gap-3.5"
                }`}
              >
                {/* Thumbnail while closed */}
                <span
                  aria-hidden="true"
                  className={`relative h-21 shrink-0 overflow-hidden rounded-lg bg-divider transition-[width,opacity] duration-580 ${EASE} motion-reduce:transition-none ${
                    open ? "w-0 opacity-0" : "w-21 opacity-100"
                  }`}
                >
                  <Image src={study.image} alt="" fill sizes="84px" className="object-cover" />
                </span>
                <span
                  className={`flex min-w-0 flex-1 flex-col gap-2 transition-[padding] duration-580 ${EASE} motion-reduce:transition-none ${
                    open ? "px-2 pt-3 pb-1.5" : "py-1.5"
                  }`}
                >
                  <span className={labelClass}>{study.label}</span>
                  <span className="font-display text-[24px] leading-[1.08] font-bold">{study.title}</span>
                </span>
                <span className="mr-1.5 grid size-7.5 shrink-0 place-items-center rounded-full border border-ink/8">
                  <Plus open={open} />
                </span>
              </button>
            </h3>

            <div id={panelId} className={collapse(open)} inert={!open}>
              <div className="min-h-0 overflow-hidden">
                <div className="flex flex-col gap-3.5 px-2 pt-1.5 pb-2">
                  <p className="text-[15px] leading-normal text-ink/70">{study.description}</p>
                  <Link href={study.href} className={`${ctaClass} hover:text-ink`}>
                    View case study
                    <Arrow />
                  </Link>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

type Props = { studies: CaseStudy[]; active: number; setActive: (i: number) => void };

export default function CaseStudyGallery({ studies }: { studies: CaseStudy[] }) {
  // Shared by both layouts, so the open card carries over when the window crosses md.
  // The accordion can close every card (-1); the row always keeps one open, so it falls back to the last one.
  const [active, setActive] = useState(0);
  const [lastOpen, setLastOpen] = useState(0);
  const open = (i: number) => {
    setActive(i);
    if (i >= 0) setLastOpen(i);
  };

  return (
    <div data-animate="case-study">
      <Row studies={studies} active={active < 0 ? lastOpen : active} setActive={open} />
      <Accordion studies={studies} active={active} setActive={open} />
    </div>
  );
}
