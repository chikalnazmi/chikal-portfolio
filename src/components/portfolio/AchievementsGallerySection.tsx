'use client';

import React from 'react';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { OpenModalFn } from './types';

interface AchievementsGallerySectionProps {
  lang: Language;
  portfolioData: PortfolioData;
  onOpenModal: OpenModalFn;
}

export default function AchievementsGallerySection({
  lang,
  portfolioData,
  onOpenModal,
}: AchievementsGallerySectionProps) {
  const awards =
    portfolioData.awards && portfolioData.awards.length > 0
      ? portfolioData.awards
      : DEFAULT_PORTFOLIO_DATA.awards;

  return (
    <section
      id="achievements"
      className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 pb-16 sm:pb-24 scroll-mt-20"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.24em] text-[#667761] mb-2">
            {lang === 'id' ? 'Pencapaian & Dokumentasi' : 'Achievements & Recognition'}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#24201E]">
            {lang === 'id' ? (
              <>
                Galeri <span className="editorial-italic text-[#873F50]">Prestasi Nasional</span>
              </>
            ) : (
              <>
                National <span className="editorial-italic text-[#873F50]">Awards Gallery</span>
              </>
            )}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#5F5752]">
          {lang === 'id'
            ? 'Klik dokumentasi untuk melihat sertifikat dan foto kegiatan.'
            : 'Select any item to view certificates and event documentation.'}
        </p>
      </div>

      {/* Editorial Asymmetric Photo Gallery */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
        {awards.slice(0, 6).map((award, idx) => {
          const spanClass =
            idx === 0 || idx === 5
              ? 'lg:col-span-6'
              : 'lg:col-span-3';
          const aspectClass =
            idx === 0 || idx === 5 ? 'aspect-[16/10]' : 'aspect-[4/4]';
          const images = Array.from(
            new Set([award.eventImg, award.certImg, ...(award.extraImages || [])].filter(Boolean))
          );

          return (
            <button
              key={award.id || idx}
              onClick={() =>
                onOpenModal(
                  award.title,
                  `${award.rank} · ${award.year}`,
                  `${award.organizer} — ${award.desc}`,
                  images,
                  award.link,
                  award.linkLabel,
                  award.videoLink,
                  award.videoLinkLabel
                )
              }
              className={`${spanClass} group text-left rounded-[26px] bg-[#FCFBF8] border border-[#E2DBD0] overflow-hidden cursor-pointer flex flex-col justify-between`}
            >
              <div className={`w-full ${aspectClass} bg-[#F1ECE2] relative overflow-hidden`}>
                <img
                  src={award.eventImg || award.certImg || '/11.png'}
                  alt={award.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#873F50] text-[#F8F5EF] text-[10px] font-bold uppercase tracking-wider">
                  {award.rank}
                </span>
              </div>

              <div className="p-4 sm:p-5">
                <span className="text-[10px] font-mono text-[#667761] block mb-1">
                  {award.year} · {award.scope}
                </span>
                <h3 className="font-serif text-lg sm:text-xl text-[#24201E] leading-snug line-clamp-2">
                  {award.title}
                </h3>
                <p className="text-[11px] text-[#5F5752] mt-1 truncate">
                  {award.organizer}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
