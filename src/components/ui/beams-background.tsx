"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface BeamsBackgroundProps {
  className?: string;
  intensity?: "subtle" | "medium" | "strong";
  palette?: "green-to-rose" | "deep-rose";
}

interface Beam {
  x: number;
  y: number;
  width: number;
  length: number;
  angle: number;
  speed: number;
  opacity: number;
  hue: number;
  sat: number;
  light: number;
  pulse: number;
  pulseSpeed: number;
}

const HUE_CONFIG = {
  // Portfolio Sage/Forest Green (~108-128) blending into Burgundy/Rose (~342-355)
  "green-to-rose": {
    pickHue: (t: number) => (t < 0.5 ? 112 + t * 28 : 342 + (t - 0.5) * 20),
    sat: 34,
    light: 44,
  },
  "deep-rose": {
    pickHue: (t: number) => 342 + t * 14,
    sat: 42,
    light: 38,
  },
} as const;

function createBeam(
  width: number,
  height: number,
  palette: NonNullable<BeamsBackgroundProps["palette"]>,
  index: number,
  total: number
): Beam {
  const cfg = HUE_CONFIG[palette];
  const t = total > 1 ? index / (total - 1) : 0.5;
  const angle = -32 + Math.random() * 10;
  return {
    x: Math.random() * width * 1.4 - width * 0.2,
    y: Math.random() * height * 1.4 - height * 0.2,
    width: 45 + Math.random() * 75,
    length: height * 2.2,
    angle,
    speed: 0.45 + Math.random() * 0.75,
    opacity: 0.14 + Math.random() * 0.14,
    hue: cfg.pickHue(t),
    sat: cfg.sat,
    light: cfg.light,
    pulse: Math.random() * Math.PI * 2,
    pulseSpeed: 0.015 + Math.random() * 0.025,
  };
}

export function BeamsBackground({
  className,
  intensity = "medium",
  palette = "green-to-rose",
}: BeamsBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const beamsRef = useRef<Beam[]>([]);
  const animationFrameRef = useRef<number>(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const opacityMap = {
      subtle: 0.65,
      medium: 0.85,
      strong: 1,
    };

    const MINIMUM_BEAMS = 18;
    let cssW = 0;
    let cssH = 0;

    const updateCanvasSize = () => {
      const parent = canvas.parentElement;
      cssW = parent ? parent.clientWidth : window.innerWidth;
      cssH = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, cssW * dpr);
      canvas.height = Math.max(1, cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const totalBeams = Math.round(MINIMUM_BEAMS * 1.25);
      beamsRef.current = Array.from({ length: totalBeams }, (_, i) =>
        createBeam(cssW, cssH, palette, i, totalBeams)
      );
    };

    updateCanvasSize();
    window.addEventListener("resize", updateCanvasSize);

    function resetBeam(beam: Beam, index: number, totalBeams: number) {
      const cfg = HUE_CONFIG[palette];
      const column = index % 3;
      const spacing = cssW / 3;
      const t = totalBeams > 1 ? index / (totalBeams - 1) : 0.5;

      beam.y = cssH + 100;
      beam.x =
        column * spacing +
        spacing / 2 +
        (Math.random() - 0.5) * spacing * 0.55;
      beam.width = 80 + Math.random() * 90;
      beam.speed = 0.4 + Math.random() * 0.45;
      beam.hue = cfg.pickHue(t);
      beam.sat = cfg.sat;
      beam.light = cfg.light;
      beam.opacity = 0.16 + Math.random() * 0.12;
    }

    function drawBeam(context: CanvasRenderingContext2D, beam: Beam) {
      context.save();
      context.translate(beam.x, beam.y);
      context.rotate((beam.angle * Math.PI) / 180);

      const pulsingOpacity =
        beam.opacity *
        (0.8 + Math.sin(beam.pulse) * 0.2) *
        opacityMap[intensity];

      const gradient = context.createLinearGradient(0, 0, 0, beam.length);
      gradient.addColorStop(0, `hsla(${beam.hue}, ${beam.sat}%, ${beam.light}%, 0)`);
      gradient.addColorStop(
        0.15,
        `hsla(${beam.hue}, ${beam.sat}%, ${beam.light}%, ${pulsingOpacity * 0.5})`
      );
      gradient.addColorStop(
        0.45,
        `hsla(${beam.hue}, ${beam.sat}%, ${beam.light}%, ${pulsingOpacity})`
      );
      gradient.addColorStop(
        0.7,
        `hsla(${beam.hue}, ${beam.sat}%, ${beam.light}%, ${pulsingOpacity * 0.8})`
      );
      gradient.addColorStop(1, `hsla(${beam.hue}, ${beam.sat}%, ${beam.light}%, 0)`);

      context.fillStyle = gradient;
      context.fillRect(-beam.width / 2, 0, beam.width, beam.length);
      context.restore();
    }

    function renderFrame() {
      if (!ctx) return;
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.filter = "blur(32px)";

      const totalBeams = beamsRef.current.length;
      for (let i = 0; i < totalBeams; i++) {
        const beam = beamsRef.current[i]!;
        if (!prefersReducedMotion) {
          beam.y -= beam.speed;
          beam.pulse += beam.pulseSpeed;
          if (beam.y + beam.length < -100) {
            resetBeam(beam, i, totalBeams);
          }
        }
        drawBeam(ctx, beam);
      }

      if (!prefersReducedMotion) {
        animationFrameRef.current = requestAnimationFrame(renderFrame);
      }
    }

    renderFrame();

    return () => {
      window.removeEventListener("resize", updateCanvasSize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [intensity, palette, prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        style={{ filter: "blur(14px)" }}
      />
      {!prefersReducedMotion && (
        <motion.div
          className="absolute inset-0 bg-black/5"
          animate={{ opacity: [0.04, 0.14, 0.04] }}
          transition={{ duration: 10, ease: "easeInOut", repeat: Infinity }}
        />
      )}
    </div>
  );
}

export default BeamsBackground;
