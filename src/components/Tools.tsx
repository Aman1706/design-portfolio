import Image from "next/image";
import type { CSSProperties } from "react";
import { tools } from "@/data/content";
import Container from "./Container";
import SectionHeading, { Accent } from "./SectionHeading";

/**
 * The track is 2 copies of the list. Each copy (6 cards + gaps) is wider than the container at every
 * breakpoint, so the -50% loop never shows an empty edge and a logo never shows twice at once.
 * Only the first copy is exposed to AT.
 */
const COPIES = 2;

/** Per-logo bob (rise, tilt, duration), from the Framer loop effects; different values keep them out of sync. */
/** Kept small; a hovered logo bobs 2.5× as far (--bob-amp in globals.css, so it eases in and out). */
const BOBS = [
  { y: -4, rotate: 1.5, duration: 2.6 },
  { y: -3, rotate: -1.5, duration: 3.1 },
  { y: -4.5, rotate: 2, duration: 2.8 },
  { y: -3.5, rotate: -1.5, duration: 3.3 },
  { y: -4, rotate: 1.5, duration: 2.9 },
  { y: -3, rotate: -2, duration: 3 },
];

/**
 * Greyed-out resting tone per logo (mouse only), tuned so each lands near ink-soft on the card:
 * light logos are darkened (brightness), black ones are faded (opacity). Plain greyscale leaves
 * React pale and Next.js a heavy dark disc.
 */
const REST_TONE: Record<string, { brightness: number; opacity: number }> = {
  Figma: { brightness: 0.75, opacity: 1 },
  Framer: { brightness: 1, opacity: 0.6 },
  Claude: { brightness: 0.7, opacity: 1 },
  React: { brightness: 0.55, opacity: 1 },
  "Next.js": { brightness: 1, opacity: 0.6 },
  "Claude Code": { brightness: 0.7, opacity: 1 },
};

function ToolList({ copy }: { copy: number }) {
  const decorative = copy > 0;
  return (
    <ul
      aria-hidden={decorative || undefined}
      // Trailing padding = the gap, so the seam between copies matches the spacing inside them
      className={`flex shrink-0 items-center gap-8 pr-8 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0 md:gap-12 md:pr-12 lg:gap-16 lg:pr-16 2xl:gap-20 2xl:pr-20 3xl:gap-24 3xl:pr-24 ${
        decorative ? "motion-reduce:hidden" : ""
      }`}
    >
      {tools.map((tool, i) => {
        const bob = BOBS[i % BOBS.length];
        const tone = REST_TONE[tool.name] ?? { brightness: 1, opacity: 0.6 };
        return (
          <li
            key={tool.name}
            className="group/card flex w-28 shrink-0 animate-bob flex-col items-center gap-3 rounded-[22px] border border-ink/8 bg-card pt-6 pb-4 transition-[--bob-amp] duration-500 ease-out hover:[--bob-amp:2.5] motion-reduce:animate-none md:w-32 lg:w-36 lg:gap-4 lg:pt-8 lg:pb-5 2xl:w-40 3xl:w-44"
            style={
              {
                "--bob-y": `${bob.y}px`,
                "--bob-rotate": `${bob.rotate}deg`,
                // Not a variable: --animate-bob is resolved on :root, so a per-element duration var wouldn't apply
                animationDuration: `${bob.duration}s`,
              } as CSSProperties
            }
          >
            {/* Logos share one square box (object-contain), so they read at the same size. With a mouse they rest
                greyed out, so the strip reads as one tone, and take their colour on card hover; touch screens
                have no hover, so they stay in colour there. */}
            <Image
              src={tool.icon}
              alt=""
              width={tool.width}
              height={tool.height}
              style={
                {
                  "--rest-brightness": tone.brightness,
                  "--rest-opacity": tone.opacity,
                } as CSSProperties
              }
              className="size-10 object-contain transition-[filter,opacity] duration-300 ease-out motion-reduce:transition-none md:size-12 lg:size-14 2xl:size-16 3xl:size-18 pointer-fine:opacity-(--rest-opacity) pointer-fine:filter-[grayscale(1)_brightness(var(--rest-brightness))] pointer-fine:group-hover/card:opacity-100 pointer-fine:group-hover/card:filter-none"
            />
            <span className="text-sm text-ink-soft transition-colors duration-300 ease-out group-hover/card:text-ink motion-reduce:transition-none lg:text-base">
              {tool.name}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default function Tools() {
  return (
    <section id="tools" data-animate="section">
      <Container className="flex flex-col gap-10 lg:gap-20 2xl:gap-24">
        <SectionHeading>
          <Accent>Tools</Accent> of Choice
        </SectionHeading>

        {/* Content-width strip of logo cards that fades out at its edges; pauses on hover. Static and wrapped under reduced motion.
            py-3.5 leaves room for the cards' bob, which the overflow clip would otherwise cut off. */}
        <div
          className="group overflow-hidden mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] py-3.5 motion-reduce:mask-none"
          data-animate="tools"
        >
          <div className="flex w-max animate-marquee [--marquee-duration:25s] group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:justify-center lg:[--marquee-duration:30s] 2xl:[--marquee-duration:36s] 3xl:[--marquee-duration:40s]">
            {Array.from({ length: COPIES }, (_, copy) => (
              <ToolList key={copy} copy={copy} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
