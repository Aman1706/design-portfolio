"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** How fast the strip's speed eases toward its target (higher = snappier), after a fling or on hover. */
const EASE_RATE = 2.5;
/** Fastest a fling can throw the strip, in px/s. */
const MAX_FLING = 3000;
/** A release this long after the last move is a drop, not a fling. */
const FLING_WINDOW_MS = 80;

/**
 * The Tools logo strip: drifts right in a seamless loop, like a ticker, and can be dragged (mouse) or
 * swiped (touch) either way, as in the Framer site. A fling keeps its momentum and eases back into the
 * drift; a hovering mouse eases it to a stop. The track holds 2 copies of the list, so it wraps at half
 * its width. Speed comes from the track's `--marquee-duration` (time to travel one copy), so it can
 * change per breakpoint in CSS. Off screen it stops; under reduced motion it doesn't run at all.
 */
export default function ToolsMarquee({ children }: { children: ReactNode }) {
  const stripRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const track = trackRef.current;
    if (!strip || !track) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let half = 0; // width of one copy
    let baseSpeed = 0; // px/s
    let x = 0; // in [-half, 0)
    let v = 0; // current speed, px/s
    let hovered = false;
    let drag: { id: number; lastX: number; lastT: number } | null = null;
    let raf = 0;
    let last = 0;
    let visible = false;

    const measure = () => {
      half = track.scrollWidth / 2;
      const duration = parseFloat(getComputedStyle(track).getPropertyValue("--marquee-duration")) || 30;
      baseSpeed = half / duration;
      if (!x) x = -half;
    };

    const wrap = () => {
      if (half > 0) x = ((((x + half) % half) + half) % half) - half;
    };

    const render = () => {
      track.style.transform = `translate3d(${x}px,0,0)`;
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!drag) {
        const target = hovered ? 0 : baseSpeed;
        v += (target - v) * (1 - Math.exp(-dt * EASE_RATE));
        x += v * dt;
        wrap();
        render();
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf || !visible || reduceMotion.matches) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const onReduceMotion = () => {
      if (reduceMotion.matches) {
        stop();
        drag = null;
        track.style.transform = "";
      } else {
        measure();
        v = baseSpeed;
        render();
        start();
      }
    };

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovered = true;
    };
    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovered = false;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (reduceMotion.matches || drag || (e.pointerType === "mouse" && e.button !== 0)) return;
      drag = { id: e.pointerId, lastX: e.clientX, lastT: e.timeStamp };
      v = 0;
      strip.setPointerCapture(e.pointerId);
      strip.dataset.dragging = "";
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.lastX;
      const dtMs = e.timeStamp - drag.lastT;
      x += dx;
      wrap();
      render();
      if (dtMs > 0) v = 0.7 * ((dx / dtMs) * 1000) + 0.3 * v;
      drag.lastX = e.clientX;
      drag.lastT = e.timeStamp;
    };
    const endDrag = (e: PointerEvent, fling: boolean) => {
      if (!drag || e.pointerId !== drag.id) return;
      const stale = e.timeStamp - drag.lastT > FLING_WINDOW_MS;
      v = fling && !stale ? Math.max(-MAX_FLING, Math.min(MAX_FLING, v)) : 0;
      drag = null;
      delete strip.dataset.dragging;
      // Hit-test, not :hover, which pointer capture keeps true until the mouse next moves
      if (e.pointerType === "mouse") hovered = strip.contains(document.elementFromPoint(e.clientX, e.clientY));
    };
    const onPointerUp = (e: PointerEvent) => endDrag(e, true);
    // Touch: a vertical swipe hands the gesture to page scroll (touch-action: pan-y), which cancels it
    const onPointerCancel = (e: PointerEvent) => endDrag(e, false);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    const ro = new ResizeObserver(() => {
      measure();
      wrap();
      if (!reduceMotion.matches) render();
    });

    measure();
    v = baseSpeed;
    if (!reduceMotion.matches) render();
    io.observe(strip);
    ro.observe(track);
    reduceMotion.addEventListener("change", onReduceMotion);
    strip.addEventListener("pointerenter", onPointerEnter);
    strip.addEventListener("pointerleave", onPointerLeave);
    strip.addEventListener("pointerdown", onPointerDown);
    strip.addEventListener("pointermove", onPointerMove);
    strip.addEventListener("pointerup", onPointerUp);
    strip.addEventListener("pointercancel", onPointerCancel);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      reduceMotion.removeEventListener("change", onReduceMotion);
      strip.removeEventListener("pointerenter", onPointerEnter);
      strip.removeEventListener("pointerleave", onPointerLeave);
      strip.removeEventListener("pointerdown", onPointerDown);
      strip.removeEventListener("pointermove", onPointerMove);
      strip.removeEventListener("pointerup", onPointerUp);
      strip.removeEventListener("pointercancel", onPointerCancel);
    };
  }, []);

  return (
    // Content-width strip that fades out at its edges. py-3.5 leaves room for the cards' bob, which the
    // overflow clip would otherwise cut off. pan-y keeps vertical page scrolling on touch screens.
    <div
      ref={stripRef}
      className="touch-pan-y overflow-hidden mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] py-3.5 select-none motion-safe:cursor-grab motion-safe:data-dragging:cursor-grabbing motion-reduce:mask-none"
      data-animate="tools"
    >
      <div
        ref={trackRef}
        className="flex w-max will-change-transform [--marquee-duration:25s] motion-reduce:w-full motion-reduce:justify-center lg:[--marquee-duration:30s] 2xl:[--marquee-duration:36s] 3xl:[--marquee-duration:40s]"
      >
        {children}
      </div>
    </div>
  );
}
