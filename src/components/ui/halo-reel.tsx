"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type HaloReelItem = {
  id?: string;
  src?: string;
  alt?: string;
  title?: string;
  subtitle?: string;
  /** Category dot color (e.g. #465442, #873F50, #B87983) */
  dotColor?: string;
  /** Category label shown subtly on hover */
  categoryLabel?: string;
  /** Image display mode: 'contain' for UI screenshots/certificates, 'cover' for activity/product photos */
  fit?: "contain" | "cover";
  /** Softly dim items outside the currently emphasized category */
  dimmed?: boolean;
};

export interface HaloReelProps {
  items: HaloReelItem[];
  activeIndex: number;
  onActiveChange: (index: number) => void;
  onSelectItem: (index: number) => void;
  focusRequest?: { index: number; nonce: number } | null;
  paused?: boolean;
  className?: string;
}

const TAU = Math.PI * 2;

function wrapAngle(a: number) {
  let res = a % TAU;
  if (res < 0) res += TAU;
  return res;
}

function shortestAngleDiff(from: number, to: number) {
  let diff = ((to - from + Math.PI) % TAU) - Math.PI;
  if (diff < -Math.PI) diff += TAU;
  return diff;
}

/**
 * Centered rotating orbit / circular carousel gallery with enlarged project imagery,
 * colored category dots, direct mouse drag / touch swipe with natural momentum,
 * and temporary autoplay pause on manual interaction.
 */
export function HaloReel({
  items,
  activeIndex,
  onActiveChange,
  onSelectItem,
  focusRequest,
  paused = false,
  className,
}: HaloReelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const kickRef = useRef<() => void>(() => {});
  const prefersReducedMotion = Boolean(useReducedMotion());

  const count = items.length;
  const [stageWidth, setStageWidth] = useState(760);
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const stateRef = useRef({
    phase: 0,
    targetPhase: 0,
    velocity: 0,
    hasSnapTarget: false,
    autoOrbit: true,
    manualPauseLeft: 0,
    isDragging: false,
    isHovered: false,
    isVisible: false,
    dragStartX: 0,
    dragStartY: 0,
    dragLastX: 0,
    dragLastTime: 0,
    dragStartPhase: 0,
    dragMoved: false,
    lastActive: activeIndex,
    rafId: 0,
    lastTime: 0,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      setStageWidth(el.clientWidth || 760);
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const layoutCards = useCallback(() => {
    const s = stateRef.current;
    if (count === 0) return;

    const compact = stageWidth < 560;
    if (count === 1) {
      const el = cardRefs.current[0];
      const singleW = compact
        ? Math.min(310, Math.max(220, stageWidth * 0.84))
        : Math.min(500, Math.max(320, stageWidth * 0.68));
      const singleH = Math.round(singleW * 0.82);

      if (el) {
        el.style.width = `${singleW}px`;
        el.style.height = `${singleH}px`;
        el.style.zIndex = "30";
        el.style.opacity = items[0]?.dimmed ? "0.34" : "1";
        el.style.transform = "translate3d(-50%, -50%, 0) scale(1)";
      }

      if (s.lastActive !== 0) {
        s.lastActive = 0;
        onActiveChange(0);
      }
      return;
    }

    const baseW = compact
      ? Math.min(265, Math.max(195, stageWidth * 0.66))
      : Math.min(400, Math.max(270, stageWidth * 0.52));
    const baseH = Math.round(baseW * 0.88);
    const radiusX = compact ? stageWidth * 0.28 : Math.min(275, stageWidth * 0.32);
    const radiusY = compact ? 38 : 66;

    let frontIdx = 0;
    let bestCos = -Infinity;

    for (let i = 0; i < count; i++) {
      const el = cardRefs.current[i];
      const theta = wrapAngle(s.phase + (i / count) * TAU);
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const depth01 = (cosT + 1) / 2; // 1 = front center, 0 = far back

      if (cosT > bestCos) {
        bestCos = cosT;
        frontIdx = i;
      }

      if (!el) continue;

      const x = sinT * radiusX;
      const y = -cosT * radiusY + (compact ? 8 : 14);
      const scale = 0.54 + 0.5 * depth01;
      const baseOpacity = 0.4 + 0.6 * depth01;
      const dimmed = items[i]?.dimmed;
      const opacity = dimmed ? baseOpacity * 0.34 : baseOpacity;
      const zIndex = Math.round(depth01 * 30) + 1;

      el.style.width = `${baseW}px`;
      el.style.height = `${baseH}px`;
      el.style.zIndex = String(zIndex);
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`;
    }

    if (frontIdx !== s.lastActive) {
      s.lastActive = frontIdx;
      onActiveChange(frontIdx);
    }
  }, [count, stageWidth, items, onActiveChange]);

  useEffect(() => {
    layoutCards();
  }, [layoutCards]);

  const itemsSignature = useMemo(() => items.map((item) => item.id).join("|"), [items]);

  // Reset orbit phase cleanly when category / item set changes
  useEffect(() => {
    const s = stateRef.current;
    s.phase = 0;
    s.targetPhase = 0;
    s.velocity = 0;
    s.hasSnapTarget = false;
    s.lastActive = 0;
    layoutCards();
  }, [itemsSignature, layoutCards]);

  // Handle external focusRequest (category pill click or popup Prev/Next)
  useEffect(() => {
    if (!focusRequest || count === 0) return;
    const s = stateRef.current;
    const desired = -(focusRequest.index / count) * TAU;
    s.targetPhase = s.phase + shortestAngleDiff(s.phase, desired);
    s.velocity = 0;
    s.hasSnapTarget = true;
    s.autoOrbit = false;
    s.manualPauseLeft = 4.5;
    s.lastActive = focusRequest.index;
    kickRef.current();
  }, [focusRequest, count]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || count === 0) return;
    const s = stateRef.current;

    const tick = (now: number) => {
      s.rafId = 0;
      if (!s.isVisible || document.hidden || paused) return;

      const dt = s.lastTime ? Math.min(0.05, (now - s.lastTime) / 1000) : 0.016;
      s.lastTime = now;

      if (s.manualPauseLeft > 0) {
        s.manualPauseLeft = Math.max(0, s.manualPauseLeft - dt);
      }

      if (!s.isDragging) {
        if (Math.abs(s.velocity) > 0.015) {
          s.phase += s.velocity * dt;
          s.velocity *= Math.pow(0.045, dt);
          if (Math.abs(s.velocity) <= 0.14) {
            s.velocity = 0;
            const desired = -(s.lastActive / Math.max(1, count)) * TAU;
            s.targetPhase = s.phase + shortestAngleDiff(s.phase, desired);
            s.hasSnapTarget = true;
          }
        } else if (s.hasSnapTarget) {
          const diff = shortestAngleDiff(s.phase, s.targetPhase);
          if (Math.abs(diff) > 0.0015) {
            s.phase += diff * Math.min(1, dt * 8.5);
          } else {
            s.phase = s.targetPhase;
            s.hasSnapTarget = false;
          }
        } else if (
          count > 1 &&
          !prefersReducedMotion &&
          !s.isHovered &&
          s.manualPauseLeft <= 0
        ) {
          s.autoOrbit = true;
          s.phase -= dt * 0.2;
          s.targetPhase = s.phase;
        }
      }

      layoutCards();

      const needsMoreFrames =
        count > 1 &&
        (s.isDragging ||
          Math.abs(s.velocity) > 0.015 ||
          s.hasSnapTarget ||
          (!prefersReducedMotion && !s.isHovered));

      if (needsMoreFrames && s.isVisible && !document.hidden && !paused) {
        s.rafId = requestAnimationFrame(tick);
      } else {
        s.lastTime = 0;
      }
    };

    const kick = () => {
      if (s.isVisible && !document.hidden && !paused && !s.rafId) {
        s.lastTime = performance.now();
        s.rafId = requestAnimationFrame(tick);
      }
    };
    kickRef.current = kick;

    const stop = () => {
      if (s.rafId) {
        cancelAnimationFrame(s.rafId);
        s.rafId = 0;
      }
      s.lastTime = 0;
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        s.isVisible = entry.isIntersecting;
        if (s.isVisible && !document.hidden && !paused) kick();
        else stop();
      },
      { rootMargin: "150px 0px", threshold: 0 }
    );
    io.observe(el);

    const onVisibility = () => {
      if (document.hidden) stop();
      else kick();
    };
    document.addEventListener("visibilitychange", onVisibility);

    if (!paused) kick();

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      stop();
    };
  }, [count, paused, prefersReducedMotion, layoutCards]);

  const rotateToIndex = (nextIdx: number) => {
    if (count === 0) return;
    const s = stateRef.current;
    const desired = -(nextIdx / count) * TAU;
    s.targetPhase = s.phase + shortestAngleDiff(s.phase, desired);
    s.velocity = 0;
    s.hasSnapTarget = true;
    s.autoOrbit = false;
    s.manualPauseLeft = 4.5;
    s.lastActive = nextIdx;
    onActiveChange(nextIdx);
    kickRef.current();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const s = stateRef.current;
    s.isDragging = true;
    s.autoOrbit = false;
    s.hasSnapTarget = false;
    s.velocity = 0;
    s.dragMoved = false;
    s.dragStartX = e.clientX;
    s.dragStartY = e.clientY;
    s.dragLastX = e.clientX;
    s.dragLastTime = performance.now();
    s.dragStartPhase = s.phase;
    setIsDraggingUI(true);
    kickRef.current();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.isDragging) return;
    const dxTotal = e.clientX - s.dragStartX;
    const dyTotal = e.clientY - s.dragStartY;
    if (Math.hypot(dxTotal, dyTotal) > 10) {
      s.dragMoved = true;
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }

    const now = performance.now();
    const dt = Math.max(0.008, (now - s.dragLastTime) / 1000);
    const stepDx = e.clientX - s.dragLastX;
    const sensitivity = stageWidth < 560 ? 0.0068 : 0.0044;

    s.phase = s.dragStartPhase + dxTotal * sensitivity;
    s.targetPhase = s.phase;

    const instantVel = (stepDx * sensitivity) / dt;
    s.velocity = s.velocity * 0.35 + Math.max(-5.5, Math.min(5.5, instantVel)) * 0.65;
    s.dragLastX = e.clientX;
    s.dragLastTime = now;
    layoutCards();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.isDragging) return;
    s.isDragging = false;
    setIsDraggingUI(false);
    s.manualPauseLeft = 4.5;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (Math.abs(s.velocity) < 0.14) {
      s.velocity = 0;
      const desired = -(s.lastActive / Math.max(1, count)) * TAU;
      s.targetPhase = s.phase + shortestAngleDiff(s.phase, desired);
      s.hasSnapTarget = true;
    }
    kickRef.current();
    window.setTimeout(() => {
      s.dragMoved = false;
    }, 80);
  };

  if (count === 0) return null;

  return (
    <div className={cn("relative w-full select-none", className)}>
      {/* Centered Rotating Orbit Stage — full direct drag surface */}
      <div
        ref={containerRef}
        onPointerEnter={() => {
          stateRef.current.isHovered = true;
        }}
        onPointerLeave={() => {
          stateRef.current.isHovered = false;
          kickRef.current();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ touchAction: "pan-y" }}
        className={cn(
          "relative w-full h-[340px] sm:h-[420px] lg:h-[465px] overflow-visible",
          isDraggingUI ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        {/* Subtle Centered Elliptical Orbit Guide */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[82%] h-[36%] rounded-[999px] border border-white/12"
        />

        {items.map((item, idx) => {
          const isFront = idx === activeIndex;
          return (
            <button
              key={item.id || idx}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => {
                if (stateRef.current.dragMoved) return;
                if (isFront) {
                  onSelectItem(idx);
                } else {
                  rotateToIndex(idx);
                }
              }}
              aria-label={
                isFront
                  ? `Open documentation for ${item.title || "project"}`
                  : `Focus ${item.title || "project"}`
              }
              className={cn(
                "group absolute left-1/2 top-1/2 overflow-hidden rounded-2xl border shadow-[0_24px_60px_rgba(12,16,12,0.52)] transition-[border-color,box-shadow] duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D5DC]",
                item.fit === "cover" ? "bg-[#1B2219]/60" : "bg-[#161C15]/88",
                isDraggingUI ? "cursor-grabbing" : "cursor-grab",
                isFront
                  ? "border-[#F2D5DC]/70 shadow-[0_30px_72px_rgba(18,8,12,0.62)]"
                  : "border-white/20 hover:border-white/45"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt || item.title || ""}
                loading="lazy"
                decoding="async"
                draggable={false}
                className={cn(
                  "h-full w-full pointer-events-none select-none",
                  item.fit === "cover"
                    ? "object-cover object-center"
                    : "object-contain p-1.5"
                )}
              />

              {/* Minimalist category colored dot indicator */}
              {item.dotColor && (
                <span
                  aria-hidden="true"
                  title={item.categoryLabel}
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 h-2.5 w-2.5 rounded-full border border-white/80 shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
                  style={{ backgroundColor: item.dotColor }}
                />
              )}

              {/* Subtle hover category label */}
              {item.categoryLabel && (
                <span className="pointer-events-none absolute bottom-2 left-2 right-2 truncate rounded-full bg-[#1B2219]/75 px-2.5 py-0.5 text-center text-[9px] font-medium tracking-wider uppercase text-[#F8F5EF] opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
                  {item.categoryLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Complementary Prev / Dots / Next Navigation Controls */}
      {count > 1 && (
        <div className="-mt-2 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => rotateToIndex((stateRef.current.lastActive - 1 + count) % count)}
            aria-label="Previous project"
            className="h-9 w-9 rounded-full border border-white/25 bg-white/10 hover:bg-[#873F50]/80 text-[#F8F5EF] flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D5DC]/80"
          >
            ←
          </button>
          <div className="flex items-center gap-0.5 px-2.5 py-0.5 rounded-full border border-white/15 bg-white/8 backdrop-blur-md">
            {items.map((item, idx) => (
              <button
                key={`${item.id || idx}-dot`}
                type="button"
                onClick={() => rotateToIndex(idx)}
                aria-label={`Select ${item.title || `project ${idx + 1}`}`}
                className="py-2 px-1 flex items-center justify-center cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D5DC]/80"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    idx === activeIndex
                      ? "w-5 bg-[#F2D5DC]"
                      : "w-1.5 bg-white/35 hover:bg-white/60"
                  )}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => rotateToIndex((stateRef.current.lastActive + 1) % count)}
            aria-label="Next project"
            className="h-9 w-9 rounded-full border border-white/25 bg-white/10 hover:bg-[#873F50]/80 text-[#F8F5EF] flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D5DC]/80"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}

export default HaloReel;
