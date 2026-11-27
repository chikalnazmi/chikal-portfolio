'use client';

import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Language } from '@/lib/translations';

interface CinematicParallaxTransitionProps {
  lang: Language;
}

const MEMORY_FRAGMENTS = [
  {
    src: '/5.webp',
    alt: 'Crochet & YarnUp! creative craft',
  },
  {
    src: '/3.webp',
    alt: 'Travel & nature exploration',
  },
  {
    src: '/17.webp',
    alt: 'Public speaking & presentation',
  },
  {
    src: '/2.webp',
    alt: 'Writing & personal storytelling',
  },
];

export default function CinematicParallaxTransition({
  lang,
}: CinematicParallaxTransitionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Gather inward toward unified center while slowly receding (scale & opacity)
  const topLeftX = useTransform(scrollYProgress, [0.1, 0.85], [-28, 28]);
  const topLeftY = useTransform(scrollYProgress, [0.1, 0.85], [-16, 22]);
  const topRightX = useTransform(scrollYProgress, [0.1, 0.85], [28, -28]);
  const topRightY = useTransform(scrollYProgress, [0.1, 0.85], [-16, 22]);
  const bottomLeftX = useTransform(scrollYProgress, [0.1, 0.85], [-24, 24]);
  const bottomLeftY = useTransform(scrollYProgress, [0.1, 0.85], [16, -20]);
  const bottomRightX = useTransform(scrollYProgress, [0.1, 0.85], [24, -24]);
  const bottomRightY = useTransform(scrollYProgress, [0.1, 0.85], [16, -20]);

  const fragmentScale = useTransform(scrollYProgress, [0.15, 0.85], [1, 0.72]);
  const fragmentOpacity = useTransform(scrollYProgress, [0.05, 0.3, 0.65, 0.92], [0, 0.88, 0.62, 0.12]);

  const sentenceOpacity = useTransform(scrollYProgress, [0.18, 0.42, 0.8, 0.98], [0, 1, 1, 0.35]);
  const sentenceY = useTransform(scrollYProgress, [0.18, 0.45, 0.95], [18, 0, -8]);

  // Mobile subtle scale & fade
  const mobileScale = useTransform(scrollYProgress, [0.15, 0.85], [1, 0.84]);
  const mobileOpacity = useTransform(scrollYProgress, [0.05, 0.3, 0.88], [0, 0.85, 0.2]);

  return (
    <section
      ref={sectionRef}
      id="fp-cinematic-transition"
      aria-label="The Story Continues transition"
      className="relative w-full bg-transparent text-[#F8F5EF] py-20 sm:py-28 lg:py-36 overflow-x-clip"
    >
      <div className="relative max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Desktop & Tablet Depth Fragments Gathering & Receding */}
        <div className="hidden md:flex relative min-h-[380px] lg:min-h-[430px] items-center justify-center">
          <motion.figure
            style={
              prefersReducedMotion
                ? undefined
                : { x: topLeftX, y: topLeftY, scale: fragmentScale, opacity: fragmentOpacity }
            }
            className="absolute left-[4%] lg:left-[7%] top-[4%] w-[180px] lg:w-[215px] aspect-[4/3] rounded-xl overflow-hidden border border-white/18 shadow-[0_20px_48px_rgba(12,10,12,0.34)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={MEMORY_FRAGMENTS[0].src}
              alt={MEMORY_FRAGMENTS[0].alt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </motion.figure>

          <motion.figure
            style={
              prefersReducedMotion
                ? undefined
                : { x: topRightX, y: topRightY, scale: fragmentScale, opacity: fragmentOpacity }
            }
            className="absolute right-[4%] lg:right-[7%] top-[6%] w-[170px] lg:w-[205px] aspect-[4/3] rounded-xl overflow-hidden border border-white/18 shadow-[0_20px_48px_rgba(12,10,12,0.34)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={MEMORY_FRAGMENTS[1].src}
              alt={MEMORY_FRAGMENTS[1].alt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </motion.figure>

          <motion.figure
            style={
              prefersReducedMotion
                ? undefined
                : { x: bottomLeftX, y: bottomLeftY, scale: fragmentScale, opacity: fragmentOpacity }
            }
            className="absolute left-[8%] lg:left-[12%] bottom-[4%] w-[165px] lg:w-[195px] aspect-[4/3] rounded-xl overflow-hidden border border-white/18 shadow-[0_18px_42px_rgba(12,10,12,0.30)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={MEMORY_FRAGMENTS[2].src}
              alt={MEMORY_FRAGMENTS[2].alt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </motion.figure>

          <motion.figure
            style={
              prefersReducedMotion
                ? undefined
                : { x: bottomRightX, y: bottomRightY, scale: fragmentScale, opacity: fragmentOpacity }
            }
            className="absolute right-[8%] lg:right-[12%] bottom-[6%] w-[175px] lg:w-[205px] aspect-[4/3] rounded-xl overflow-hidden border border-white/18 shadow-[0_18px_42px_rgba(12,10,12,0.30)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={MEMORY_FRAGMENTS[3].src}
              alt={MEMORY_FRAGMENTS[3].alt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </motion.figure>

          {/* Generous Negative Space for Closing Documentary Sentence */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { opacity: sentenceOpacity, y: sentenceY }
            }
            className="relative z-10 max-w-xl mx-auto text-center px-6"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#F2D5DC] mb-3.5">
              {lang === 'id' ? 'KISAH YANG TERUS BERLANJUT' : 'THE STORY CONTINUES'}
            </p>
            <p className="font-serif text-3xl lg:text-[2.65rem] text-[#F8F5EF] leading-[1.22]">
              Every story has a beginning,{' '}
              <span className="editorial-italic text-[#F2D5DC]">
                but this one is still unfolding.
              </span>
            </p>
          </motion.div>
        </div>

        {/* Mobile Adaptation: 2 subtle scaling/fading fragments + readable closing sentence */}
        <div className="md:hidden flex flex-col items-center gap-7">
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { scale: mobileScale, opacity: mobileOpacity }
            }
            className="grid grid-cols-2 gap-3 w-full max-w-xs"
          >
            <figure className="aspect-[4/3] rounded-xl overflow-hidden border border-white/18 shadow-[0_14px_30px_rgba(12,10,12,0.30)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={MEMORY_FRAGMENTS[0].src}
                alt={MEMORY_FRAGMENTS[0].alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </figure>
            <figure className="aspect-[4/3] rounded-xl overflow-hidden border border-white/18 shadow-[0_14px_30px_rgba(12,10,12,0.30)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={MEMORY_FRAGMENTS[1].src}
                alt={MEMORY_FRAGMENTS[1].alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </figure>
          </motion.div>

          <motion.div
            style={prefersReducedMotion ? undefined : { opacity: sentenceOpacity }}
            className="text-center max-w-md px-2"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#F2D5DC] mb-2.5">
              {lang === 'id' ? 'KISAH YANG TERUS BERLANJUT' : 'THE STORY CONTINUES'}
            </p>
            <p className="font-serif text-2xl sm:text-3xl text-[#F8F5EF] leading-snug">
              Every story has a beginning,{' '}
              <span className="editorial-italic text-[#F2D5DC]">
                but this one is still unfolding.
              </span>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
