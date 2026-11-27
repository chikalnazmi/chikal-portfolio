'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { OpenModalFn, PROJECT_SLUG_MAP } from '@/components/portfolio/types';

interface EditorialGallerySectionProps {
  lang: Language;
  portfolioData: PortfolioData;
  onOpenModal: OpenModalFn;
}

type GalleryCategory = 'all' | 'organization' | 'entrepreneurship' | 'content' | 'personal';

interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<GalleryCategory, 'all'>;
  categoryLabel: string;
  image: string;
  images: string[];
  description: string;
  link?: string;
  linkLabel?: string;
  slug?: string;
}

export default function EditorialGallerySection({
  lang,
  portfolioData,
  onOpenModal,
}: EditorialGallerySectionProps) {
  const [activeCat, setActiveCat] = useState<GalleryCategory>('all');

  const organizations =
    portfolioData.organizations && portfolioData.organizations.length > 0
      ? portfolioData.organizations
      : DEFAULT_PORTFOLIO_DATA.organizations || [];

  const projects =
    portfolioData.projects && portfolioData.projects.length > 0
      ? portfolioData.projects
      : DEFAULT_PORTFOLIO_DATA.projects || [];

  const experiences =
    portfolioData.experiences && portfolioData.experiences.length > 0
      ? portfolioData.experiences
      : DEFAULT_PORTFOLIO_DATA.experiences || [];

  const creator = portfolioData.creatorAccounts || DEFAULT_PORTFOLIO_DATA.creatorAccounts;

  const items: GalleryItem[] = [
    // Organization & Leadership
    ...organizations.slice(0, 3).map((org) => ({
      id: `org-${org.id}`,
      title: org.role,
      subtitle: `${org.institution} · ${org.period}`,
      category: 'organization' as const,
      categoryLabel: 'Organization & Leadership',
      image: org.images?.[0] || '/11.png',
      images: org.images && org.images.length > 0 ? org.images : ['/11.png'],
      description: org.desc,
      link: org.link,
      linkLabel: org.linkLabel,
    })),

    // Entrepreneurship
    ...experiences
      .filter((e) => e.id === 'yarnup-brand' || e.id === 'duasisi-ops')
      .map((exp) => ({
        id: `ent-${exp.id}`,
        title: exp.title,
        subtitle: exp.period,
        category: 'entrepreneurship' as const,
        categoryLabel: 'Entrepreneurship',
        image: exp.image || '/5.png',
        images: [exp.image, ...(exp.extraImages || [])].filter(Boolean),
        description: exp.summary,
        link: exp.link,
        linkLabel: exp.linkLabel,
      })),

    // Content Creation
    {
      id: 'cc-yarnup',
      title: `${creator.yarnup.name} (${creator.yarnup.handle})`,
      subtitle: creator.yarnup.stats,
      category: 'content',
      categoryLabel: 'Content Creation',
      image: creator.yarnup.centerImg || '/5.png',
      images: [creator.yarnup.centerImg, creator.yarnup.leftPhoneImg, creator.yarnup.rightPhoneImg].filter(Boolean),
      description: creator.yarnup.centerDesc,
      link: creator.yarnup.link,
      linkLabel: `Instagram ${creator.yarnup.handle}`,
    },
    {
      id: 'cc-manikarumi',
      title: `${creator.manikarumi.name} (${creator.manikarumi.handle})`,
      subtitle: creator.manikarumi.stats,
      category: 'content',
      categoryLabel: 'Content Creation',
      image: creator.manikarumi.centerImg || '/7.png',
      images: [creator.manikarumi.centerImg, creator.manikarumi.leftPhoneImg, creator.manikarumi.rightPhoneImg].filter(Boolean),
      description: creator.manikarumi.centerDesc,
      link: creator.manikarumi.link,
      linkLabel: `Instagram ${creator.manikarumi.handle}`,
    },

    // Personal Projects & Travel
    ...projects.slice(0, 2).map((p) => ({
      id: `proj-${p.id}`,
      title: p.title,
      subtitle: `${p.tag} · ${p.period}`,
      category: 'personal' as const,
      categoryLabel: 'Personal Projects & Travel',
      image: p.image || '/15.png',
      images: [p.image, ...(p.extraImages || [])].filter(Boolean),
      description: p.summary,
      link: p.link,
      linkLabel: p.linkLabel,
      slug: PROJECT_SLUG_MAP[p.id],
    })),
    {
      id: 'travel-journal',
      title: lang === 'id' ? 'Travel & Visual Journal' : 'Travel & Visual Journal',
      subtitle: creator.personal.handle,
      category: 'personal',
      categoryLabel: 'Personal Projects & Travel',
      image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=600&fit=crop',
      images: ['https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=600&fit=crop'],
      description: creator.personal.centerDesc,
      link: creator.personal.link,
      linkLabel: `Instagram ${creator.personal.handle}`,
    },
  ];

  const filtered = activeCat === 'all' ? items : items.filter((item) => item.category === activeCat);

  const tabs: { id: GalleryCategory; label: string }[] = [
    { id: 'all', label: lang === 'id' ? 'Semua' : 'All' },
    { id: 'organization', label: 'Organization & Leadership' },
    { id: 'entrepreneurship', label: 'Entrepreneurship' },
    { id: 'content', label: 'Content Creation' },
    { id: 'personal', label: 'Personal Projects & Travel' },
  ];

  return (
    <section
      id="fp-gallery"
      className="w-full bg-[#F2EDE4]/55 text-[#24201E] py-16 sm:py-24 border-t border-[#E2DBD0]"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="inline-block text-[11px] font-mono uppercase tracking-[0.22em] text-[#667761] mb-2">
              {'// Gallery & Activities //'}
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#24201E] leading-[1.08]">
              {lang === 'id' ? (
                <>
                  Organisasi, Usaha &amp; <span className="editorial-italic text-[#873F50]">Kreativitas</span>
                </>
              ) : (
                <>
                  Leadership, Ventures &amp; <span className="editorial-italic text-[#873F50]">Creative Side</span>
                </>
              )}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCat(tab.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer border transition-colors ${
                  activeCat === tab.id
                    ? 'bg-[#873F50] text-[#F8F5EF] border-[#873F50]'
                    : 'bg-[#FCFBF8] text-[#5F5752] border-[#E2DBD0] hover:border-[#A8B5A0]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Proportional Asymmetric Editorial Grid (No oversized full-screen images) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
          {filtered.map((item, idx) => {
            const colSpan =
              idx % 5 === 0
                ? 'lg:col-span-6'
                : idx % 5 === 1 || idx % 5 === 2
                ? 'lg:col-span-3'
                : 'lg:col-span-6';

            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25) }}
                whileHover={{ y: -3 }}
                onClick={() =>
                  onOpenModal(
                    item.title,
                    item.categoryLabel,
                    item.description,
                    item.images,
                    item.link,
                    item.linkLabel,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    { caseStudySlug: item.slug }
                  )
                }
                className={`${colSpan} group rounded-3xl bg-[#FCFBF8] border border-[#E2DBD0] hover:border-[#873F50] overflow-hidden text-left cursor-pointer flex flex-col justify-between transition-colors`}
              >
                <div>
                  <div className="h-48 sm:h-52 w-full bg-[#F2EDE4] relative overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#F8F5EF]/95 border border-[#E2DBD0] text-[9px] font-bold uppercase tracking-wider text-[#667761]">
                      {item.categoryLabel}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-serif text-xl text-[#24201E] leading-snug line-clamp-2 mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#5F5752] truncate">{item.subtitle}</p>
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
