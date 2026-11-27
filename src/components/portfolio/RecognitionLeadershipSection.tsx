'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA, AwardItem } from '@/lib/portfolio-store';
import { Language, TranslationDictionary } from '@/lib/translations';
import { OpenModalFn, editorialFadeUp, editorialStagger, editorialCardItem } from './types';

interface RecognitionLeadershipSectionProps {
  lang: Language;
  t: TranslationDictionary;
  portfolioData: PortfolioData;
  onOpenModal: OpenModalFn;
}

export default function RecognitionLeadershipSection({
  lang,
  t,
  portfolioData,
  onOpenModal,
}: RecognitionLeadershipSectionProps) {
  const [awardFilter, setAwardFilter] = useState<'all' | '1st' | '2nd' | 'top5' | 'speaker'>('all');
  const [activeOrgIdx, setActiveOrgIdx] = useState(0);
  const [orgPhotoIdx, setOrgPhotoIdx] = useState(0);

  const awardsList: AwardItem[] =
    portfolioData.awards && portfolioData.awards.length > 0
      ? portfolioData.awards
      : DEFAULT_PORTFOLIO_DATA.awards;

  const filteredAwards = awardsList.filter((award) => {
    if (awardFilter === 'all') return true;
    if (awardFilter === '1st') return award.rank.includes('1st');
    if (awardFilter === '2nd') return award.rank.includes('2nd');
    if (awardFilter === 'top5') return award.rank.includes('Top 5');
    if (awardFilter === 'speaker') return award.rank.includes('Speaker');
    return true;
  });

  const organizationList =
    portfolioData.organizations && portfolioData.organizations.length > 0
      ? portfolioData.organizations
      : DEFAULT_PORTFOLIO_DATA.organizations || [];

  const certificationList =
    portfolioData.certifications && portfolioData.certifications.length > 0
      ? portfolioData.certifications
      : DEFAULT_PORTFOLIO_DATA.certifications || [];

  const currentOrg = organizationList[activeOrgIdx] || organizationList[0];

  useEffect(() => {
    if (!currentOrg?.images || currentOrg.images.length <= 1) return;
    const timer = setInterval(() => {
      setOrgPhotoIdx((prev) => (prev + 1) % currentOrg.images.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [currentOrg]);

  const awardFilters: { id: 'all' | '1st' | '2nd' | 'top5' | 'speaker'; label: string }[] = [
    { id: 'all', label: t.awards.tabs.all },
    { id: '1st', label: '1st Winner' },
    { id: '2nd', label: '2nd Winner' },
    { id: 'top5', label: 'Top 5 Finalist' },
    { id: 'speaker', label: 'Best Speaker' },
  ];

  return (
    <>
      {/* ===================================================================== */}
      {/* RECOGNITION & AWARDS                                                  */}
      {/* ===================================================================== */}
      <section
        id="recognition"
        className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-t border-ivory-border scroll-mt-24"
      >
        <motion.div
          variants={editorialFadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"
        >
          <div>
            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.22em] text-burgundy mb-2">
              {t.awards.kicker}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-ink leading-tight">
              {t.awards.titleMain}{' '}
              <span className="editorial-italic text-burgundy">{t.awards.titleItalic}</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-ink-muted max-w-md leading-relaxed">
            {t.awards.subtitle}
          </p>
        </motion.div>

        {/* Award Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {awardFilters.map((f) => {
            const isActive = awardFilter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setAwardFilter(f.id)}
                className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'text-ivory'
                    : 'bg-ivory-soft border border-ivory-border text-ink-muted hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="awardFilterIndicator"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-burgundy"
                  />
                )}
                <span className="relative z-10">{f.label}</span>
              </button>
            );
          })}
        </div>

        {/* Awards Grid */}
        <motion.div
          variants={editorialStagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {filteredAwards.map((award, idx) => {
            const images = Array.from(
              new Set([award.certImg, award.eventImg, ...(award.extraImages || [])].filter(Boolean))
            );
            return (
              <motion.article
                key={award.id || idx}
                variants={editorialCardItem}
                layout
                whileHover={{ y: -4 }}
                onClick={() =>
                  onOpenModal(
                    award.title,
                    `${award.rank} • ${award.year}`,
                    `${award.organizer} — ${award.desc}`,
                    images,
                    award.link,
                    award.linkLabel,
                    award.videoLink,
                    award.videoLinkLabel
                  )
                }
                className="group bg-ivory-soft border border-ivory-border hover:border-burgundy/40 rounded-3xl p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="px-3 py-1 rounded-full bg-burgundy text-ivory text-[10px] font-bold uppercase tracking-wider">
                      {award.rank}
                    </span>
                    <span className="text-xs font-mono font-semibold text-ink-muted">
                      {award.year} · {award.scope}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl text-ink leading-snug mb-2 group-hover:text-burgundy transition-colors">
                    {award.title}
                  </h3>
                  <p className="text-xs font-semibold text-sage-dark mb-2">
                    {award.organizer}
                  </p>
                  <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                    {award.desc}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-ivory-border flex items-center justify-between text-xs font-semibold text-burgundy">
                  <span>{lang === 'id' ? 'Lihat Sertifikat & Dokumentasi' : 'View Certificate & Photos'}</span>
                  <span className="group-hover:translate-x-1 transition-transform">↗</span>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </section>

      {/* ===================================================================== */}
      {/* LEADERSHIP & ORGANIZATIONS                                            */}
      {/* ===================================================================== */}
      {organizationList.length > 0 && currentOrg && (
        <section
          id="leadership"
          className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-t border-ivory-border scroll-mt-24"
        >
          <motion.div
            variants={editorialFadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10"
          >
            <div>
              <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.22em] text-burgundy mb-2">
                {t.leadership.kicker}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-ink leading-tight">
                {t.leadership.titleMain}{' '}
                <span className="editorial-italic text-burgundy">{t.leadership.titleItalic}</span>
              </h2>
            </div>
            <p className="text-sm sm:text-base text-ink-muted max-w-md leading-relaxed">
              {t.leadership.subtitle}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Role Selector List (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-2.5">
              {organizationList.map((org, idx) => {
                const isActive = idx === activeOrgIdx;
                return (
                  <button
                    key={org.id || idx}
                    onClick={() => {
                      setActiveOrgIdx(idx);
                      setOrgPhotoIdx(0);
                    }}
                    className={`text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-burgundy text-ivory border-burgundy shadow-md'
                        : 'bg-ivory-soft border-ivory-border text-ink hover:border-sage'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          isActive ? 'text-ivory/80' : 'text-burgundy'
                        }`}
                      >
                        {org.period}
                      </span>
                      <span
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-ivory/15 text-ivory'
                            : 'bg-sage-bg text-sage-deep border border-sage-border'
                        }`}
                      >
                        {org.tag}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl leading-snug">{org.role}</h3>
                    <p
                      className={`text-xs mt-0.5 ${
                        isActive ? 'text-ivory/85' : 'text-ink-muted'
                      }`}
                    >
                      {org.institution}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Organization Spotlight (7 cols) */}
            <motion.div
              key={currentOrg.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-7 bg-ivory-soft border border-ivory-border rounded-3xl overflow-hidden shadow-2xs flex flex-col justify-between"
            >
              <div className="relative h-64 sm:h-72 w-full bg-ivory-warm overflow-hidden border-b border-ivory-border">
                <img
                  src={currentOrg.images?.[orgPhotoIdx] || currentOrg.images?.[0] || '/11.png'}
                  alt={currentOrg.role}
                  className="w-full h-full object-cover transition-all duration-500"
                />
                {currentOrg.images && currentOrg.images.length > 1 && (
                  <div className="absolute bottom-3 left-4 flex items-center gap-1.5 bg-ink/75 backdrop-blur-sm px-3 py-1.5 rounded-full">
                    {currentOrg.images.map((_, pIdx) => (
                      <button
                        key={pIdx}
                        onClick={() => setOrgPhotoIdx(pIdx)}
                        aria-label={`Slide ${pIdx + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          pIdx === orgPhotoIdx ? 'w-5 bg-ivory' : 'w-1.5 bg-ivory/50'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-burgundy">
                    {currentOrg.institution}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl text-ink mt-1 mb-3">
                    {currentOrg.role}
                  </h3>
                  <p className="text-sm sm:text-base text-ink-muted leading-relaxed mb-5">
                    {currentOrg.desc}
                  </p>
                  {currentOrg.highlights && currentOrg.highlights.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-6">
                      {currentOrg.highlights.map((h, hIdx) => (
                        <span
                          key={hIdx}
                          className="px-3 py-1 rounded-full bg-sage-bg border border-sage-border text-xs font-semibold text-sage-deep"
                        >
                          ✦ {h}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-ivory-border flex items-center justify-between">
                  <button
                    onClick={() =>
                      onOpenModal(
                        `${currentOrg.role} — ${currentOrg.institution}`,
                        currentOrg.tag,
                        currentOrg.desc,
                        currentOrg.images || ['/11.png'],
                        currentOrg.link,
                        currentOrg.linkLabel
                      )
                    }
                    className="px-4 py-2 rounded-full bg-ink hover:bg-burgundy text-ivory text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {lang === 'id' ? 'Buka Galeri Dokumentasi ↗' : 'Open Documentation Gallery ↗'}
                  </button>
                  <span className="text-xs font-mono text-ink-muted">{currentOrg.period}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* CERTIFICATIONS                                                        */}
      {/* ===================================================================== */}
      {certificationList.length > 0 && (
        <section
          id="certifications"
          className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 border-t border-ivory-border scroll-mt-24"
        >
          <motion.div
            variants={editorialFadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"
          >
            <div>
              <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.22em] text-burgundy mb-2">
                {t.certifications.kicker}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-ink leading-tight">
                {t.certifications.titleMain}{' '}
                <span className="editorial-italic text-burgundy">{t.certifications.titleItalic}</span>
              </h2>
            </div>
            <p className="text-sm text-ink-muted max-w-md">{t.certifications.subtitle}</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {certificationList.map((cert, idx) => (
              <motion.div
                key={cert.id || idx}
                whileHover={{ y: -3 }}
                onClick={() =>
                  onOpenModal(
                    cert.title,
                    `${cert.issuer} • ${cert.year}`,
                    cert.desc,
                    [cert.image, ...(cert.extraImages || [])].filter(Boolean),
                    cert.link,
                    cert.linkLabel
                  )
                }
                className="bg-ivory-soft border border-ivory-border hover:border-burgundy/40 rounded-2xl p-5 shadow-2xs transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-sage-bg border border-sage-border text-[10px] font-bold text-sage-deep uppercase">
                      {cert.tag}
                    </span>
                    <span className="text-xs font-mono text-ink-muted">{cert.year}</span>
                  </div>
                  <h3 className="font-serif text-xl text-ink mb-1">{cert.title}</h3>
                  <p className="text-xs font-semibold text-burgundy mb-2">{cert.issuer}</p>
                  <p className="text-xs text-ink-muted leading-relaxed line-clamp-3">{cert.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-ivory-border text-[11px] font-semibold text-ink flex items-center justify-between">
                  <span>{lang === 'id' ? 'Lihat Sertifikat' : 'View Credential'}</span>
                  <span>↗</span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
