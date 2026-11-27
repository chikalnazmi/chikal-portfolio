'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { toOptimizedAsset } from '@/components/film-preview/asset-utils';
import type { OpenImageViewerFn } from '@/components/film-preview/GlobalImageViewer';
import {
  HorizontalTimeline,
  type TimelineEntry,
} from '@/components/ui/horizontal-timeline';

interface WorkExperienceSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
  onOpenImageViewer?: OpenImageViewerFn;
}

export default function WorkExperienceSection({
  lang,
  portfolioData,
  onOpenImageViewer,
}: WorkExperienceSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const experiences = useMemo(
    () =>
      portfolioData.experiences && portfolioData.experiences.length > 0
        ? portfolioData.experiences
        : DEFAULT_PORTFOLIO_DATA.experiences || [],
    [portfolioData.experiences]
  );

  const timelineItems: TimelineEntry[] = useMemo(() => {
    const digivla = experiences.find((e) => e.id === 'digivla-intern');
    const manikarumi = experiences.find((e) => e.id === 'manikarumi-pr');
    const yarnup = experiences.find((e) => e.id === 'yarnup-brand');

    const ordered = [digivla, manikarumi, yarnup].filter(Boolean);
    const remaining = experiences.filter(
      (e) => e.id !== 'digivla-intern' && e.id !== 'manikarumi-pr' && e.id !== 'yarnup-brand'
    );
    const list = [...ordered, ...remaining];

    return list.map((exp) => ({
      id: exp!.id,
      period: exp!.period,
      role:
        exp!.id === 'digivla-intern'
          ? 'Software Engineer Intern'
          : exp!.id === 'manikarumi-pr'
            ? 'Project Manager / PR Lead'
            : exp!.id === 'yarnup-brand'
              ? 'Founder'
              : exp!.title,
      organization:
        exp!.id === 'digivla-intern'
          ? 'PT Digivla Indonesia'
          : exp!.id === 'manikarumi-pr'
            ? 'Manikarumi.id'
            : exp!.id === 'yarnup-brand'
              ? 'YarnUp!'
              : exp!.category || exp!.tag,
      summary: exp!.summary,
      image: toOptimizedAsset(exp!.image) || '/9.webp',
      imageAlt: exp!.title,
    }));
  }, [experiences]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) return;
    const count = timelineItems.length;
    if (count <= 1) return;
    const nextIdx = Math.min(count - 1, Math.max(0, Math.floor(latest * count)));
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  const handleManualIndexChange = useCallback((idx: number) => {
    setActiveIndex(idx);
  }, []);

  return (
    <section
      id="sr-exp"
      ref={trackRef}
      className="relative w-full bg-transparent text-[#F8F5EF] py-16 sm:py-24 lg:py-0 lg:h-[220vh] overflow-x-clip"
    >
      <div className="lg:sticky lg:top-0 lg:min-h-[100svh] lg:flex lg:items-start lg:pt-8 lg:pb-10">
        <div className="w-full max-w-[1260px] mx-auto px-5 sm:px-8 lg:px-12">
          {/* Top-Centered Main Section Heading */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.55 }}
            className="text-center max-w-2xl mx-auto mb-5 sm:mb-7"
          >
            <h2 className="font-serif text-3xl sm:text-5xl text-[#F8F5EF] leading-[1.06]">
              {lang === 'id' ? (
                <>
                  Pengalaman <span className="editorial-italic text-[#F2D5DC]">Profesional</span>
                </>
              ) : (
                <>
                  Work <span className="editorial-italic text-[#F2D5DC]">Experience</span>
                </>
              )}
            </h2>
          </motion.div>

          <HorizontalTimeline
            items={timelineItems}
            activeIndex={activeIndex}
            onIndexChange={handleManualIndexChange}
            onImageClick={
              onOpenImageViewer
                ? (item) => onOpenImageViewer(`${item.role} — ${item.organization}`, [item.image])
                : undefined
            }
          />
        </div>
      </div>
    </section>
  );
}
