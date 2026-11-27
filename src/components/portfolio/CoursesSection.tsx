'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { OpenModalFn } from './types';

interface CoursesSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
  onOpenModal: OpenModalFn;
}

export default function CoursesSection({
  lang,
  portfolioData,
  onOpenModal,
}: CoursesSectionProps) {
  const certifications =
    portfolioData.certifications && portfolioData.certifications.length > 0
      ? portfolioData.certifications
      : DEFAULT_PORTFOLIO_DATA.certifications || [];

  if (certifications.length === 0) return null;

  return (
    <section
      id="courses"
      className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 scroll-mt-20"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.22em] text-[#667761] mb-2">
            // Courses &amp; Professional Development //
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl text-[#24201E]">
            {lang === 'id' ? (
              <>
                Pelatihan &amp; <span className="editorial-italic text-[#873F50]">Sertifikat Kursus</span>
              </>
            ) : (
              <>
                Training &amp; <span className="editorial-italic text-[#873F50]">Course Certificates</span>
              </>
            )}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {certifications.map((cert, idx) => (
          <motion.button
            key={cert.id || idx}
            type="button"
            whileHover={{ y: -4 }}
            onClick={() =>
              onOpenModal(
                cert.title,
                `${cert.issuer} · ${cert.year}`,
                cert.desc,
                [cert.image, ...(cert.extraImages || [])].filter(Boolean),
                cert.link,
                cert.linkLabel
              )
            }
            className="group rounded-2xl bg-[#FCFBF8] border border-[#E2DBD0] hover:border-[#873F50] overflow-hidden text-left cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[4/3] w-full bg-[#F2EDE4] relative overflow-hidden">
                <img
                  src={cert.image || '/13.png'}
                  alt={cert.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-3.5">
                <span className="text-[10px] font-mono text-[#873F50] block mb-0.5">
                  {cert.issuer} · {cert.year}
                </span>
                <h3 className="font-serif text-base text-[#24201E] leading-snug line-clamp-2">
                  {cert.title}
                </h3>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
