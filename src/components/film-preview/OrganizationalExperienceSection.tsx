'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { toOptimizedAsset } from '@/components/film-preview/asset-utils';
import {
  JournalSpreadCarousel,
  type JournalPrint,
  type JournalSpread,
} from '@/components/ui/journal-spread-carousel';

interface OrganizationalExperienceSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
}

function getPrintFit(src: string): 'contain' | 'cover' {
  return /(?:cert|feed|story|desk)/i.test(src) ? 'contain' : 'cover';
}

function buildSpreadPrints(
  photos: string[],
  title: string,
  mediaSlots?: Array<{ fit?: 'cover' | 'contain'; alt?: string }>
): JournalPrint[] {
  const safe = photos.length > 0 ? photos : ['/11.webp'];
  const p0 = safe[0];
  const p1 = safe[1] ?? safe[0];
  const p2 = safe[2] ?? safe[0];
  const fit0 = mediaSlots?.[0]?.fit || getPrintFit(p0);
  const fit1 = mediaSlots?.[1]?.fit || getPrintFit(p1);
  const fit2 = mediaSlots?.[2]?.fit || getPrintFit(p2);

  if (safe.length === 1) {
    return [
      { x: 0.04, y: 0.08, w: 0.42, aspect: 4 / 3, rot: -1, photo: p0, alt: mediaSlots?.[0]?.alt || `${title} 1`, fit: fit0 },
    ];
  }

  if (safe.length === 2) {
    return [
      { x: 0.045, y: 0.07, w: 0.4, aspect: 4 / 3, rot: -1.5, photo: p0, alt: mediaSlots?.[0]?.alt || `${title} 1`, fit: fit0 },
      { x: 0.06, y: 0.51, w: 0.37, aspect: 16 / 10, rot: 1.2, photo: p1, alt: mediaSlots?.[1]?.alt || `${title} 2`, fit: fit1 },
    ];
  }

  return [
    // Left page: main wide documentation photo + secondary photo underneath
    { x: 0.04, y: 0.065, w: 0.41, aspect: 4 / 3, rot: -1.2, photo: p0, alt: mediaSlots?.[0]?.alt || `${title} 1`, fit: fit0 },
    { x: 0.055, y: 0.54, w: 0.38, aspect: 16 / 10, rot: 1.4, photo: p1, alt: mediaSlots?.[1]?.alt || `${title} 2`, fit: fit1 },
    // Right page upper area: 3rd documentation photo above the printed editorial notes
    { x: 0.54, y: 0.065, w: 0.4, aspect: 16 / 10, rot: 1.1, photo: p2, alt: mediaSlots?.[2]?.alt || `${title} 3`, fit: fit2 },
  ];
}

export default function OrganizationalExperienceSection({
  lang,
  portfolioData,
}: OrganizationalExperienceSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const organizations = useMemo(
    () =>
      portfolioData.organizations && portfolioData.organizations.length > 0
        ? portfolioData.organizations
        : DEFAULT_PORTFOLIO_DATA.organizations || [],
    [portfolioData.organizations]
  );

  const orgSpreads: JournalSpread[] = useMemo(
    () =>
      [...organizations]
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
        .map((org, idx) => {
          const photos = Array.from(
            new Set((org.images || []).filter(Boolean).map(toOptimizedAsset))
          );

          return {
            id: org.id || `org-${idx}`,
            title: org.institution,
            meta: `${org.role} · ${org.period}`,
            image: photos[0] || '/11.webp',
            prints: buildSpreadPrints(photos, `${org.role} — ${org.institution}`, org.mediaSlots),
            notes: [],
            editorialBlock: {
              title: org.role,
              subtitle: org.institution,
            },
          };
        }),
    [organizations]
  );

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) return;
    const count = orgSpreads.length;
    if (count <= 1) return;
    const nextIdx = Math.min(count - 1, Math.max(0, Math.floor(latest * count)));
    setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  const handleManualIndexChange = useCallback((idx: number) => {
    setActiveIdx(idx);
  }, []);

  if (orgSpreads.length === 0) return null;

  return (
    <section
      id="fp-organizations"
      ref={trackRef}
      className="relative w-full bg-transparent text-[#F8F5EF] py-14 sm:py-20 lg:py-0 lg:h-[240vh] overflow-x-clip"
    >
      <div className="lg:sticky lg:top-0 lg:min-h-[100svh] lg:flex lg:items-center lg:py-10">
        <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-8 lg:px-10">
          {/* Top-Centered Main Section Heading */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.55 }}
            className="text-center max-w-2xl mx-auto mb-6 sm:mb-8"
          >
            <h2 className="font-serif text-3xl sm:text-5xl text-[#F8F5EF] leading-[1.06]">
              {lang === 'id' ? (
                <>
                  Pengalaman <span className="editorial-italic text-[#F2D5DC]">Organisasi</span>
                </>
              ) : (
                <>
                  Organizational <span className="editorial-italic text-[#F2D5DC]">Experience</span>
                </>
              )}
            </h2>
          </motion.div>

          {/* Original 21st.dev Journal Spread Carousel synced with vertical scroll */}
          <JournalSpreadCarousel
            spreads={orgSpreads}
            externalIndex={activeIdx}
            onIndexChange={handleManualIndexChange}
            ariaLabel={
              lang === 'id'
                ? 'Jurnal Pengalaman Organisasi'
                : 'Organizational Experience Journal'
            }
          />
        </div>
      </div>
    </section>
  );
}
