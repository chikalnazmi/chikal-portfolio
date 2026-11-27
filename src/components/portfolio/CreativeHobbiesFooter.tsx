'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language, TranslationDictionary } from '@/lib/translations';
import { editorialFadeUp } from './types';

interface CreativeHobbiesFooterProps {
  lang: Language;
  t: TranslationDictionary;
  portfolioData: PortfolioData;
}

export default function CreativeHobbiesFooter({
  lang,
  t,
  portfolioData,
}: CreativeHobbiesFooterProps) {
  const [activeAccount, setActiveAccount] = useState<'personal' | 'yarnup' | 'manikarumi' | 'duasisi'>('personal');

  const creatorAccounts =
    portfolioData.creatorAccounts || DEFAULT_PORTFOLIO_DATA.creatorAccounts;
  const currentCreator = creatorAccounts[activeAccount];

  const accountKeys: Array<'personal' | 'yarnup' | 'manikarumi' | 'duasisi'> = [
    'personal',
    'yarnup',
    'manikarumi',
    'duasisi',
  ];

  const hobbiesList = [
    {
      title: t.hobbies.travelTitle,
      sub: t.hobbies.travelSub,
      tag: 'Exploration',
      img: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=600&fit=crop',
      desc: t.hobbies.travelDesc,
    },
    {
      title: t.hobbies.knittingTitle,
      sub: t.hobbies.knittingSub,
      tag: 'Artisanal Craft',
      img: 'https://images.unsplash.com/photo-1605289982774-9a6fef564df8?q=80&w=600&fit=crop',
      desc: t.hobbies.knittingDesc,
    },
    {
      title: t.hobbies.writingTitle,
      sub: t.hobbies.writingSub,
      tag: 'Essays',
      img: 'https://images.unsplash.com/photo-1455390582262-044cdead2708?q=80&w=600&fit=crop',
      desc: t.hobbies.writingDesc,
      link: portfolioData.socials?.medium || 'https://medium.com',
    },
    {
      title: t.hobbies.readingTitle,
      sub: t.hobbies.readingSub,
      tag: 'Continuous Learning',
      img: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=600&fit=crop',
      desc: t.hobbies.readingDesc,
    },
  ];

  return (
    <>
      {/* ===================================================================== */}
      {/* CREATIVE CONTENT STUDIO                                               */}
      {/* ===================================================================== */}
      <section
        id="creative"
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
              {t.creative.kicker}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-ink leading-tight">
              {t.creative.title}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-ink-muted max-w-md leading-relaxed">
            {t.creative.subtitle}
          </p>
        </motion.div>

        {/* Account Switcher */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {accountKeys.map((key) => {
            const acc = creatorAccounts[key];
            const isActive = activeAccount === key;
            return (
              <button
                key={key}
                onClick={() => setActiveAccount(key)}
                className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'text-ivory'
                    : 'bg-ivory-soft border border-ivory-border text-ink-muted hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="creatorTabIndicator"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-burgundy"
                  />
                )}
                <span className="relative z-10">
                  {acc.name} <span className="opacity-75">({acc.handle})</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Creator Showcase Card */}
        <motion.div
          key={activeAccount}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="bg-ivory-soft border border-ivory-border rounded-3xl p-6 sm:p-8 shadow-2xs"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-ivory-border">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-burgundy">
                {currentCreator.tag} · {currentCreator.platforms}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-ink mt-1">
                {currentCreator.centerTitle}
              </h3>
              <p className="text-sm text-ink-muted mt-1.5 max-w-2xl leading-relaxed">
                {currentCreator.centerDesc}
              </p>
            </div>

            <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
              <span className="px-3.5 py-1.5 rounded-full bg-sage-bg border border-sage-border text-xs font-semibold text-sage-deep">
                {currentCreator.stats}
              </span>
              <a
                href={currentCreator.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-burgundy hover:text-burgundy-dark"
              >
                {currentCreator.handle} ↗
              </a>
            </div>
          </div>

          {/* Media Grid (Adaptive: 2 Phones + Optional Center Stage) */}
          <div
            className={`grid grid-cols-1 gap-5 ${
              currentCreator.hasCenterStage
                ? 'md:grid-cols-12'
                : 'md:grid-cols-2 max-w-3xl mx-auto'
            }`}
          >
            {/* Left Phone */}
            <a
              href={currentCreator.leftPhoneLink || currentCreator.link}
              target="_blank"
              rel="noopener noreferrer"
              className={`${
                currentCreator.hasCenterStage ? 'md:col-span-3' : ''
              } group bg-white border border-ivory-border rounded-3xl overflow-hidden shadow-2xs hover:border-burgundy/40 transition-all`}
            >
              <div className="aspect-[9/14] w-full overflow-hidden bg-ivory-warm">
                <img
                  src={currentCreator.leftPhoneImg}
                  alt={currentCreator.leftPhoneTitle}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-burgundy block">
                    {currentCreator.leftPhoneTag}
                  </span>
                  <span className="text-sm font-semibold text-ink">
                    {currentCreator.leftPhoneTitle}
                  </span>
                </div>
                <span className="text-ink-muted group-hover:text-burgundy">↗</span>
              </div>
            </a>

            {/* Center Stage */}
            {currentCreator.hasCenterStage && (
              <a
                href={currentCreator.centerLink || currentCreator.link}
                target="_blank"
                rel="noopener noreferrer"
                className="md:col-span-6 group bg-white border border-ivory-border rounded-3xl overflow-hidden shadow-2xs hover:border-burgundy/40 transition-all flex flex-col"
              >
                <div className="flex-1 min-h-[260px] w-full overflow-hidden bg-ivory-warm">
                  <img
                    src={currentCreator.centerImg}
                    alt={currentCreator.centerTitle}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4 sm:p-5 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sage-dark block">
                      Featured Showcase
                    </span>
                    <span className="font-serif text-xl text-ink">
                      {currentCreator.centerTitle}
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-burgundy text-ivory text-xs font-semibold">
                    Explore ↗
                  </span>
                </div>
              </a>
            )}

            {/* Right Phone */}
            <a
              href={currentCreator.rightPhoneLink || currentCreator.link}
              target="_blank"
              rel="noopener noreferrer"
              className={`${
                currentCreator.hasCenterStage ? 'md:col-span-3' : ''
              } group bg-white border border-ivory-border rounded-3xl overflow-hidden shadow-2xs hover:border-burgundy/40 transition-all`}
            >
              <div className="aspect-[9/14] w-full overflow-hidden bg-ivory-warm">
                <img
                  src={currentCreator.rightPhoneImg}
                  alt={currentCreator.rightPhoneTitle}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-burgundy block">
                    {currentCreator.rightPhoneTag}
                  </span>
                  <span className="text-sm font-semibold text-ink">
                    {currentCreator.rightPhoneTitle}
                  </span>
                </div>
                <span className="text-ink-muted group-hover:text-burgundy">↗</span>
              </div>
            </a>
          </div>
        </motion.div>
      </section>

      {/* ===================================================================== */}
      {/* BEYOND THE SCREEN (HOBBIES & PERSONALITY)                             */}
      {/* ===================================================================== */}
      <section
        id="hobbies"
        className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 border-t border-ivory-border scroll-mt-24"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.22em] text-burgundy mb-2">
              {t.hobbies.kicker}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink leading-tight">
              {t.hobbies.title}
            </h2>
          </div>
          <p className="text-sm text-ink-muted max-w-md">{t.hobbies.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {hobbiesList.map((hobby, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -4 }}
              className="bg-ivory-soft border border-ivory-border rounded-3xl overflow-hidden shadow-2xs flex flex-col justify-between"
            >
              <div>
                <div className="h-44 w-full overflow-hidden bg-ivory-warm">
                  <img
                    src={hobby.img}
                    alt={hobby.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-burgundy">
                    {hobby.tag}
                  </span>
                  <h3 className="font-serif text-xl text-ink mt-1">{hobby.title}</h3>
                  <p className="text-xs font-semibold text-sage-dark mb-2">{hobby.sub}</p>
                  <p className="text-xs text-ink-muted leading-relaxed">{hobby.desc}</p>
                </div>
              </div>
              {hobby.link && (
                <div className="px-5 pb-5">
                  <a
                    href={hobby.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-burgundy hover:underline"
                  >
                    Medium ↗
                  </a>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* EDITORIAL CTA & FOOTER                                                */}
      {/* ===================================================================== */}
      <footer
        id="contact"
        className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 border-t border-ivory-border scroll-mt-24"
      >
        <div className="relative rounded-[36px] bg-gradient-to-br from-ivory-soft via-sage-bg/50 to-burgundy-soft/50 border border-ivory-border p-8 sm:p-12 text-center shadow-[0_24px_60px_-24px_rgba(36,31,28,0.14)] overflow-hidden">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.22em] text-burgundy mb-3">
            {t.contact.kicker}
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl text-ink leading-tight max-w-2xl mx-auto mb-4">
            {t.contact.headingMain}{' '}
            <span className="editorial-italic text-burgundy">{t.contact.headingItalic}</span>{' '}
            {t.contact.headingTogether}
          </h2>
          <p className="text-sm sm:text-base text-ink-muted max-w-xl mx-auto mb-8 leading-relaxed">
            {t.contact.desc}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
            <a
              href={portfolioData.socials.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-full bg-burgundy hover:bg-burgundy-dark text-ivory text-xs sm:text-sm font-semibold shadow-sm transition-all"
            >
              WhatsApp ↗
            </a>
            <a
              href={`mailto:${portfolioData.socials.email}`}
              className="px-6 py-3 rounded-full bg-ink hover:bg-burgundy text-ivory text-xs sm:text-sm font-semibold shadow-sm transition-all"
            >
              {portfolioData.socials.email}
            </a>
            <a
              href={portfolioData.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full bg-white border border-ivory-border hover:border-burgundy text-ink text-xs sm:text-sm font-semibold transition-all"
            >
              LinkedIn ↗
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-ink-muted">
            <a href={portfolioData.socials.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-burgundy">
              Instagram
            </a>
            <span>·</span>
            <a href={portfolioData.socials.tiktok} target="_blank" rel="noopener noreferrer" className="hover:text-burgundy">
              TikTok
            </a>
            <span>·</span>
            <a href={portfolioData.socials.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-burgundy">
              YouTube
            </a>
            <span>·</span>
            <a href={portfolioData.socials.medium} target="_blank" rel="noopener noreferrer" className="hover:text-burgundy">
              Medium
            </a>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-10 pt-6 border-t border-ivory-border flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
          <div className="flex flex-wrap items-center justify-center gap-5 font-medium">
            <a href="#hero" className="hover:text-burgundy">Home</a>
            <a href="#academy-skills" className="hover:text-burgundy">{t.nav.academy}</a>
            <a href="#experience" className="hover:text-burgundy">{t.nav.experience}</a>
            <a href="#projects" className="hover:text-burgundy">{t.nav.projects}</a>
            <a href="#recognition" className="hover:text-burgundy">{t.nav.awards}</a>
          </div>
          <div>
            © {new Date().getFullYear()} Chikal Nazmi Mahira. {t.contact.rights}
          </div>
        </div>
      </footer>
    </>
  );
}
