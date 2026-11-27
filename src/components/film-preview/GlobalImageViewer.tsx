'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export type OpenImageViewerFn = (title: string, images: string[]) => void;

interface GlobalImageViewerProps {
  isOpen: boolean;
  title: string;
  images: string[];
  onClose: () => void;
}

function PopupCard({
  title,
  images,
  onClose,
}: {
  title: string;
  images: string[];
  onClose: () => void;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const count = images.length;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const cardWidthClass =
    count === 1
      ? 'max-w-2xl'
      : count <= 4
        ? 'max-w-4xl'
        : 'max-w-5xl';

  const gridClass =
    count === 1
      ? 'grid-cols-1'
      : count <= 4
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  const imageHeightClass =
    count === 1
      ? 'max-h-[56vh]'
      : count === 2
        ? 'max-h-[46vh]'
        : count <= 4
          ? 'max-h-[34vh]'
          : 'max-h-[28vh]';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-[90] bg-[#1A0A0F]/78 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 select-none"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${cardWidthClass} max-h-[86vh] rounded-2xl sm:rounded-3xl bg-[#4A1C28]/95 border border-white/25 backdrop-blur-2xl shadow-[0_28px_80px_rgba(10,4,6,0.65)] text-[#F8F5EF] flex flex-col overflow-hidden`}
      >
        {/* Header: Title + Close Button ONLY */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5 border-b border-white/15 shrink-0">
          <h3 className="font-serif text-xl sm:text-2xl text-[#F8F5EF] leading-snug">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            className="w-9 h-9 rounded-full bg-white/12 border border-white/25 hover:bg-[#873F50] text-[#F8F5EF] flex items-center justify-center font-bold cursor-pointer transition-colors shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Adaptive Scrollable Gallery Area with Generous Breathing Room */}
        <div className="p-5 sm:p-7 overflow-y-auto">
          <div className={`grid ${gridClass} gap-4 sm:gap-5 items-center`}>
            {images.map((src, idx) => (
              <div
                key={`${src}-${idx}`}
                className="w-full rounded-xl bg-black/20 border border-white/12 p-3 sm:p-4 flex items-center justify-center"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${title} ${count > 1 ? idx + 1 : ''}`.trim()}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className={`w-auto max-w-full ${imageHeightClass} h-auto object-contain rounded-lg select-none`}
                />
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function GlobalImageViewer({
  isOpen,
  title,
  images,
  onClose,
}: GlobalImageViewerProps) {
  return (
    <AnimatePresence>
      {isOpen && images.length > 0 && (
        <PopupCard
          key={`${title}-${images.join('|')}`}
          title={title}
          images={images}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}
