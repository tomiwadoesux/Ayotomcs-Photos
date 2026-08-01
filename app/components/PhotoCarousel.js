"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

// Threads-style horizontal carousel.
//
// Every image keeps its own aspect ratio at a shared height, sitting side by
// side so the next one always peeks in from the right — that peek is the whole
// affordance, it's what tells you there's more without needing a caption
// saying so. Native scrolling does the work (so touch swiping and trackpads
// feel exactly like the platform does), with scroll-snap holding each image at
// rest and a click-drag layered on top for people on a mouse.

// How far the pointer has to travel before we treat the gesture as a drag
// rather than a click. Below this, a wobbly click still opens the lightbox.
const DRAG_THRESHOLD_PX = 6;

// Slides share a height, so an image's own shape decides its width — a
// landscape slide is simply wider than a portrait one. The box therefore has
// to match the image's true ratio: cap the width instead and a landscape gets
// squeezed into a portrait box, where object-cover quietly crops half of it
// away. Height is what gets bounded (see the height classes below), never
// width.
function slideRatio(image) {
  const width = image?.width;
  const height = image?.height;
  if (!width || !height) return 0.8;
  return width / height;
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

export default function PhotoCarousel({ images, title, onImageClick }) {
  const scrollerRef = useRef(null);
  const slideRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);

  // Mouse-drag bookkeeping. A ref (not state) so moving the pointer doesn't
  // re-render on every frame.
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: 0 });

  const scrollToIndex = useCallback((index) => {
    const scroller = scrollerRef.current;
    const slide = slideRefs.current[index];
    if (!scroller || !slide) return;
    scroller.scrollTo({
      left: slide.offsetLeft - scroller.offsetLeft,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, []);

  // Whichever slide sits nearest the middle of the viewport is the one being
  // looked at.
  const handleScroll = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const center = scroller.scrollLeft + scroller.clientWidth / 2;
    let nearest = 0;
    let shortest = Infinity;
    slideRefs.current.forEach((slide, index) => {
      if (!slide) return;
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      const distance = Math.abs(slideCenter - center);
      if (distance < shortest) {
        shortest = distance;
        nearest = index;
      }
    });
    setActiveIndex(nearest);
  }, []);

  const handlePointerDown = useCallback((event) => {
    // Touch and pen already scroll natively, and hijacking them here would
    // make the gesture worse, not better.
    if (event.pointerType !== "mouse") return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    drag.current = {
      active: true,
      startX: event.clientX,
      startScroll: scroller.scrollLeft,
      moved: 0,
    };
    // Snapping fights a drag in progress — it keeps yanking back to the
    // nearest slide. Turn it off for the duration and restore on release, so
    // the let-go still settles onto an image.
    scroller.style.scrollSnapType = "none";
  }, []);

  const handlePointerMove = useCallback((event) => {
    const state = drag.current;
    if (!state.active) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const delta = event.clientX - state.startX;
    state.moved = Math.max(state.moved, Math.abs(delta));
    scroller.scrollLeft = state.startScroll - delta;
  }, []);

  const endDrag = useCallback(() => {
    const state = drag.current;
    if (!state.active) return;
    state.active = false;
    const scroller = scrollerRef.current;
    if (scroller) scroller.style.scrollSnapType = "";
  }, []);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollToIndex(Math.min(activeIndex + 1, images.length - 1));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollToIndex(Math.max(activeIndex - 1, 0));
      }
    },
    [activeIndex, images.length, scrollToIndex],
  );

  // A drag that ends outside the scroller still needs to be cleaned up.
  useEffect(() => {
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    return () => {
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };
  }, [endDrag]);

  const handleSlideClick = useCallback(
    (index) => {
      // Suppress the click that naturally follows a drag.
      if (drag.current.moved > DRAG_THRESHOLD_PX) return;
      const node = slideRefs.current[index];
      // Hand the lightbox the slide's on-screen box and the exact image URL the
      // browser already has cached, so it can open out of this image rather
      // than fading in over it.
      const imgEl = node?.querySelector("img");
      onImageClick?.(
        index,
        node?.getBoundingClientRect() || null,
        imgEl?.currentSrc || imgEl?.src || null,
      );
    },
    [onImageClick],
  );

  if (!images || images.length === 0) return null;

  const atStart = activeIndex === 0;
  const atEnd = activeIndex === images.length - 1;

  // Slides share a height, so the widest image is what decides whether the set
  // fits across the column. Sizing off that one image means an all-portrait
  // carousel stays tall and only a set that actually contains a landscape pays
  // for it — rather than every carousel shrinking to accommodate a wide image
  // it may not even have.
  const widestRatio = Math.max(...images.map(slideRatio));

  return (
    <div
      className="@container [--vh-cap:58vh] md:[--vh-cap:66vh] relative w-full min-w-0 group/carousel"
      style={{ "--widest-ratio": widestRatio }}
    >
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${title || "Photo"} — ${images.length} images`}
        className="no-scrollbar flex gap-3 overflow-x-auto overscroll-x-contain snap-x snap-mandatory cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-1 focus-visible:ring-foreground/30 rounded-lg"
      >
        {images.map((image, index) => (
          /* Height is bounded two ways: by the viewport (--vh-cap), so a slide
             never dwarfs the screen, and by what the widest image in this
             carousel needs to fit across the column — 94% of it, leaving the
             next slide peeking. There is deliberately no max-width: capping
             width is what squeezed landscapes into portrait boxes and let
             object-cover crop them. */
          <div
            key={image.key || image.src}
            ref={(node) => {
              slideRefs.current[index] = node;
            }}
            onClick={() => handleSlideClick(index)}
            className="snap-start shrink-0 h-[min(var(--vh-cap),calc(94cqw/var(--widest-ratio)))] max-h-[760px] min-h-[220px] relative bg-neutral-900 rounded-xl overflow-hidden cursor-pointer"
            style={{ aspectRatio: slideRatio(image) }}
          >
            <Image
              src={image.src}
              alt={
                images.length > 1
                  ? `${title || "Photo"} (${index + 1} of ${images.length})`
                  : title || "Photo"
              }
              fill
              // Slides are height-driven, so their width varies with each
              // image's aspect ratio — this is a deliberate over-estimate.
              sizes="(max-width: 768px) 90vw, 50vw"
              className="object-cover select-none"
              draggable={false}
              priority={false}
            />
          </div>
        ))}
      </div>

      {/* Pointer-only affordances. Touch users have the swipe itself. */}
      <button
        type="button"
        aria-label="Previous image"
        onClick={() => scrollToIndex(activeIndex - 1)}
        disabled={atStart}
        className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 items-center justify-center w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm text-white/90 opacity-0 group-hover/carousel:opacity-100 disabled:opacity-0 transition-opacity hover:bg-black/70 cursor-pointer"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="Next image"
        onClick={() => scrollToIndex(activeIndex + 1)}
        disabled={atEnd}
        className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 items-center justify-center w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm text-white/90 opacity-0 group-hover/carousel:opacity-100 disabled:opacity-0 transition-opacity hover:bg-black/70 cursor-pointer"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Position dots, matching the count of images. */}
      <div className="flex items-center justify-center gap-1.5 pt-3">
        {images.map((image, index) => (
          <button
            key={image.key || image.src}
            type="button"
            aria-label={`Go to image ${index + 1}`}
            aria-current={index === activeIndex}
            onClick={() => scrollToIndex(index)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              index === activeIndex
                ? "w-4 bg-foreground/70"
                : "w-1.5 bg-foreground/25 hover:bg-foreground/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
