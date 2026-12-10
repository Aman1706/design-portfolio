import { preload } from "react-dom";
import { hero, site } from "@/data/content";
import Container from "./Container";
import TopoLines from "./TopoLines";

// Avatar (the mobile LCP image): 400px for phones, 612px (2x the largest display size) elsewhere.
const AVATAR_SRC = "/images/avatar.webp";
const AVATAR_SRC_SET = "/images/avatar-400.webp 400w, /images/avatar.webp 612w";
const AVATAR_SIZES = "(min-width: 1920px) 306px, (min-width: 1536px) 266px, (min-width: 1024px) 226px, 186px";

export default function Hero() {
  // Same as next/image's `preload` prop, but with the srcset so the browser fetches the right size early.
  preload(AVATAR_SRC, { as: "image", fetchPriority: "high", imageSrcSet: AVATAR_SRC_SET, imageSizes: AVATAR_SIZES });

  return (
    <section id="top" aria-label="Introduction" className="relative isolate" data-animate="hero">
      {/* Drifting contour lines, full width (background texture, so it bleeds past the content edges); reaches up through the gap to the navbar */}
      <TopoLines
        opacity={0.18}
        seed={7}
        className="absolute inset-x-0 -top-15 bottom-0 -z-10 text-accent md:-top-22.5 lg:-top-30 2xl:-top-35 3xl:-top-40"
      />
      <Container className="flex flex-col gap-10 pb-10 lg:gap-20 lg:pb-20 2xl:gap-24 3xl:gap-28">
        {/* Headline: avatar sits above on mobile, to the right on desktop */}
        <div className="flex flex-col-reverse items-start gap-7.5 lg:flex-row lg:justify-between">
          <h1
            // flex-col: stops the mask spans' negative margins from collapsing (keeps 2 × line-height)
            className="flex flex-col font-display text-[clamp(64px,24.6vw,96px)] leading-[0.958] font-bold tracking-[-0.02em] lg:text-[clamp(96px,13.28vw,170px)] lg:leading-[0.9] lg:tracking-[-0.32px] 2xl:text-[200px] 3xl:text-[230px]"
            data-animate="hero-title"
          >
            {/* Each line sits in a clipping mask; padding keeps tall glyphs/descenders unclipped */}
            <span className="mt-[-0.15em] mb-[-0.3em] block overflow-hidden pt-[0.15em] pb-[0.3em]">
              <span className="block text-accent" data-animate="mask-inner">
                Product
              </span>
            </span>
            <span className="mt-[-0.15em] mb-[-0.3em] block overflow-hidden pt-[0.15em] pb-[0.3em]">
              <span className="block" data-animate="mask-inner">
                Designer
              </span>
            </span>
          </h1>
          {/* Three layers so their transforms don't clash: scroll parallax (PageAnimations), a slow drift
              (CSS animate-float), and the load-in scale (PageAnimations) on the image.
              data-topo-float: the contour lines bend around it as it drifts. */}
          <div className="shrink-0" data-animate="hero-parallax">
            <div className="animate-float motion-reduce:animate-none" data-topo-float>
              {/* Plain <img>: next/image drops srcSet when images are unoptimized (static export). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={AVATAR_SRC}
                srcSet={AVATAR_SRC_SET}
                sizes={AVATAR_SIZES}
                alt={`Portrait of ${site.name}`}
                width={306}
                height={306}
                fetchPriority="high"
                decoding="async"
                className="size-46.5 shrink-0 object-cover lg:size-[clamp(186px,17.66vw,226px)] 2xl:size-66.5 3xl:size-76.5"
                data-animate="hero-avatar"
              />
            </div>
          </div>
        </div>

        {/* Description: tagline first on mobile, location left / tagline right on desktop */}
        <div className="flex flex-col gap-5 lg:flex-row-reverse lg:items-start lg:justify-between lg:gap-10">
          <p
            className="max-w-140 text-[18px] leading-[normal] lg:max-w-168.75 lg:text-[32px] 2xl:max-w-192.5 2xl:text-[36px] 3xl:max-w-215 3xl:text-[40px]"
            data-animate="hero-text"
          >
            {hero.tagline.before}
            {/* Forced line break, only switched on by the swap when "design" would wrap but "build" wouldn't */}
            <span className="hidden" data-animate="tagline-break" />
            {/* Both words share one grid cell. The old word is hidden (and aria-hidden) unless
                PageAnimations plays the swap, which sizes the cell to whichever word is showing. */}
            <span className="inline-grid" data-animate="tagline-word">
              <span className="col-start-1 row-start-1 justify-self-start text-accent" data-animate="tagline-new">
                {hero.tagline.highlight}
              </span>
              <span
                aria-hidden="true"
                // justify-self-start: hug the word so the strike (and the measured width) fit it
                className="invisible relative col-start-1 row-start-1 justify-self-start"
                data-animate="tagline-old"
              >
                {hero.tagline.replaces}
                <span
                  className="absolute inset-x-0 top-[55%] h-[0.07em] origin-left scale-x-0 bg-accent"
                  data-animate="tagline-strike"
                />
              </span>
            </span>
            {hero.tagline.after}
          </p>
          <p
            className="text-[14px] leading-[normal] whitespace-nowrap lg:text-[24px] 3xl:text-[26px]"
            data-animate="hero-text"
          >
            {site.location}
          </p>
        </div>
      </Container>
    </section>
  );
}
