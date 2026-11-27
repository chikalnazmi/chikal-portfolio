'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { toOptimizedAsset } from '@/components/film-preview/asset-utils';

interface RecognitionLeadershipSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
}

type RecognitionTab = 'awards' | 'organizations';

export default function RecognitionLeadershipSection({
  lang,
  portfolioData,
}: RecognitionLeadershipSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeTab, setActiveTab] = useState<RecognitionTab>('awards');

  const awards = useMemo(() => {
    const raw =
      portfolioData.awards && portfolioData.awards.length > 0
        ? portfolioData.awards
        : DEFAULT_PORTFOLIO_DATA.awards;

    return raw.map((award, idx) => {
      const photos = Array.from(
        new Set(
          [award.certImg, award.eventImg, ...(award.extraImages || [])]
            .filter(Boolean)
            .map(toOptimizedAsset)
        )
      );
      return {
        key: award.id || `award-${idx}`,
        title: award.title,
        subtitle: `${award.organizer} · ${award.year}`,
        photos,
      };
    });
  }, [portfolioData.awards]);

  const organizations = useMemo(() => {
    const raw =
      portfolioData.organizations && portfolioData.organizations.length > 0
        ? portfolioData.organizations
        : DEFAULT_PORTFOLIO_DATA.organizations || [];

    return raw.map((org, idx) => {
      const photos = Array.from(
        new Set((org.images || []).filter(Boolean).map(toOptimizedAsset))
      );
      return {
        key: org.id || `org-${idx}`,
        title: org.role,
        subtitle: `${org.institution} · ${org.period}`,
        photos,
      };
    });
  }, [portfolioData.organizations]);

  const currentItems = activeTab === 'awards' ? awards : organizations;

  return (
    <section
      id="fp-recognition"
      className="w-full bg-transparent text-[#F8F5EF] py-16 sm:py-24 overflow-x-clip"
    >
      <div className="max-w-[1260px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Header + Two Category Buttons */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <span className="inline-block text-[11px] font-mono uppercase tracking-[0.22em] text-[#F2D5DC]/90 mb-2.5">
              {lang === 'id' ? 'PENGHARGAAN & KEPEMIMPINAN' : 'ARCHIVE · RECOGNITION'}
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#F8F5EF] leading-[1.08]">
              Recognition &amp;{' '}
              <span className="editorial-italic text-[#F2D5DC]">Leadership</span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Recognition categories"
            className="inline-flex flex-wrap items-center gap-2.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'awards'}
              onClick={() => setActiveTab('awards')}
              className={`px-4 py-2 rounded-full border text-xs font-semibold transition-all duration-250 cursor-pointer ${
                activeTab === 'awards'
                  ? 'bg-[#873F50] border-white/75 text-[#F8F5EF] shadow-[0_8px_24px_rgba(12,10,12,0.35)]'
                  : 'bg-white/10 border-white/20 text-[#F8F5EF]/80 hover:bg-white/16 hover:border-white/40'
              }`}
            >
              Awards &amp; Achievements
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'organizations'}
              onClick={() => setActiveTab('organizations')}
              className={`px-4 py-2 rounded-full border text-xs font-semibold transition-all duration-250 cursor-pointer ${
                activeTab === 'organizations'
                  ? 'bg-[#873F50] border-white/75 text-[#F8F5EF] shadow-[0_8px_24px_rgba(12,10,12,0.35)]'
                  : 'bg-white/10 border-white/20 text-[#F8F5EF]/80 hover:bg-white/16 hover:border-white/40'
              }`}
            >
              Organizations
            </button>
          </div>
        </div>

        {/* Minimalist Editorial Photo Archive Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10"
          >
            {currentItems.map((group, idx) => {
              const photoCols =
                group.photos.length <= 1
                  ? 'grid-cols-1'
                  : group.photos.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-3';

              return (
                <motion.article
                  key={group.key}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.36,
                    delay: prefersReducedMotion ? 0 : Math.min(idx * 0.04, 0.2),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex flex-col"
                >
                  {/* Grouped Documentation Photos (no cropping, subtle hover scale) */}
                  <div className={`grid ${photoCols} gap-2.5 mb-3.5`}>
                    {group.photos.map((src, pIdx) => (
                      <div
                        key={`${group.key}-img-${pIdx}`}
                        className="group aspect-[4/3] w-full rounded-xl overflow-hidden border border-white/18 bg-white/[0.04] flex items-center justify-center p-1.5"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`${group.title} — ${pIdx + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Understated Visible Caption Only */}
                  <h3 className="font-serif text-lg sm:text-xl text-[#F8F5EF] leading-snug">
                    {group.title}
                  </h3>
                  <p className="text-xs text-[#F2D5DC]/90 mt-1">
                    {group.subtitle}
                  </p>
                </motion.article>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
