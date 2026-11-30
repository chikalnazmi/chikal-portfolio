'use client';

import React, { useMemo } from 'react';
import { useReducedMotion } from 'framer-motion';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { getMediaImgStyle, resolveMediaSlot, type MediaSlot } from '@/lib/media-utils';
import { Language } from '@/lib/translations';
import { toOptimizedAsset } from '@/components/film-preview/asset-utils';

interface AwardsAchievementsSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
}

interface ExhibitionPhoto {
  id: string;
  src: string;
  alt: string;
  media: MediaSlot;
}

export default function AwardsAchievementsSection({
  lang,
  portfolioData,
}: AwardsAchievementsSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const awards = useMemo(
    () =>
      portfolioData.awards && portfolioData.awards.length > 0
        ? portfolioData.awards
        : DEFAULT_PORTFOLIO_DATA.awards,
    [portfolioData.awards]
  );

  // Distribute authentic documentation photos across three alternating rows
  const { rowOne, rowTwo, rowThree } = useMemo(() => {
    const photos: ExhibitionPhoto[] = [];
    const seen = new Set<string>();

    const sortedAwards = [...awards].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

    sortedAwards.forEach((award, idx) => {
      const candidates: Array<{ src: string; slot?: MediaSlot }> = [
        {
          src: toOptimizedAsset(award.eventMedia?.url || award.eventImg),
          slot: award.eventMedia,
        },
        {
          src: toOptimizedAsset(award.certMedia?.url || award.certImg),
          slot: award.certMedia,
        },
        ...(award.extraImages || []).map((img) => ({ src: toOptimizedAsset(img) })),
      ].filter((c) => Boolean(c.src));

      candidates.forEach((cand, imgIdx) => {
        if (!cand.src || seen.has(cand.src)) return;
        seen.add(cand.src);
        const media = resolveMediaSlot(cand.slot || cand.src, {
          alt: `${award.title} — ${award.organizer}`,
          fit: 'contain',
        });
        photos.push({
          id: `${award.id || `award-${idx}`}-${imgIdx}`,
          src: media.url,
          alt: media.alt || `${award.title} — ${award.organizer}`,
          media,
        });
      });
    });

    if (photos.length < 9) {
      awards.forEach((award, idx) => {
        [award.eventImg, award.certImg]
          .filter(Boolean)
          .map(toOptimizedAsset)
          .forEach((src, i) => {
            if (photos.length < 12) {
              const media = resolveMediaSlot(src, {
                alt: `${award.title} — ${award.organizer}`,
                fit: 'contain',
              });
              photos.push({
                id: `extra-${award.id || idx}-${i}`,
                src: media.url,
                alt: media.alt || `${award.title} — ${award.organizer}`,
                media,
              });
            }
          });
      });
    }

    const r1 = photos.filter((_, i) => i % 3 === 0);
    const r2 = photos.filter((_, i) => i % 3 === 1);
    const r3 = photos.filter((_, i) => i % 3 === 2);

    const ensureMin = (bucket: ExhibitionPhoto[], offset: number) => {
      if (bucket.length >= 4 || photos.length === 0) return bucket;
      const out = [...bucket];
      for (let i = 0; out.length < 4; i++) {
        const candidate = photos[(i + offset) % photos.length];
        if (candidate && out[out.length - 1]?.src !== candidate.src) {
          out.push({ ...candidate, id: `${candidate.id}-pad-${i}` });
        } else if (photos.length === 1) {
          break;
        }
      }
      return out;
    };

    return {
      rowOne: ensureMin(r1, 0),
      rowTwo: ensureMin(r2, 1),
      rowThree: ensureMin(r3, 2),
    };
  }, [awards]);

  const copies = prefersReducedMotion ? [0] : [0, 1];

  return (
    <section
      id="fp-awards"
      className="relative w-full bg-transparent text-[#F8F5EF] py-16 sm:py-24 overflow-x-clip"
    >
      <style>{`
        @keyframes awardsDriftSlow {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes awardsDriftSlowAlt {
          0% { transform: translate3d(-50%, 0, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        .awards-track-a {
          animation: awardsDriftSlow 40s linear infinite;
          will-change: transform;
        }
        .awards-track-b {
          animation: awardsDriftSlowAlt 46s linear infinite;
          will-change: transform;
        }
        .awards-track-c {
          animation: awardsDriftSlow 44s linear infinite;
          will-change: transform;
        }
      `}</style>

      <div className="relative max-w-[1440px] mx-auto min-h-[580px] sm:min-h-[680px] lg:min-h-[760px] flex flex-col justify-between">
        {/* Top-Centered Main Section Heading */}
        <div className="relative z-20 text-center max-w-2xl mx-auto px-5 sm:px-8 mb-8 lg:mb-10">
          <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#F2D5DC]/90 mb-2">
            AWARDS &amp; ACHIEVEMENTS
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#F8F5EF] leading-[1.08]">
            {lang === 'id' ? (
              <>
                Penghargaan &amp;{' '}
                <span className="editorial-italic text-[#F2D5DC]">Kompetisi</span>
              </>
            ) : (
              <>
                Awards &amp;{' '}
                <span className="editorial-italic text-[#F2D5DC]">Achievements</span>
              </>
            )}
          </h2>
        </div>

        {/* Minimal Editorial Achievement Index — Upper-Left Corner */}
        <div className="relative lg:absolute lg:left-12 lg:top-28 z-20 px-5 sm:px-8 lg:px-0 max-w-sm lg:max-w-[330px] mb-8 lg:mb-0">
          <div
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute -inset-8 -z-10 rounded-3xl"
            style={{
              background:
                'radial-gradient(circle at 30% 30%, rgba(46, 57, 43, 0.72) 0%, rgba(46, 57, 43, 0) 75%)',
            }}
          />

          <ul className="space-y-2.5 border-l border-white/25 pl-3.5">
            {awards.map((award, idx) => (
              <li key={award.id || `award-idx-${idx}`}>
                <p className="font-serif text-sm sm:text-[15px] text-[#F8F5EF] leading-snug">
                  {award.title}
                </p>
                <p className="text-[11px] text-[#F2D5DC]/85 leading-tight mt-0.5">
                  {award.organizer} · {award.year}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Large, Consistently Tilted 3D Continuous Horizontal Gallery */}
        <div
          className="relative w-full lg:pl-[18%] py-16 sm:py-24 lg:py-28 overflow-x-clip"
          style={{
            perspective: '1150px',
            maskImage:
              'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
          }}
        >
          <div
            className="flex flex-col gap-4 sm:gap-6 origin-center"
            style={{
              transform: 'rotateX(14deg) rotateY(-20deg) rotateZ(4deg)',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Row 1: Moves Left */}
            <div
              className={`flex w-max items-center ${
                prefersReducedMotion ? 'overflow-x-auto max-w-full px-5' : 'awards-track-a'
              }`}
              style={{ transform: 'translateZ(24px)' }}
            >
              {copies.map((copyIdx) => (
                <div
                  key={`a-copy-${copyIdx}`}
                  aria-hidden={copyIdx === 1 || undefined}
                  className="flex shrink-0 items-center gap-4 sm:gap-6 pr-4 sm:pr-6"
                >
                  {rowOne.map((photo, idx) => (
                    <figure
                      key={`a-${copyIdx}-${photo.id}-${idx}`}
                      className="shrink-0 w-[230px] sm:w-[310px] lg:w-[370px] aspect-[4/3] rounded-xl overflow-hidden border border-white/20 bg-[#293326]/45 shadow-[0_20px_46px_rgba(12,16,12,0.34)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        style={getMediaImgStyle(photo.media)}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="w-full h-full object-contain p-1.5 select-none"
                      />
                    </figure>
                  ))}
                </div>
              ))}
            </div>

            {/* Row 2: Moves Right (Opposite Direction) */}
            <div
              className={`flex w-max items-center ${
                prefersReducedMotion ? 'overflow-x-auto max-w-full px-5' : 'awards-track-b'
              }`}
              style={{ transform: 'translateZ(0px)' }}
            >
              {copies.map((copyIdx) => (
                <div
                  key={`b-copy-${copyIdx}`}
                  aria-hidden={copyIdx === 1 || undefined}
                  className="flex shrink-0 items-center gap-4 sm:gap-6 pr-4 sm:pr-6"
                >
                  {rowTwo.map((photo, idx) => (
                    <figure
                      key={`b-${copyIdx}-${photo.id}-${idx}`}
                      className="shrink-0 w-[230px] sm:w-[310px] lg:w-[370px] aspect-[4/3] rounded-xl overflow-hidden border border-white/20 bg-[#293326]/45 shadow-[0_20px_46px_rgba(12,16,12,0.34)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        style={getMediaImgStyle(photo.media)}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="w-full h-full object-contain p-1.5 select-none"
                      />
                    </figure>
                  ))}
                </div>
              ))}
            </div>

            {/* Row 3: Moves Left (Same Direction as Row 1) */}
            <div
              className={`flex w-max items-center ${
                prefersReducedMotion ? 'overflow-x-auto max-w-full px-5' : 'awards-track-c'
              }`}
              style={{ transform: 'translateZ(-22px)' }}
            >
              {copies.map((copyIdx) => (
                <div
                  key={`c-copy-${copyIdx}`}
                  aria-hidden={copyIdx === 1 || undefined}
                  className="flex shrink-0 items-center gap-4 sm:gap-6 pr-4 sm:pr-6"
                >
                  {rowThree.map((photo, idx) => (
                    <figure
                      key={`c-${copyIdx}-${photo.id}-${idx}`}
                      className="shrink-0 w-[230px] sm:w-[310px] lg:w-[370px] aspect-[4/3] rounded-xl overflow-hidden border border-white/20 bg-[#293326]/45 shadow-[0_20px_46px_rgba(12,16,12,0.34)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        style={getMediaImgStyle(photo.media)}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="w-full h-full object-contain p-1.5 select-none"
                      />
                    </figure>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
