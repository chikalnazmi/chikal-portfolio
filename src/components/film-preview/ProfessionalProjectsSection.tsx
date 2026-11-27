'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { OpenModalFn, PROJECT_SLUG_MAP } from '@/components/portfolio/types';

interface ProfessionalProjectsSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
  onOpenModal: OpenModalFn;
}

export default function ProfessionalProjectsSection({
  lang,
  portfolioData,
  onOpenModal,
}: ProfessionalProjectsSectionProps) {
  const projects =
    portfolioData.projects && portfolioData.projects.length > 0
      ? portfolioData.projects
      : DEFAULT_PORTFOLIO_DATA.projects || [];

  // Filter strictly technical / web / information systems / BI projects (exclude social media campaign)
  const technicalProjects = projects.filter((p) => p.id !== 'creative-campaign' && p.id !== 'bpc-canvas');

  return (
    <section
      id="fp-projects"
      className="w-full bg-[#F2EDE4]/55 text-[#24201E] py-16 sm:py-24 border-t border-[#E2DBD0]"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.55 }}
          className="mb-10"
        >
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.22em] text-[#667761] mb-2">
            {'// Selected Projects //'}
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#24201E] leading-[1.08]">
            {lang === 'id' ? (
              <>
                Professional <span className="editorial-italic text-[#873F50]">Projects</span>
              </>
            ) : (
              <>
                Selected <span className="editorial-italic text-[#873F50]">Projects</span>
              </>
            )}
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {technicalProjects.map((proj, idx) => {
            const colSpan = idx % 3 === 0 ? 'md:col-span-7' : 'md:col-span-5';
            const imgs = Array.from(
              new Set([proj.image, ...(proj.extraImages || [])].filter(Boolean))
            );

            return (
              <motion.button
                key={proj.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.2) }}
                whileHover={{ y: -3 }}
                onClick={() =>
                  onOpenModal(
                    proj.title,
                    proj.tag || proj.category,
                    proj.summary,
                    imgs,
                    proj.link,
                    proj.linkLabel,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    {
                      period: proj.period,
                      challenge: proj.challenge,
                      strategy: proj.strategy,
                      results: proj.results,
                      caseStudySlug: PROJECT_SLUG_MAP[proj.id],
                    }
                  )
                }
                className={`${colSpan} group rounded-3xl bg-[#FCFBF8] border border-[#E2DBD0] hover:border-[#873F50] overflow-hidden text-left cursor-pointer flex flex-col justify-between transition-colors`}
              >
                <div>
                  <div className="h-52 sm:h-56 w-full bg-[#F2EDE4] relative overflow-hidden">
                    <img
                      src={proj.image || '/15.png'}
                      alt={proj.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#F8F5EF]/95 border border-[#E2DBD0] text-[10px] font-bold uppercase tracking-wider text-[#667761]">
                      {proj.tag}
                    </span>
                  </div>
                  <div className="p-5 sm:p-6">
                    <h3 className="font-serif text-xl sm:text-2xl text-[#24201E] leading-snug">
                      {proj.title}
                    </h3>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
