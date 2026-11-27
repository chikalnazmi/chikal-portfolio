'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { PortfolioData } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';

interface BeyondWorkSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
}

export default function BeyondWorkSection({
  lang,
  portfolioData,
}: BeyondWorkSectionProps) {
  const mediumUrl = portfolioData.socials?.medium || 'https://medium.com/@chikalnazmi';
  const youtubeUrl = portfolioData.socials?.youtube || 'https://www.youtube.com/@chikalnazmi';

  const items = [
    {
      tag: 'Writing · Medium & Substack',
      title: lang === 'id' ? 'Esai & Refleksi' : 'Essays & Reflections',
      image: 'https://images.unsplash.com/photo-1455390582262-044cdead2708?q=80&w=800&fit=crop',
      links: [
        { label: 'Medium ↗', href: mediumUrl },
        { label: 'Substack ↗', href: 'https://substack.com/@chikalnazmi' },
      ],
      span: 'lg:col-span-6',
    },
    {
      tag: 'YouTube & Vlogging',
      title: lang === 'id' ? 'Vlog & Lifestyle Video' : 'Vlogs & Lifestyle Video',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&fit=crop',
      links: [{ label: 'YouTube ↗', href: youtubeUrl }],
      span: 'lg:col-span-6',
    },
    {
      tag: 'Travel & Lifestyle',
      title: lang === 'id' ? 'Dokumentasi Perjalanan' : 'Travel & Visual Journal',
      image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=800&fit=crop',
      links: [{ label: '@chikalnazmi ↗', href: portfolioData.socials?.instagram || 'https://instagram.com/chikalnazmi' }],
      span: 'lg:col-span-5',
    },
    {
      tag: 'Handmade Crafts · YarnUp!',
      title: lang === 'id' ? 'Rajutan & Karya Kreatif' : 'Yarn & Handmade Crafts',
      image: '/5.png',
      links: [{ label: '@yarnup.official ↗', href: 'https://instagram.com/yarnup.official' }],
      span: 'lg:col-span-7',
    },
  ];

  return (
    <section
      id="beyond"
      className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24 scroll-mt-20"
    >
      <div className="mb-10">
        <span className="inline-block text-[11px] font-mono uppercase tracking-[0.22em] text-[#667761] mb-2">
          // Beyond Work //
        </span>
        <h2 className="font-serif text-3xl sm:text-5xl text-[#24201E] leading-[1.05]">
          {lang === 'id' ? (
            <>
              Sisi Kreatif &amp; <span className="editorial-italic text-[#873F50]">Minat Personal</span>
            </>
          ) : (
            <>
              Creative Side &amp; <span className="editorial-italic text-[#873F50]">Personal World</span>
            </>
          )}
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {items.map((item, idx) => (
          <motion.article
            key={idx}
            whileHover={{ y: -4 }}
            className={`${item.span} group rounded-[28px] bg-[#FCFBF8] border border-[#E2DBD0] overflow-hidden flex flex-col justify-between`}
          >
            <div className="h-60 sm:h-72 w-full bg-[#F2EDE4] relative overflow-hidden">
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#F8F5EF]/95 border border-[#E2DBD0] text-[10px] font-bold uppercase tracking-wider text-[#667761]">
                {item.tag}
              </span>
            </div>

            <div className="p-5 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-serif text-2xl text-[#24201E]">{item.title}</h3>
              <div className="flex flex-wrap gap-2">
                {item.links.map((lnk) => (
                  <a
                    key={lnk.label}
                    href={lnk.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-[#F2EDE4] border border-[#E2DBD0] text-xs font-semibold text-[#873F50] hover:bg-[#873F50] hover:text-[#F8F5EF] transition-colors"
                  >
                    {lnk.label}
                  </a>
                ))}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
