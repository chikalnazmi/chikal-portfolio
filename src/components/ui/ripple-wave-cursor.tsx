"use client";

import React, { useEffect, useRef, useState } from "react";

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
  stroke: string;
}

const RIPPLE_COLORS = [
  "135, 63, 80",   // #873F50 Burgundy
  "168, 181, 160", // #A8B5A0 Sage Green
  "242, 213, 220", // #F2D5DC Soft Blush
];

/**
 * Ripple Wave Cursor inspired by 21st.dev (@felix-au/components/ripple-wave-cursor).
 * Active only on desktop pointer devices when prefers-reduced-motion is not set.
 * Non-blocking (pointer-events-none) and pauses its rAF loop whenever idle.
 */
export default function RippleWaveCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const pointerMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateEnabled = () => {
      setEnabled(pointerMq.matches && !motionMq.matches);
    };
    const t = window.setTimeout(updateEnabled, 0);
    pointerMq.addEventListener("change", updateEnabled);
    motionMq.addEventListener("change", updateEnabled);

    return () => {
      window.clearTimeout(t);
      pointerMq.removeEventListener("change", updateEnabled);
      motionMq.removeEventListener("change", updateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let hasMoved = false;
    const ripples: Ripple[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const draw = () => {
      rafId = 0;
      if (document.hidden) return;

      ctx.clearRect(0, 0, width, height);

      if (hasMoved) {
        curX += (targetX - curX) * 0.24;
        curY += (targetY - curY) * 0.24;

        // Subtle, small editorial pointer ring
        ctx.beginPath();
        ctx.arc(curX, curY, 7, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(242, 213, 220, 0.55)";
        ctx.lineWidth = 1.15;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(curX, curY, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(135, 63, 80, 0.85)";
        ctx.fill();
      }

      // Draw expanding concentric click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]!;
        r.radius += r.speed;
        r.alpha = Math.max(0, 0.52 * (1 - r.radius / r.maxRadius));

        if (r.radius >= r.maxRadius || r.alpha <= 0.01) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${r.stroke}, ${r.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      const pointerSettled =
        !hasMoved || (Math.abs(targetX - curX) < 0.2 && Math.abs(targetY - curY) < 0.2);

      if (!pointerSettled || ripples.length > 0) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const kick = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasMoved) {
        curX = targetX;
        curY = targetY;
        hasMoved = true;
      }
      kick();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const x = e.clientX;
      const y = e.clientY;
      for (let i = 0; i < 3; i++) {
        ripples.push({
          x,
          y,
          radius: 4 + i * 4,
          maxRadius: 48 + i * 16,
          alpha: 0.52,
          speed: 1.6 + i * 0.25,
          stroke: RIPPLE_COLORS[i % RIPPLE_COLORS.length]!,
        });
      }
      kick();
    };

    const onPointerLeave = () => {
      hasMoved = false;
      ctx.clearRect(0, 0, width, height);
    };

    const onVisibility = () => {
      if (!document.hidden) kick();
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999]"
    />
  );
}
