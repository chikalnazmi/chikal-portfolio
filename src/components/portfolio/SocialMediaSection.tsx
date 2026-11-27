'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { AnimatedCounter } from './MotionPrimitives';

interface SocialMediaSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
}

export default function SocialMediaSection({
  lang,
  portfolioData,
}: SocialMediaSectionProps) {
  const [activeAccount, setActiveAccount] = useState<'personal' | 'yarnup' | 'manikarumi' | 'duasisi'>('yarnup');

  const accounts = portfolioData.creatorAccounts || DEFAULT_PORTFOLIO_DATA.creatorAccounts;
  const current = accounts[activeAccount];
  const keys: Array<'personal' | 'yarnup' | 'manikarumi' | 'duasisi'> = [
    'yarnup',
    'manikarumi',
    'personal',
    'duasisi',
  ];

  return (
    <section
      id="social-media"
      className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24 scroll-mt-20"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.22em] text-[#667761] mb-2">
            // Social Media &amp; Digital Marketing //
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#24201E] leading-[1.05]">
            {lang === 'id' ? (
              <>
                Kampanye Digital &amp; <span className="editorial-italic text-[#873F50]">Konten Kreatif</span>
              </>
            ) : (
              <>
                Digital Campaigns &amp; <span className="editorial-italic text-[#873F50]">Content Gallery</span>
              </>
            )}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {keys.map((key) => {
            const acc = accounts[key];
            const isActive = activeAccount === key;
            return (
              <button
                key={key}
                onClick={() => setActiveAccount(key)}
                className={`relative px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  isActive
                    ? 'text-[#F8F5EF]'
                    : 'bg-[#FCFBF8] text-[#5F5752] border border-[#E2DBD0] hover:border-[#A8B5A0]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="socialAccountPill"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-[#873F50]"
                  />
                )}
                <span className="relative z-10">{acc.handle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Verified Visual Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="rounded-2xl bg-[#FCFBF8] border border-[#E2DBD0] p-4 sm:p-5">
          <div className="font-serif text-2xl sm:text-3xl text-[#873F50]">
            +<AnimatedCounter target={2089} />%
          </div>
          <span className="text-xs font-semibold text-[#24201E] block mt-1">YarnUp! Reach Surge</span>
        </div>
        <div className="rounded-2xl bg-[#FCFBF8] border border-[#E2DBD0] p-4 sm:p-5">
          <div className="font-serif text-2xl sm:text-3xl text-[#667761]">
            <AnimatedCounter target={10} suffix="K+" />
          </div>
          <span className="text-xs font-semibold text-[#24201E] block mt-1">@chikalnazmi Reach</span>
        </div>
        <div className="rounded-2xl bg-[#FCFBF8] border border-[#E2DBD0] p-4 sm:p-5">
          <div className="font-serif text-2xl sm:text-3xl text-[#24201E]">
            <AnimatedCounter target={20} suffix="+" />
          </div>
          <span className="text-xs font-semibold text-[#24201E] block mt-1">Manikarumi Displays</span>
        </div>
        <div className="rounded-2xl bg-[#FCFBF8] border border-[#E2DBD0] p-4 sm:p-5">
          <div className="font-serif text-2xl sm:text-3xl text-[#873F50]">20.02%</div>
          <span className="text-xs font-semibold text-[#24201E] block mt-1">Engagement Rate</span>
        </div>
      </div>

      {/* Visual Gallery */}
      <motion.div
        key={activeAccount}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-[32px] bg-[#FCFBF8] border border-[#E2DBD0] p-5 sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-[#E2DBD0]">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#667761]">
              {current.name} · {current.platforms}
            </span>
            <h3 className="font-serif text-2xl text-[#24201E]">{current.centerTitle}</h3>
          </div>
          <a
            href={current.link}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-1.5 rounded-full bg-[#F2EDE4] border border-[#E2DBD0] text-xs font-semibold text-[#873F50]"
          >
            {current.stats} · ↗
          </a>
        </div>

        <div
          className={`grid grid-cols-1 gap-5 ${
            current.hasCenterStage ? 'md:grid-cols-12' : 'md:grid-cols-2 max-w-3xl mx-auto'
          }`}
        >
          <a
            href={current.leftPhoneLink || current.link}
            target="_blank"
            rel="noopener noreferrer"
            className={`${
              current.hasCenterStage ? 'md:col-span-3' : ''
            } group rounded-3xl bg-[#F8F5EF] border border-[#E2DBD0] overflow-hidden`}
          >
            <div className="aspect-[9/14] w-full overflow-hidden bg-[#F2EDE4]">
              <img
                src={current.leftPhoneImg}
                alt={current.leftPhoneTitle}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-3.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#24201E]">{current.leftPhoneTitle}</span>
              <span className="text-[10px] font-mono text-[#873F50]">{current.leftPhoneTag} ↗</span>
            </div>
          </a>

          {current.hasCenterStage && (
            <a
              href={current.centerLink || current.link}
              target="_blank"
              rel="noopener noreferrer"
              className="md:col-span-6 group rounded-3xl bg-[#F8F5EF] border border-[#E2DBD0] overflow-hidden flex flex-col"
            >
              <div className="flex-1 min-h-[240px] w-full overflow-hidden bg-[#F2EDE4]">
                <img
                  src={current.centerImg}
                  alt={current.centerTitle}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4 flex items-center justify-between">
                <span className="font-serif text-lg text-[#24201E]">{current.centerTitle}</span>
                <span className="text-xs font-semibold text-[#873F50]">Explore ↗</span>
              </div>
            </a>
          )}

          <a
            href={current.rightPhoneLink || current.link}
            target="_blank"
            rel="noopener noreferrer"
            className={`${
              current.hasCenterStage ? 'md:col-span-3' : ''
            } group rounded-3xl bg-[#F8F5EF] border border-[#E2DBD0] overflow-hidden`}
          >
            <div className="aspect-[9/14] w-full overflow-hidden bg-[#F2EDE4]">
              <img
                src={current.rightPhoneImg}
                alt={current.rightPhoneTitle}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-3.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#24201E]">{current.rightPhoneTitle}</span>
              <span className="text-[10px] font-mono text-[#873F50]">{current.rightPhoneTag} ↗</span>
            </div>
          </a>
        </div>
      </motion.div>
    </section>
  );
}
