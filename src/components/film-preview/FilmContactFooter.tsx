'use client';

import React, { useMemo } from 'react';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { resolveMediaSlot, type MediaSlot } from '@/lib/media-utils';
import { Language } from '@/lib/translations';
import { toOptimizedAsset } from '@/components/film-preview/asset-utils';
import {
  PerspectiveTunnelSection,
  type TunnelMediaItem,
} from '@/components/ui/perspective-tunnel-hero';

interface FilmContactFooterProps {
  lang: Language;
  portfolioData: PortfolioData;
}

function formatWhatsAppUrl(
  rawNumber?: string,
  fallbackUrl?: string,
  customPrefill?: string
): string | null {
  const digits = (rawNumber || '').replace(/\D/g, '');
  const message = encodeURIComponent(
    customPrefill || 'Hi Chikal! I found your portfolio and would love to connect with you.'
  );
  if (digits.length >= 8 && digits !== '6281234567890') {
    return `https://wa.me/${digits}?text=${message}`;
  }
  if (fallbackUrl && !fallbackUrl.includes('6281234567890') && fallbackUrl.startsWith('https://wa.me/')) {
    return fallbackUrl;
  }
  return null;
}

export default function FilmContactFooter({
  lang,
  portfolioData,
}: FilmContactFooterProps) {
  const { socials } = portfolioData;
  const footerConfig = portfolioData.footer;

  // Gather unique authentic portfolio documentation across all sections for the tunnel
  const tunnelItems: TunnelMediaItem[] = useMemo(() => {
    const seen = new Set<string>();
    const list: TunnelMediaItem[] = [];

    const push = (
      rawSrc: string | undefined,
      title: string,
      section: string,
      customMedia?: MediaSlot
    ) => {
      const src = toOptimizedAsset(customMedia?.url || rawSrc);
      if (!src || seen.has(src)) return;
      seen.add(src);
      const isUiOrCert = /(?:proj-(?:netra|surveyku|jti|sales|digivla|yarnup|sosmed|video)|cert-|award-(?:edutalk-(?:1st|gold|idea|team)|bc-|def-cert)|org-.*-(?:cert|feed|story|desk))/i.test(
        src
      );
      const fit = customMedia?.fit || (isUiOrCert ? 'contain' : 'cover');
      const media = resolveMediaSlot(customMedia ? { ...customMedia, url: src } : src, {
        alt: title,
        fit,
        focalX: 50,
        focalY: fit === 'cover' ? 22 : 50,
      });
      list.push({ src, title, section, fit, media });
    };

    // 1. Portrait & Graduation Highlights (natural 4:5 / 3:4 fit)
    push(portfolioData.hero?.avatarImg || '/images/optimized/about-portrait.webp', 'Chikal Nazmi', 'Intro');
    const customPortraits = footerConfig?.portraitImages;
    if (customPortraits && customPortraits.length > 0) {
      customPortraits.forEach((src, i) => push(src, `Portrait #${i + 1}`, 'Portrait'));
    } else {
      push('/images/optimized/portrait-formal.webp', 'Chikal Nazmi Mahira', 'Portrait');
      push('/images/optimized/grad-stairs.webp', 'Polinema Graduation', 'Milestone');
      push('/images/optimized/grad-bouquet.webp', 'Graduation Bouquet', 'Milestone');
      push('/images/optimized/hero-almamater.webp', 'Politeknik Negeri Malang', 'Portrait');
      push('/images/optimized/personal-blazer.webp', 'Personal Portrait', 'Milestone');
    }

    // 2. Work Experiences (Activity & Outlet Photography)
    for (const exp of portfolioData.experiences || DEFAULT_PORTFOLIO_DATA.experiences || []) {
      push(exp.image, exp.title, 'Work');
    }

    // 3. Awards Stage & Trophy Photography
    for (const award of portfolioData.awards || DEFAULT_PORTFOLIO_DATA.awards || []) {
      push(award.eventImg, award.title, 'Awards');
    }

    // 4. Organizational Activity Photography (skip portrait IG screenshots in 4:5 cover)
    for (const org of portfolioData.organizations || DEFAULT_PORTFOLIO_DATA.organizations || []) {
      for (const img of org.images || []) {
        if (!/(?:cert|feed|story)/i.test(img)) {
          push(img, org.institution, 'Organization');
        }
      }
    }

    // 5. Fallback / Additional Portrait & Activity Frames
    const customExtra = footerConfig?.extraGalleryImages;
    if (customExtra && customExtra.length > 0) {
      customExtra.forEach((src, i) => push(src, `Archive #${i + 1}`, 'Archive'));
    } else {
      const extraPublic = [
        { src: '/images/optimized/work-manikarumi-1.webp', title: 'Manikarumi Display' },
        { src: '/images/optimized/work-yarnup-1.webp', title: 'YarnUp! Studio' },
        { src: '/images/optimized/work-digivla-1.webp', title: 'PT Digivla' },
        { src: '/images/optimized/work-duasisi-1.webp', title: 'Dua Sisi Laundry' },
        { src: '/images/optimized/proj-jti-3.webp', title: 'JTI Polinema' },
        { src: '/images/optimized/proj-surveyku-3.webp', title: 'SurveyKu Team' },
        { src: '/images/optimized/org-hmti-podium2.webp', title: 'HMTI Polinema' },
        { src: '/images/optimized/org-mengajar-class.webp', title: 'Polinema Mengajar' },
      ];
      for (const item of extraPublic) {
        push(item.src, item.title, 'Archive');
      }
    }

    return list.slice(0, 20);
  }, [footerConfig?.extraGalleryImages, footerConfig?.portraitImages, portfolioData]);

  const whatsappHref = formatWhatsAppUrl(
    socials.whatsappNumber,
    socials.whatsapp,
    footerConfig?.whatsappPrefill
  );

  // Only render social links that have valid configured URLs (no fictitious links)
  const socialLinks = [
    {
      label: 'Instagram',
      href: socials.instagram,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-[1.75]" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
        </svg>
      ),
    },
    {
      label: 'TikTok',
      href: socials.tiktok,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-[1.75]" aria-hidden="true">
          <path d="M14 4v10.5a3.5 3.5 0 1 1-3-3.46" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 4c.8 2.4 2.7 4 5 4.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      label: 'LinkedIn',
      href: socials.linkedin,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-[1.75]" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M8 11v5M8 8v.01M12 16v-5m0 2a2.5 2.5 0 0 1 5 0v3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      label: 'Substack',
      href: footerConfig?.substackUrl ?? 'https://substack.com/@chikalnazmi',
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-[1.75]" aria-hidden="true">
          <path d="M5 4h14M5 8h14M5 12h14v8l-7-4-7 4v-8z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      label: 'YouTube',
      href: socials.youtube,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-[1.75]" aria-hidden="true">
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
          <path d="M10 9.5l5 2.5-5 2.5v-5z" className="fill-current stroke-none" />
        </svg>
      ),
    },
    {
      label: 'Medium',
      href: socials.medium,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <circle cx="7" cy="12" r="4" />
          <ellipse cx="14.5" cy="12" rx="2.2" ry="3.8" />
          <ellipse cx="19" cy="12" rx="1" ry="3.4" />
        </svg>
      ),
    },
    {
      label: 'Email',
      href: socials.email ? `mailto:${socials.email}` : '',
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-[1.75]" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M3.5 7l8.5 6 8.5-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
  ].filter((item) => Boolean(item.href));

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <PerspectiveTunnelSection
      items={tunnelItems}
      tunnelLabel={
        footerConfig?.tunnelTitle?.[lang] ||
        (lang === 'id' ? 'Kisah yang Terus Berlanjut' : 'The Story Continues')
      }
      tunnelTitle={
        footerConfig?.tunnelSubtitle ||
        'Every story has a beginning, but this one is still unfolding.'
      }
      tunnelHint={
        lang === 'id' ? 'Gulir untuk melintasi arsip' : 'Scroll to travel through the archive'
      }
    >
      {/* Centered Typography */}
      <h2 className="font-serif text-4xl sm:text-6xl md:text-7xl tracking-tight text-[#F8F5EF] leading-[1.02] mb-5">
        {footerConfig?.connectKicker || (
          <>
            CONNECT <span className="editorial-italic text-[#F2D5DC]">WITH ME</span>
          </>
        )}
      </h2>

      <p className="max-w-xl text-sm sm:text-base text-[#F8F5EF]/85 leading-relaxed mb-8">
        {footerConfig?.connectDesc?.[lang] ||
          (lang === 'id'
            ? 'Punya ide proyek, ingin berkolaborasi, atau sekadar menyapa? Saya selalu terbuka untuk berdiskusi.'
            : "Have a project in mind, want to collaborate, or simply say hello? I'd love to hear from you.")}
      </p>

      {/* Primary WhatsApp Glass CTA (rendered only when a valid WhatsApp number is configured) */}
      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-white/35 bg-white/15 px-8 py-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#F8F5EF] backdrop-blur-xl shadow-[0_18px_45px_rgba(12,16,12,0.38),inset_0_1px_0_rgba(255,255,255,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/25 hover:border-white/55"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-1/2 -translate-x-[140%] -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-[260%]"
          />
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 fill-none stroke-current stroke-[1.8]"
            aria-hidden="true"
          >
            <path
              d="M20 11.5a8 8 0 0 1-11.8 7L4 19.5l1.1-4A8 8 0 1 1 20 11.5z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>LET&apos;S TALK ON WHATSAPP</span>
        </a>
      )}

      {/* Social Media Connections */}
      <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 max-w-2xl">
        {socialLinks.map((item) => (
          <a
            key={item.label}
            href={item.href}
            target={item.label === 'Email' ? undefined : '_blank'}
            rel={item.label === 'Email' ? undefined : 'noopener noreferrer'}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-4 py-2 text-xs font-medium text-[#F8F5EF]/90 backdrop-blur-md transition-all duration-250 hover:-translate-y-0.5 hover:border-white/45 hover:bg-white/18 hover:text-white"
          >
            {item.icon}
            <span>{item.label}</span>
          </a>
        ))}
      </div>

      {/* Personal Sign-Off & Footer */}
      <div className="mt-10 pt-6 border-t border-white/15 w-full max-w-2xl flex flex-col items-center gap-3">
        <p className="font-serif italic text-base sm:text-lg text-[#F2D5DC]/95">
          &ldquo;{footerConfig?.signOff || 'Thanks for making it all the way here. Hope our paths cross soon!'}&rdquo;
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-[#F8F5EF]/70 font-mono">
          <span>© {new Date().getFullYear()} {footerConfig?.copyrightName || 'Chikal Nazmi Mahira'}</span>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-sans font-semibold text-[#F8F5EF] backdrop-blur-md transition hover:bg-white/20 cursor-pointer"
          >
            <span>{lang === 'id' ? 'Kembali ke Atas' : 'Back to Top'}</span>
            <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </PerspectiveTunnelSection>
  );
}
