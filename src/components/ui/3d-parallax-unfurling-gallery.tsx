"use client";

import React, { useMemo, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

export interface ParallaxGalleryItem {
  src: string;
  alt?: string;
  label?: string;
}

export interface ParallaxUnfurlingGalleryProps {
  items: ParallaxGalleryItem[];
  scrollTargetRef?: React.RefObject<HTMLElement | null>;
  onSelectItem?: (item: ParallaxGalleryItem) => void;
  className?: string;
}

function GalleryImage({
  item,
  onSelect,
}: {
  item: ParallaxGalleryItem;
  onSelect?: (item: ParallaxGalleryItem) => void;
}) {
  if (!onSelect) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={item.src}
        alt={item.alt || "Award documentation"}
        loading="lazy"
        className="block w-full h-auto rounded-lg border border-[#F2D5DC]/30 opacity-95 transition-transform duration-500 will-change-transform hover:scale-[1.03] hover:opacity-100"
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      aria-label={item.alt || "Enlarge award image"}
      className="block w-full rounded-lg overflow-hidden border border-[#F2D5DC]/30 cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D5DC]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.src}
        alt={item.alt || "Award documentation"}
        loading="lazy"
        className="block w-full h-auto opacity-95 transition-transform duration-500 will-change-transform hover:scale-[1.03] hover:opacity-100"
      />
    </button>
  );
}

export function ParallaxUnfurlingGallery({
  items,
  scrollTargetRef,
  onSelectItem,
  className,
}: ParallaxUnfurlingGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: scrollTargetRef ?? containerRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 24,
    mass: 0.55,
  });

  // 3D Matrix unfurling transforms driven by section scroll progress
  const rotateY = useTransform(smoothProgress, [0.08, 0.52, 0.88], [-34, -10, -2]);
  const rotateX = useTransform(smoothProgress, [0.08, 0.52, 0.88], [22, 6, 0]);
  const rotateZ = useTransform(smoothProgress, [0.08, 0.52, 0.88], [12, 3, 0]);
  const translateZ = useTransform(smoothProgress, [0.08, 0.52, 0.88], [-200, -20, 20]);
  const stageScale = useTransform(smoothProgress, [0.08, 0.52, 0.88], [0.92, 1, 1.03]);

  // 3-column counter-parallax for layered unfolding motion
  const yCol1 = useTransform(smoothProgress, [0.05, 0.95], ["12%", "-18%"]);
  const yCol2 = useTransform(smoothProgress, [0.05, 0.95], ["-16%", "14%"]);
  const yCol3 = useTransform(smoothProgress, [0.05, 0.95], ["10%", "-14%"]);

  const columns = useMemo(() => {
    const safeItems = items.length > 0 ? items : [];
    return {
      col1: safeItems.filter((_, i) => i % 3 === 0),
      col2: safeItems.filter((_, i) => i % 3 === 1),
      col3: safeItems.filter((_, i) => i % 3 === 2),
    };
  }, [items]);

  if (items.length === 0) return null;

  // Static grid fallback strictly when prefers-reduced-motion is enabled
  if (prefersReducedMotion) {
    return (
      <div ref={containerRef} className={cn("relative w-full", className)}>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 items-start">
          {items.map((item, idx) => (
            <GalleryImage
              key={`static-${item.src}-${idx}`}
              item={item}
              onSelect={onSelectItem}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full h-[460px] sm:h-[540px] lg:h-[620px] overflow-hidden",
        className
      )}
      style={{
        maskImage:
          "linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)",
      }}
    >
      {/* 3D Perspective Stage — no card container, blends directly into section */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ perspective: "1050px" }}
      >
        <motion.div
          style={{
            rotateX,
            rotateY,
            rotateZ,
            z: translateZ,
            scale: stageScale,
            transformStyle: "preserve-3d",
          }}
          className="grid w-full max-w-[700px] grid-cols-3 gap-3 sm:gap-5 origin-center will-change-transform"
        >
          <motion.div
            style={{ y: yCol1, translateZ: 0 }}
            className="flex flex-col gap-3 sm:gap-5"
          >
            {columns.col1.map((item, idx) => (
              <GalleryImage
                key={`col1-${item.src}-${idx}`}
                item={item}
                onSelect={onSelectItem}
              />
            ))}
          </motion.div>

          <motion.div
            style={{ y: yCol2, translateZ: 32 }}
            className="flex flex-col gap-3 sm:gap-5"
          >
            {columns.col2.map((item, idx) => (
              <GalleryImage
                key={`col2-${item.src}-${idx}`}
                item={item}
                onSelect={onSelectItem}
              />
            ))}
          </motion.div>

          <motion.div
            style={{ y: yCol3, translateZ: -20 }}
            className="flex flex-col gap-3 sm:gap-5"
          >
            {columns.col3.map((item, idx) => (
              <GalleryImage
                key={`col3-${item.src}-${idx}`}
                item={item}
                onSelect={onSelectItem}
              />
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

export default ParallaxUnfurlingGallery;
