'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CertificationItem } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { getMediaImgStyle, resolveMediaSlot } from '@/lib/media-utils';
import { toOptimizedAsset } from '@/components/film-preview/asset-utils';
import type { OpenImageViewerFn } from '@/components/film-preview/GlobalImageViewer';

interface OtherCertificatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  certificates: CertificationItem[];
  kicker?: string;
  onOpenImageViewer?: OpenImageViewerFn;
}

const PLACEHOLDER_ASSET_RE = /^\/(?:[1-9]|1[0-7])\.(?:png|webp|jpg|jpeg)$/i;

function hasAuthenticCertImage(src: string | undefined): boolean {
  if (!src) return false;
  return !PLACEHOLDER_ASSET_RE.test(src.trim());
}

export default function OtherCertificatesModal({
  isOpen,
  onClose,
  lang,
  certificates,
  kicker,
  onOpenImageViewer,
}: OtherCertificatesModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={
            lang === 'id'
              ? 'Sertifikat Pelatihan & Pengembangan Profesional'
              : 'Additional Professional Certificates'
          }
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[88vh] overflow-y-auto lg:overflow-visible rounded-2xl bg-[#242D22] border border-white/22 text-[#F8F5EF] p-4 sm:p-6 shadow-[0_28px_80px_rgba(8,10,8,0.68)]"
          >
            {/* Compact Header */}
            <div className="flex items-center justify-between gap-4 pb-3 mb-4 border-b border-white/15">
              <div>
                <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F2D5DC] mb-0.5">
                  {kicker || 'RevoU & MySkill'}
                </p>
                <h3 className="font-serif text-xl sm:text-2xl text-[#F8F5EF] leading-tight">
                  {lang === 'id' ? 'Sertifikat Lainnya' : 'Other Certificates'}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close certificates popup"
                className="h-9 w-9 shrink-0 rounded-full border border-white/25 bg-white/10 hover:bg-[#873F50]/80 text-[#F8F5EF] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D5DC]"
              >
                ✕
              </button>
            </div>

            {/* 2x2 Landscape Grid on Tablet & Desktop, 1-Column Scrollable on Mobile */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
              {certificates.map((cert, idx) => {
                const optimizedSrc = toOptimizedAsset(cert.image);
                const mediaSlot = resolveMediaSlot(
                  cert.media ? { ...cert.media, url: toOptimizedAsset(cert.media.url) || optimizedSrc } : optimizedSrc,
                  { alt: cert.title, fit: 'contain' }
                );
                const isAuthentic = hasAuthenticCertImage(mediaSlot.url);

                return (
                  <div
                    key={cert.id || `other-cert-${idx}`}
                    className="flex flex-col sm:flex-row items-stretch gap-3.5 rounded-xl border border-white/18 bg-[#2E3A2B]/65 p-3 sm:p-3.5"
                  >
                    {/* Left: Landscape Certificate Preview */}
                    {isAuthentic ? (
                      <button
                        type="button"
                        onClick={() => onOpenImageViewer?.(cert.title, [mediaSlot.url])}
                        aria-label={`Enlarge ${cert.title}`}
                        className="group relative w-full sm:w-[54%] aspect-[16/10] shrink-0 overflow-hidden rounded-lg border border-white/20 bg-[#171E16] p-1.5 flex items-center justify-center cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D5DC]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={mediaSlot.url}
                          alt={mediaSlot.alt || cert.title}
                          style={getMediaImgStyle(mediaSlot)}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </button>
                    ) : (
                      <div className="w-full sm:w-[54%] aspect-[16/10] shrink-0 rounded-lg border border-dashed border-white/25 bg-[#1B231A]/75 p-3 flex flex-col items-center justify-center text-center">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F2D5DC] mb-1">
                          {cert.issuer}
                        </span>
                        <span className="text-[11px] sm:text-xs text-[#F8F5EF]/70 leading-snug">
                          {lang === 'id'
                            ? 'Menunggu file sertifikat asli'
                            : 'Original certificate file pending'}
                        </span>
                      </div>
                    )}

                    {/* Right: Provider, Year & Title */}
                    <div className="flex-1 flex flex-col justify-center min-w-0 py-0.5">
                      <span className="block text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F2D5DC] mb-1">
                        {cert.issuer}
                        {cert.year ? ` · ${cert.year}` : ''}
                      </span>
                      <h4 className="font-serif text-base sm:text-lg text-[#F8F5EF] leading-snug">
                        {cert.title}
                      </h4>
                      {isAuthentic && (
                        <span className="mt-2 text-[11px] font-medium text-[#F8F5EF]/65">
                          {lang === 'id' ? 'Klik gambar untuk perbesar ↗' : 'Click image to enlarge ↗'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
