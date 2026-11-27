'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { OpenModalFn, PROJECT_SLUG_MAP, editorialStagger, editorialItem } from './types';

interface ProjectsSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
  onOpenModal: OpenModalFn;
}

type WorkCategory = 'all' | 'tech' | 'data' | 'business' | 'creative';

interface WorkItem {
  id: string;
  title: string;
  categoryLabel: string;
  role: string;
  group: Exclude<WorkCategory, 'all'>;
  period: string;
  summary: string;
  challenge?: string;
  strategy?: string;
  results: string[];
  image: string;
  images: string[];
  slug?: string;
  link?: string;
  linkLabel?: string;
}

export default function ProjectsSection({
  lang,
  portfolioData,
  onOpenModal,
}: ProjectsSectionProps) {
  const [activeCat, setActiveCat] = useState<WorkCategory>('all');

  const projects =
    portfolioData.projects && portfolioData.projects.length > 0
      ? portfolioData.projects
      : DEFAULT_PORTFOLIO_DATA.projects || [];

  const experiences =
    portfolioData.experiences && portfolioData.experiences.length > 0
      ? portfolioData.experiences
      : DEFAULT_PORTFOLIO_DATA.experiences || [];

  const allWorks: WorkItem[] = [];

  const digivla = experiences.find((e) => e.id === 'digivla-intern');
  if (digivla) {
    allWorks.push({
      id: digivla.id,
      title: 'Sistem Manajemen Koran AI — PT Digivla',
      categoryLabel: 'Technology & Software Dev',
      role: digivla.tag,
      group: 'tech',
      period: digivla.period,
      summary: digivla.summary,
      challenge: digivla.challenge,
      strategy: digivla.strategy,
      results: digivla.results,
      image: digivla.image || '/9.png',
      images: [digivla.image, ...(digivla.extraImages || [])].filter(Boolean),
      slug: 'sistem-manajemen-koran',
      link: digivla.link,
      linkLabel: digivla.linkLabel,
    });
  }

  const yarnup = experiences.find((e) => e.id === 'yarnup-brand');
  if (yarnup) {
    allWorks.push({
      id: yarnup.id,
      title: 'YarnUp! Studio — Handmade Brand',
      categoryLabel: 'Business & Entrepreneurship',
      role: yarnup.tag,
      group: 'business',
      period: yarnup.period,
      summary: yarnup.summary,
      challenge: yarnup.challenge,
      strategy: yarnup.strategy,
      results: yarnup.results,
      image: yarnup.image || '/5.png',
      images: [yarnup.image, ...(yarnup.extraImages || [])].filter(Boolean),
      link: yarnup.link,
      linkLabel: yarnup.linkLabel,
    });
  }

  const manikarumi = experiences.find((e) => e.id === 'manikarumi-pr');
  if (manikarumi) {
    allWorks.push({
      id: manikarumi.id,
      title: 'Manikarumi.id — PR & Event Placement',
      categoryLabel: 'Creative & Digital Projects',
      role: manikarumi.tag,
      group: 'creative',
      period: manikarumi.period,
      summary: manikarumi.summary,
      challenge: manikarumi.challenge,
      strategy: manikarumi.strategy,
      results: manikarumi.results,
      image: manikarumi.image || '/7.png',
      images: [manikarumi.image, ...(manikarumi.extraImages || [])].filter(Boolean),
      link: manikarumi.link,
      linkLabel: manikarumi.linkLabel,
    });
  }

  const duasisi = experiences.find((e) => e.id === 'duasisi-ops');
  if (duasisi) {
    allWorks.push({
      id: duasisi.id,
      title: 'Dua Sisi Laundry — Business & SOP',
      categoryLabel: 'Business & Entrepreneurship',
      role: duasisi.tag,
      group: 'business',
      period: duasisi.period,
      summary: duasisi.summary,
      challenge: duasisi.challenge,
      strategy: duasisi.strategy,
      results: duasisi.results,
      image: duasisi.image || '/3.png',
      images: [duasisi.image, ...(duasisi.extraImages || [])].filter(Boolean),
      link: duasisi.link,
      linkLabel: duasisi.linkLabel,
    });
  }

  projects.forEach((p) => {
    let group: Exclude<WorkCategory, 'all'> = 'tech';
    let catLabel = 'Technology & Software Dev';

    if (p.id === 'sales-dashboard' || p.id === 'media-monitor') {
      group = 'data';
      catLabel = 'Data & Business Intelligence';
    } else if (p.id === 'bpc-canvas') {
      group = 'business';
      catLabel = 'Business & Entrepreneurship';
    } else if (p.id === 'creative-campaign') {
      group = 'creative';
      catLabel = 'Creative & Digital Projects';
    }

    allWorks.push({
      id: p.id,
      title: p.title,
      categoryLabel: catLabel,
      role: p.tag || p.category,
      group,
      period: p.period,
      summary: p.summary,
      challenge: p.challenge,
      strategy: p.strategy,
      results: p.results || [],
      image: p.image || '/15.png',
      images: [p.image, ...(p.extraImages || [])].filter(Boolean),
      slug: PROJECT_SLUG_MAP[p.id],
      link: p.link,
      linkLabel: p.linkLabel,
    });
  });

  const filtered =
    activeCat === 'all' ? allWorks : allWorks.filter((w) => w.group === activeCat);

  const categories: { id: WorkCategory; label: string }[] = [
    { id: 'all', label: lang === 'id' ? 'Semua' : 'All' },
    { id: 'tech', label: 'Tech & Software' },
    { id: 'data', label: 'Data & BI' },
    { id: 'business', label: 'Business' },
    { id: 'creative', label: 'Creative' },
  ];

  return (
    <section
      id="works"
      className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24 scroll-mt-20"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.22em] text-[#667761] mb-2">
            // Selected Works //
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#24201E] leading-[1.05]">
            {lang === 'id' ? (
              <>
                Galeri <span className="editorial-italic text-[#873F50]">Karya Terpilih</span>
              </>
            ) : (
              <>
                Visual <span className="editorial-italic text-[#873F50]">Works Gallery</span>
              </>
            )}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const isActive = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCat(cat.id)}
                className={`relative px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  isActive
                    ? 'text-[#F8F5EF]'
                    : 'bg-[#FCFBF8] text-[#5F5752] border border-[#E2DBD0] hover:border-[#A8B5A0]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="worksFilterPill"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-[#873F50]"
                  />
                )}
                <span className="relative z-10">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Visual-First Masonry/Asymmetric Gallery (Cover Image + Title + Short Label Only) */}
      <motion.div
        variants={editorialStagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-40px' }}
        className="grid grid-cols-1 md:grid-cols-12 gap-6"
      >
        {filtered.map((work, idx) => {
          // 1st item is a wide hero showcase; remaining alternate 7/5 & 5/7 for editorial rhythm
          const colSpan =
            idx === 0
              ? 'md:col-span-12 lg:col-span-8'
              : idx === 1
              ? 'md:col-span-6 lg:col-span-4'
              : idx % 3 === 2
              ? 'md:col-span-6 lg:col-span-5'
              : 'md:col-span-6 lg:col-span-7';

          const heightClass =
            idx === 0 ? 'h-[320px] sm:h-[420px]' : 'h-[280px] sm:h-[340px]';

          return (
            <motion.button
              key={work.id}
              variants={editorialItem}
              layout
              type="button"
              onClick={() =>
                onOpenModal(
                  work.title,
                  work.categoryLabel,
                  work.summary,
                  work.images,
                  work.link,
                  work.linkLabel,
                  undefined,
                  undefined,
                  undefined,
                  undefined,
                  undefined,
                  undefined,
                  {
                    role: work.role,
                    period: work.period,
                    challenge: work.challenge,
                    strategy: work.strategy,
                    results: work.results,
                    caseStudySlug: work.slug,
                  }
                )
              }
              className={`${colSpan} ${heightClass} group relative rounded-[28px] overflow-hidden border border-[#E2DBD0] bg-[#F2EDE4] text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#873F50]`}
            >
              <img
                src={work.image}
                alt={work.title}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />

              {/* Subtle Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#24201E]/85 via-[#24201E]/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300" />

              {/* Minimal Content: Short Category/Role Label + Title */}
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 flex items-end justify-between gap-4">
                <div className="transform transition-transform duration-300 group-hover:-translate-y-1">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#F8F5EF]/90 text-[#873F50] text-[10px] font-bold uppercase tracking-wider mb-2.5">
                    {work.categoryLabel}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl text-[#F8F5EF] leading-tight">
                    {work.title}
                  </h3>
                </div>

                <span className="w-10 h-10 rounded-full bg-[#F8F5EF]/90 text-[#24201E] group-hover:bg-[#873F50] group-hover:text-[#F8F5EF] flex items-center justify-center text-sm font-bold shrink-0 transition-colors">
                  ↗
                </span>
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </section>
  );
}
