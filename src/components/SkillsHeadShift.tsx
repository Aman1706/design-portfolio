"use client";

import { useEffect, useRef } from "react";

/** Below md the heading is a sticky band and the cards stack under it. */
const PHONE = "(max-width: 767.98px)";
/** Must match the per-card offset in Skills.tsx. */
const STACK_OFFSET = 16;

/**
 * Phone-only helper for the Skills stack (renders an empty hidden span, works on its parent section):
 * - measures the heading band and sets `--skills-head`, so the cards pin just below it;
 * - once the last card has pinned and the stack starts scrolling away, pushes the band up by the same
 *   amount, so cards never slide underneath it.
 * Not motion: it tracks the scroll 1:1, so it also runs under reduced motion.
 */
export default function SkillsHeadShift() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = ref.current?.closest("section");
    const head = section?.querySelector<HTMLElement>("[data-skills-head]");
    const cards = section?.querySelectorAll<HTMLElement>("[data-skill-card]");
    const last = cards?.[cards.length - 1];
    if (!section || !head || !cards || !last) return;

    const mq = window.matchMedia(PHONE);
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!mq.matches) {
        head.style.transform = "";
        return;
      }
      const headHeight = head.offsetHeight;
      section.style.setProperty("--skills-head", `${headHeight}px`);
      // Where the last card pins; once it's above that, the stack is scrolling away
      const pinned = parseFloat(getComputedStyle(head).top) + headHeight + (cards.length - 1) * STACK_OFFSET;
      const shift = Math.max(0, pinned - last.getBoundingClientRect().top);
      head.style.transform = shift > 0.5 ? `translateY(${-shift}px)` : "";
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request, { passive: true });
    mq.addEventListener("change", request);
    const ro = new ResizeObserver(request);
    ro.observe(head);
    request();

    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      mq.removeEventListener("change", request);
      ro.disconnect();
      cancelAnimationFrame(frame);
      head.style.transform = "";
      section.style.removeProperty("--skills-head");
    };
  }, []);

  return <span ref={ref} hidden />;
}
