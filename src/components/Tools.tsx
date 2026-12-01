import Image from "next/image";
import type { CSSProperties } from "react";
import { tools } from "@/data/content";
import Container from "./Container";
import SectionHeading, { Accent } from "./SectionHeading";

/** Logos are 104px on desktop (Figma); smaller on phones/tablets, larger on big monitors. */
const MOBILE_SCALE = 64 / 104;
const TABLET_SCALE = 80 / 104; // ≥768
const XL_SCALE = 120 / 104; // ≥1536
const XXL_SCALE = 136 / 104; // ≥1920

/**
 * The track is 4 copies of the list: two per half, so each half is wider than the widest container
 * (1520px) and the -50% loop never shows an empty edge. Only the first copy is exposed to AT.
 */
const COPIES = 4;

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

function ToolList({ copy }: { copy: number }) {
  const decorative = copy > 0;
  return (
    <ul
      aria-hidden={decorative || undefined}
      // Trailing padding = the gap, so the seam between copies matches the spacing inside them
      className={`flex shrink-0 items-center gap-12 pr-12 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0 md:gap-16 md:pr-16 lg:gap-24 lg:pr-24 2xl:gap-28 2xl:pr-28 ${
        decorative ? "motion-reduce:hidden" : ""
      }`}
    >
      {tools.map((tool, i) => {
        const bob = BOBS[i % BOBS.length];
        return (
          <li
            key={tool.name}
            className="shrink-0 animate-bob transition-[--bob-amp] duration-500 ease-out hover:[--bob-amp:2.5] motion-reduce:animate-none"
            style={
              {
                "--bob-y": `${bob.y}px`,
                "--bob-rotate": `${bob.rotate}deg`,
                // Not a variable: --animate-bob is resolved on :root, so a per-element duration var wouldn't apply
                animationDuration: `${bob.duration}s`,
              } as CSSProperties
            }
          >
            <Image
              src={tool.icon}
              alt={decorative ? "" : tool.name}
              title={tool.name}
              width={tool.width}
              height={tool.height}
              style={
                {
                  "--w-mobile": `${tool.width * MOBILE_SCALE}px`,
                  "--w-tablet": `${tool.width * TABLET_SCALE}px`,
                  "--w-desktop": `${tool.width}px`,
                  "--w-xl": `${tool.width * XL_SCALE}px`,
                  "--w-xxl": `${tool.width * XXL_SCALE}px`,
                } as CSSProperties
              }
              className="h-auto w-(--w-mobile) transition-transform duration-200 ease-out hover:-translate-y-1 motion-reduce:transition-none md:w-(--w-tablet) lg:w-(--w-desktop) 2xl:w-(--w-xl) 3xl:w-(--w-xxl)"
            />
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

        {/* Content-width strip that fades out at its edges; pauses on hover. Static and wrapped under reduced motion.
            py-3.5 leaves room for the logos' bob, which the overflow clip would otherwise cut off. */}
        <div
          className="group overflow-hidden mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] py-3.5 motion-reduce:mask-none"
          data-animate="tools"
        >
          <div className="flex w-max animate-marquee [--marquee-duration:40s] group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:justify-center lg:[--marquee-duration:60s]">
            {Array.from({ length: COPIES }, (_, copy) => (
              <ToolList key={copy} copy={copy} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
