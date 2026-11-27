"use client";

import * as React from "react";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

export interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  tint?: "dark" | "light" | "sage" | "rose";
  onClick?: () => void;
}

const TINT_CLASSES: Record<NonNullable<GlassCardProps["tint"]>, string> = {
  dark: "bg-white/[0.11] border-white/25 text-[#F8F5EF] shadow-[0_20px_50px_rgba(12,15,12,0.26)]",
  light: "bg-white/[0.16] border-white/35 text-[#F8F5EF] shadow-[0_20px_50px_rgba(12,15,12,0.20)]",
  sage: "bg-[#293326]/38 border-white/25 text-[#F8F5EF] shadow-[0_20px_50px_rgba(18,24,16,0.28)]",
  rose: "bg-[#4A1C28]/38 border-white/25 text-[#F8F5EF] shadow-[0_20px_50px_rgba(36,12,18,0.28)]",
};

export function GlassCard({
  children,
  className,
  interactive = false,
  tint = "light",
  onClick,
}: GlassCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [isHoverDevice, setIsHoverDevice] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);

  const spotlightX = useSpring(50, { stiffness: 220, damping: 28 });
  const spotlightY = useSpring(50, { stiffness: 220, damping: 28 });

  React.useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const t = window.setTimeout(() => {
      setIsHoverDevice(mq.matches);
    }, 0);
    const onChange = () => setIsHoverDevice(mq.matches);
    mq.addEventListener("change", onChange);
    return () => {
      window.clearTimeout(t);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  React.useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const unsubX = spotlightX.on("change", (x) => {
      el.style.setProperty("--gx", `${x.toFixed(2)}%`);
    });
    const unsubY = spotlightY.on("change", (y) => {
      el.style.setProperty("--gy", `${y.toFixed(2)}%`);
    });
    return () => {
      unsubX();
      unsubY();
    };
  }, [spotlightX, spotlightY]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || !isHoverDevice || prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    spotlightX.set(x);
    spotlightY.set(y);
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={
        interactive && !prefersReducedMotion ? { y: -3, scale: 1.006 } : undefined
      }
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border backdrop-blur-xl transition-colors duration-300",
        TINT_CLASSES[tint],
        interactive && "cursor-pointer",
        className
      )}
    >
      {/* Top refractive specular highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent"
      />

      {/* Left subtle edge reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gradient-to-b from-white/40 via-white/10 to-transparent"
      />

      {/* Subtle sparkling light sweep on viewport entry & hover */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ x: "-120%", opacity: 0 }}
          whileInView={{ x: "140%", opacity: [0, 0.55, 0] }}
          viewport={{ once: true, amount: 0.3 }}
          animate={
            isHovered
              ? { x: ["-120%", "140%"], opacity: [0, 0.6, 0] }
              : undefined
          }
          transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
      )}

      {/* Subtle interactive pointer sheen */}
      {interactive && isHoverDevice && !prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(240px circle at var(--gx, 50%) var(--gy, 50%), rgba(255,255,255,0.16), transparent 70%)",
          }}
        />
      )}

      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
