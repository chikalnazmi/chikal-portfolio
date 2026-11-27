"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { cn } from "@/lib/utils";
import type { Language } from "@/lib/translations";

export interface GalleryPhotoItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  src: string;
  alt: string;
  onSelect?: () => void;
}

interface CertCardProps {
  item: GalleryPhotoItem;
  idx: number;
  count: number;
  progress: MotionValue<number>;
  targetX: number;
  targetY: number;
  cardW: number;
  cardH: number;
  isOpen: boolean;
  onCardClick: (item: GalleryPhotoItem) => void;
}

function CertCard({
  item,
  idx,
  count,
  progress,
  targetX,
  targetY,
  cardW,
  cardH,
  isOpen,
  onCardClick,
}: CertCardProps) {
  const stackOffsetX = (idx - (count - 1) / 2) * 4;
  const stackOffsetY = (idx - (count - 1) / 2) * 3;
  const stackRotate = idx === 0 ? 0 : idx % 2 === 0 ? -1.6 : 1.6;

  const x = useTransform(progress, [0, 1], [stackOffsetX, targetX]);
  const y = useTransform(progress, [0, 1], [stackOffsetY, targetY]);
  const rotate = useTransform(progress, [0, 1], [stackRotate, 0]);
  const captionOpacity = useTransform(progress, [0.55, 0.95], [0, 1]);

  return (
    <div
      style={{ zIndex: isOpen ? idx + 1 : count - idx }}
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none"
    >
      <motion.div
        style={{
          x,
          y,
          rotate,
          width: cardW,
        }}
        className="flex flex-col items-center"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onCardClick(item);
          }}
          aria-label={`${item.title} — ${item.issuer} (${item.year})`}
          tabIndex={isOpen ? 0 : idx === 0 ? 0 : -1}
          style={{ height: cardH }}
          className={cn(
            "group w-full flex items-center justify-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D5DC]/60",
            isOpen ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.src}
            alt={item.alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            className={cn(
              "block max-h-full max-w-full w-auto h-auto object-contain rounded-lg border shadow-[0_14px_30px_rgba(12,18,12,0.42)] transition-transform duration-300 pointer-events-none",
              isOpen
                ? "border-white/25 group-hover:border-[#F2D5DC]/75 group-hover:-translate-y-1"
                : "border-white/30"
            )}
          />
        </button>

        <motion.div
          style={{ opacity: captionOpacity }}
          className={cn(
            "mt-2.5 text-center max-w-[240px]",
            isOpen ? "pointer-events-auto" : "pointer-events-none"
          )}
        >
          <p className="font-serif text-sm sm:text-base text-[#F8F5EF] leading-snug line-clamp-2">
            {item.title}
          </p>
          <p className="text-[11px] font-mono text-[#F2D5DC]/90 mt-0.5 truncate">
            {item.issuer} · {item.year}
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function CertificateGallery({
  items,
  lang = "en",
  className,
}: {
  items: GalleryPhotoItem[];
  lang?: Language;
  className?: string;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(1060);
  const [isOpen, setIsOpen] = useState(false);
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const progress = useMotionValue(0);
  const isOpenRef = useRef(false);
  const manualOverrideRef = useRef(false);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    startProgress: number;
    axisLocked: "none" | "x" | "y";
    moved: boolean;
    lastX: number;
    lastTime: number;
    vx: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startProgress: 0,
    axisLocked: "none",
    moved: false,
    lastX: 0,
    lastTime: 0,
    vx: 0,
  });

  const count = items.length;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateWidth = () => {
      if (el.clientWidth > 0) setStageWidth(el.clientWidth);
    };
    updateWidth();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const springTo = useCallback(
    (target: 0 | 1) => {
      isOpenRef.current = target === 1;
      setIsOpen(target === 1);
      if (prefersReducedMotion) {
        progress.set(target);
        return;
      }
      animate(progress, target, {
        type: "spring",
        stiffness: 220,
        damping: 26,
        mass: 0.85,
      });
    },
    [prefersReducedMotion, progress]
  );

  // Scroll-triggered auto-fan on viewport entry & gather on viewport exit
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (!entry.isIntersecting) {
          manualOverrideRef.current = false;
          if (isOpenRef.current) {
            springTo(0);
          }
          return;
        }

        if (
          entry.intersectionRatio >= 0.35 &&
          !manualOverrideRef.current &&
          !isOpenRef.current &&
          !dragRef.current.active
        ) {
          springTo(1);
        }
      },
      {
        threshold: [0, 0.35],
        rootMargin: "-40px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [springTo]);

  // Use window-level pointermove/pointerup so child <button> elements never swallow drag gestures
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d.active || d.pointerId !== e.pointerId) return;

      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;

      if (d.axisLocked === "none") {
        if (Math.hypot(dx, dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.45) {
          d.axisLocked = "y";
          d.active = false;
          setIsDraggingUI(false);
          return;
        }
        d.axisLocked = "x";
        d.moved = true;
        setIsDraggingUI(true);
      }

      if (d.axisLocked !== "x") return;

      const now = performance.now();
      const dt = Math.max(1, now - d.lastTime);
      d.vx = (e.clientX - d.lastX) / dt;
      d.lastX = e.clientX;
      d.lastTime = now;

      const dragSpan = Math.max(110, Math.min(180, stageWidth * 0.18));
      const deltaP = Math.abs(dx) / dragSpan;
      const nextP =
        d.startProgress < 0.5
          ? Math.min(1, Math.max(0, d.startProgress + deltaP))
          : Math.min(1, Math.max(0, d.startProgress - deltaP));

      progress.set(nextP);
    };

    const onPointerUp = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d.active || d.pointerId !== e.pointerId) return;
      d.active = false;
      setIsDraggingUI(false);

      if (d.axisLocked === "x") {
        manualOverrideRef.current = true;
        const p = progress.get();
        const fastSwipe = Math.abs(d.vx) > 0.22;
        if (d.startProgress < 0.5) {
          springTo(p > 0.18 || fastSwipe ? 1 : 0);
        } else {
          springTo(p < 0.82 || fastSwipe ? 0 : 1);
        }
        window.setTimeout(() => {
          d.moved = false;
        }, 110);
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [progress, springTo, stageWidth]);

  if (count === 0) return null;

  const isDesktop = stageWidth >= 900;
  const isTablet = stageWidth >= 540 && stageWidth < 900;
  const cols = isDesktop ? Math.min(4, count) : 2;
  const rows = Math.ceil(count / cols);

  const gapX = isDesktop ? 22 : 16;
  const gapY = isDesktop ? 20 : 24;
  const cardW = isDesktop
    ? Math.min(250, Math.floor((stageWidth - gapX * (cols - 1)) / cols))
    : isTablet
      ? Math.min(260, Math.floor((stageWidth - gapX) / 2))
      : Math.min(180, Math.floor((stageWidth - gapX) / 2));
  const cardH = isDesktop ? 195 : isTablet ? 185 : 138;
  const cellTotalH = cardH + 68;

  const closedH = isDesktop ? 290 : isTablet ? 280 : 236;
  const openH = Math.max(closedH, rows * cellTotalH + (rows - 1) * gapY + 32);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const d = dragRef.current;
    d.active = true;
    d.pointerId = e.pointerId;
    d.startX = e.clientX;
    d.startY = e.clientY;
    d.startProgress = progress.get();
    d.axisLocked = "none";
    d.moved = false;
    d.lastX = e.clientX;
    d.lastTime = performance.now();
    d.vx = 0;
  };

  const handleCardClick = (item: GalleryPhotoItem) => {
    if (dragRef.current.moved) return;
    if (!isOpenRef.current) {
      manualOverrideRef.current = true;
      springTo(1);
      return;
    }
    item.onSelect?.();
  };

  return (
    <div
      ref={stageRef}
      role="region"
      aria-label={
        lang === "id"
          ? "Galeri sertifikat kursus dengan gesture geser"
          : "Gesture-controlled course certificate gallery"
      }
      onPointerDown={handlePointerDown}
      onClick={() => {
        if (dragRef.current.moved) return;
        if (!isOpenRef.current) {
          manualOverrideRef.current = true;
          springTo(1);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && isOpen) {
          e.preventDefault();
          manualOverrideRef.current = true;
          springTo(0);
        }
      }}
      style={{
        height: isOpen ? openH : closedH,
        touchAction: "pan-y",
        transition: prefersReducedMotion
          ? undefined
          : "height 0.42s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={cn(
        "relative w-full select-none overflow-visible",
        isDraggingUI ? "cursor-grabbing" : "cursor-grab",
        className
      )}
    >
      {items.map((item, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const itemsInRow = row === rows - 1 ? count - row * cols : cols;
        const rowWidth = itemsInRow * cardW + (itemsInRow - 1) * gapX;
        const targetX = -rowWidth / 2 + cardW / 2 + col * (cardW + gapX);
        const totalGridH = rows * cellTotalH + (rows - 1) * gapY;
        const targetY = -totalGridH / 2 + cellTotalH / 2 + row * (cellTotalH + gapY);

        return (
          <CertCard
            key={item.id}
            item={item}
            idx={idx}
            count={count}
            progress={progress}
            targetX={targetX}
            targetY={targetY}
            cardW={cardW}
            cardH={cardH}
            isOpen={isOpen}
            onCardClick={handleCardClick}
          />
        );
      })}
    </div>
  );
}
