'use client';

import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import type { PortfolioData } from '@/lib/portfolio-store';
import { getMediaImgStyle, resolveMediaSlot } from '@/lib/media-utils';
import { Language } from '@/lib/translations';

interface EditorialParallaxTransitionProps {
  lang: Language;
  portfolioData?: PortfolioData;
}

const ARCHIVAL_PHOTOS = [
  {
    src: '/images/optimized/work-digivla-main.webp',
    alt: 'Software engineering & systems documentation',
  },
  {
    src: '/images/optimized/work-manikarumi-main.webp',
    alt: 'Event partnerships & leadership',
  },
  {
    src: '/images/optimized/proj-sales-main.webp',
    alt: 'Business data & analytics modeling',
  },
  {
    src: '/images/optimized/work-yarnup-1.webp',
    alt: 'Handmade brand & creative direction',
  },
];

export default function EditorialParallaxTransition({
  lang,
  portfolioData,
}: EditorialParallaxTransitionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const transitionData = portfolioData?.editorialTransition;
  const photos = [0, 1, 2, 3].map((idx) => {
    const custom = transitionData?.photos?.[idx];
    const fallback = ARCHIVAL_PHOTOS[idx];
    return resolveMediaSlot(custom?.media || custom?.src || fallback.src, {
      alt: custom?.alt || fallback.alt,
      fit: 'cover',
    });
  });
  const kickerText = transitionData?.kicker || 'CHAPTER 02 — WHERE CURIOSITY TOOK ME';
  const customTitle = transitionData?.title?.[lang];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Restrained desktop editorial parallax: layers move at subtly different speeds & shift aside
  const leftPrimaryY = useTransform(scrollYProgress, [0, 1], [44, -44]);
  const leftPrimaryX = useTransform(scrollYProgress, [0, 1], [16, -26]);
  const leftSecondaryY = useTransform(scrollYProgress, [0, 1], [20, -28]);
  const leftSecondaryX = useTransform(scrollYProgress, [0, 1], [10, -18]);

  const rightPrimaryY = useTransform(scrollYProgress, [0, 1], [54, -38]);
  const rightPrimaryX = useTransform(scrollYProgress, [0, 1], [-16, 26]);
  const rightSecondaryY = useTransform(scrollYProgress, [0, 1], [14, -34]);
  const rightSecondaryX = useTransform(scrollYProgress, [0, 1], [-10, 18]);

  const photoOpacity = useTransform(scrollYProgress, [0.05, 0.3, 0.78, 0.98], [0, 1, 1, 0.35]);
  const titleOpacity = useTransform(scrollYProgress, [0.16, 0.38, 0.78, 0.96], [0, 1, 1, 0.5]);
  const titleY = useTransform(scrollYProgress, [0.16, 0.42, 0.96], [22, 0, -10]);

  // Mobile restrained offset
  const mobileY = useTransform(scrollYProgress, [0, 1], [18, -18]);

  return (
    <section
      ref={sectionRef}
      id="fp-editorial-transition"
      aria-label="Chapter 02 transition"
      className="relative w-full bg-transparent text-[#F8F5EF] py-16 sm:py-24 lg:py-28 pb-24 lg:pb-32 overflow-x-clip"
    >
      <div className="relative max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Desktop & Tablet Layered Archival Composition */}
        <div className="hidden md:grid grid-cols-12 items-center gap-6 min-h-[380px] lg:min-h-[440px]">
          {/* Left Archival Layers */}
          <div className="col-span-4 relative h-[340px] lg:h-[400px]">
            <motion.figure
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: leftPrimaryX, y: leftPrimaryY, opacity: photoOpacity }
              }
              className="absolute left-0 top-2 w-[68%] aspect-[4/3] rounded-xl overflow-hidden border border-white/20 bg-[#293326]/40 shadow-[0_22px_50px_rgba(12,16,12,0.34)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photos[0].url}
                alt={photos[0].alt || ARCHIVAL_PHOTOS[0].alt}
                style={getMediaImgStyle(photos[0])}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </motion.figure>

            <motion.figure
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: leftSecondaryX, y: leftSecondaryY, opacity: photoOpacity }
              }
              className="absolute right-0 bottom-2 w-[56%] aspect-[4/3] rounded-xl overflow-hidden border border-white/20 bg-[#293326]/40 shadow-[0_18px_42px_rgba(12,16,12,0.30)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photos[2].url}
                alt={photos[2].alt || ARCHIVAL_PHOTOS[2].alt}
                style={getMediaImgStyle(photos[2])}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </motion.figure>
          </div>

          {/* Center Chapter Title — Clear Negative Space */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { opacity: titleOpacity, y: titleY }
            }
            className="col-span-4 text-center px-2 z-10"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#F2D5DC] mb-3">
              {kickerText}
            </p>
            <h2 className="font-serif text-3xl lg:text-5xl text-[#F8F5EF] leading-[1.1]">
              {customTitle ? (
                customTitle
              ) : lang === 'id' ? (
                <>
                  Dari Diri Menuju{' '}
                  <span className="editorial-italic text-[#F2D5DC]">Perjalanan</span>
                </>
              ) : (
                <>
                  From Me to{' '}
                  <span className="editorial-italic text-[#F2D5DC]">My Journey</span>
                </>
              )}
            </h2>
            <div className="mx-auto mt-5 h-px w-14 bg-white/30" />
          </motion.div>

          {/* Right Archival Layers */}
          <div className="col-span-4 relative h-[340px] lg:h-[400px]">
            <motion.figure
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: rightSecondaryX, y: rightSecondaryY, opacity: photoOpacity }
              }
              className="absolute left-0 top-4 w-[58%] aspect-[4/3] rounded-xl overflow-hidden border border-white/20 bg-[#293326]/40 shadow-[0_18px_42px_rgba(12,16,12,0.30)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photos[1].url}
                alt={photos[1].alt || ARCHIVAL_PHOTOS[1].alt}
                style={getMediaImgStyle(photos[1])}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </motion.figure>

            <motion.figure
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: rightPrimaryX, y: rightPrimaryY, opacity: photoOpacity }
              }
              className="absolute right-0 bottom-0 w-[66%] aspect-[4/3] rounded-xl overflow-hidden border border-white/20 bg-[#293326]/40 shadow-[0_22px_50px_rgba(12,16,12,0.34)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photos[3].url}
                alt={photos[3].alt || ARCHIVAL_PHOTOS[3].alt}
                style={getMediaImgStyle(photos[3])}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </motion.figure>
          </div>
        </div>

        {/* Mobile Adaptation: 2 clean, non-overlapping layers + readable chapter title */}
        <div className="md:hidden flex flex-col items-center gap-6">
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: mobileY, opacity: photoOpacity }
            }
            className="grid grid-cols-2 gap-3 w-full max-w-sm"
          >
            <figure className="aspect-[4/3] rounded-xl overflow-hidden border border-white/20 bg-[#293326]/40 shadow-[0_14px_30px_rgba(12,16,12,0.30)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photos[0].url}
                alt={photos[0].alt || ARCHIVAL_PHOTOS[0].alt}
                style={getMediaImgStyle(photos[0])}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </figure>
            <figure className="aspect-[4/3] rounded-xl overflow-hidden border border-white/20 bg-[#293326]/40 shadow-[0_14px_30px_rgba(12,16,12,0.30)] translate-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photos[1].url}
                alt={photos[1].alt || ARCHIVAL_PHOTOS[1].alt}
                style={getMediaImgStyle(photos[1])}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </figure>
          </motion.div>

          <motion.div
            style={prefersReducedMotion ? undefined : { opacity: titleOpacity }}
            className="text-center px-2 pt-2"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F2D5DC] mb-2">
              {kickerText}
            </p>
            <h2 className="font-serif text-3xl text-[#F8F5EF] leading-tight">
              {customTitle ? (
                customTitle
              ) : lang === 'id' ? (
                <>
                  Dari Diri Menuju{' '}
                  <span className="editorial-italic text-[#F2D5DC]">Perjalanan</span>
                </>
              ) : (
                <>
                  From Me to{' '}
                  <span className="editorial-italic text-[#F2D5DC]">My Journey</span>
                </>
              )}
            </h2>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
