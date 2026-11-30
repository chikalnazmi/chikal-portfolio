"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { getMediaImgStyle, type MediaSlot } from "@/lib/media-utils";

export interface TimelineEntry {
  id: string;
  period: string;
  role: string;
  organization: string;
  summary: string;
  image: string;
  imageAlt?: string;
  imageMedia?: MediaSlot;
}

interface HorizontalTimelineProps {
  items: TimelineEntry[];
  activeIndex?: number;
  onIndexChange?: (index: number) => void;
  onImageClick?: (item: TimelineEntry) => void;
  className?: string;
}

export function HorizontalTimeline({
  items,
  activeIndex: controlledIndex,
  onIndexChange,
  onImageClick,
  className,
}: HorizontalTimelineProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [internalIndex, setInternalIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const prevIdxRef = useRef(0);

  const count = items.length;
  const rawIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;
  const safeIdx = count > 0 ? Math.max(0, Math.min(rawIndex, count - 1)) : 0;
  const activeItem = items[safeIdx];

  useEffect(() => {
    if (safeIdx !== prevIdxRef.current) {
      setDirection(safeIdx > prevIdxRef.current ? 1 : -1);
      prevIdxRef.current = safeIdx;
    }
  }, [safeIdx]);

  const selectIndex = useCallback(
    (nextIdx: number) => {
      if (count === 0) return;
      const clamped = Math.max(0, Math.min(count - 1, nextIdx));
      if (clamped === safeIdx) return;
      setDirection(clamped > safeIdx ? 1 : -1);
      prevIdxRef.current = clamped;
      if (controlledIndex === undefined) {
        setInternalIndex(clamped);
      }
      onIndexChange?.(clamped);
    },
    [count, safeIdx, controlledIndex, onIndexChange]
  );

  const step = useCallback(
    (delta: number) => {
      selectIndex(safeIdx + delta);
    },
    [safeIdx, selectIndex]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-horizontal-timeline]')) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  if (!activeItem) return null;

  const progressPct = count > 1 ? (safeIdx / (count - 1)) * 100 : 100;

  return (
    <div
      data-horizontal-timeline
      tabIndex={0}
      role="region"
      aria-label="Work experience horizontal timeline"
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        dragStartRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const start = dragStartRef.current;
        dragStartRef.current = null;
        if (!start) return;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.1) {
          step(dx < 0 ? 1 : -1);
        }
      }}
      onPointerCancel={() => {
        dragStartRef.current = null;
      }}
      style={{ touchAction: "pan-y" }}
      className={cn("w-full select-none outline-none", className)}
    >
      {/* Horizontal Timeline Track + Chronological Markers */}
      <div className="relative max-w-4xl mx-auto mb-6 sm:mb-10 lg:mb-12 px-2 sm:px-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={safeIdx === 0}
            aria-label="Previous experience"
            className="h-9 w-9 shrink-0 rounded-full border border-white/25 bg-white/10 hover:bg-[#873F50]/80 text-[#F8F5EF] flex items-center justify-center backdrop-blur-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D5DC]/80"
          >
            ←
          </button>

          <div className="relative flex-1 py-4">
            {/* Base horizontal line */}
            <div
              aria-hidden="true"
              className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-px bg-white/20"
            />
            {/* Active horizontal progress line */}
            <div
              aria-hidden="true"
              className="absolute left-4 top-1/2 -translate-y-1/2 h-[2px] bg-[#F2D5DC] transition-all duration-500 ease-out"
              style={{
                width: `calc((100% - 2rem) * ${progressPct / 100})`,
              }}
            />

            {/* Chronological Markers */}
            <div className="relative z-10 flex items-center justify-between">
              {items.map((item, idx) => {
                const isActive = idx === safeIdx;
                const isPassed = idx <= safeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectIndex(idx)}
                    aria-current={isActive ? "step" : undefined}
                    className="group relative flex flex-col items-center cursor-pointer rounded-md px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D5DC]/80"
                  >
                    <span
                      className={cn(
                        "font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] mb-2.5 transition-colors whitespace-nowrap",
                        isActive
                          ? "text-[#F2D5DC] font-semibold"
                          : "text-[#F8F5EF]/60 group-hover:text-[#F8F5EF]/90"
                      )}
                    >
                      <span className="sm:hidden">{String(idx + 1).padStart(2, "0")}</span>
                      <span className="hidden sm:inline">{item.period}</span>
                    </span>

                    <span
                      className={cn(
                        "h-4 w-4 rounded-full border-2 transition-all duration-300",
                        isActive
                          ? "bg-[#873F50] border-[#F2D5DC] scale-125 shadow-[0_0_0_5px_rgba(242,213,220,0.2)]"
                          : isPassed
                            ? "bg-[#F2D5DC]/80 border-[#F2D5DC]"
                            : "bg-[#293326] border-white/40 group-hover:border-white/80"
                      )}
                    />

                    <span
                      className={cn(
                        "hidden sm:block text-xs font-medium mt-2.5 max-w-[140px] truncate transition-colors",
                        isActive
                          ? "text-[#F8F5EF]"
                          : "text-[#F8F5EF]/55 group-hover:text-[#F8F5EF]/85"
                      )}
                    >
                      {item.organization}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => step(1)}
            disabled={safeIdx === count - 1}
            aria-label="Next experience"
            className="h-9 w-9 shrink-0 rounded-full border border-white/25 bg-white/10 hover:bg-[#873F50]/80 text-[#F8F5EF] flex items-center justify-center backdrop-blur-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D5DC]/80"
          >
            →
          </button>
        </div>
      </div>

      {/* Spacious Editorial Side-by-Side Presentation */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeItem.id}
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0, x: direction * 24 }
          }
          animate={{ opacity: 1, x: 0 }}
          exit={
            prefersReducedMotion
              ? undefined
              : { opacity: 0, x: -direction * 24 }
          }
          transition={{ duration: prefersReducedMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center max-w-[1160px] mx-auto"
        >
          {/* One Side: Large Prominent Photograph (Natural Aspect Ratio) */}
          <div className="lg:col-span-6">
            <div
              onClick={onImageClick ? () => onImageClick(activeItem) : undefined}
              className={cn(
                "w-full aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 bg-[#293326]/40 shadow-[0_24px_60px_rgba(12,16,12,0.34)] flex items-center justify-center p-2",
                onImageClick && "cursor-zoom-in"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeItem.image}
                alt={activeItem.imageAlt || `${activeItem.role} — ${activeItem.organization}`}
                style={activeItem.imageMedia ? getMediaImgStyle(activeItem.imageMedia) : undefined}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="max-w-full max-h-full w-auto h-auto object-contain rounded-xl"
              />
            </div>
          </div>

          {/* Other Side: Clean Editorial Typography (No Small Card) */}
          <div className="lg:col-span-6 flex flex-col justify-center text-left">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#F2D5DC] mb-2.5">
              {String(safeIdx + 1).padStart(2, "0")} / {String(count).padStart(2, "0")} · {activeItem.period}
            </span>

            <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#F8F5EF] leading-[1.1] mb-2">
              {activeItem.role}
            </h3>

            <p className="text-base sm:text-lg font-semibold text-[#F2D5DC]/95 mb-5">
              {activeItem.organization}
            </p>

            <div className="h-px w-14 bg-white/30 mb-5" />

            <p className="text-sm sm:text-base text-[#F8F5EF]/88 leading-relaxed max-w-xl">
              {activeItem.summary}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
