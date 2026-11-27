'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Language } from '@/lib/translations';
import { ModalPayload, getDomainBadge } from './types';

interface DetailModalProps {
  modalData: ModalPayload;
  activePhoto: number;
  setActivePhoto: React.Dispatch<React.SetStateAction<number>>;
  onClose: () => void;
  lang: Language;
}

export default function DetailModal({
  modalData,
  activePhoto,
  setActivePhoto,
  onClose,
  lang,
}: DetailModalProps) {
  useEffect(() => {
    if (!modalData.isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (modalData.images.length > 1) {
        if (e.key === 'ArrowLeft') {
          setActivePhoto((prev) => (prev > 0 ? prev - 1 : modalData.images.length - 1));
        } else if (e.key === 'ArrowRight') {
          setActivePhoto((prev) => (prev < modalData.images.length - 1 ? prev + 1 : 0));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [modalData.isOpen, modalData.images.length, onClose, setActivePhoto]);

  return (
    <AnimatePresence>
      {modalData.isOpen && (() => {
        const currentImg = modalData.images[activePhoto] || modalData.images[0] || '/11.png';
        const hasMultiple = modalData.images.length > 1;

        return (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={modalData.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#24201E]/85 backdrop-blur-sm select-none"
            onClick={onClose}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 14 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="bg-[#FCFBF8] rounded-2xl sm:rounded-3xl max-w-5xl w-full max-h-[92vh] shadow-2xl border border-[#E2DBD0] p-4 sm:p-6 relative flex flex-col md:flex-row gap-5 overflow-y-auto md:overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Left Visual Stage */}
              <div className="w-full md:w-[58%] flex flex-col justify-between h-auto md:h-[78vh] shrink-0">
                <div className="relative w-full flex-1 min-h-[260px] sm:min-h-[380px] md:min-h-0 rounded-2xl overflow-hidden bg-[#F2EDE4] border border-[#E2DBD0] flex items-center justify-center">
                  <img
                    src={currentImg}
                    alt={`${modalData.title} ${activePhoto + 1}`}
                    className="max-w-full max-h-full object-contain p-2 sm:p-3"
                  />

                  {hasMultiple && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActivePhoto((prev) =>
                            prev > 0 ? prev - 1 : modalData.images.length - 1
                          );
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FCFBF8]/95 text-[#24201E] shadow-lg border border-[#E2DBD0] flex items-center justify-center text-xl font-bold cursor-pointer"
                        aria-label="Previous Photo"
                      >
                        ‹
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActivePhoto((prev) =>
                            prev < modalData.images.length - 1 ? prev + 1 : 0
                          );
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FCFBF8]/95 text-[#24201E] shadow-lg border border-[#E2DBD0] flex items-center justify-center text-xl font-bold cursor-pointer"
                        aria-label="Next Photo"
                      >
                        ›
                      </button>
                    </>
                  )}

                  <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#24201E]/80 text-[#F8F5EF] text-[11px] font-mono">
                    {activePhoto + 1} / {modalData.images.length}
                  </div>
                </div>

                {hasMultiple && (
                  <div className="mt-3 flex items-center gap-2 overflow-x-auto py-1">
                    {modalData.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActivePhoto(idx)}
                        className={`relative w-20 aspect-[4/3] rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                          idx === activePhoto
                            ? 'border-[#873F50]'
                            : 'border-[#E2DBD0] opacity-65'
                        }`}
                      >
                        <img src={img} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Narrative & Contributions */}
              <div className="w-full md:w-[42%] flex flex-col justify-between h-auto md:h-[78vh]">
                <div className="overflow-y-auto pr-1 space-y-4">
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2DBD0]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#873F50] bg-[#F6E8EC] px-3 py-1 rounded-full">
                      {modalData.category}
                    </span>
                    <button
                      onClick={onClose}
                      className="w-9 h-9 rounded-full bg-[#F2EDE4] hover:bg-[#873F50] hover:text-[#F8F5EF] text-[#24201E] flex items-center justify-center font-bold cursor-pointer transition-colors"
                      aria-label="Close"
                    >
                      ✕
                    </button>
                  </div>

                  <div>
                    {modalData.role && (
                      <span className="text-xs font-mono text-[#667761] block mb-1">
                        {modalData.role} {modalData.period ? `· ${modalData.period}` : ''}
                      </span>
                    )}
                    <h3 className="font-serif text-2xl sm:text-3xl text-[#24201E] leading-snug">
                      {modalData.title}
                    </h3>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8F5EF] border border-[#E2DBD0]">
                    <p className="text-xs sm:text-sm text-[#5F5752] leading-relaxed">
                      {modalData.description}
                    </p>
                  </div>

                  {(modalData.challenge || modalData.strategy) && (
                    <div className="space-y-2.5 text-xs text-[#5F5752]">
                      {modalData.challenge && (
                        <div className="p-3 rounded-xl bg-[#F2EDE4]/60 border border-[#E2DBD0]">
                          <strong className="text-[#873F50] block mb-0.5 uppercase text-[10px] tracking-wider">
                            {lang === 'id' ? 'Fokus & Tantangan' : 'Challenge'}
                          </strong>
                          {modalData.challenge}
                        </div>
                      )}
                      {modalData.strategy && (
                        <div className="p-3 rounded-xl bg-[#F2EDE4]/60 border border-[#E2DBD0]">
                          <strong className="text-[#667761] block mb-0.5 uppercase text-[10px] tracking-wider">
                            {lang === 'id' ? 'Pendekatan & Eksekusi' : 'Approach'}
                          </strong>
                          {modalData.strategy}
                        </div>
                      )}
                    </div>
                  )}

                  {modalData.results && modalData.results.length > 0 && (
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#667761] block mb-2">
                        {lang === 'id' ? 'Kontribusi & Hasil Utama' : 'Key Contributions & Outcomes'}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {modalData.results.map((r, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-lg bg-[#EEF1EB] border border-[#CFD6CA] text-[11px] font-semibold text-[#465442]"
                          >
                            ✦ {r}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {(modalData.caseStudySlug || modalData.link || modalData.videoLink || modalData.newsLink) && (
                    <div className="space-y-2 pt-1">
                      {modalData.caseStudySlug && (
                        <Link
                          href={`/projects/${modalData.caseStudySlug}`}
                          onClick={onClose}
                          className="w-full py-2.5 px-4 rounded-xl bg-[#873F50] text-[#F8F5EF] text-xs font-semibold flex items-center justify-between hover:bg-[#6D2E3D]"
                        >
                          <span>{lang === 'id' ? 'Buka Halaman Studi Kasus Lengkap' : 'Open Full Case Study Page'}</span>
                          <span>→</span>
                        </Link>
                      )}
                      {modalData.newsLink && (
                        <a
                          href={modalData.newsLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-3 rounded-xl bg-[#F8F5EF] border border-[#E2DBD0] hover:border-[#873F50]"
                        >
                          <span className="text-[10px] font-bold uppercase text-[#873F50] block">
                            {modalData.newsPublisher || getDomainBadge(modalData.newsLink)}
                          </span>
                          <span className="text-xs font-semibold text-[#24201E]">
                            {modalData.newsLinkLabel || 'Liputan Berita ↗'}
                          </span>
                        </a>
                      )}
                      {modalData.videoLink && (
                        <a
                          href={modalData.videoLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 px-4 rounded-xl bg-[#873F50] text-[#F8F5EF] text-xs font-semibold flex items-center justify-between"
                        >
                          <span>▶ {modalData.videoLinkLabel || 'Video Dokumentasi'}</span>
                          <span>↗</span>
                        </a>
                      )}
                      {modalData.link && (
                        <a
                          href={modalData.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 px-4 rounded-xl bg-[#F8F5EF] border border-[#E2DBD0] hover:border-[#873F50] text-[#24201E] text-xs font-semibold flex items-center justify-between"
                        >
                          <span>{modalData.linkLabel || getDomainBadge(modalData.link)}</span>
                          <span>↗</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <button
                  onClick={onClose}
                  className="mt-4 w-full py-3 rounded-xl bg-[#24201E] hover:bg-[#873F50] text-[#F8F5EF] text-xs font-semibold cursor-pointer transition-colors"
                >
                  {lang === 'id' ? 'Tutup' : 'Close'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        );
      })()}
    </AnimatePresence>
  );
}
