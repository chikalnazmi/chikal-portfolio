'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language, TranslationDictionary } from '@/lib/translations';
import { OpenModalFn, editorialFadeUp, editorialStagger, editorialCardItem } from './types';

interface CapabilitySectionProps {
  lang: Language;
  t: TranslationDictionary;
  portfolioData: PortfolioData;
  onOpenModal: OpenModalFn;
}

export default function CapabilitySection({
  lang,
  t,
  portfolioData,
  onOpenModal,
}: CapabilitySectionProps) {
  const [activeSkillCategory, setActiveSkillCategory] = useState<string>('all');

  const academicData = portfolioData.academic || DEFAULT_PORTFOLIO_DATA.academic!;
  const skillsData =
    portfolioData.skills && portfolioData.skills.length > 0
      ? portfolioData.skills
      : DEFAULT_PORTFOLIO_DATA.skills || [];

  const filteredSkills =
    activeSkillCategory === 'all'
      ? skillsData
      : skillsData.filter((cat) => cat.id === activeSkillCategory);

  const filterTabs = [
    { id: 'all', label: t.academy.tabs.all },
    { id: 'tech', label: lang === 'id' ? 'Sistem & Teknologi' : 'Systems & Tech' },
    { id: 'business', label: lang === 'id' ? 'Bisnis & Operasi' : 'Business & Ops' },
    { id: 'creative', label: lang === 'id' ? 'Konten & Media' : 'Creative & Media' },
    { id: 'soft', label: lang === 'id' ? 'Kepemimpinan' : 'Leadership' },
  ];

  return (
    <section
      id="academy-skills"
      className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-t border-ivory-border scroll-mt-24"
    >
      {/* Section Header */}
      <motion.div
        variants={editorialFadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10"
      >
        <div>
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.22em] text-burgundy mb-2">
            {t.academy.kicker}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-ink leading-tight">
            {t.academy.titleMain}{' '}
            <span className="editorial-italic text-burgundy">{t.academy.titleItalic}</span>
          </h2>
        </div>
        <p className="text-sm sm:text-base text-ink-muted max-w-md leading-relaxed">
          {t.academy.subtitle}
        </p>
      </motion.div>

      {/* Paired Layout: Academic Card (5 cols) + Skills Matrix (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Academic Card */}
        <motion.div
          variants={editorialFadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="lg:col-span-5 bg-ivory-soft border border-ivory-border rounded-3xl p-6 sm:p-8 shadow-2xs flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-5">
              <span className="px-3 py-1 rounded-full bg-burgundy-soft text-burgundy-dark text-[11px] font-bold uppercase tracking-wider">
                {academicData.badge || t.academy.degreeBadge}
              </span>
              <span className="text-xs font-mono font-semibold text-ink-muted">
                {academicData.period}
              </span>
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl text-ink leading-snug mb-2">
              {lang === 'en' ? t.academy.degreeTitle : academicData.degree}
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-sage-dark mb-5">
              {lang === 'en' ? t.academy.degreeInstitution : academicData.institution}
            </p>

            <p className="text-sm text-ink-muted leading-relaxed mb-6">
              {lang === 'en' ? t.academy.coreDesc : academicData.description}
            </p>

            {/* Academic Metrics */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3.5 rounded-2xl bg-white border border-ivory-border">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  {t.academy.academicStandingLabel}
                </span>
                <span className="block font-serif text-xl sm:text-2xl text-ink mt-1">
                  3.73 <span className="text-xs font-sans text-ink-muted">/ 4.00</span>
                </span>
                <span className="block text-[10px] font-semibold text-burgundy mt-0.5">
                  {t.academy.cumLaudeTag}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-ivory-border">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  {t.academy.globalEnglishLabel}
                </span>
                <span className="block font-serif text-xl sm:text-2xl text-burgundy mt-1">
                  {academicData.toeicScore || '775'}
                </span>
                <span className="block text-[10px] font-semibold text-sage-dark mt-0.5">
                  {academicData.toeicLevel || t.academy.workingProficiencyTag}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() =>
              onOpenModal(
                lang === 'en' ? t.academy.degreeTitle : academicData.degree,
                academicData.badge || 'Academic Record',
                academicData.description,
                academicData.images && academicData.images.length > 0
                  ? academicData.images
                  : ['/11.png', '/12.png', '/16.png']
              )
            }
            className="w-full py-3 px-4 rounded-2xl bg-ink hover:bg-burgundy text-ivory text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <span>{t.academy.docBtn}</span>
            <span>↗</span>
          </button>
        </motion.div>

        {/* Interactive Skills Matrix */}
        <div className="lg:col-span-7 flex flex-col">
          {/* Filter Tabs with layoutId indicator */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {filterTabs.map((tab) => {
              const isActive = activeSkillCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSkillCategory(tab.id)}
                  className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-ivory'
                      : 'bg-ivory-soft border border-ivory-border text-ink-muted hover:text-ink hover:border-sage'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="skillTabIndicator"
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-burgundy -z-0"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Skills Grid */}
          <motion.div
            variants={editorialStagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1"
          >
            {filteredSkills.map((cat) => (
              <motion.div
                key={cat.id}
                variants={editorialCardItem}
                layout
                className="bg-ivory-soft border border-ivory-border hover:border-sage rounded-3xl p-5 sm:p-6 shadow-2xs transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-burgundy">
                      {cat.subtitle}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-sage-bg border border-sage-border text-[10px] font-semibold text-sage-deep uppercase">
                      {cat.type === 'hard' ? 'Core' : 'Leadership'}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl text-ink mb-2">
                    {cat.title}
                  </h3>
                  {cat.description && (
                    <p className="text-xs text-ink-muted leading-relaxed mb-4">
                      {cat.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {cat.skills.map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-2.5 py-1 rounded-lg bg-white border border-ivory-border text-[11px] font-medium text-ink"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
