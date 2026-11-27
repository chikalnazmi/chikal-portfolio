"use client";

import React, { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface AccordionImageItem {
  id: string;
  title: string;
  src: string;
  alt?: string;
}

export interface InteractiveImageAccordionProps {
  items: AccordionImageItem[];
  className?: string;
}

export function InteractiveImageAccordion({
  items,
  className,
}: InteractiveImageAccordionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  if (items.length === 0) return null;

  // Single image: render cleanly without forcing an accordion
  if (items.length === 1) {
    const single = items[0]!;
    return (
      <div
        className={cn(
          "relative w-full h-[240px] sm:h-[290px] overflow-hidden rounded-2xl border border-white/20 bg-[#1B2219]/70 flex items-center justify-center",
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={single.src}
          alt={single.alt || single.title}
          draggable={false}
          className="h-full w-full object-contain p-2"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 to-transparent"
        />
        <span className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 truncate text-xs font-medium text-[#F8F5EF]/95">
          {single.title}
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex w-full h-[240px] sm:h-[290px] items-stretch gap-2 overflow-hidden",
        className
      )}
    >
      {items.map((item, index) => {
        const isActive = index === activeIndex;
        return (
          <button
            key={item.id}
            type="button"
            onMouseEnter={() => setActiveIndex(index)}
            onFocus={() => setActiveIndex(index)}
            onClick={() => setActiveIndex(index)}
            aria-expanded={isActive}
            aria-label={item.title}
            className={cn(
              "relative h-full overflow-hidden rounded-2xl border text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60",
              prefersReducedMotion
                ? ""
                : "transition-[flex-grow,width,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              isActive
                ? "flex-[5] min-w-[56%] border-white/40 bg-[#1B2219]/75 shadow-[0_14px_34px_rgba(10,14,10,0.4)]"
                : "flex-[0.85] min-w-[40px] sm:min-w-[52px] border-white/15 bg-[#1B2219]/55 opacity-80 hover:opacity-100"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.src}
              alt={item.alt || item.title}
              draggable={false}
              className={cn(
                "h-full w-full",
                isActive ? "object-contain p-1.5" : "object-cover opacity-70"
              )}
            />

            {/* Subtle dark scrim for caption readability */}
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-0",
                isActive
                  ? "bg-gradient-to-t from-black/70 via-transparent to-transparent"
                  : "bg-black/40"
              )}
            />

            {isActive ? (
              <span className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 truncate text-xs font-semibold text-[#F8F5EF]">
                {item.title}
              </span>
            ) : (
              <span
                className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center whitespace-nowrap text-[10px] font-mono uppercase tracking-wider text-[#F8F5EF]/85"
                style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
              >
                {item.title}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default InteractiveImageAccordion;
