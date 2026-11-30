"use client";

import * as React from "react";
import { getMediaImgStyle, type MediaSlot } from "@/lib/media-utils";

export interface ConstellationItem {
  src: string;
  alt?: string;
  title?: string;
  category?: string;
  description?: string;
  /** Items that share a tag form a constellation. */
  tags: string[];
  media?: MediaSlot;
}

export interface ConstellationGalleryProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  items: ConstellationItem[];
  /** Thumbnail diameter in pixels. */
  starSize?: number;
  /** Idle drift amplitude in pixels; 0 keeps the stars still. */
  drift?: number;
  /** Seed for the scatter layout, so the same items land in the same places. */
  seed?: number;
  /** Highlight one constellation after another while nobody is hovering. */
  autoplay?: boolean;
  /** Milliseconds each autoplay constellation stays lit. */
  autoplayInterval?: number;
  onSelect?: (index: number, item: ConstellationItem) => void;
  onOpenImage?: (index: number, item: ConstellationItem) => void;
  /** React 19 passes `ref` as a regular prop. */
  ref?: React.Ref<HTMLDivElement>;
}

type Point = { x: number; y: number };
type Edge = [number, number];

const GATHER_MS = 650;
const LINE_MS = 420;
const IDLE_BEFORE_AUTOPLAY_MS = 2400;

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function scatter(count: number, seed: number, minDist: number): Point[] {
  const random = mulberry32(seed);
  const points: Point[] = [];
  for (let i = 0; i < count; i++) {
    let best: Point | null = null;
    let bestScore = -1;
    for (let attempt = 0; attempt < 70; attempt++) {
      const candidate = { x: 10 + random() * 80, y: 17 + random() * 66 };
      const nearest = points.reduce(
        (m, p) => Math.min(m, Math.hypot(candidate.x - p.x, (candidate.y - p.y) * 0.65)),
        Infinity
      );
      if (nearest >= minDist) {
        best = candidate;
        break;
      }
      if (nearest > bestScore) {
        bestScore = nearest;
        best = candidate;
      }
    }
    points.push(best ?? { x: 50, y: 50 });
  }
  return points;
}

function spanningTree(indices: number[], at: (index: number) => Point): Edge[] {
  if (indices.length < 2) return [];
  const inTree = new Set<number>([indices[0]!]);
  const edges: Edge[] = [];
  while (inTree.size < indices.length) {
    let best: Edge | null = null;
    let bestDist = Infinity;
    for (const a of inTree) {
      for (const b of indices) {
        if (inTree.has(b)) continue;
        const pa = at(a);
        const pb = at(b);
        const d = Math.hypot(pa.x - pb.x, pa.y - pb.y);
        if (d < bestDist) {
          bestDist = d;
          best = [a, b];
        }
      }
    }
    if (!best) break;
    inTree.add(best[1]);
    edges.push(best);
  }
  return edges;
}

export function ConstellationGallery({
  items,
  starSize = 82,
  drift = 9,
  seed = 7,
  autoplay = true,
  autoplayInterval = 7200,
  onSelect,
  onOpenImage,
  ref,
  className,
  style,
  ...rest
}: ConstellationGalleryProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const starRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const wrapRefs = React.useRef<Array<HTMLDivElement | null>>([]);

  const [hovered, setHovered] = React.useState<number | null>(null);
  const [autoTag, setAutoTag] = React.useState<string | null>(null);
  const [gathered, setGathered] = React.useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [compact, setCompact] = React.useState(false);

  const live = React.useRef({
    raf: 0,
    start: 0,
    lastInput: -Infinity,
    isVisible: false,
    stageWidth: 0,
    stageHeight: 0,
    lines: new Map<string, SVGLineElement>(),
    flights: [] as Animation[],
  });

  const setRootRef = (node: HTMLDivElement | null) => {
    stageRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const activeStarSize = compact ? Math.min(starSize, 72) : starSize;

  const positions = React.useMemo(() => scatter(items.length, seed, 18.5), [items.length, seed]);
  const tags = React.useMemo(
    () => Array.from(new Set(items.flatMap((item) => item.tags))),
    [items]
  );
  const phases = React.useMemo(() => {
    const random = mulberry32(seed + 1);
    return items.map(() => ({
      px: random() * Math.PI * 2,
      py: random() * Math.PI * 2,
      fx: 0.16 + random() * 0.11,
      fy: 0.13 + random() * 0.11,
    }));
  }, [items, seed]);

  const focusIndex = gathered ?? hovered;
  const activeTags = React.useMemo(() => {
    if (focusIndex !== null) return new Set(items[focusIndex]?.tags ?? []);
    if (autoTag) return new Set([autoTag]);
    return null;
  }, [focusIndex, autoTag, items]);

  const members = React.useMemo(() => {
    if (!activeTags) return null;
    return items
      .map((_, index) => index)
      .filter((index) => items[index]!.tags.some((tag) => activeTags.has(tag)));
  }, [activeTags, items]);

  const memberSet = React.useMemo(() => (members ? new Set(members) : null), [members]);
  const label = focusIndex !== null ? items[focusIndex]?.tags.join(" · ") : autoTag;

  React.useEffect(() => {
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sizeMq = window.matchMedia("(max-width: 639px)");
    const update = () => {
      setReducedMotion(motionMq.matches);
      setCompact(sizeMq.matches);
    };
    const t = window.setTimeout(update, 0);
    motionMq.addEventListener("change", update);
    sizeMq.addEventListener("change", update);
    return () => {
      window.clearTimeout(t);
      motionMq.removeEventListener("change", update);
      sizeMq.removeEventListener("change", update);
    };
  }, []);

  React.useEffect(() => {
    const stage = stageRef.current;
    const svg = svgRef.current;
    if (!stage || !svg) return;
    const s = live.current;
    const box = stage.getBoundingClientRect();
    s.stageWidth = box.width;
    s.stageHeight = box.height;

    const edges = members
      ? spanningTree(members, (i) => ({
          x: positions[i]!.x * box.width,
          y: positions[i]!.y * box.height,
        }))
      : [];
    const wanted = new Set(edges.map(([a, b]) => `${a}-${b}`));

    for (const [key, line] of s.lines) {
      if (!wanted.has(key)) {
        line.remove();
        s.lines.delete(key);
      }
    }
    for (const [a, b] of edges) {
      const key = `${a}-${b}`;
      if (s.lines.has(key)) continue;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("data-edge", key);
      line.setAttribute("stroke", "currentColor");
      line.setAttribute("stroke-width", "1.35");
      line.setAttribute("stroke-linecap", "round");
      svg.appendChild(line);
      s.lines.set(key, line);
      if (!reducedMotion) {
        line.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: LINE_MS,
          easing: "ease-out",
        });
      }
    }

    const readDomCenter = (index: number) => {
      const star = starRefs.current[index];
      const rect = stage.getBoundingClientRect();
      if (!star) return { x: 0, y: 0 };
      const r = star.getBoundingClientRect();
      return {
        x: r.left - rect.left + r.width / 2,
        y: r.top - rect.top + r.height / 2,
      };
    };

    const stopLoop = () => {
      if (s.raf) {
        cancelAnimationFrame(s.raf);
        s.raf = 0;
      }
    };

    const frame = (now: number) => {
      s.raf = 0;
      if (!s.isVisible || document.hidden) return;
      if (!s.start) s.start = now;
      const t = (now - s.start) / 1000;
      const still = reducedMotion || drift === 0 || gathered !== null;
      const useDomFlightCenters = s.flights.length > 0 || gathered !== null;

      // Read DOM centers BEFORE any style writes when WAAPI flight is active (prevents forced reflow)
      const flightCenters =
        useDomFlightCenters && s.lines.size > 0
          ? new Map<number, { x: number; y: number }>()
          : null;
      if (flightCenters) {
        for (const key of s.lines.keys()) {
          const [a, b] = key.split("-").map(Number) as [number, number];
          if (!flightCenters.has(a)) flightCenters.set(a, readDomCenter(a));
          if (!flightCenters.has(b)) flightCenters.set(b, readDomCenter(b));
        }
      }

      const offsets: Array<{ dx: number; dy: number }> = new Array(items.length);
      for (let i = 0; i < items.length; i++) {
        const star = starRefs.current[i];
        const p = phases[i]!;
        const dx = still ? 0 : Math.sin(t * p.fx * Math.PI * 2 + p.px) * drift;
        const dy = still ? 0 : Math.cos(t * p.fy * Math.PI * 2 + p.py) * drift;
        offsets[i] = { dx, dy };
        if (star) {
          star.style.translate = `${dx.toFixed(2)}px ${dy.toFixed(2)}px`;
        }
      }

      for (const [key, line] of s.lines) {
        const [a, b] = key.split("-").map(Number) as [number, number];
        let pa: { x: number; y: number };
        let pb: { x: number; y: number };
        if (flightCenters) {
          pa = flightCenters.get(a) ?? { x: 0, y: 0 };
          pb = flightCenters.get(b) ?? { x: 0, y: 0 };
        } else {
          const posA = positions[a]!;
          const posB = positions[b]!;
          const offA = offsets[a] ?? { dx: 0, dy: 0 };
          const offB = offsets[b] ?? { dx: 0, dy: 0 };
          pa = {
            x: (posA.x / 100) * s.stageWidth + offA.dx,
            y: (posA.y / 100) * s.stageHeight + offA.dy,
          };
          pb = {
            x: (posB.x / 100) * s.stageWidth + offB.dx,
            y: (posB.y / 100) * s.stageHeight + offB.dy,
          };
        }
        line.setAttribute("x1", pa.x.toFixed(1));
        line.setAttribute("y1", pa.y.toFixed(1));
        line.setAttribute("x2", pb.x.toFixed(1));
        line.setAttribute("y2", pb.y.toFixed(1));
      }

      if ((!still || s.lines.size > 0 || s.flights.length > 0) && s.isVisible && !document.hidden) {
        s.raf = requestAnimationFrame(frame);
      }
    };

    const kick = () => {
      if (s.isVisible && !document.hidden && !s.raf) {
        s.raf = requestAnimationFrame(frame);
      }
    };

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      s.stageWidth = entry.contentRect.width;
      s.stageHeight = entry.contentRect.height;
      kick();
    });
    ro.observe(stage);

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        s.isVisible = entry.isIntersecting;
        if (s.isVisible && !document.hidden) {
          kick();
        } else {
          stopLoop();
        }
      },
      { rootMargin: "150px 0px", threshold: 0 }
    );
    io.observe(stage);

    const onVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        kick();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      stopLoop();
    };
  }, [members, positions, phases, items.length, drift, gathered, reducedMotion]);

  React.useEffect(() => {
    if (!autoplay || tags.length === 0 || reducedMotion) return;
    let cursor = -1;
    const tick = () => {
      const idle = performance.now() - live.current.lastInput > IDLE_BEFORE_AUTOPLAY_MS;
      if (!idle || hovered !== null || gathered !== null) {
        setAutoTag(null);
        return;
      }
      cursor = (cursor + 1) % tags.length;
      setAutoTag(tags[cursor] ?? null);
    };
    const startTimer = window.setTimeout(tick, 400);
    const timer = window.setInterval(tick, autoplayInterval);
    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(timer);
    };
  }, [autoplay, autoplayInterval, tags, hovered, gathered, reducedMotion]);

  const flyTo = React.useCallback(
    (index: number | null) => {
      const stage = stageRef.current;
      if (!stage) return;
      const s = live.current;
      for (const flight of s.flights) flight.cancel();
      s.flights = [];
      const rect = stage.getBoundingClientRect();
      const ringMembers =
        index === null
          ? []
          : items
              .map((_, i) => i)
              .filter(
                (i) => i !== index && items[i]!.tags.some((tag) => items[index]!.tags.includes(tag))
              );
      const captionReserve = index !== null && items[index]?.title ? 96 : 52;
      const freeHeight = Math.max(220, rect.height - captionReserve);
      const centerY = (freeHeight / 2 / rect.height) * 100;
      const ringScale = Math.min(
        1.15,
        Math.max(
          0.72,
          ((2 * Math.PI * Math.min(rect.width, freeHeight) * 0.34) /
            Math.max(1, ringMembers.length) /
            activeStarSize) *
            0.85
        )
      );
      const radius = Math.min(
        Math.min(rect.width, freeHeight) * 0.34,
        freeHeight / 2 - (activeStarSize * ringScale) / 2 - 10
      );
      const heroScale =
        Math.min(
          freeHeight * 0.44,
          rect.width * 0.3,
          Math.max(activeStarSize * 1.3, (radius - (activeStarSize * ringScale) / 2) * 2 - 12)
        ) / activeStarSize;

      for (let i = 0; i < items.length; i++) {
        const wrap = wrapRefs.current[i];
        if (!wrap) continue;
        const home = positions[i]!;
        let target = { x: home.x, y: home.y, scale: 1 };
        if (index !== null) {
          if (i === index) target = { x: 50, y: centerY, scale: heroScale };
          else {
            const k = ringMembers.indexOf(i);
            if (k >= 0) {
              const angle = -Math.PI / 2 + (k / ringMembers.length) * Math.PI * 2;
              target = {
                x: 50 + ((Math.cos(angle) * radius) / rect.width) * 100,
                y: centerY + ((Math.sin(angle) * radius) / rect.height) * 100,
                scale: ringScale,
              };
            }
          }
        }
        const dx = ((target.x - home.x) / 100) * rect.width;
        const dy = ((target.y - home.y) / 100) * rect.height;
        const to = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${target.scale.toFixed(3)})`;
        const from = getComputedStyle(wrap).transform;
        wrap.style.transform = to;
        if (reducedMotion) continue;
        const flight = wrap.animate(
          [
            { transform: from === "none" ? "translate(0px, 0px) scale(1)" : from },
            { transform: to },
          ],
          {
            duration: GATHER_MS,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          }
        );
        s.flights.push(flight);
        flight.finished
          .then(() => {
            s.flights = s.flights.filter((f) => f !== flight);
          })
          .catch(() => undefined);
      }
    },
    [items, positions, activeStarSize, reducedMotion]
  );

  const gather = React.useCallback(
    (index: number | null) => {
      live.current.lastInput = performance.now();
      setGathered(index);
      flyTo(index);
      if (index !== null) onSelect?.(index, items[index]!);
    },
    [flyTo, onSelect, items]
  );

  React.useEffect(() => {
    if (gathered === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") gather(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gathered, gather]);

  const hero = gathered !== null ? items[gathered] : null;

  return (
    <div
      ref={setRootRef}
      data-slot="constellation-gallery"
      data-state={gathered !== null ? "gathered" : activeTags ? "lit" : "idle"}
      className={cx(
        "relative isolate h-[460px] sm:h-[490px] lg:h-[min(510px,calc(100svh-270px))] w-full overflow-hidden rounded-[28px] border border-white/25 bg-[#4A1C28]/42 backdrop-blur-xl text-[#F8F5EF] shadow-[0_24px_60px_rgba(32,10,16,0.34)]",
        className
      )}
      style={style}
      onPointerMove={() => {
        live.current.lastInput = performance.now();
      }}
      onClick={(event) => {
        if (gathered !== null && event.target === event.currentTarget) gather(null);
      }}
      {...rest}
    >
      {/* Top specular glass highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent"
      />

      {/* Soft ambient rose radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-70"
        style={{
          background:
            "radial-gradient(ellipse at 50% 44%, rgba(242, 213, 220, 0.14), transparent 72%)",
        }}
      />

      <svg
        ref={svgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full text-[#F2D5DC]/65"
      />

      {items.map((item, index) => {
        const p = positions[index]!;
        const isMember = memberSet ? memberSet.has(index) : true;
        const isFocus = focusIndex === index;
        const isHero = gathered === index;
        const hierarchyScale = index % 3 === 0 ? 1.14 : index % 2 === 0 ? 0.94 : 1;
        const nodeSize = Math.round(activeStarSize * hierarchyScale);
        return (
          <div
            key={`${item.src}-${index}`}
            ref={(node) => {
              wrapRefs.current[index] = node;
            }}
            className="absolute"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: nodeSize,
              height: nodeSize,
              marginLeft: -nodeSize / 2,
              marginTop: -nodeSize / 2,
              zIndex: isHero ? 30 : isMember && memberSet ? 20 : 10,
            }}
          >
            <button
              ref={(node) => {
                starRefs.current[index] = node;
              }}
              type="button"
              data-star
              data-index={index}
              data-member={memberSet ? isMember : undefined}
              data-hero={isHero || undefined}
              aria-label={item.title ?? item.alt ?? `Item ${index + 1}`}
              aria-pressed={isHero}
              onPointerEnter={() => {
                live.current.lastInput = performance.now();
                setHovered(index);
              }}
              onPointerLeave={() => setHovered((h) => (h === index ? null : h))}
              onFocus={() => setHovered(index)}
              onBlur={() => setHovered((h) => (h === index ? null : h))}
              onClick={() => {
                if (isHero && onOpenImage) {
                  onOpenImage(index, item);
                } else {
                  gather(isHero ? null : index);
                }
              }}
              className={cx(
                "block size-full overflow-hidden rounded-full border border-white/35 bg-white/10 shadow-[0_10px_24px_rgba(24,8,12,0.35)] transition-[opacity,scale,box-shadow,border-radius] duration-500",
                isHero && onOpenImage ? "cursor-zoom-in" : "cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#873F50]",
                memberSet && !isMember && "opacity-25",
                memberSet &&
                  isMember &&
                  !isHero &&
                  "scale-110 border-white/70 shadow-[0_0_24px_-4px_rgba(248,245,239,0.55)]",
                isFocus && !isHero && "scale-125",
                isHero && "rounded-2xl border-white/80 shadow-[0_20px_44px_rgba(16,6,10,0.5)]"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt ?? item.title ?? ""}
                style={item.media ? getMediaImgStyle(item.media) : undefined}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="size-full object-cover"
              />
            </button>
          </div>
        );
      })}

      {label && gathered === null && (
        <div
          data-label
          className="pointer-events-none absolute left-4 top-4 z-30 rounded-full border border-white/25 bg-[#4A1C28]/65 px-3.5 py-1 font-mono text-[11px] text-[#F8F5EF] backdrop-blur-md"
        >
          ✦ {label}
        </div>
      )}

      {hero && (
        <div
          data-caption
          className="pointer-events-none absolute inset-x-3 bottom-3 z-40 flex justify-center"
        >
          <div className="pointer-events-auto flex max-w-lg flex-col items-center gap-1 rounded-2xl border border-white/30 bg-[#4A1C28]/78 px-5 py-3 text-center backdrop-blur-xl shadow-[0_16px_40px_rgba(16,6,10,0.45)]">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {hero.category && (
                <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#F2D5DC]">
                  {hero.category}
                </span>
              )}
              {hero.title && (
                <p className="font-serif text-lg sm:text-xl text-[#F8F5EF] leading-tight">
                  {hero.title}
                </p>
              )}
            </div>
            {hero.description && (
              <p className="text-xs text-[#F8F5EF]/85 leading-snug">{hero.description}</p>
            )}
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] text-[#F2D5DC]/90">
              <span>{hero.tags.join(" · ")}</span>
              <button
                type="button"
                onClick={() => gather(null)}
                className="rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[#F8F5EF] hover:bg-white/25 transition-colors cursor-pointer"
              >
                Esc / Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ConstellationGallery;
