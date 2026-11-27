'use client';

import React from 'react';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { OpenModalFn } from './types';
import { AnimatedCounter, RevealBlock } from './MotionPrimitives';

interface EducationCertsSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
  onOpenModal: OpenModalFn;
}

export default function EducationCertsSection({
  lang,
  portfolioData,
  onOpenModal,
}: EducationCertsSectionProps) {
  const academic = portfolioData.academic || DEFAULT_PORTFOLIO_DATA.academic!;

  return (
    <section
      id="education"
      className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 scroll-mt-20"
    >
      <RevealBlock>
        <div className="mb-8">
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.22em] text-[#667761] mb-2">
            // Education &amp; Credentials //
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#24201E] leading-[1.05]">
            {lang === 'id' ? (
              <>
                Pendidikan &amp; <span className="editorial-italic text-[#873F50]">Kredensial Utama</span>
              </>
            ) : (
              <>
                Education &amp; <span className="editorial-italic text-[#873F50]">Core Credentials</span>
              </>
            )}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Formal Degree Visual Card (6 cols) */}
          <div className="lg:col-span-6 rounded-[28px] bg-[#FCFBF8] border border-[#E2DBD0] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="px-3 py-1 rounded-full bg-[#F6E8EC] text-[#873F50] text-[10px] font-bold uppercase tracking-widest">
                  {academic.badge || 'Formal Degree'}
                </span>
                <span className="text-xs font-mono text-[#5F5752]">{academic.period}</span>
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl text-[#24201E] leading-snug mb-1.5">
                {academic.degree}
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-[#667761] mb-4">
                {academic.institution}
              </p>
            </div>

            <div className="pt-4 border-t border-[#E2DBD0] flex items-center justify-between">
              <button
                onClick={() =>
                  onOpenModal(
                    academic.degree,
                    academic.badge || 'Academic Record',
                    academic.description,
                    academic.images && academic.images.length > 0
                      ? academic.images
                      : ['/11.png', '/12.png', '/16.png']
                  )
                }
                className="text-xs font-semibold text-[#873F50] hover:underline cursor-pointer"
              >
                {lang === 'id' ? 'Lihat Dokumentasi Akademik ↗' : 'View Academic Photos ↗'}
              </button>
            </div>
          </div>

          {/* 3 Clean Credential Blocks: GPA 3.73, TOEIC 775, BNSP (6 cols) */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-[26px] bg-[#FCFBF8] border border-[#E2DBD0] p-6 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#5F5752]">
                GPA / IPK
              </span>
              <div className="my-3">
                <AnimatedCounter
                  target={3.73}
                  decimals={2}
                  className="font-serif text-4xl sm:text-5xl text-[#24201E]"
                />
              </div>
              <span className="text-xs font-semibold text-[#667761]">Scale 4.00</span>
            </div>

            <div className="rounded-[26px] bg-[#FCFBF8] border border-[#E2DBD0] p-6 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#5F5752]">
                TOEIC Score
              </span>
              <div className="my-3">
                <AnimatedCounter
                  target={775}
                  className="font-serif text-4xl sm:text-5xl text-[#873F50]"
                />
              </div>
              <span className="text-xs font-semibold text-[#667761]">Working Proficiency</span>
            </div>

            <div className="rounded-[26px] bg-[#F2EDE4] border border-[#E2DBD0] p-6 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#667761]">
                National License
              </span>
              <div className="my-3 font-serif text-3xl sm:text-4xl text-[#24201E]">
                BNSP
              </div>
              <span className="text-xs font-semibold text-[#5F5752]">
                {lang === 'id' ? 'Sertifikasi Kompetensi' : 'Certified Competency'}
              </span>
            </div>
          </div>
        </div>
      </RevealBlock>
    </section>
  );
}
