@AGENTS.md

# Design portfolio

Single-page portfolio for Aman Nayak, built from Figma with Next.js 16 (App Router) + Tailwind CSS v4.

## Source of truth: Figma
- File key `YmXPLa6poK6K7gUTxhsELC`, page "Website".
- Desktop 1280 frame: node `190:202`. Mobile 390 frame: node `194:93`.
- Hidden frame `24:14` is an outdated desktop version — ignore it.
- Mobile case-study copy is stale; the desktop copy is used at all sizes.
- Colour + type tokens: pages "Color" (`1:3`) and "Typeface" (`1:4`).
- Case studies live in a separate file, "Buddy Up Case Studies" (`Oub5T7SK7b2MVHfWtt4YUt`): UX `95:2` (frame `95:1796`, desktop only), iOS `219:2`, Android `251:1511`.

## Conventions
- **Tokens:** colours, fonts and the `3xl` breakpoint live in `src/styles/theme.css`. Use token classes (`text-accent`, `bg-ink`, `border-divider`…), never raw hex.
- **Fonts:** Oswald (headings, `font-display`) and DM Sans (body, `font-sans`) are self-hosted in `src/fonts/` via `next/font/local`. Don't switch to `next/font/google`.
- **Content:** all copy and links live in `src/data/content.ts`; case-study copy lives in `src/data/case-studies/<slug>.ts`. Section links are `/#id` so they work from sub-pages.
- **Links:** links to case-study pages use `next/link` (prefetch, no full reload). `/#id` section links stay plain `<a>` (handled by `initAnchorScroll()` on home, a full load elsewhere — see Gotchas). Exception: the navbar logo (`/#top`) is a `<Link>`, because `@next/next/no-html-link-for-pages` rejects a literal `/` href in an `<a>`.
- **Layout:** wrap section content in `Container` (gutters 16/40/80px; content 1120 → 1280 at `2xl` → 1520 at `3xl`).
- **Breakpoints:** mobile-first. Below `lg` (1024) follows the mobile frame, `lg` is the Figma desktop, and `2xl` (1536) / `3xl` (1920) are larger steps that scale display type and spacing. Body text stays ~18–20px with capped line length.
- **Assets:** Figma exports are in `public/images` and `public/icons`. Never reference temporary `figma.com/api/mcp/asset` URLs.
- **Case studies:** one static route each under `src/app/case-studies/` (`buddy-up` = UX, `buddy-up-ios`, `buddy-up-android`), all wrapped in `CaseStudyShell`. Shared parts are in `src/components/case-study/` (`CaseSection` tones, `SectionIntro` with Oswald or DM Sans titles, `ZoomableImage`, `StatRing`, `BulletList`, and shared class strings like `darkCard` in `styles.ts`). The UX page has bespoke sections (`buddy-up-ux/`); iOS and Android are rendered from data by `platform/PlatformCaseStudy` (block kinds in `src/data/case-studies/types.ts`). Diagrams, phone screens, component cards and the UI banners are 2x Figma exports (stored as WebP) in `public/images/case-studies/<slug>/`, not rebuilt; text-heavy parts are code. Phones/cards were cropped from one export of each section's content frame, so re-export the whole frame if the Figma changes. Every image is a `ZoomableImage`: a server component whose button carries the image in `data-zoom-*` attributes. One client `Lightbox` per page (mounted by `CaseStudyShell`) opens it in a native `<dialog>` via a delegated click listener, and never touches page `overflow`.
- **Case-study tokens:** Buddy Up colours are tokens in `theme.css`: blues (`buddy`, `buddy-soft`, `buddy-wash`…), Android purples (`droid`, `droid-soft`…), `card-dark`. Per-platform accent classes live in `platform/theme.ts`. Case-study headers (UX, iOS, Android) are single exported images rendered by `case-study/Banner` (sr-only `h1`, eyebrow/tags repeated as text below `lg`), so no Paytone One font is loaded.

## Decisions
- **Framer:** the Framer project "Portfolio" (`yLx9I2D7fc8Bu0ZHVBde`) page "Home" at `/home-with-animations` is the reference for home-page motion and interactive sections. Its code components are ported to React here: `TopoLines`, `Skills` (sticky stacking cards; `SkillsHeadShift` handles the phone heading band), `CaseStudyGallery` (expanding row from md, accordion below), `CursorDot`, the tagline swap and `CopyEmail`.
- Static pages first; animations come later with GSAP. Elements carry `data-animate="…"` hooks for this — keep them.
- **GSAP:** import `gsap`, `ScrollTrigger` and `useGSAP` only from `@/lib/gsap` (registers plugins once). Use them in client components inside `useGSAP()` with a scope ref. Register new plugins in that file. Respect `prefers-reduced-motion` (e.g. via `gsap.matchMedia()`).
- **Motion style:** subtle, short, run-once. Nothing loops except the footer status-dot ping, the Tools logo marquee (CSS `animate-marquee`, pauses on hover, static and wrapped under reduced motion) with each logo bobbing and tilting (CSS `animate-bob`, per-logo values in `Tools.tsx`) the hero avatar's rock (CSS `animate-tilt`, 0–5°, plus a light scroll parallax in `PageAnimations`) and the drifting contour lines behind the hero and footer (`TopoLines`, a canvas; one static frame under reduced motion, paused off screen). All motion is off under `prefers-reduced-motion`.
- **Where motion lives:**
  - Hovers are CSS only (`.link-underline` utility in `globals.css`, Tailwind `hover:` classes).
  - Load/scroll animations are all in `src/components/PageAnimations.tsx` (home) and `src/components/CaseStudyAnimations.tsx` (case studies), targeting `data-animate` attributes. Pieces both use (`sel`, `fadeInNav`, `revealMaskedHeadings`) are in `src/lib/animations.ts`. Case-study blocks use the generic `data-animate="reveal"` fade-up. Section components stay server components.
  - Scrolling is native: no smooth-scroll library (Lenis was removed as it made wheel/trackpad scrolling feel floaty). Only in-page jumps glide, via `src/lib/smooth-scroll.ts` (`initAnchorScroll()` for same-page `/#id` links on home, `scrollToHash()` for the mobile menu and scroll-to-top). `scroll-padding-top` keeps targets clear of the navbar, so don't add anchor offsets.
- **Scroll-triggered setup** goes inside `onNextFrame(context, …)` (`src/lib/animations.ts`), and a timeline that plays on scroll uses `playOnceInView(trigger, tl)`, not `gsap.timeline({ scrollTrigger })`. On a client navigation the new page mounts while the window still has the previous page's scroll, so triggers created right away fire early, and several timeline triggers created then make ScrollTrigger throw (page shows "This page couldn't load"). Only reproduces in `npm run build && npm start`, not `next dev`.
- **Hidden previous page:** Next keeps the previous page mounted but hidden, so global `querySelectorAll` in the animation components also matches the hidden page's elements.
- **Pre-animation hidden state:** the inline script in `layout.tsx` adds `.js` to `<html>`. `globals.css` hides animation targets only under `.js` + motion allowed, with a 4s fallback that reveals them. A new animated target needs its `data-animate` value added to that list, and must be revealed with `autoAlpha` via `fromTo`.
- **Masked reveals** use an `overflow-hidden` wrapper around a `data-animate="mask-inner"` span. The hero masks have extra padding for descenders; the `h1` is `flex-col` so their negative margins don't collapse.
- Navbar is `sticky` and hides on scroll (`useHideOnScroll` in `Navbar.tsx`, as in the Framer site): it slides up while scrolling down, and comes back on any scroll up, within 120px of the top, while the mobile menu is open, or when it has keyboard focus. The case-study reading-progress line sits just below it (so it stays at the window's top edge while the navbar is hidden) and only shows while scrolling, fading out 0.8s after scrolling stops. Sticky elements below it (Skills heading and cards) keep their offsets, so they leave a gap while it's hidden.
- **Cursor dot** (`src/components/CursorDot.tsx`): red dot trailing the native cursor; opens into a ring over links/buttons, "View" badge over `data-cursor="view"` (case-study images). Bright red (`accent-alt`) inside `data-cursor-tone="light"` (footer, dark case-study sections, lightbox) — add it to any new dark area; cream inside `data-cursor-tone="cream"` for red areas (scroll-to-top button, which turns red on hover). Fine pointers + motion allowed only. Besides the status-dot ping, the Tools marquee, the avatar rock and `TopoLines` it's the only continuous motion — it reacts to input, never loops.
- Scroll-to-top button appears when the footer (`#contact`) is in view.
- No dark mode: the site always uses the Figma palette.

## Gotchas
- Don't add `scroll-behavior: smooth` to `html`. On a page load to `/#section`, Chromium animates the jump to the section, and ScrollTrigger's first refresh cancels it near the top, so the page shows the hero. In-page links glide via `scrollToHash()` instead.
- Don't lock scrolling by setting `overflow` on `<html>`/`<body>`. It removes the scrollbar, so the page reflows, and on phones it can toggle the browser toolbar. Either makes content flicker behind overlays. The mobile menu blocks wheel/touch events on the overlay itself instead.
- If styles look stale or unstyled in dev (e.g. dark background, no accent colours), the dev server has cached old CSS: stop it, `rm -rf .next`, then `npm run dev`.
- Replacing an image in `public/` keeps the same URL, so `next/image` keeps serving the old optimized copy. In dev that cache is `.next/dev/cache/images` (not `.next/cache/images`); delete it, or all of `.next`.

## Deployment
- Cloudflare Workers (static assets only, no Worker script) via its GitHub integration, project `design-portfolio`: pushes to `main` deploy to production. Build command `npm run build`, deploy command `npx wrangler deploy`. `wrangler.jsonc` points the assets at `out/`; its `name` must match the dashboard project. Node version comes from `.node-version`. Don't use the OpenNext adapter (`opennextjs-cloudflare`): it needs a server build, not a static export.
- The site is a static export (`output: "export"` in `next.config.ts`), so there's no server: no route handlers, server actions, middleware, `cookies()`/`headers()`, or ISR. `images.unoptimized` is on because there's no optimizer, so `next/image` serves the files in `public/` as they are. So every raster image in `public/images` is WebP: convert new exports with `cwebp -q 90 -m 6 -sharp_yuv -metadata none` (`-q 82` for photos), and resize anything that only ever shows small to 2x its largest display size (e.g. the avatar is 612px).
- `cacheComponents` and `partialPrefetching` were removed because they turn on PPR, which a static export can't use (the build fails with "PPR cannot be enabled in export mode").

## Checks
`npm run lint`, `npm run format:check` and `npm run build` must pass. Prettier (120 columns, `prettier-plugin-tailwindcss` sorts classes) is the formatter: run `npm run format`.
`npm run lint:classes` flags Tailwind classes with a canonical shorter form (the IntelliSense "can be written as" hints, e.g. `rounded-[24px]` → `rounded-3xl`); fix with `npm run lint:classes -- --fix`, then `npm run format`.
A Claude Code `PreToolUse` hook (`.claude/hooks/check-before-commit.sh`) runs `lint`, `format:check` and `lint:classes` before any `git commit` Claude makes and blocks it on failure. It doesn't run `build` (too slow) and doesn't cover commits made outside Claude.
