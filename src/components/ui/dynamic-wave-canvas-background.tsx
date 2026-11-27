"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface DynamicWaveBackgroundProps {
  /** Color mood derived from the portfolio's green (#465442) and burgundy (#4A1C28 / #873F50) palette */
  variant?: "green-to-rose" | "deep-rose" | "persistent-journey";
  /** Optional element ID whose viewport entry drives the green-to-burgundy transition */
  transitionTargetId?: string;
  /** Optional callback receiving smoothed transition mix (0 = green, 1 = burgundy) */
  onMixChange?: (mix: number) => void;
  /** Parallax multiplier relative to parent scroll */
  parallaxSpeed?: number;
  className?: string;
}

const PALETTES = {
  "green-to-rose": {
    baseA: [70, 84, 66],    // #465442 Sage/Forest Green
    baseB: [135, 63, 80],   // #873F50 Burgundy Rose
    highlightA: [122, 144, 114], // Lighter sage crest
    highlightB: [176, 94, 112],  // Lighter rose crest
    shadowA: [36, 46, 33],  // #242E21 Deep forest trough
    shadowB: [74, 28, 40],  // #4A1C28 Deep burgundy trough
  },
  "deep-rose": {
    baseA: [109, 46, 61],   // #6D2E3D
    baseB: [74, 28, 40],    // #4A1C28
    highlightA: [168, 86, 104],
    highlightB: [135, 63, 80],
    shadowA: [56, 20, 30],
    shadowB: [42, 14, 22],
  },
  "persistent-journey": {
    baseA: [70, 84, 66],    // #465442 Primary Forest Green
    baseB: [74, 28, 40],    // #4A1C28 Final Burgundy
    highlightA: [98, 118, 92],  // Subtle ambient sage crest
    highlightB: [126, 54, 72],  // Subtle ambient burgundy crest
    shadowA: [46, 57, 43],  // Soft deep green trough
    shadowB: [42, 14, 22],  // Deep burgundy trough
  },
} as const;

export function DynamicWaveBackground({
  variant = "green-to-rose",
  transitionTargetId,
  onMixChange,
  parallaxSpeed = 0.12,
  className,
}: DynamicWaveBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palette = PALETTES[variant];

    let width = 0;
    let height = 0;
    let imageData: ImageData | null = null;
    let data: Uint8ClampedArray | null = null;
    let rafId = 0;
    let isVisible = variant === "persistent-journey";
    let targetScrollMix = variant === "deep-rose" ? 1 : variant === "persistent-journey" ? 0 : 0.18;
    let smoothScrollMix = targetScrollMix;
    let targetScrollPhase = 0;
    let smoothScrollPhase = 0;
    const SCALE = 2;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      const targetW = parent ? parent.clientWidth : window.innerWidth;
      const targetH = parent ? parent.clientHeight : window.innerHeight;
      canvas.width = Math.max(1, targetW);
      canvas.height = Math.max(1, targetH);
      width = Math.max(1, Math.floor(canvas.width / SCALE));
      height = Math.max(1, Math.floor(canvas.height / SCALE));
      imageData = ctx.createImageData(width, height);
      data = imageData.data;
    };

    const updateScrollMetrics = () => {
      if (!isVisible) return;
      const vh = window.innerHeight || 1;
      if (variant === "persistent-journey") {
        const targetNode = transitionTargetId
          ? document.getElementById(transitionTargetId)
          : null;
        if (targetNode) {
          const rect = targetNode.getBoundingClientRect();
          const raw = (vh - rect.top) / (vh * 0.85);
          targetScrollMix = Math.max(0, Math.min(1, raw));
        } else {
          targetScrollMix = 0;
        }
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
        targetScrollPhase = (window.scrollY / maxScroll) * 1.4;
        if (!reduceMotion && parallaxSpeed > 0) {
          const parallaxOffset = ((window.scrollY / maxScroll) - 0.5) * vh * parallaxSpeed;
          canvas.style.transform = `translate3d(0, ${parallaxOffset.toFixed(1)}px, 0) scale(1.12)`;
        }
        return;
      }
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const raw = (vh - rect.top) / (vh + rect.height);
      const clamped = Math.max(0, Math.min(1, raw));
      targetScrollMix = variant === "deep-rose" ? 1 : clamped;
      targetScrollPhase = clamped * 1.4;
      if (!reduceMotion) {
        const parallaxOffset = (clamped - 0.5) * vh * parallaxSpeed;
        canvas.style.transform = `translate3d(0, ${parallaxOffset.toFixed(1)}px, 0) scale(1.16)`;
      }
    };

    resizeCanvas();

    const SIN_TABLE = new Float32Array(1024);
    const COS_TABLE = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const angle = (i / 1024) * Math.PI * 2;
      SIN_TABLE[i] = Math.sin(angle);
      COS_TABLE[i] = Math.cos(angle);
    }

    const fastSin = (x: number) => {
      const norm = ((x % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const index = Math.floor((norm / (Math.PI * 2)) * 1024) & 1023;
      return SIN_TABLE[index];
    };

    const fastCos = (x: number) => {
      const norm = ((x % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const index = Math.floor((norm / (Math.PI * 2)) * 1024) & 1023;
      return COS_TABLE[index];
    };

    const startTime = performance.now();

    const drawFrame = (now: number) => {
      if (!imageData || !data) return;
      const time = (now - startTime) * 0.001;
      smoothScrollMix += (targetScrollMix - smoothScrollMix) * 0.08;
      smoothScrollPhase += (targetScrollPhase - smoothScrollPhase) * 0.08;
      onMixChange?.(smoothScrollMix);
      const dynamicBias =
        variant === "green-to-rose"
          ? smoothScrollMix * 0.78
          : variant === "persistent-journey"
            ? smoothScrollMix
            : 0.45;

      for (let y = 0; y < height; y++) {
        const verticalMix = y / Math.max(1, height - 1);
        for (let x = 0; x < width; x++) {
          const uX = (2 * x - width) / Math.max(1, height);
          const uY = (2 * y - height) / Math.max(1, height) + smoothScrollPhase * 0.25;

          let a = 0;
          let d = 0;
          for (let i = 0; i < 4; i++) {
            a += fastCos(i - d + time * 0.55 - a * uX);
            d += fastSin(i * uY + a);
          }

          const wave = (fastSin(a) + fastCos(d)) * 0.5;
          const crest = Math.max(0, wave);
          const trough = Math.max(0, -wave);
          const flowAccent = 0.5 + 0.5 * fastSin(a * 1.4 + time * 0.25);

          const tMix = Math.max(
            0,
            Math.min(
              1,
              variant === "persistent-journey"
                ? dynamicBias
                : verticalMix * 0.35 + dynamicBias + wave * 0.16
            )
          );

          const baseR = palette.baseA[0] * (1 - tMix) + palette.baseB[0] * tMix;
          const baseG = palette.baseA[1] * (1 - tMix) + palette.baseB[1] * tMix;
          const baseB = palette.baseA[2] * (1 - tMix) + palette.baseB[2] * tMix;

          const highR = palette.highlightA[0] * (1 - tMix) + palette.highlightB[0] * tMix;
          const highG = palette.highlightA[1] * (1 - tMix) + palette.highlightB[1] * tMix;
          const highB = palette.highlightA[2] * (1 - tMix) + palette.highlightB[2] * tMix;

          const lowR = palette.shadowA[0] * (1 - tMix) + palette.shadowB[0] * tMix;
          const lowG = palette.shadowA[1] * (1 - tMix) + palette.shadowB[1] * tMix;
          const lowB = palette.shadowA[2] * (1 - tMix) + palette.shadowB[2] * tMix;

          const r =
            baseR * (1 - crest * 0.55 - trough * 0.55) +
            highR * (crest * (0.45 + 0.2 * flowAccent)) +
            lowR * (trough * 0.6);
          const g =
            baseG * (1 - crest * 0.55 - trough * 0.55) +
            highG * (crest * (0.45 + 0.2 * flowAccent)) +
            lowG * (trough * 0.6);
          const b =
            baseB * (1 - crest * 0.55 - trough * 0.55) +
            highB * (crest * (0.45 + 0.2 * flowAccent)) +
            lowB * (trough * 0.6);

          const idx = (y * width + x) * 4;
          data[idx] = Math.max(0, Math.min(255, r));
          data[idx + 1] = Math.max(0, Math.min(255, g));
          data[idx + 2] = Math.max(0, Math.min(255, b));
          data[idx + 3] = 255;
        }
      }

      ctx.putImageData(imageData, 0, 0);
      if (SCALE > 1) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(canvas, 0, 0, width, height, 0, 0, canvas.width, canvas.height);
      }

      rafId = 0;
      if (!reduceMotion && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const syncLoop = () => {
      if (isVisible && !document.hidden) {
        updateScrollMetrics();
        if (reduceMotion) {
          drawFrame(performance.now());
        } else if (!rafId) {
          rafId = requestAnimationFrame(drawFrame);
        }
      } else {
        stopLoop();
      }
    };

    // Draw one initial frame so static/reduced-motion state is populated, then gate continuous rAF on visibility
    updateScrollMetrics();
    drawFrame(performance.now());

    const targetEl = canvas.parentElement ?? canvas;
    let observer: IntersectionObserver | null = null;
    if (variant !== "persistent-journey") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.isIntersecting;
          syncLoop();
        },
        { rootMargin: "200px 0px", threshold: 0 }
      );
      observer.observe(targetEl);
    } else {
      syncLoop();
    }

    const handleResize = () => {
      resizeCanvas();
      if (isVisible) {
        updateScrollMetrics();
        if (reduceMotion) drawFrame(performance.now());
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", updateScrollMetrics, { passive: true });
    document.addEventListener("visibilitychange", syncLoop);

    return () => {
      stopLoop();
      observer?.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", updateScrollMetrics);
      document.removeEventListener("visibilitychange", syncLoop);
    };
  }, [variant, transitionTargetId, onMixChange, parallaxSpeed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full will-change-transform",
        className
      )}
    />
  );
}

export default DynamicWaveBackground;
