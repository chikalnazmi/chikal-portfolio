'use client';

import React from 'react';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';

interface ExperienceEducationSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
}

export default function ExperienceEducationSection({
  lang,
  portfolioData,
}: ExperienceEducationSectionProps) {
  const experiences =
    portfolioData.experiences && portfolioData.experiences.length > 0
      ? portfolioData.experiences
      : DEFAULT_PORTFOLIO_DATA.experiences || [];

  const organizations =
    portfolioData.organizations && portfolioData.organizations.length > 0
      ? portfolioData.organizations
      : DEFAULT_PORTFOLIO_DATA.organizations || [];

  const academic = portfolioData.academic || DEFAULT_PORTFOLIO_DATA.academic!;

  return (
    <section
      id="journey"
      className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24 scroll-mt-20"
    >
      <div className="mb-12">
        <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.24em] text-[#667761] mb-3">
          {lang === 'id' ? 'Perjalanan & Latar Belakang' : 'Journey & Background'}
        </span>
        <h2 className="font-serif text-3xl sm:text-5xl text-[#24201E] leading-[1.08]">
          {lang === 'id' ? (
            <>
              Pengalaman, Kepemimpinan &amp; <span className="editorial-italic text-[#873F50]">Pendidikan</span>
            </>
          ) : (
            <>
              Experience, Leadership &amp; <span className="editorial-italic text-[#873F50]">Education</span>
            </>
          )}
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Compact Visual Timeline for Work & Leadership (7 cols) */}
        <div className="lg:col-span-7">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#873F50] mb-5">
            {lang === 'id' ? 'Pengalaman Kerja & Usaha' : 'Work & Business Experience'}
          </h3>

          <div className="border-t border-[#E2DBD0]">
            {experiences.map((exp) => (
              <div
                key={exp.id}
                className="py-5 border-b border-[#E2DBD0] flex items-center gap-4 sm:gap-5"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border border-[#E2DBD0] bg-[#FCFBF8] shrink-0">
                  <img
                    src={exp.image || '/3.png'}
                    alt={exp.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-serif text-xl sm:text-2xl text-[#24201E] truncate">
                      {exp.title}
                    </h4>
                    <span className="text-xs font-mono text-[#5F5752] shrink-0">
                      {exp.period}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[#667761] mt-0.5">
                    {exp.tag}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Organization Roles (Compact List) */}
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#667761] mt-10 mb-5">
            {lang === 'id' ? 'Kepemimpinan & Organisasi' : 'Leadership & Organizations'}
          </h3>

          <div className="border-t border-[#E2DBD0]">
            {organizations.map((org) => (
              <div
                key={org.id}
                className="py-4 border-b border-[#E2DBD0] flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#E2DBD0] bg-[#FCFBF8] shrink-0">
                  <img
                    src={org.images?.[0] || '/11.png'}
                    alt={org.institution}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-serif text-lg sm:text-xl text-[#24201E]">
                      {org.role}
                    </h4>
                    <span className="text-xs font-mono text-[#5F5752] shrink-0">
                      {org.period}
                    </span>
                  </div>
                  <p className="text-xs text-[#5F5752]">{org.institution}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Education & Core Competencies Summary (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-[28px] bg-[#FCFBF8] border border-[#E2DBD0] p-6 sm:p-8">
            <span className="inline-block px-3 py-1 rounded-full bg-[#F6E8EC] text-[#873F50] text-[10px] font-bold uppercase tracking-widest mb-4">
              {academic.badge || 'Education'} · {academic.period}
            </span>

            <h3 className="font-serif text-2xl sm:text-3xl text-[#24201E] leading-snug mb-1.5">
              {academic.degree}
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#667761] mb-5">
              {academic.institution}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#E2DBD0]">
              <div className="rounded-2xl bg-[#F8F5EF] p-4 border border-[#E2DBD0]">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#5F5752]">
                  IPK / GPA
                </span>
                <span className="block font-serif text-2xl sm:text-3xl text-[#24201E] mt-1">
                  3.73
                </span>
              </div>
              <div className="rounded-2xl bg-[#F8F5EF] p-4 border border-[#E2DBD0]">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#5F5752]">
                  TOEIC Score
                </span>
                <span className="block font-serif text-2xl sm:text-3xl text-[#873F50] mt-1">
                  {academic.toeicScore || '775'}
                </span>
              </div>
            </div>
          </div>

          {/* Core Competency Pillars */}
          <div className="rounded-[28px] bg-[#EEF1EB]/75 border border-[#CFD6CA] p-6 sm:p-7">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#465442] mb-4">
              {lang === 'id' ? 'Kompetensi Inti' : 'Core Competencies'}
            </h3>
            <div className="space-y-3 text-xs sm:text-sm text-[#24201E]">
              <div className="pb-2.5 border-b border-[#CFD6CA]">
                <span className="font-semibold text-[#873F50] block">Systems &amp; Tech</span>
                <span className="text-[#5F5752]">HTML/CSS, UI/UX Research, Figma, Relational Database</span>
              </div>
              <div className="pb-2.5 border-b border-[#CFD6CA]">
                <span className="font-semibold text-[#873F50] block">Business &amp; Operations</span>
                <span className="text-[#5F5752]">SOP, Business Model Canvas, Market Research, Cash Reconciliation</span>
              </div>
              <div>
                <span className="font-semibold text-[#873F50] block">Creative &amp; Leadership</span>
                <span className="text-[#5F5752]">Brand Storytelling, Short-Form Video, Stakeholder &amp; Team Coordination</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
