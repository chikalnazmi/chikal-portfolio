"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  MotionValue,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

import { getMediaImgStyle, type MediaSlot } from "@/lib/media-utils";

export interface TunnelMediaItem {
  src: string;
  title: string;
  section?: string;
  fit?: "cover" | "contain";
  media?: MediaSlot;
}

interface TunnelCardData {
  item: TunnelMediaItem;
  angleCos: number;
  angleSin: number;
  radiusFactorX: number;
  radiusFactorY: number;
  rotationZ: number;
  driftSpeed: number;
  driftPhase: number;
  zCycleSpeed: number;
  index: number;
}

interface StageDimensions {
  width: number;
  height: number;
  isMobile: boolean;
}

const SPRING_CONFIG = { stiffness: 65, damping: 26, mass: 0.55 };

function useCameraParallax(enabled: boolean) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_CONFIG);
  const y = useSpring(rawY, SPRING_CONFIG);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled, rawX, rawY]);

  return { x, y };
}

function TunnelCardLoop({
  card,
  isMobile,
  loopX,
  loopY,
  loopZ,
  loopRot,
  loopAlpha,
}: {
  card: TunnelCardData;
  isMobile: boolean;
  loopX: MotionValue<number>;
  loopY: MotionValue<number>;
  loopZ: MotionValue<number>;
  loopRot: MotionValue<number>;
  loopAlpha: MotionValue<number>;
}) {
  useAnimationFrame((time) => {
    const t = time / 1000;
    const floatX = Math.sin(t * card.driftSpeed + card.driftPhase) * (isMobile ? 12 : 24);
    const floatY = Math.cos(t * (card.driftSpeed * 0.83) + card.driftPhase * 1.3) * (isMobile ? 10 : 20);
    const rot = Math.sin(t * (card.driftSpeed * 0.55) + card.driftPhase) * 3.5;

    const cycle = (t * card.zCycleSpeed + card.index * 0.137) % 1;
    const zVal = -950 + cycle * 1150;
    const alphaEnvelope = Math.sin(Math.PI * cycle);

    loopX.set(floatX);
    loopY.set(floatY);
    loopZ.set(zVal);
    loopRot.set(rot);
    loopAlpha.set(0.12 + alphaEnvelope * 0.28);
  });

  return null;
}

function TunnelCard({
  card,
  progress,
  pointer,
  total,
  stage,
  reducedMotion,
  isActive,
}: {
  card: TunnelCardData;
  progress: MotionValue<number>;
  pointer: { x: MotionValue<number>; y: MotionValue<number> };
  total: number;
  stage: StageDimensions;
  reducedMotion: boolean;
  isActive: boolean;
}) {
  const staggerSpan = 0.48;
  const start = (card.index / Math.max(1, total)) * (1 - staggerSpan) * 0.72;
  const end = start + staggerSpan;

  const localProgress = useTransform(progress, [start, end], [0, 1]);
  const ambientBlend = useTransform(progress, [0.58, 0.9], [0, 1]);

  const farZ = stage.isMobile ? -1000 : -1550;
  const nearZ = stage.isMobile ? 280 : 460;

  // Continuous autonomous motion values — only ticked while section & tab are active
  const loopX = useMotionValue(0);
  const loopY = useMotionValue(0);
  const loopZ = useMotionValue(0);
  const loopRot = useMotionValue(0);
  const loopAlpha = useMotionValue(0.32);

  const cardWidth = stage.isMobile
    ? Math.max(116, Math.min(156, stage.width * 0.34))
    : Math.max(165, Math.min(245, stage.width * 0.165));

  const baseX = card.angleCos * (stage.width * card.radiusFactorX);
  const baseY = card.angleSin * (stage.height * card.radiusFactorY);
  const panStrength = stage.isMobile ? 16 : 38;

  const scrollZ = useTransform(localProgress, [0, 1], [farZ, nearZ]);
  const scrollOpacity = useTransform(localProgress, [0, 0.16, 0.8, 0.98], [0, 0.92, 0.92, 0]);

  const opacity = useTransform(
    [scrollOpacity, ambientBlend, loopAlpha],
    ([sOp, blend, lAlpha]: number[]) => {
      if (reducedMotion) {
        return sOp * (1 - blend) + 0.18 * blend;
      }
      return sOp * (1 - blend) + lAlpha * blend;
    }
  );

  const transform = useTransform(
    [scrollZ, ambientBlend, loopX, loopY, loopZ, loopRot, pointer.x, pointer.y],
    ([sZ, blend, lx, ly, lz, lRot, px, py]: number[]) => {
      const currZ = sZ * (1 - blend) + lz * blend;
      const offsetX = baseX - px * panStrength + lx * blend;
      const offsetY = baseY - py * panStrength + ly * blend;
      const rotZ = card.rotationZ + lRot * blend;
      return `translate3d(calc(-50% + ${offsetX.toFixed(1)}px), calc(-50% + ${offsetY.toFixed(1)}px), ${currZ.toFixed(1)}px) rotateZ(${rotZ.toFixed(2)}deg)`;
    }
  );

  return (
    <motion.div
      style={{
        width: cardWidth,
        transform,
        opacity,
        zIndex: card.index + 1,
      }}
      className="pointer-events-none absolute left-1/2 top-1/2 aspect-[4/5] will-change-transform select-none"
    >
      {isActive && !reducedMotion && (
        <TunnelCardLoop
          card={card}
          isMobile={stage.isMobile}
          loopX={loopX}
          loopY={loopY}
          loopZ={loopZ}
          loopRot={loopRot}
          loopAlpha={loopAlpha}
        />
      )}
      <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/25 bg-[#1F271D]/60 shadow-[0_24px_50px_rgba(10,14,10,0.45)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={card.item.src}
          alt={card.item.media?.alt || card.item.title}
          style={card.item.media ? getMediaImgStyle(card.item.media) : undefined}
          loading="lazy"
          draggable={false}
          className={
            card.item.fit === "contain"
              ? "h-full w-full object-contain p-2 bg-[#161C15]/90"
              : "h-full w-full object-cover object-[50%_22%]"
          }
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A2118]/85 via-transparent to-transparent flex items-end p-3 sm:p-4">
          <span className="truncate text-[10px] sm:text-xs font-mono tracking-widest uppercase text-[#F8F5EF]/90">
            {card.item.title}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export interface PerspectiveTunnelSectionProps {
  items: TunnelMediaItem[];
  children: React.ReactNode;
  tunnelLabel?: string;
  tunnelTitle?: string;
  tunnelHint?: string;
}

export function PerspectiveTunnelSection({
  items,
  children,
  tunnelLabel = "The Final Chapter",
  tunnelTitle = "A Journey Through Every Frame.",
  tunnelHint = "Scroll to travel through the archive",
}: PerspectiveTunnelSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = Boolean(useReducedMotion());
  const [isSectionVisible, setIsSectionVisible] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    const onVisibility = () => setIsTabVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);

    const el = sectionRef.current;
    if (!el) {
      return () => document.removeEventListener("visibilitychange", onVisibility);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsSectionVisible(entry.isIntersecting);
      },
      { rootMargin: "200px 0px", threshold: 0 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const isActive = isSectionVisible && isTabVisible;

  const [stage, setStage] = useState<StageDimensions>({
    width: 1280,
    height: 820,
    isMobile: false,
  });

  useEffect(() => {
    const updateDimensions = () => {
      setStage({
        width: window.innerWidth,
        height: window.innerHeight,
        isMobile: window.innerWidth < 768,
      });
    };
    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 26,
    restDelta: 0.0005,
  });

  const pointer = useCameraParallax(!reduce && isActive);

  const visibleItems = useMemo(() => {
    const limit = stage.isMobile ? 12 : 20;
    return items.slice(0, limit);
  }, [items, stage.isMobile]);

  const tunnelCards: TunnelCardData[] = useMemo(
    () =>
      visibleItems.map((item, i) => {
        const goldenAngle = i * 137.5 * (Math.PI / 180);
        const radiusFactorX = 0.25 + (i % 3) * 0.085;
        const radiusFactorY = 0.23 + (i % 2) * 0.095;
        return {
          item,
          angleCos: Math.cos(goldenAngle),
          angleSin: Math.sin(goldenAngle),
          radiusFactorX,
          radiusFactorY,
          rotationZ: (i % 2 === 0 ? 1 : -1) * (2.5 + (i % 4) * 1.8),
          driftSpeed: 0.28 + (i % 5) * 0.07,
          driftPhase: i * 0.95,
          zCycleSpeed: 0.032 + (i % 4) * 0.009,
          index: i,
        };
      }),
    [visibleItems]
  );

  // Tunnel intro title fades out as user flies through
  const introScale = useTransform(smoothProgress, [0, 0.42], [0.92, 1.18]);
  const introOpacity = useTransform(smoothProgress, [0, 0.14, 0.45, 0.62], [0.4, 1, 0.8, 0]);

  // Final Connect With Me overlay reveals smoothly in Phase 3 and remains crisp
  const finalOpacity = useTransform(smoothProgress, [0.64, 0.88], [0, 1]);
  const finalY = useTransform(smoothProgress, [0.64, 0.88], [32, 0]);
  const finalPointer = useTransform(smoothProgress, (v) => (v >= 0.68 ? "auto" : "none"));

  return (
    <section
      ref={sectionRef}
      id="fp-contact"
      className="relative w-full h-[240vh] sm:h-[260vh] bg-transparent text-[#F8F5EF]"
    >
      <div
        className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center"
        style={{
          perspective: stage.isMobile ? "850px" : "1200px",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Subtle depth ring guides */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[46vmin] w-[46vmin] rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[74vmin] w-[74vmin] rounded-full border border-dashed border-white/10"
        />

        {/* Phase 1-2: Tunnel Anchor Typography */}
        <motion.div
          style={
            reduce
              ? { opacity: 0 }
              : { scale: introScale, opacity: introOpacity }
          }
          className="pointer-events-none absolute z-10 flex flex-col items-center text-center px-6 max-w-xl"
        >
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-[10px] font-mono uppercase tracking-[0.26em] text-[#F2D5DC] mb-4">
            {tunnelLabel}
          </span>
          <h2 className="font-serif text-4xl sm:text-6xl text-[#F8F5EF] leading-[1.05]">
            {tunnelTitle}
          </h2>
          <p className="mt-3 text-xs font-mono uppercase tracking-[0.22em] text-[#F8F5EF]/65">
            {tunnelHint}
          </p>
        </motion.div>

        {/* 3D Z-Space Photo Tunnel (Transitions into infinite continuous ambient loop) */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ transformStyle: "preserve-3d" }}
        >
          {tunnelCards.map((card) => (
            <TunnelCard
              key={`${card.item.src}-${card.index}`}
              card={card}
              progress={smoothProgress}
              pointer={pointer}
              total={tunnelCards.length}
              stage={stage}
              reducedMotion={reduce}
              isActive={isActive}
            />
          ))}
        </div>

        {/* Soft radial scrim behind Connect With Me for guaranteed text contrast */}
        <motion.div
          aria-hidden="true"
          style={reduce ? { opacity: 0.9 } : { opacity: finalOpacity }}
          className="pointer-events-none absolute inset-0 z-20"
        >
          <div
            className="h-full w-full"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(74, 28, 40, 0.56) 0%, rgba(74, 28, 40, 0.24) 55%, rgba(74, 28, 40, 0.08) 100%)",
            }}
          />
        </motion.div>

        {/* Phase 3: Connect With Me & Final Footer */}
        <motion.div
          style={
            reduce
              ? { opacity: 1, y: 0, pointerEvents: "auto" }
              : { opacity: finalOpacity, y: finalY, pointerEvents: finalPointer }
          }
          className="relative z-30 w-full max-w-[1040px] mx-auto px-5 sm:px-8 flex flex-col items-center justify-center text-center"
        >
          {children}
        </motion.div>
      </div>
    </section>
  );
}

export default PerspectiveTunnelSection;
