'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { CertificateGallery, type GalleryPhotoItem } from '@/components/ui/gallery';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import type { OpenImageViewerFn } from '@/components/film-preview/GlobalImageViewer';
import { toOptimizedAsset } from '@/components/film-preview/asset-utils';

interface CoursesDevelopmentSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
  onOpenImageViewer: OpenImageViewerFn;
}

export default function CoursesDevelopmentSection({
  lang,
  portfolioData,
  onOpenImageViewer,
}: CoursesDevelopmentSectionProps) {
  const certifications =
    portfolioData.certifications && portfolioData.certifications.length > 0
      ? portfolioData.certifications
      : DEFAULT_PORTFOLIO_DATA.certifications || [];

  // Exclude TOEIC since TOEIC has its dedicated card in Education & Credentials
  const courses = useMemo(
    () => certifications.filter((c) => c.id !== 'toeic-ets'),
    [certifications]
  );

  const galleryItems: GalleryPhotoItem[] = useMemo(
    () =>
      courses.map((course, idx) => ({
        id: course.id || `course-${idx}`,
        title: course.title,
        issuer: course.issuer,
        year: course.year,
        src: toOptimizedAsset(course.image) || '/13.webp',
        alt: `${course.title} — ${course.issuer}`,
        onSelect: () =>
          onOpenImageViewer(course.title, [toOptimizedAsset(course.image) || '/13.webp']),
      })),
    [courses, onOpenImageViewer]
  );

  if (courses.length === 0) return null;

  return (
    <section
      id="fp-courses"
      className="w-full bg-transparent text-[#F8F5EF] py-16 sm:py-24 overflow-x-clip"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.55 }}
          className="text-center max-w-2xl mx-auto mb-10"
        >
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-[11px] font-mono uppercase tracking-[0.22em] text-[#F8F5EF]/90 mb-3">
            {'// Courses & Professional Development //'}
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#F8F5EF] leading-[1.08] mb-3">
            {lang === 'id' ? (
              <>
                Courses &amp; <span className="editorial-italic text-[#F2D5DC]">Professional Development</span>
              </>
            ) : (
              <>
                Courses &amp; <span className="editorial-italic text-[#F2D5DC]">Professional Development</span>
              </>
            )}
          </h2>
          <p className="text-xs sm:text-sm text-[#F8F5EF]/80 leading-relaxed">
            {lang === 'id'
              ? 'Berbagai kursus, pelatihan, dan program pengembangan kompetensi profesional yang telah diikuti. Geser tumpukan sertifikat ke kanan atau kiri untuk membuka dan menutupnya.'
              : 'Courses, workshops, and professional competency programs completed. Drag or swipe the certificate stack to fan it out or gather it back.'}
          </p>
        </motion.div>

        <CertificateGallery items={galleryItems} lang={lang} />
      </div>
    </section>
  );
}
