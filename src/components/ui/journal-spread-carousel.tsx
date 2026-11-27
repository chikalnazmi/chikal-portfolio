/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

export interface JournalPrint {
  x: number;
  y: number;
  w: number;
  aspect: number;
  rot?: number;
  photo: string;
  alt?: string;
  fit?: "cover" | "contain";
}

export interface JournalNote {
  x: number;
  y: number;
  w: number;
  lines: string[];
  align?: "left" | "right" | "center";
  kind?: "kicker" | "title" | "meta" | "body";
}

export interface JournalEditorialBlock {
  date?: string;
  title: string;
  subtitle?: string;
  summary?: string;
}

export interface JournalSpread {
  id: string;
  title: string;
  meta?: string;
  image?: string;
  prints: JournalPrint[];
  notes: JournalNote[];
  editorialBlock?: JournalEditorialBlock;
}

export interface JournalSpreadCarouselProps {
  spreads: JournalSpread[];
  initialIndex?: number;
  externalIndex?: number;
  onIndexChange?: (index: number) => void;
  aspect?: number;
  autoPlay?: boolean;
  autoPlayDelay?: number;
  ariaLabel?: string;
  className?: string;
}

const SIDE = 28;
const FOLD = 148;
const OPEN = 6;
const BACK = 82;
const SCALE_CENTER = 0.94;
const SCALE_SIDE = 0.72;
const GAP = 0.76;

const easeInOut = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function poseFor(k: number, cur: number) {
  const d = k - cur;
  const ad = Math.abs(d);
  const s = d < 0 ? -1 : d > 0 ? 1 : 0;
  const near = Math.min(1, ad);
  const far = Math.max(0, ad - 1);

  return {
    x: s * near * GAP + s * far * 0.45,
    z: -Math.min(1, ad * 0.8) * BACK - far * 42,
    ry: -s * near * SIDE - Math.max(-1, Math.min(1, d)) * Math.min(1, ad) * FOLD * 0.08,
    scale: SCALE_CENTER - near * (SCALE_CENTER - SCALE_SIDE) - far * 0.06,
    opacity: ad > 2.15 ? 0 : Math.max(0, 1 - Math.max(0, ad - 0.9) * 0.75),
    leftRot: d < 0 ? Math.min(1, -d) * 26 : 0,
    rightRot: d > 0 ? -Math.min(1, d) * 26 : 0,
    fold: Math.min(1, ad) * OPEN,
  };
}

function spreadAspect(aspect: number, mobile: boolean) {
  return mobile ? Math.min(1.5, Math.max(1.22, aspect * 0.88)) : aspect;
}

function spreadWidth(vw: number, vh: number, aspect: number) {
  const mobile = vw < 640;
  const a = spreadAspect(aspect, mobile);
  const maxW = mobile ? vw * 0.92 : Math.min(920, vw * 0.82);
  const maxH = mobile ? vh * 0.52 : Math.min(540, vh * 0.62);
  return Math.round(Math.min(maxW, maxH * a));
}

function settle(raw: number, n: number) {
  return Math.max(0, Math.min(n - 1, Math.round(raw)));
}

function durationFor(from: number, to: number) {
  const dist = Math.abs(to - from);
  return Math.min(680, Math.max(280, Math.round(dist * 460)));
}

function Sheet({ spread, side }: { spread: JournalSpread; side: "left" | "right" }) {
  return (
    <div
      className="jsc-sheet"
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        width: "200%",
        left: side === "left" ? "0%" : "-100%",
        background: "linear-gradient(180deg, #fcf9f2 0%, #f4efe4 100%)",
      }}
    >
      {spread.image && (
        <img
          src={spread.image}
          alt={spread.title}
          loading="eager"
          decoding="async"
          className="jsc-bg-img"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.06,
            pointerEvents: "none",
          }}
        />
      )}

      {spread.prints.map((p, i) => (
        <figure
          key={`${spread.id}-print-${i}`}
          className={`jsc-print ${p.fit === "contain" ? "jsc-print-contain" : ""}`}
          style={{
            position: "absolute",
            margin: 0,
            left: `${p.x * 100}%`,
            top: `${p.y * 100}%`,
            width: `${p.w * 100}%`,
            aspectRatio: String(p.aspect),
            transform: p.rot ? `rotate(${p.rot}deg)` : undefined,
            background: p.fit === "contain" ? "#f3eee3" : "#ffffff",
            padding: p.fit === "contain" ? "5px" : "4px",
            borderRadius: "4px",
            boxShadow: "0 8px 20px rgba(24, 30, 22, 0.14), 0 0 0 1px rgba(41, 51, 38, 0.08)",
            overflow: "hidden",
          }}
        >
          <img
            src={p.photo}
            alt={p.alt || `${spread.title} documentation ${i + 1}`}
            loading="eager"
            decoding="async"
            style={{
              display: "block",
              width: "100%",
              height: "100%",
              borderRadius: "2px",
              objectFit: p.fit === "contain" ? "contain" : "cover",
            }}
          />
        </figure>
      ))}

      {spread.notes.map((n, i) => (
        <div
          key={`${spread.id}-note-${i}`}
          className={`jsc-note jsc-note-${n.kind || "body"}`}
          style={{
            left: `${n.x * 100}%`,
            top: `${n.y * 100}%`,
            width: `${n.w * 100}%`,
            textAlign: n.align || "left",
          }}
        >
          {n.lines.map((line, li) => (
            <p key={li}>{line}</p>
          ))}
        </div>
      ))}

      {side === "right" && spread.editorialBlock && (
        <div
          style={{
            position: "absolute",
            left: "55%",
            width: "40.5%",
            bottom: "6%",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            textAlign: "right",
          }}
        >
          <h3
            style={{
              margin: 0,
              fontFamily: "var(--font-newsreader), Georgia, serif",
              fontSize: "clamp(11.5px, 1.45vw, 17px)",
              lineHeight: 1.25,
              fontWeight: 500,
              color: "#1A1F1B",
            }}
          >
            {spread.editorialBlock.title}
          </h3>
          {spread.editorialBlock.subtitle && (
            <p
              style={{
                margin: "3px 0 0 0",
                fontFamily: "var(--font-manrope), ui-sans-serif, system-ui, sans-serif",
                fontSize: "clamp(8.5px, 0.92vw, 11px)",
                lineHeight: 1.4,
                fontWeight: 500,
                letterSpacing: "0.02em",
                color: "#873F50",
              }}
            >
              {spread.editorialBlock.subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function JournalSpreadCarousel({
  spreads,
  initialIndex = 0,
  externalIndex,
  onIndexChange,
  aspect = 1.62,
  autoPlay = false,
  autoPlayDelay = 4200,
  ariaLabel = "Journal spreads",
  className = "",
}: JournalSpreadCarouselProps) {
  const count = spreads.length;
  const clamp = useCallback((i: number) => Math.max(0, Math.min(count - 1, i)), [count]);

  const [index, setIndex] = useState(() => clamp(initialIndex));
  const [dragging, setDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const leftRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rightRefs = useRef<(HTMLDivElement | null)[]>([]);
  const leftShadeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rightShadeRefs = useRef<(HTMLDivElement | null)[]>([]);

  const cur = useRef(clamp(initialIndex));
  const target = useRef(clamp(initialIndex));
  const animFrom = useRef(clamp(initialIndex));
  const animStart = useRef(0);
  const animDur = useRef(460);
  const animating = useRef(false);
  const raf = useRef<number | null>(null);
  const drag = useRef({
    on: false,
    id: -1,
    x0: 0,
    c0: 0,
    xLast: 0,
    tLast: 0,
    vx: 0,
    moved: false,
  });
  const widthRef = useRef(820);
  const wheelLock = useRef(0);
  const lastExternalRef = useRef<number | undefined>(externalIndex);

  const paint = useCallback(
    (c: number) => {
      const w = widthRef.current;
      for (let k = 0; k < count; k++) {
        const el = itemRefs.current[k];
        if (!el) continue;
        const p = poseFor(k, c);
        if (p.opacity <= 0.005) {
          el.style.visibility = "hidden";
          continue;
        }
        el.style.visibility = "visible";
        el.style.opacity = p.opacity.toFixed(3);
        el.style.zIndex = String(100 - Math.round(Math.abs(k - c) * 10));
        const px = p.x * w;
        el.style.transform = `translate3d(${px.toFixed(1)}px, 0, ${p.z.toFixed(1)}px) rotateY(${p.ry.toFixed(2)}deg) scale(${p.scale.toFixed(4)})`;

        const lEl = leftRefs.current[k];
        const rEl = rightRefs.current[k];
        if (lEl) lEl.style.transform = `rotateY(${(p.leftRot + p.fold).toFixed(2)}deg)`;
        if (rEl) rEl.style.transform = `rotateY(${(p.rightRot - p.fold).toFixed(2)}deg)`;

        const ls = leftShadeRefs.current[k];
        const rs = rightShadeRefs.current[k];
        const shadowAlpha = Math.min(0.32, Math.abs(k - c) * 0.22);
        if (ls) ls.style.opacity = k < c ? shadowAlpha.toFixed(3) : "0";
        if (rs) rs.style.opacity = k > c ? shadowAlpha.toFixed(3) : "0";
      }
    },
    [count]
  );

  const startLoop = useCallback(() => {
    if (raf.current !== null) return;
    const tick = (now: number) => {
      if (animating.current) {
        const t = Math.min(1, (now - animStart.current) / Math.max(1, animDur.current));
        const eased = Math.abs(target.current - animFrom.current) > 1.2 ? easeOut(t) : easeInOut(t);
        const next = animFrom.current + (target.current - animFrom.current) * eased;
        cur.current = next;
        paint(next);
        if (t >= 1) {
          animating.current = false;
          cur.current = target.current;
          paint(target.current);
          raf.current = null;
          return;
        }
        raf.current = requestAnimationFrame(tick);
      } else {
        raf.current = null;
      }
    };
    raf.current = requestAnimationFrame(tick);
  }, [paint]);

  const go = useCallback(
    (next: number, emit = true) => {
      const clamped = clamp(next);
      target.current = clamped;
      animFrom.current = cur.current;
      animStart.current = performance.now();
      animDur.current = durationFor(cur.current, clamped);
      animating.current = true;
      setIndex(clamped);
      if (emit) onIndexChange?.(clamped);
      startLoop();
    },
    [clamp, onIndexChange, startLoop]
  );

  useEffect(() => {
    if (externalIndex === undefined) return;
    const clamped = clamp(externalIndex);
    if (clamped !== lastExternalRef.current) {
      lastExternalRef.current = clamped;
      if (clamped !== target.current) {
        go(clamped, false);
      }
    }
  }, [externalIndex, clamp, go]);

  useEffect(() => {
    const updateSize = () => {
      const el = stageRef.current;
      if (!el) return;
      const vw = el.clientWidth || window.innerWidth;
      const vh = window.innerHeight;
      const w = spreadWidth(vw, vh, aspect);
      const mobile = vw < 640;
      const h = Math.round(w / spreadAspect(aspect, mobile));
      widthRef.current = w;
      el.style.setProperty("--jsc-w", `${w}px`);
      el.style.setProperty("--jsc-h", `${h}px`);
      paint(cur.current);
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => {
      window.removeEventListener("resize", updateSize);
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    };
  }, [aspect, paint]);

  useEffect(() => {
    if (!autoPlay || count <= 1) return;
    const timer = window.setInterval(() => {
      if (!drag.current.on) {
        go((target.current + 1) % count);
      }
    }, autoPlayDelay);
    return () => window.clearInterval(timer);
  }, [autoPlay, autoPlayDelay, count, go]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if ((e.target as HTMLElement).closest("button,a")) return;
    animating.current = false;
    const now = performance.now();
    drag.current = {
      on: true,
      id: e.pointerId,
      x0: e.clientX,
      c0: cur.current,
      xLast: e.clientX,
      tLast: now,
      vx: 0,
      moved: false,
    };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.on || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x0;
    if (Math.abs(dx) > 6) {
      d.moved = true;
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }
    const now = performance.now();
    const dt = Math.max(8, now - d.tLast);
    d.vx = (e.clientX - d.xLast) / dt;
    d.xLast = e.clientX;
    d.tLast = now;

    const unit = widthRef.current * 0.65;
    const raw = d.c0 - dx / Math.max(180, unit);
    const bounded = Math.max(-0.35, Math.min(count - 0.65, raw));
    cur.current = bounded;
    paint(bounded);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.on || e.pointerId !== d.id) return;
    d.on = false;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const projected = cur.current - d.vx * 0.22;
    go(settle(projected, count));
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const now = performance.now();
    if (now - wheelLock.current < 320) return;
    wheelLock.current = now;
    if (e.deltaX > 12) go(target.current + 1);
    else if (e.deltaX < -12) go(target.current - 1);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(target.current + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(target.current - 1);
    }
  };

  const activeSpread = spreads[index] || spreads[0];
  if (!activeSpread) return null;

  return (
    <div
      className={`jsc-root ${dragging ? "jsc-dragging" : ""} ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div
        ref={stageRef}
        className="jsc-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
      >
        <div className="jsc-floor" aria-hidden="true" />
        <div className="jsc-view">
          <div className="jsc-scene">
            {spreads.map((s, k) => (
              <article
                key={s.id}
                ref={(el) => {
                  itemRefs.current[k] = el;
                }}
                className="jsc-item"
                aria-hidden={k !== index}
                onClick={() => {
                  if (!drag.current.moved && k !== index) {
                    go(k);
                  }
                }}
              >
                <div className="jsc-page jsc-left-wrap">
                  <div
                    ref={(el) => {
                      leftRefs.current[k] = el;
                    }}
                    className="jsc-page-inner jsc-left"
                  >
                    <Sheet spread={s} side="left" />
                    <div
                      ref={(el) => {
                        leftShadeRefs.current[k] = el;
                      }}
                      className="jsc-shade jsc-shade-left"
                    />
                  </div>
                </div>

                <div className="jsc-page jsc-right-wrap">
                  <div
                    ref={(el) => {
                      rightRefs.current[k] = el;
                    }}
                    className="jsc-page-inner jsc-right"
                  >
                    <Sheet spread={s} side="right" />
                    <div
                      ref={(el) => {
                        rightShadeRefs.current[k] = el;
                      }}
                      className="jsc-shade jsc-shade-right"
                    />
                  </div>
                </div>

                <div className="jsc-gutter" aria-hidden="true" />
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Subtle Editorial Page Indicator & Prev/Next Controls */}
      {count > 1 && (
        <div className="jsc-controls">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            aria-label="Previous spread"
            className="jsc-nav-btn"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <div className="jsc-dots" role="tablist" aria-label="Select journal spread">
            {spreads.map((s, k) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={k === index}
                aria-label={`${s.title} (${k + 1} of ${count})`}
                onClick={() => go(k)}
                className={`jsc-dot ${k === index ? "jsc-dot-active" : ""}`}
              />
            ))}
          </div>

          <span className="jsc-counter">
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>

          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index === count - 1}
            aria-label="Next spread"
            className="jsc-nav-btn"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      )}

      <style jsx>{`
        .jsc-root {
          position: relative;
          width: 100%;
          background: transparent;
          color: #f8f5ef;
          outline: none;
          user-select: none;
        }

        .jsc-stage {
          --jsc-w: 820px;
          --jsc-h: 506px;
          position: relative;
          width: 100%;
          height: calc(var(--jsc-h) + 56px);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: visible;
          cursor: grab;
          touch-action: pan-y;
        }

        .jsc-dragging .jsc-stage {
          cursor: grabbing;
        }

        .jsc-floor {
          position: absolute;
          bottom: 12px;
          left: 50%;
          transform: translateX(-50%);
          width: min(var(--jsc-w), 88%);
          height: 36px;
          border-radius: 999px;
          background: radial-gradient(
            ellipse at center,
            rgba(10, 14, 10, 0.45) 0%,
            rgba(10, 14, 10, 0) 72%
          );
          pointer-events: none;
        }

        .jsc-view {
          position: relative;
          width: var(--jsc-w);
          height: var(--jsc-h);
          perspective: 1850px;
          perspective-origin: 50% 48%;
        }

        .jsc-scene {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
        }

        .jsc-item {
          position: absolute;
          inset: 0;
          transform-style: preserve-3d;
          will-change: transform, opacity;
          cursor: pointer;
        }

        .jsc-page {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 50%;
          transform-style: preserve-3d;
        }

        .jsc-left-wrap {
          left: 0;
        }

        .jsc-right-wrap {
          left: 50%;
        }

        .jsc-page-inner {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
          background: #faf6ee;
          box-shadow: 0 22px 48px rgba(12, 16, 12, 0.34);
          backface-visibility: hidden;
        }

        .jsc-left {
          transform-origin: 100% 50%;
          border-radius: 6px 0 0 6px;
          border: 1px solid rgba(41, 51, 38, 0.14);
          border-right: none;
        }

        .jsc-right {
          transform-origin: 0% 50%;
          border-radius: 0 6px 6px 0;
          border: 1px solid rgba(41, 51, 38, 0.14);
          border-left: none;
        }

        .jsc-sheet {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 200%;
          background: linear-gradient(180deg, #fcf9f2 0%, #f4efe4 100%);
        }

        .jsc-left .jsc-sheet {
          left: 0;
        }

        .jsc-right .jsc-sheet {
          left: -100%;
        }

        .jsc-bg-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.08;
          pointer-events: none;
        }

        .jsc-print {
          position: absolute;
          margin: 0;
          padding: 4px;
          background: #ffffff;
          border-radius: 4px;
          box-shadow: 0 8px 20px rgba(24, 30, 22, 0.14), 0 0 0 1px rgba(41, 51, 38, 0.08);
          overflow: hidden;
        }

        .jsc-print img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 2px;
        }

        .jsc-print-contain {
          background: #f3eee3;
          padding: 5px;
        }

        .jsc-print-contain img {
          object-fit: contain;
        }

        .jsc-note {
          position: absolute;
          color: #293326;
        }

        .jsc-note p {
          margin: 0;
        }

        .jsc-note-kicker {
          font-family: var(--font-manrope), ui-sans-serif, system-ui, sans-serif;
          font-size: clamp(8px, 1vw, 10px);
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #873f50;
        }

        .jsc-note-title {
          font-family: var(--font-newsreader), Georgia, serif;
          font-size: clamp(14px, 2vw, 22px);
          line-height: 1.15;
          font-weight: 500;
          color: #1f271d;
        }

        .jsc-note-meta {
          font-family: var(--font-manrope), ui-sans-serif, system-ui, sans-serif;
          font-size: clamp(9.5px, 1.15vw, 12.5px);
          font-weight: 600;
          color: #465442;
        }

        .jsc-note-body {
          font-family: var(--font-manrope), ui-sans-serif, system-ui, sans-serif;
          font-size: clamp(9px, 1.08vw, 12px);
          line-height: 1.5;
          color: #364133;
        }

        .jsc-gutter {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 50%;
          width: 28px;
          transform: translateX(-50%);
          background: linear-gradient(
            90deg,
            rgba(24, 29, 22, 0) 0%,
            rgba(24, 29, 22, 0.14) 48%,
            rgba(24, 29, 22, 0.2) 50%,
            rgba(24, 29, 22, 0.12) 53%,
            rgba(24, 29, 22, 0) 100%
          );
          pointer-events: none;
        }

        .jsc-shade {
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0;
          transition: opacity 0.12s linear;
        }

        .jsc-shade-left {
          background: linear-gradient(90deg, rgba(16, 20, 15, 0.45), rgba(16, 20, 15, 0.12));
        }

        .jsc-shade-right {
          background: linear-gradient(270deg, rgba(16, 20, 15, 0.45), rgba(16, 20, 15, 0.12));
        }

        .jsc-controls {
          margin-top: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }

        .jsc-nav-btn {
          width: 34px;
          height: 34px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.25);
          background: rgba(255, 255, 255, 0.1);
          color: #f8f5ef;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(8px);
          transition: background-color 0.2s ease, opacity 0.2s ease;
          cursor: pointer;
        }

        .jsc-nav-btn:hover:not(:disabled) {
          background: rgba(135, 63, 80, 0.8);
        }

        .jsc-nav-btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }

        .jsc-dots {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 12px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(8px);
        }

        .jsc-dot {
          position: relative;
          width: 7px;
          height: 7px;
          border-radius: 999px;
          background: rgba(248, 245, 239, 0.35);
          border: none;
          padding: 0;
          cursor: pointer;
          transition: width 0.2s ease, background-color 0.2s ease;
        }

        .jsc-dot::after {
          content: "";
          position: absolute;
          inset: -8px -4px;
        }

        .jsc-nav-btn:focus-visible,
        .jsc-dot:focus-visible {
          outline: 2px solid #f2d5dc;
          outline-offset: 2px;
        }

        .jsc-dot-active {
          width: 20px;
          background: #f2d5dc;
        }

        .jsc-counter {
          font-family: var(--font-manrope), ui-sans-serif, system-ui, sans-serif;
          font-size: 11px;
          letter-spacing: 0.12em;
          color: rgba(248, 245, 239, 0.78);
        }

        @media (max-width: 639px) {
          .jsc-stage {
            height: calc(var(--jsc-h) + 28px);
          }
          .jsc-note-title {
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
          .jsc-note-body {
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
        }
      `}</style>
    </div>
  );
}
