'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { toOptimizedAsset } from '@/components/film-preview/asset-utils';

interface RecognitionInfiniteSliderSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
}

interface SliderSlide {
  id: string;
  src: string;
  alt: string;
  title: string;
  subtitle: string;
}

function InfiniteSliderRow({
  rowId,
  rowLabel,
  slides,
  direction,
  durationSec,
  prefersReducedMotion,
  activeTapKey,
  onToggleTap,
}: {
  rowId: string;
  rowLabel: string;
  slides: SliderSlide[];
  direction: 'left' | 'right';
  durationSec: number;
  prefersReducedMotion: boolean;
  activeTapKey: string | null;
  onToggleTap: (key: string) => void;
}) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const isRowPaused =
    hoveredKey !== null ||
    (activeTapKey !== null && activeTapKey.startsWith(`${rowId}-`));

  if (slides.length === 0) return null;

  const copies = prefersReducedMotion ? [0] : [0, 1];

  return (
    <div className="relative w-full">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 mb-3">
        <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#F2D5DC]/90">
          {rowLabel}
        </span>
      </div>

      {/* Horizontal viewport with soft side fade; generous bottom padding so captions never clip or jump layout */}
      <div
        className={`relative w-full pb-20 sm:pb-24 pt-7 sm:pt-8 ${
          prefersReducedMotion ? 'overflow-x-auto px-5 sm:px-8' : 'overflow-x-clip'
        }`}
        style={
          prefersReducedMotion
            ? undefined
            : {
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
              }
        }
      >
        <div
          className={`flex w-max items-start ${
            prefersReducedMotion
              ? ''
              : direction === 'left'
                ? 'ri-marquee-left'
                : 'ri-marquee-right'
          }`}
          style={
            prefersReducedMotion
              ? undefined
              : {
                  animationDuration: `${durationSec}s`,
                  animationPlayState: isRowPaused ? 'paused' : 'running',
                }
          }
        >
          {copies.map((copyIdx) => (
            <div
              key={`${rowId}-copy-${copyIdx}`}
              aria-hidden={copyIdx === 1 || undefined}
              className="flex shrink-0 items-start gap-5 sm:gap-7 pr-5 sm:pr-7"
            >
              {slides.map((slide, slideIdx) => {
                const key = `${rowId}-${copyIdx}-${slide.id}-${slideIdx}`;
                const isActive = hoveredKey === key || activeTapKey === key;

                return (
                  <div
                    key={key}
                    data-slider-card
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse') setHoveredKey(key);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === 'mouse') {
                        setHoveredKey((prev) => (prev === key ? null : prev));
                      }
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleTap(key);
                    }}
                    className={`relative shrink-0 w-[250px] sm:w-[320px] lg:w-[370px] select-none transition-transform duration-300 ease-out cursor-pointer ${
                      isActive ? 'z-30 -translate-y-1.5 scale-[1.06]' : 'z-10'
                    }`}
                  >
                    {/* Image Frame — Images Only in Initial State */}
                    <div
                      className={`aspect-[4/3] w-full rounded-2xl overflow-hidden border bg-white/[0.04] p-2 flex items-center justify-center transition-all duration-300 ${
                        isActive
                          ? 'border-[#F2D5DC]/80 shadow-[0_24px_56px_rgba(12,8,10,0.52)] bg-[#293326]/70'
                          : 'border-white/18 shadow-[0_14px_34px_rgba(12,16,12,0.28)]'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slide.src}
                        alt={slide.alt}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="max-w-full max-h-full w-auto h-auto object-contain rounded-xl pointer-events-none"
                      />
                    </div>

                    {/* Caption Revealed Directly Underneath Only When Hovered or Tapped */}
                    {isActive && (
                      <div
                        data-slider-caption
                        className="absolute left-0 right-0 top-full pt-3 text-center px-2 pointer-events-auto"
                      >
                        <p className="font-serif text-base sm:text-lg text-[#F8F5EF] leading-snug">
                          {slide.title}
                        </p>
                        <p className="text-xs text-[#F2D5DC]/95 mt-0.5 leading-snug">
                          {slide.subtitle}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function RecognitionInfiniteSliderSection({
  lang,
  portfolioData,
}: RecognitionInfiniteSliderSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);
  const [activeTapKey, setActiveTapKey] = useState<string | null>(null);

  // Close mobile/tap caption when tapping outside any card
  useEffect(() => {
    if (!activeTapKey) return;
    const onDocPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-slider-card]')) {
        setActiveTapKey(null);
      }
    };
    document.addEventListener('pointerdown', onDocPointerDown);
    return () => document.removeEventListener('pointerdown', onDocPointerDown);
  }, [activeTapKey]);

  const awardSlides: SliderSlide[] = useMemo(() => {
    const raw =
      portfolioData.awards && portfolioData.awards.length > 0
        ? portfolioData.awards
        : DEFAULT_PORTFOLIO_DATA.awards;

    const list: SliderSlide[] = [];
    raw.forEach((award, idx) => {
      const imgs = Array.from(
        new Set(
          [award.certImg, award.eventImg, ...(award.extraImages || [])]
            .filter(Boolean)
            .map(toOptimizedAsset)
        )
      );
      imgs.forEach((src, imgIdx) => {
        list.push({
          id: `${award.id || `award-${idx}`}-${imgIdx}`,
          src,
          alt: `${award.title} — ${award.organizer}`,
          title: award.title,
          subtitle: `${award.organizer} · ${award.year}`,
        });
      });
    });
    return list;
  }, [portfolioData.awards]);

  const orgSlides: SliderSlide[] = useMemo(() => {
    const raw =
      portfolioData.organizations && portfolioData.organizations.length > 0
        ? portfolioData.organizations
        : DEFAULT_PORTFOLIO_DATA.organizations || [];

    const list: SliderSlide[] = [];
    raw.forEach((org, idx) => {
      const imgs = Array.from(
        new Set((org.images || []).filter(Boolean).map(toOptimizedAsset))
      );
      imgs.forEach((src, imgIdx) => {
        list.push({
          id: `${org.id || `org-${idx}`}-${imgIdx}`,
          src,
          alt: `${org.role} — ${org.institution}`,
          title: org.role,
          subtitle: `${org.institution} · ${org.period}`,
        });
      });
    });
    return list;
  }, [portfolioData.organizations]);

  const handleToggleTap = (key: string) => {
    setActiveTapKey((prev) => (prev === key ? null : key));
  };

  return (
    <section
      ref={sectionRef}
      id="fp-recognition"
      className="relative w-full bg-transparent text-[#F8F5EF] py-16 sm:py-24 overflow-x-clip"
    >
      <style>{`
        @keyframes riMarqueeLeft {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes riMarqueeRight {
          0% { transform: translate3d(-50%, 0, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        .ri-marquee-left {
          animation: riMarqueeLeft linear infinite;
          will-change: transform;
        }
        .ri-marquee-right {
          animation: riMarqueeRight linear infinite;
          will-change: transform;
        }
      `}</style>

      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 mb-10 sm:mb-12">
        <span className="inline-block font-mono text-[11px] uppercase tracking-[0.24em] text-[#F2D5DC]/90 mb-2.5">
          {lang === 'id' ? 'ARSIP DOKUMENTASI' : 'EDITORIAL ARCHIVE'}
        </span>
        <h2 className="font-serif text-3xl sm:text-5xl text-[#F8F5EF] leading-[1.08]">
          Recognition &amp;{' '}
          <span className="editorial-italic text-[#F2D5DC]">Leadership</span>
        </h2>
      </div>

      <div className="flex flex-col gap-2">
        {/* Top Row: Awards & Achievements */}
        <InfiniteSliderRow
          rowId="awards"
          rowLabel="Awards & Achievements"
          slides={awardSlides}
          direction="left"
          durationSec={64}
          prefersReducedMotion={prefersReducedMotion}
          activeTapKey={activeTapKey}
          onToggleTap={handleToggleTap}
        />

        {/* Bottom Row: Organizational Experience */}
        <InfiniteSliderRow
          rowId="orgs"
          rowLabel="Organizational Experience"
          slides={orgSlides}
          direction="right"
          durationSec={68}
          prefersReducedMotion={prefersReducedMotion}
          activeTapKey={activeTapKey}
          onToggleTap={handleToggleTap}
        />
      </div>
    </section>
  );
}
