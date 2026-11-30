'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { getMediaImgStyle, resolveMediaSlot } from '@/lib/media-utils';
import { Language } from '@/lib/translations';
import type { OpenImageViewerFn } from '@/components/film-preview/GlobalImageViewer';
import OtherCertificatesModal from '@/components/film-preview/OtherCertificatesModal';

interface EducationCredentialsBlockProps {
  lang: Language;
  portfolioData: PortfolioData;
  onOpenImageViewer: OpenImageViewerFn;
}

/**
 * Mobile & Tablet vertical continuation for About Me + Education & Credentials.
 * On desktop (>= 1024px), this content renders directly inside the seamless
 * 3-zone portrait stage in ShutterRollPortfolio.
 */
export default function EducationCredentialsBlock({
  lang,
  portfolioData,
  onOpenImageViewer,
}: EducationCredentialsBlockProps) {
  const [showCertificates, setShowCertificates] = useState(false);
  const academic = portfolioData.academic || DEFAULT_PORTFOLIO_DATA.academic!;
  const prologue = portfolioData.prologue;
  const creds = portfolioData.credentials;
  const portraitMedia = resolveMediaSlot(
    prologue?.portraitMedia || prologue?.portraitImg || '/portrait-bg.jpg',
    { alt: 'Chikal Nazmi Mahira', fit: 'cover', focalX: 50, focalY: 24 }
  );
  const toeicMedia = resolveMediaSlot(
    creds?.toeicMedia || creds?.toeicImg || '/images/optimized/cert-toeic.webp',
    { alt: 'Sertifikat TOEIC 775', fit: 'contain' }
  );
  const bnspImages =
    creds?.bnspImages && creds.bnspImages.length > 0
      ? creds.bnspImages
      : ['/images/optimized/cert-bnsp-front.webp', '/images/optimized/cert-bnsp-back.webp'];
  const bnspMedia = resolveMediaSlot(
    creds?.bnspMedia?.[0] || bnspImages[0],
    { alt: 'Sertifikat BNSP', fit: 'contain' }
  );
  const aboutBadge = prologue?.aboutBadge || 'A LITTLE INTRODUCTION';
  const aboutHeading = prologue?.aboutHeading;
  const aboutPara1 =
    prologue?.aboutParagraphs?.[0]?.[lang] ||
    (lang === 'id'
      ? 'Saya lulusan D4 Sistem Informasi Bisnis Politeknik Negeri Malang dengan minat pada analisis bisnis, data, teknologi, kreativitas, dan komunikasi.'
      : 'I am a Business Information Systems graduate from Politeknik Negeri Malang with interests spanning business analysis, data, technology, creativity, and communication.');
  const aboutPara2 =
    prologue?.aboutParagraphs?.[1]?.[lang] ||
    (lang === 'id'
      ? 'Melalui pengalaman magang rekayasa sistem, kepemimpinan kemitraan, dan membangun brand sendiri, saya terbiasa menghubungkan logika sistem dengan komunikasi yang efektif.'
      : 'Through software engineering, partnership leadership, and building an independent brand, I connect structured systems thinking with clear communication.');

  const courseCertificates = (
    portfolioData.certifications && portfolioData.certifications.length > 0
      ? portfolioData.certifications
      : DEFAULT_PORTFOLIO_DATA.certifications || []
  ).filter((c) => c.id !== 'toeic-ets');

  return (
    <section
      id="fp-education"
      className="lg:hidden relative w-full bg-transparent text-[#F8F5EF] py-16 px-5 sm:px-8 overflow-x-clip"
    >
      <div className="max-w-xl mx-auto flex flex-col gap-10">
        {/* Portrait Anchor */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-30px' }}
          transition={{ duration: 0.5 }}
          className="flex justify-center"
        >
          <div className="relative w-full max-w-[340px] mx-auto aspect-[682/1024] rounded-2xl overflow-hidden border border-white/20 shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portraitMedia.url}
              alt={portraitMedia.alt || 'Chikal Nazmi Mahira'}
              style={getMediaImgStyle(portraitMedia)}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-[50%_24%]"
            />
          </div>
        </motion.div>

        {/* About Me Description */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-30px' }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl bg-[#293326]/55 border border-white/25 backdrop-blur-xl p-6"
        >
          <div className="text-center">
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/25 text-[10px] font-mono uppercase tracking-[0.22em] text-[#F2D5DC] mb-3">
              {aboutBadge}
            </span>
            <h2 className="font-serif text-3xl text-[#F8F5EF] leading-tight mb-3">
              {aboutHeading ? (
                aboutHeading
              ) : (
                <>
                  Chikal Nazmi <span className="editorial-italic text-[#F2D5DC]">Mahira</span>
                </>
              )}
            </h2>
          </div>
          <p className="text-sm text-[#F8F5EF]/90 leading-relaxed mb-3">
            {aboutPara1}
          </p>
          <p className="text-xs text-[#F8F5EF]/80 leading-relaxed">
            {aboutPara2}
          </p>
        </motion.div>

        {/* Education & Certifications */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-30px' }}
          transition={{ duration: 0.5 }}
          className="flex flex-col gap-5"
        >
          <div className="rounded-2xl bg-[#293326]/55 border border-white/25 backdrop-blur-xl p-6">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#F2D5DC]">
                EDUCATION · {academic.period}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-xs font-serif text-[#F8F5EF]">
                {academic.gpaValue ? (academic.gpaValue.toUpperCase().startsWith('GPA') ? academic.gpaValue : `GPA ${academic.gpaValue}`) : 'GPA 3.73'}
              </span>
            </div>
            <h3 className="font-serif text-2xl text-[#F8F5EF]">
              {academic.degree || 'D4 Sistem Informasi Bisnis'}
            </h3>
            <p className="text-xs font-semibold text-[#F8F5EF]/80 mt-0.5">
              {academic.institution || 'Politeknik Negeri Malang'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() =>
                onOpenImageViewer(creds?.toeicSubtitle || 'Official TOEIC Certification', [toeicMedia.url])
              }
              className="flex flex-col items-center text-center rounded-2xl bg-[#293326]/55 border border-white/25 backdrop-blur-xl p-4 cursor-pointer"
            >
              <div className="w-24 aspect-[3/4] rounded-lg overflow-hidden border border-white/30 bg-white/10 p-1 mb-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={toeicMedia.url}
                  alt={toeicMedia.alt || 'Sertifikat TOEIC 775'}
                  style={getMediaImgStyle(toeicMedia)}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-serif text-lg text-[#F8F5EF]">{creds?.toeicTitle || 'TOEIC 775'}</span>
              <span className="text-[10px] font-mono text-[#F2D5DC]">
                {lang === 'id' ? 'Perbesar ↗' : 'Enlarge ↗'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenImageViewer(
                  lang === 'id'
                    ? creds?.bnspSubtitleId || 'Sertifikasi Kompetensi BNSP'
                    : creds?.bnspSubtitleEn || 'BNSP Competency Certification',
                  bnspImages
                )
              }
              className="flex flex-col items-center text-center rounded-2xl bg-[#293326]/55 border border-white/25 backdrop-blur-xl p-4 cursor-pointer"
            >
              <div className="w-24 aspect-[3/4] rounded-lg overflow-hidden border border-white/30 bg-white/10 p-1 mb-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={bnspMedia.url}
                  alt={bnspMedia.alt || 'Sertifikat BNSP'}
                  style={getMediaImgStyle(bnspMedia)}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-serif text-lg text-[#F8F5EF]">{creds?.bnspTitle || 'BNSP'}</span>
              <span className="text-[10px] font-mono text-[#F2D5DC]">
                {lang === 'id' ? 'Perbesar ↗' : 'Enlarge ↗'}
              </span>
            </button>
          </div>

          {courseCertificates.length > 0 && (
            <div>
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={showCertificates}
                onClick={() => setShowCertificates(true)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#293326]/65 hover:bg-[#873F50]/80 border border-white/25 backdrop-blur-xl text-xs font-semibold text-[#F8F5EF] transition-colors cursor-pointer"
              >
                <span>View Other Certificates</span>
                <span aria-hidden="true">↗</span>
              </button>
            </div>
          )}
        </motion.div>

        {/* Mobile Scroll Navigation to Work Experience */}
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => {
              const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              document.getElementById('sr-exp')?.scrollIntoView({
                behavior: reduceMotion ? 'auto' : 'smooth',
              });
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#293326]/65 hover:bg-[#873F50]/80 border border-white/25 backdrop-blur-md text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F8F5EF] transition-colors cursor-pointer"
          >
            <span>Explore Work Experience</span>
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M19 12l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      <OtherCertificatesModal
        isOpen={showCertificates}
        onClose={() => setShowCertificates(false)}
        lang={lang}
        certificates={courseCertificates}
        kicker={creds?.otherCertsKicker}
        onOpenImageViewer={onOpenImageViewer}
      />
    </section>
  );
}
