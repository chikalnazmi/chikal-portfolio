'use client';

import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { OpenModalFn } from './types';

interface JourneySectionProps {
  lang: Language;
  portfolioData: PortfolioData;
  onOpenModal: OpenModalFn;
}

export default function JourneySection({
  lang,
  portfolioData,
  onOpenModal,
}: JourneySectionProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const experiences =
    portfolioData.experiences && portfolioData.experiences.length > 0
      ? portfolioData.experiences
      : DEFAULT_PORTFOLIO_DATA.experiences || [];

  const organizations =
    portfolioData.organizations && portfolioData.organizations.length > 0
      ? portfolioData.organizations
      : DEFAULT_PORTFOLIO_DATA.organizations || [];

  const awards =
    portfolioData.awards && portfolioData.awards.length > 0
      ? portfolioData.awards
      : DEFAULT_PORTFOLIO_DATA.awards;

  // Unified chronological experience & leadership cards
  const timelineCards = [
    ...experiences.map((e) => ({
      id: e.id,
      type: lang === 'id' ? 'Profesional & Usaha' : 'Work & Venture',
      role: e.tag,
      org: e.title,
      period: e.period,
      summary: e.summary,
      image: e.image || '/3.png',
      images: Array.from(new Set([e.image, ...(e.extraImages || [])].filter(Boolean))),
      challenge: e.challenge,
      strategy: e.strategy,
      results: e.results,
      link: e.link,
      linkLabel: e.linkLabel,
      newsLink: e.newsLink,
      newsLinkLabel: e.newsLinkLabel,
      newsPublisher: e.newsPublisher,
      newsThumbnail: e.newsThumbnail,
    })),
    ...organizations.map((o) => ({
      id: o.id,
      type: lang === 'id' ? 'Kepemimpinan' : 'Leadership',
      role: o.role,
      org: o.institution,
      period: o.period,
      summary: o.desc,
      image: o.images?.[0] || '/11.png',
      images: o.images && o.images.length > 0 ? o.images : ['/11.png'],
      challenge: undefined,
      strategy: undefined,
      results: o.highlights,
      link: o.link,
      linkLabel: o.linkLabel,
      newsLink: undefined,
      newsLinkLabel: undefined,
      newsPublisher: undefined,
      newsThumbnail: undefined,
    })),
  ];

  const scrollByAmount = (dir: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const offset = dir === 'left' ? -360 : 360;
    scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section
      id="journey"
      className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24 scroll-mt-20"
    >
      {/* Header + Carousel Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.22em] text-[#667761] mb-2">
            // Experience &amp; Leadership //
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#24201E] leading-[1.05]">
            {lang === 'id' ? (
              <>
                Perjalanan &amp; <span className="editorial-italic text-[#873F50]">Kepemimpinan</span>
              </>
            ) : (
              <>
                Experience &amp; <span className="editorial-italic text-[#873F50]">Leadership</span>
              </>
            )}
          </h2>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => scrollByAmount('left')}
            aria-label="Scroll Left"
            className="w-10 h-10 rounded-full bg-[#FCFBF8] border border-[#E2DBD0] hover:border-[#873F50] text-[#24201E] flex items-center justify-center cursor-pointer transition-colors"
          >
            ←
          </button>
          <button
            onClick={() => scrollByAmount('right')}
            aria-label="Scroll Right"
            className="w-10 h-10 rounded-full bg-[#FCFBF8] border border-[#E2DBD0] hover:border-[#873F50] text-[#24201E] flex items-center justify-center cursor-pointer transition-colors"
          >
            →
          </button>
        </div>
      </div>

      {/* Horizontal Interactive Carousel */}
      <div
        ref={scrollContainerRef}
        className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory cursor-grab active:cursor-grabbing [scrollbar-width:thin]"
      >
        {timelineCards.map((item) => (
          <motion.button
            key={item.id}
            type="button"
            whileHover={{ y: -4 }}
            onClick={() =>
              onOpenModal(
                item.org,
                `${item.type} · ${item.period}`,
                item.summary,
                item.images,
                item.link,
                item.linkLabel,
                undefined,
                undefined,
                item.newsLink,
                item.newsLinkLabel,
                item.newsPublisher,
                item.newsThumbnail,
                {
                  role: item.role,
                  period: item.period,
                  challenge: item.challenge,
                  strategy: item.strategy,
                  results: item.results,
                }
              )
            }
            className="snap-start shrink-0 w-[285px] sm:w-[330px] rounded-[28px] bg-[#FCFBF8] border border-[#E2DBD0] hover:border-[#873F50] overflow-hidden text-left flex flex-col justify-between transition-colors cursor-pointer group"
          >
            <div>
              <div className="h-44 w-full bg-[#F2EDE4] relative overflow-hidden">
                <img
                  src={item.image}
                  alt={item.org}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#F8F5EF]/95 border border-[#E2DBD0] text-[10px] font-bold uppercase tracking-wider text-[#667761]">
                  {item.period}
                </span>
              </div>

              <div className="p-5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#873F50] block mb-1">
                  {item.role}
                </span>
                <h3 className="font-serif text-xl text-[#24201E] leading-snug line-clamp-2 mb-2">
                  {item.org}
                </h3>
                <p className="text-xs text-[#5F5752] leading-relaxed line-clamp-2">
                  {item.summary}
                </p>
              </div>
            </div>

            <div className="px-5 pb-4 pt-2 border-t border-[#E2DBD0]/60 flex items-center justify-between text-[11px] font-semibold text-[#873F50]">
              <span>{lang === 'id' ? 'Buka Detail' : 'Explore Details'}</span>
              <span className="group-hover:translate-x-1 transition-transform">↗</span>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Compact Visual Awards Strip (Click to inspect certificate & event photos) */}
      <div className="mt-12 pt-8 border-t border-[#E2DBD0]">
        <div className="flex items-center justify-between gap-4 mb-5">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#667761]">
            // {lang === 'id' ? 'Penghargaan & Prestasi' : 'Awards & Recognition'} ({awards.length}) //
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {awards.map((award, idx) => {
            const imgs = Array.from(
              new Set([award.eventImg, award.certImg, ...(award.extraImages || [])].filter(Boolean))
            );
            return (
              <motion.button
                key={award.id || idx}
                whileHover={{ y: -3 }}
                type="button"
                onClick={() =>
                  onOpenModal(
                    award.title,
                    `${award.rank} · ${award.year}`,
                    `${award.organizer} — ${award.desc}`,
                    imgs,
                    award.link,
                    award.linkLabel,
                    award.videoLink,
                    award.videoLinkLabel
                  )
                }
                className="group rounded-2xl bg-[#FCFBF8] border border-[#E2DBD0] hover:border-[#873F50] overflow-hidden text-left cursor-pointer"
              >
                <div className="aspect-square w-full bg-[#F2EDE4] relative overflow-hidden">
                  <img
                    src={award.eventImg || award.certImg || '/11.png'}
                    alt={award.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#873F50] text-[#F8F5EF] text-[9px] font-bold">
                    {award.rank}
                  </span>
                </div>
                <div className="p-2.5">
                  <p className="font-serif text-xs text-[#24201E] leading-tight line-clamp-2">
                    {award.title}
                  </p>
                  <span className="text-[10px] font-mono text-[#5F5752] mt-0.5 block">
                    {award.year}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
