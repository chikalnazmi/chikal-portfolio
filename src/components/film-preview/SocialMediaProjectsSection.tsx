'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { OpenModalFn } from '@/components/portfolio/types';

interface SocialMediaProjectsSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
  onOpenModal: OpenModalFn;
}

export default function SocialMediaProjectsSection({
  lang,
  portfolioData,
  onOpenModal,
}: SocialMediaProjectsSectionProps) {
  const creator = portfolioData.creatorAccounts || DEFAULT_PORTFOLIO_DATA.creatorAccounts;

  const socialProjects = [
    {
      id: 'sm-yarnup',
      category: 'Digital Campaign & Analytics',
      title: `${creator.yarnup.name} (${creator.yarnup.handle})`,
      metric: creator.yarnup.stats,
      image: creator.yarnup.centerImg || '/5.png',
      images: [creator.yarnup.centerImg, creator.yarnup.leftPhoneImg, creator.yarnup.rightPhoneImg].filter(Boolean),
      description: creator.yarnup.centerDesc,
      link: creator.yarnup.link,
    },
    {
      id: 'sm-manikarumi',
      category: 'Social Media & Event PR',
      title: `${creator.manikarumi.name} (${creator.manikarumi.handle})`,
      metric: creator.manikarumi.stats,
      image: creator.manikarumi.centerImg || '/7.png',
      images: [creator.manikarumi.centerImg, creator.manikarumi.leftPhoneImg, creator.manikarumi.rightPhoneImg].filter(Boolean),
      description: creator.manikarumi.centerDesc,
      link: creator.manikarumi.link,
    },
    {
      id: 'sm-personal',
      category: 'Content Creation & Strategy',
      title: `${creator.personal.name} (${creator.personal.handle})`,
      metric: creator.personal.stats,
      image: creator.personal.centerImg || '/1.png',
      images: [creator.personal.centerImg, creator.personal.leftPhoneImg, creator.personal.rightPhoneImg].filter(Boolean),
      description: creator.personal.centerDesc,
      link: creator.personal.link,
    },
    {
      id: 'sm-duasisi',
      category: 'Social Media Management',
      title: `${creator.duasisi.name} (${creator.duasisi.handle})`,
      metric: creator.duasisi.stats,
      image: creator.duasisi.leftPhoneImg || '/4.png',
      images: [creator.duasisi.leftPhoneImg, creator.duasisi.rightPhoneImg, '/3.png'].filter(Boolean),
      description: creator.duasisi.centerDesc,
      link: creator.duasisi.link,
    },
  ];

  return (
    <section
      id="fp-social"
      className="w-full bg-[#F8F5EF] text-[#24201E] py-16 sm:py-24 border-t border-[#E2DBD0]"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.55 }}
          className="mb-10"
        >
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.22em] text-[#873F50] mb-2">
            {'// Social Media & Digital Marketing //'}
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#24201E] leading-[1.08]">
            {lang === 'id' ? (
              <>
                Social Media <span className="editorial-italic text-[#873F50]">Projects</span>
              </>
            ) : (
              <>
                Social Media <span className="editorial-italic text-[#873F50]">Projects</span>
              </>
            )}
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {socialProjects.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              whileHover={{ y: -3 }}
              onClick={() =>
                onOpenModal(
                  item.title,
                  item.category,
                  item.description,
                  item.images,
                  item.link,
                  item.title
                )
              }
              className="group rounded-3xl bg-[#FCFBF8] border border-[#E2DBD0] hover:border-[#873F50] overflow-hidden text-left cursor-pointer flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="aspect-[4/3] w-full bg-[#F2EDE4] relative overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#873F50] text-[#F8F5EF] text-[9px] font-bold uppercase tracking-wider">
                    {item.category}
                  </span>
                </div>
                <div className="p-4 sm:p-5">
                  <h3 className="font-serif text-lg sm:text-xl text-[#24201E] leading-snug mb-1">
                    {item.title}
                  </h3>
                  <p className="text-[11px] font-semibold text-[#667761]">{item.metric}</p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
