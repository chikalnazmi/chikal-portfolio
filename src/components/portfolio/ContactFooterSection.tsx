'use client';

import React from 'react';
import { PortfolioData } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { StorybookMeadowHorizon } from './StorybookMeadow';

interface ContactFooterSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
}

export default function ContactFooterSection({
  lang,
  portfolioData,
}: ContactFooterSectionProps) {
  const { socials } = portfolioData;

  return (
    <footer
      id="contact"
      className="relative w-full pt-8 pb-14 scroll-mt-20 overflow-hidden bg-gradient-to-b from-[#F8F5EF] to-[#F2EDE4]/85"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
      <div className="relative rounded-[36px] bg-[#FCFBF8]/95 border border-[#E2DBD0] px-6 py-12 sm:px-12 sm:py-16 overflow-hidden">

        <div className="relative z-10 max-w-2xl">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.24em] text-[#667761] mb-3">
            {lang === 'id' ? 'Kontak & Kolaborasi' : 'Contact & Collaboration'}
          </span>

          <h2 className="font-serif text-3xl sm:text-5xl text-[#24201E] leading-[1.08] mb-4">
            {lang === 'id' ? (
              <>
                Mari berdiskusi dan membangun sesuatu yang <span className="editorial-italic text-[#873F50]">bermakna</span>.
              </>
            ) : (
              <>
                Let&apos;s connect and build something <span className="editorial-italic text-[#873F50]">meaningful</span>.
              </>
            )}
          </h2>

          <p className="text-sm sm:text-base text-[#5F5752] leading-relaxed mb-8">
            {lang === 'id'
              ? 'Terbuka untuk peluang magang, kolaborasi proyek bisnis & teknologi, serta kemitraan kreatif.'
              : 'Open to internship opportunities, business & technology collaborations, and creative partnerships.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-7">
            <a
              href={`mailto:${socials.email}`}
              className="px-6 py-3 rounded-full bg-[#873F50] text-[#F8F5EF] text-xs sm:text-sm font-semibold hover:bg-[#6D2E3D]"
            >
              {socials.email}
            </a>
            <a
              href={socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full bg-[#FCFBF8] border border-[#A8B5A0] text-[#24201E] text-xs sm:text-sm font-semibold hover:border-[#873F50]"
            >
              LinkedIn ↗
            </a>
            <a
              href={socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full bg-[#FCFBF8] border border-[#E2DBD0] text-[#24201E] text-xs sm:text-sm font-semibold hover:border-[#873F50]"
            >
              Instagram ↗
            </a>
            <a
              href={socials.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full bg-[#EEF1EB] border border-[#CFD6CA] text-[#465442] text-xs sm:text-sm font-semibold"
            >
              WhatsApp ↗
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#5F5752]">
            <a href={socials.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-[#873F50]">
              YouTube ↗
            </a>
            <span>·</span>
            <a href={socials.medium} target="_blank" rel="noopener noreferrer" className="hover:text-[#873F50]">
              Medium ↗
            </a>
            <span>·</span>
            <a href="https://substack.com/@chikalnazmi" target="_blank" rel="noopener noreferrer" className="hover:text-[#873F50]">
              Substack ↗
            </a>
            <span>·</span>
            <a href={socials.tiktok} target="_blank" rel="noopener noreferrer" className="hover:text-[#873F50]">
              TikTok ↗
            </a>
          </div>
        </div>
      </div>

      {/* Minimal Bottom Footer */}
      <div className="mt-8 pt-6 border-t border-[#E2DBD0] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5F5752]">
        <div className="flex flex-wrap items-center gap-5 font-medium">
          <a href="#about" className="hover:text-[#873F50]">About</a>
          <a href="#education" className="hover:text-[#873F50]">Education</a>
          <a href="#journey" className="hover:text-[#873F50]">Journey</a>
          <a href="#works" className="hover:text-[#873F50]">Works</a>
          <a href="#social-media" className="hover:text-[#873F50]">Social</a>
          <a href="#beyond" className="hover:text-[#873F50]">Beyond</a>
        </div>
        <div>
          © {new Date().getFullYear()} Chikal Nazmi Mahira
        </div>
      </div>
      </div>
      <StorybookMeadowHorizon className="mt-6 h-24 sm:h-32 opacity-80" />
    </footer>
  );
}
