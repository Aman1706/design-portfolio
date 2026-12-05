"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { navLinks, site } from "@/data/content";
import Container from "./Container";
import MobileMenu from "./MobileMenu";

/** `progress` adds a reading-progress line along the bottom border (case studies; driven by CaseStudyAnimations). */
export default function Navbar({ progress = false }: { progress?: boolean }) {
  const [open, setOpen] = useState(false);
  const hidden = useHideOnScroll(open);

  return (
    // The header's background stays solid while its contents fade in (data-animate="nav" is on <nav>):
    // when the page loads scrolled (back button, /#section links) a fading header would let the
    // content underneath show through.
    // Slides up out of view while scrolling down; back on any scroll up, near the top, or when focused
    <header
      className={`sticky top-0 z-40 bg-surface pt-3.75 transition-transform duration-300 ease-out focus-within:translate-y-0 motion-reduce:transition-none md:pt-0 ${
        hidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      {/* Border and progress line run the full window width; the logo and links stay on the content column */}
      <div className="relative border-b border-divider">
        {progress && (
          <span
            aria-hidden="true"
            // Just below the border, so it stays at the top of the window when the header slides away.
            // Hidden until you scroll (faded in/out by CaseStudyAnimations).
            className="absolute inset-x-0 top-[calc(100%+1px)] h-0.5 origin-left scale-x-0 bg-accent opacity-0"
            data-animate="progress"
          />
        )}
        <Container>
          <nav aria-label="Primary" data-animate="nav" className="flex items-center justify-between py-3 md:py-6">
            {/* <Link>, not <a>: next lint requires it for a literal "/" href (see CLAUDE.md → Links) */}
            <Link href="/#top" className="text-[20px] leading-[normal] font-semibold md:text-[24px]">
              {site.name}
            </Link>

            <ul className="hidden items-center gap-6 text-[18px] leading-[normal] font-medium md:flex">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="link-underline transition-colors hover:text-accent">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="-m-1 p-1 md:hidden"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
            >
              {/* Inline (not next/image): no extra request, and it's only shown below md */}
              <svg width="31" height="31" viewBox="0 0 31 31" fill="none" aria-hidden="true" className="block">
                <path
                  d="M5.2 9.05h20.7M5.2 15.5h20.7M5.2 22h20.7"
                  stroke="currentColor"
                  strokeWidth="1.94"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </nav>
        </Container>
      </div>

      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </header>
  );
}

/** Scrolled less than this from the top, the navbar always shows. */
const SHOW_NEAR_TOP = 120;
/** Ignore scroll jitter smaller than this (px) before switching direction. */
const THRESHOLD = 6;

/** True while the user is scrolling down past the top of the page (never while `paused`, e.g. the menu is open). */
function useHideOnScroll(paused: boolean) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (paused) return;
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (y < SHOW_NEAR_TOP) setHidden(false);
      else if (Math.abs(y - lastY) < THRESHOLD) return;
      else setHidden(y > lastY);
      lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [paused]);

  return hidden && !paused;
}
