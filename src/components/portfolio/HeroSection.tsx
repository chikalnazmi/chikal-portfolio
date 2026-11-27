'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { PortfolioData } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { StorybookMeadowHorizon } from './StorybookMeadow';

interface HeroSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
}

export default function HeroSection({ lang, portfolioData }: HeroSectionProps) {
  const { socials } = portfolioData;

  const roleTag = '// Business Information Systems · Business & Data Strategist //';

  const shortIntro =
    lang === 'id'
      ? 'Menghubungkan analisis bisnis, rekayasa sistem, dan konten kreatif menjadi karya yang terukur.'
      : 'Connecting business analysis, software systems, and creative storytelling into measurable work.';

  const quoteText =
    lang === 'id'
      ? '"Sistem yang baik lahir dari pemahaman bisnis yang tajam, eksekusi yang rapi, dan cerita yang menyentuh manusia."'
      : '"Great systems are born from sharp business insight, clean execution, and stories that resonate."';

  const socialItems = [
    {
      name: 'Instagram',
      href: socials.instagram,
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      name: 'LinkedIn',
      href: socials.linkedin,
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
        </svg>
      ),
    },
    {
      name: 'YouTube',
      href: socials.youtube,
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M21.58 7.19C21.35 6.33 20.67 5.65 19.81 5.42C18.25 5 12 5 12 5C12 5 5.75 5 4.19 5.42C3.33 5.65 2.65 6.33 2.42 7.19C2 8.75 2 12 2 12C2 12 2 15.25 2.42 16.81C2.65 17.67 3.33 18.35 4.19 18.58C5.75 19 12 19 12 19C12 19 18.25 19 19.81 18.58C20.67 18.35 21.35 17.67 21.58 16.81C22 15.25 22 12 22 12C22 12 22 8.75 21.58 7.19ZM10 15V9L15.2 12L10 15Z" />
        </svg>
      ),
    },
    {
      name: 'Medium',
      href: socials.medium,
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
        </svg>
      ),
    },
  ];

  return (
    <section
      id="hero"
      className="relative w-full overflow-hidden bg-[#F8F5EF] pt-8 sm:pt-12 pb-20 sm:pb-24"
    >
      {/* Subtle Pastel Watercolor Washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[540px] h-[540px] rounded-full bg-[#C98291]/18 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 left-1/4 w-[360px] h-[360px] rounded-full bg-[#A8B5A0]/18 blur-[100px]"
      />

      {/* Subtle Thin Editorial Curved Lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 720"
        fill="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
        preserveAspectRatio="none"
      >
        <path
          d="M-60 660C180 560 300 440 240 280C200 175 110 140 20 120"
          stroke="#A8B5A0"
          strokeWidth="0.9"
        />
        <path
          d="M1500 80C1280 140 1180 280 1260 440C1310 540 1390 610 1480 650"
          stroke="#C98291"
          strokeWidth="0.9"
        />
      </svg>

      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[540px]">
          {/* LEFT RAIL: Social Icons + FOLLOW ME */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-2 order-3 lg:order-1 flex lg:flex-col items-center justify-center gap-5 lg:gap-6"
          >
            <div
              aria-hidden="true"
              className="hidden lg:block w-5 h-5 rounded-full border-[3px] border-[#A8B5A0]/50 self-end mr-4 mb-2"
            />
            <div className="hidden lg:block w-px h-14 bg-[#24201E]/25" />

            <div className="flex lg:flex-col items-center gap-4 text-[#24201E]/80">
              {socialItems.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  title={s.name}
                  className="hover:text-[#873F50] hover:-translate-y-0.5 transition-all p-1"
                >
                  {s.icon}
                </a>
              ))}
            </div>

            <span className="hidden lg:inline-block text-[10px] font-mono tracking-[0.28em] uppercase text-[#5F5752] [writing-mode:vertical-rl] rotate-180 mt-2">
              FOLLOW ME
            </span>
          </motion.div>

          {/* CENTER FOCAL POINT */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 order-1 lg:order-2 flex flex-col items-center text-center"
          >
            <div className="relative w-[250px] h-[250px] sm:w-[330px] sm:h-[330px] lg:w-[370px] lg:h-[370px] mb-6">
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-gradient-to-b from-[#C98291]/45 via-[#F2EDE4] to-[#A8B5A0]/35 border border-[#E2DBD0] shadow-[0_24px_60px_-24px_rgba(135,63,80,0.22)]"
              />

              <motion.img
                src="/floral_rose_branch.webp"
                alt=""
                aria-hidden="true"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -left-5 top-8 w-20 sm:w-24 h-auto object-contain opacity-85 z-20 -rotate-12"
              />

              <div className="relative z-10 w-full h-full rounded-full overflow-hidden flex items-end justify-center pt-5">
                <img
                  src={portfolioData.hero?.avatarImg || '/chikal_hero_cutout.webp'}
                  alt="Chikal Nazmi Mahira"
                  className="w-[88%] h-[94%] object-contain object-bottom"
                  style={{
                    transform: `scale(${portfolioData.hero?.avatarScale ?? 1.02}) translateY(${portfolioData.hero?.avatarOffsetY ?? 6}px) translateX(${portfolioData.hero?.avatarOffsetX ?? 0}px)`,
                    transformOrigin: 'bottom center',
                    mixBlendMode: portfolioData.hero?.avatarBlendMode === 'multiply' ? 'multiply' : 'normal',
                  }}
                />
              </div>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[64px] text-[#24201E] leading-[1.02] tracking-tight mb-2.5">
              Chikal Nazmi Mahira
            </h1>

            <p className="font-mono text-xs sm:text-sm tracking-[0.12em] text-[#667761] mb-3">
              {roleTag}
            </p>

            <p className="text-sm text-[#5F5752] max-w-md mb-6 leading-relaxed">
              {shortIntro}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                href="#works"
                className="px-6 py-2.5 rounded-full bg-[#873F50] text-[#F8F5EF] text-xs font-semibold tracking-wide hover:bg-[#6D2E3D] transition-colors"
              >
                Explore Portfolio
              </motion.a>
              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                href="/chikal-nazmi-portfolio.pdf"
                download="Chikal_Nazmi_Mahira_Portfolio.pdf"
                className="px-5 py-2.5 rounded-full bg-[#FCFBF8] border border-[#A8B5A0] text-[#24201E] text-xs font-semibold tracking-wide hover:border-[#873F50] hover:text-[#873F50] transition-colors"
              >
                Download CV
              </motion.a>
            </div>
          </motion.div>

          {/* RIGHT RAIL: Circular Badge + Editorial Quote + Write Me */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="lg:col-span-3 order-2 lg:order-3 flex flex-col items-center lg:items-start justify-between gap-8 lg:gap-12"
          >
            <div className="hidden lg:flex items-center justify-center self-center">
              <div className="relative w-24 h-24 flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <defs>
                    <path
                      id="workTogetherCircle"
                      d="M 50, 50 m -34, 0 a 34,34 0 1,1 68,0 a 34,34 0 1,1 -68,0"
                    />
                  </defs>
                  <circle
                    cx="50"
                    cy="50"
                    r="16"
                    fill="none"
                    stroke="#A8B5A0"
                    strokeWidth="6"
                    strokeOpacity="0.45"
                  />
                  <text className="fill-[#5F5752] text-[9.5px] font-mono tracking-[0.14em]">
                    <textPath href="#workTogetherCircle" startOffset="0%">
                      Let&apos;s work together!
                    </textPath>
                  </text>
                </svg>
              </div>
            </div>

            <div className="max-w-[260px] text-center lg:text-left">
              <div className="font-serif text-4xl leading-none text-[#A8B5A0] mb-2 select-none text-center lg:text-right pr-2">
                &rdquo;
              </div>
              <p className="font-mono text-xs leading-relaxed text-[#5F5752] italic mb-3">
                {quoteText}
              </p>
              <span className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#24201E] text-center lg:text-right">
                — CHIKAL NAZMI
              </span>
            </div>

            <motion.a
              whileHover={{ y: -2 }}
              href="#contact"
              className="group flex flex-col items-center gap-2 self-center lg:self-end lg:mr-4"
            >
              <span className="w-12 h-12 rounded-full border border-[#24201E]/60 group-hover:border-[#873F50] group-hover:bg-[#873F50] group-hover:text-[#F8F5EF] text-[#24201E] flex items-center justify-center transition-colors text-base">
                ↗
              </span>
              <span className="font-mono text-[11px] text-[#5F5752] group-hover:text-[#873F50] transition-colors">
                Write me
              </span>
            </motion.a>
          </motion.div>
        </div>
      </div>

      <StorybookMeadowHorizon className="absolute bottom-0 left-0 right-0 h-24 sm:h-32 z-0 opacity-75" />
    </section>
  );
}
