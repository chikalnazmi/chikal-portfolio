"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface PhoneMockupCardProps {
  image: string;
  alt: string;
  brandName: string;
  handle: string;
  role: string;
  description: string;
  stats?: string;
  onInspect?: () => void;
  className?: string;
}

/**
 * Clean, responsive smartphone mockup frame inspired by 21st.dev phone-mockups-1,
 * adapted to the Warm Ivory / Deep Rose / Sage design system.
 */
export function PhoneMockupCard({
  image,
  alt,
  brandName,
  handle,
  role,
  description,
  stats,
  onInspect,
  className,
}: PhoneMockupCardProps) {
  return (
    <div className={cn("flex flex-col items-center text-center", className)}>
      {/* Smartphone Frame */}
      <motion.button
        type="button"
        whileHover={{ y: -4 }}
        onClick={onInspect}
        aria-label={`Lihat dokumentasi ${brandName}`}
        className="group relative w-full max-w-[210px] sm:max-w-[225px] aspect-[9/17] rounded-[32px] bg-[#24201E] p-[8px] shadow-[0_20px_45px_-18px_rgba(36,32,30,0.35)] ring-1 ring-[#E2DBD0] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#873F50]"
      >
        {/* Dynamic Island / Notch */}
        <div
          aria-hidden="true"
          className="absolute top-[14px] left-1/2 -translate-x-1/2 w-[34%] h-[14px] rounded-full bg-[#12100F] z-20"
        />

        {/* Screen */}
        <div className="relative w-full h-full rounded-[24px] overflow-hidden bg-[#F2EDE4]">
          <img
            src={image}
            alt={alt}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* Subtle Top Handle Pill */}
          <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#24201E]/80 via-[#24201E]/25 to-transparent flex items-center justify-between text-[#F8F5EF]">
            <span className="text-[10px] font-mono truncate">{handle}</span>
            <span className="text-[10px] font-semibold bg-[#873F50] px-2 py-0.5 rounded-full shrink-0">
              Zoom ↗
            </span>
          </div>
        </div>
      </motion.button>

      {/* Account Info Below Phone */}
      <div className="mt-4 max-w-[240px] space-y-1">
        <span className="inline-block text-[10px] font-mono uppercase tracking-wider text-[#667761]">
          {role}
        </span>
        <h4 className="font-serif text-xl text-[#24201E] leading-snug">
          {brandName}
        </h4>
        {stats && (
          <p className="text-[11px] font-semibold text-[#873F50]">{stats}</p>
        )}
        <p className="text-xs text-[#5F5752] leading-relaxed line-clamp-3 pt-0.5">
          {description}
        </p>
      </div>
    </div>
  );
}

export default PhoneMockupCard;
