'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language, TranslationDictionary } from '@/lib/translations';
import { OpenModalFn, editorialFadeUp, editorialStagger, editorialCardItem } from './types';

interface ExperienceSectionProps {
  lang: Language;
  t: TranslationDictionary;
  portfolioData: PortfolioData;
  onOpenModal: OpenModalFn;
}

export default function ExperienceSection({
  lang,
  t,
  portfolioData,
  onOpenModal,
}: ExperienceSectionProps) {
  const [viewMode, setViewMode] = useState<'compact' | 'collage'>('compact');
  const [expPhotoIndex, setExpPhotoIndex] = useState<Record<string, number>>({});

  const experiencesList =
    portfolioData.experiences && portfolioData.experiences.length > 0
      ? portfolioData.experiences
      : DEFAULT_PORTFOLIO_DATA.experiences || [];

  return (
    <section
      id="experience"
      className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-t border-ivory-border scroll-mt-24"
    >
      {/* Header + View Switcher */}
      <motion.div
        variants={editorialFadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10"
      >
        <div>
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.22em] text-burgundy mb-2">
            {t.experience.kicker}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-ink leading-tight">
            {t.experience.titleMain}{' '}
            <span className="editorial-italic text-burgundy">{t.experience.titleItalic}</span>
          </h2>
          <p className="text-sm sm:text-base text-ink-muted max-w-2xl mt-2 leading-relaxed">
            {t.experience.subtitle}
          </p>
        </div>

        <div className="inline-flex items-center bg-ivory-soft border border-ivory-border rounded-full p-1 self-start md:self-auto shrink-0">
          <button
            onClick={() => setViewMode('compact')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'compact' ? 'bg-ink text-ivory shadow-2xs' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {lang === 'id' ? 'Ringkas' : 'Compact'}
          </button>
          <button
            onClick={() => setViewMode('collage')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'collage' ? 'bg-ink text-ivory shadow-2xs' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {lang === 'id' ? 'Galeri' : 'Gallery'}
          </button>
        </div>
      </motion.div>

      {/* Experience Cards Grid */}
      <motion.div
        variants={editorialStagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-40px' }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {experiencesList.map((exp, idx) => {
          const allImgs = Array.from(
            new Set([exp.image, ...(exp.extraImages || [])].filter(Boolean))
          );
          const activeImgIdx = expPhotoIndex[exp.id] ?? 0;
          const currentImg = allImgs[activeImgIdx] || exp.image || '/3.png';

          return (
            <motion.article
              key={exp.id || idx}
              variants={editorialCardItem}
              whileHover={{ y: -4 }}
              className="group bg-ivory-soft border border-ivory-border hover:border-burgundy/40 rounded-3xl overflow-hidden shadow-2xs hover:shadow-[0_20px_45px_-18px_rgba(110,30,48,0.18)] transition-all flex flex-col justify-between"
            >
              {/* Visual Header */}
              {viewMode === 'collage' && (
                <div className="relative h-56 sm:h-64 w-full bg-ivory-warm overflow-hidden border-b border-ivory-border">
                  <img
                    src={currentImg}
                    alt={exp.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {allImgs.length > 1 && (
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 bg-ink/75 backdrop-blur-sm px-2.5 py-1 rounded-full">
                        {allImgs.map((_, pIdx) => (
                          <button
                            key={pIdx}
                            onClick={() =>
                              setExpPhotoIndex((prev) => ({ ...prev, [exp.id]: pIdx }))
                            }
                            aria-label={`Foto ${pIdx + 1}`}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              pIdx === activeImgIdx ? 'w-5 bg-ivory' : 'w-1.5 bg-ivory/50'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                <div>
                  {/* Meta Top Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-sage-bg border border-sage-border text-[10px] font-bold uppercase tracking-wider text-sage-deep">
                      {exp.tag}
                    </span>
                    <span className="text-xs font-mono font-medium text-ink-muted">
                      {exp.period}
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl sm:text-[26px] text-ink leading-snug mb-2 group-hover:text-burgundy transition-colors">
                    {exp.title}
                  </h3>

                  <p className="text-sm text-ink-muted leading-relaxed mb-5">
                    {exp.summary}
                  </p>

                  {/* Key Results */}
                  {exp.results && exp.results.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {exp.results.map((res, rIdx) => (
                        <span
                          key={rIdx}
                          className="px-2.5 py-1 rounded-lg bg-white border border-ivory-border text-[11px] font-semibold text-ink"
                        >
                          ✦ {res}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="pt-4 border-t border-ivory-border flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() =>
                      onOpenModal(
                        exp.title,
                        exp.category || exp.tag,
                        exp.summary,
                        allImgs,
                        exp.link,
                        exp.linkLabel,
                        undefined,
                        undefined,
                        exp.newsLink,
                        exp.newsLinkLabel,
                        exp.newsPublisher,
                        exp.newsThumbnail
                      )
                    }
                    className="px-4 py-2 rounded-full bg-ink hover:bg-burgundy text-ivory text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>{t.experience.docGalleryBtn}</span>
                    <span>↗</span>
                  </button>

                  {exp.link && (
                    <a
                      href={exp.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-burgundy hover:text-burgundy-dark transition-colors"
                    >
                      {exp.linkLabel || 'Visit ↗'}
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          );
        })}
      </motion.div>
    </section>
  );
}
