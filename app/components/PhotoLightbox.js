"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";

// Full-screen viewer. Opens by growing the image out of the exact box it
// occupied in the feed (a FLIP), so the photo you clicked is visibly the photo
// that fills the screen. With several images it also steps between them,
// resizing the frame to each one's shape.

const FRAME_FRACTION = 0.9; // of the viewport, at most

export default function PhotoLightbox({
  images,
  startIndex = 0,
  cachedSrc,
  sourceRect,
  title,
  onClose,
}) {
  const overlayRef = useRef(null);
  const frameRef = useRef(null);
  const [index, setIndex] = useState(startIndex);

  const total = images?.length || 0;
  const current = images?.[index];

  // Where an image of this shape should sit when centred in the viewport.
  const layoutFor = useCallback((image) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const aspect = (image?.width || 800) / (image?.height || 1000);
    const maxW = vw * FRAME_FRACTION;
    const maxH = vh * FRAME_FRACTION;

    let width, height;
    if (maxW / maxH > aspect) {
      height = maxH;
      width = height * aspect;
    } else {
      width = maxW;
      height = width / aspect;
    }
    return {
      width,
      height,
      left: (vw - width) / 2,
      top: (vh - height) / 2,
    };
  }, []);

  const close = useCallback(() => {
    const frame = frameRef.current;

    gsap.to(overlayRef.current, {
      opacity: 0,
      duration: 0.3,
      ease: "power2.in",
    });

    // Only fly back into the feed if we're still on the image we opened from —
    // otherwise there's no matching box on the page to return to.
    if (frame && sourceRect && index === startIndex) {
      gsap.to(frame, {
        left: sourceRect.left,
        top: sourceRect.top,
        width: sourceRect.width,
        height: sourceRect.height,
        duration: 0.4,
        ease: "power3.inOut",
        onComplete: onClose,
      });
    } else {
      gsap.to(frame, {
        scale: 0.95,
        opacity: 0,
        duration: 0.2,
        ease: "power2.in",
        onComplete: onClose,
      });
    }
  }, [index, startIndex, sourceRect, onClose]);

  // Mount: fade the backdrop in and grow the frame out of the clicked image.
  useEffect(() => {
    document.body.style.overflow = "hidden";

    gsap.fromTo(
      overlayRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.45, ease: "power3.inOut" },
    );

    const frame = frameRef.current;
    if (frame && sourceRect) {
      gsap.set(frame, {
        position: "fixed",
        left: sourceRect.left,
        top: sourceRect.top,
        width: sourceRect.width,
        height: sourceRect.height,
        zIndex: 60,
      });
      gsap.to(frame, {
        ...layoutFor(images?.[startIndex]),
        duration: 0.45,
        ease: "power3.inOut",
      });
    } else {
      gsap.set(frame, { ...layoutFor(images?.[startIndex]) });
      gsap.fromTo(
        frame,
        { scale: 0.92, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.35, ease: "power3.out" },
      );
    }

    return () => {
      document.body.style.overflow = "unset";
    };
    // Mount only — later image changes are handled by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Stepping between images: reshape the frame to the new image's proportions.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const frame = frameRef.current;
    if (!frame) return;
    gsap.to(frame, {
      ...layoutFor(current),
      duration: 0.35,
      ease: "power3.inOut",
    });
  }, [index, current, layoutFor]);

  const go = useCallback(
    (next) => {
      if (next < 0 || next > total - 1) return;
      setIndex(next);
    },
    [total],
  );

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape") close();
      else if (event.key === "ArrowRight") go(index + 1);
      else if (event.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [close, go, index]);

  if (!current) return null;

  // On the image we opened from, reuse the exact URL the browser already has,
  // so the FLIP has nothing to load.
  const src = index === startIndex && cachedSrc ? cachedSrc : current.src;

  return (
    <div ref={overlayRef} className="fixed inset-0 z-50" style={{ opacity: 0 }}>
      {/* Blurry dark backdrop — click to close */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.7)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
        }}
        onClick={close}
      />

      <div
        ref={frameRef}
        style={{
          position: "fixed",
          zIndex: 60,
          overflow: "hidden",
          borderRadius: "var(--radius)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={
            total > 1
              ? `${title || "Photo"} (${index + 1} of ${total})`
              : title || "Photo"
          }
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />
      </div>

      {total > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            className="fixed left-4 top-1/2 -translate-y-1/2 z-70 flex items-center justify-center w-11 h-11 rounded-full bg-black/50 text-white/90 backdrop-blur-sm hover:bg-black/70 disabled:opacity-0 transition-opacity cursor-pointer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={() => go(index + 1)}
            disabled={index === total - 1}
            className="fixed right-4 top-1/2 -translate-y-1/2 z-70 flex items-center justify-center w-11 h-11 rounded-full bg-black/50 text-white/90 backdrop-blur-sm hover:bg-black/70 disabled:opacity-0 transition-opacity cursor-pointer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <p className="fixed bottom-6 left-1/2 -translate-x-1/2 z-70 font-mono text-xs tracking-wide text-white/70">
            {index + 1} / {total}
          </p>
        </>
      )}
    </div>
  );
}
