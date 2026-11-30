'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { PortfolioData, type HobbyConstellationItem } from '@/lib/portfolio-store';
import { resolveMediaSlot } from '@/lib/media-utils';
import { Language } from '@/lib/translations';
import type { OpenImageViewerFn } from '@/components/film-preview/GlobalImageViewer';
import {
  ConstellationGallery,
  type ConstellationItem,
} from '@/components/ui/constellation-gallery';

interface HobbiesCreativitySectionProps {
  lang: Language;
  portfolioData: PortfolioData;
  onOpenImageViewer: OpenImageViewerFn;
}

const DEFAULT_HOBBY_ITEMS: HobbyConstellationItem[] = [
  {
    id: 'hobby-crochet',
    image: '/images/optimized/work-yarnup-1.webp',
    title: { id: 'Rajutan & YarnUp!', en: 'Crochet & YarnUp!' },
    category: 'Creative & Handcrafting',
    desc: {
      id: 'Merancang aksesoris rajut handmade dan membangun brand kreatif YarnUp!.',
      en: 'Crafting handmade crochet accessories and building the YarnUp! creative brand.',
    },
    tags: ['creative', 'handcrafting', 'hobbies', 'branding'],
  },
  {
    id: 'hobby-catalog',
    image: '/images/optimized/work-manikarumi-1.webp',
    title: { id: 'Fotografi Katalog & Konten', en: 'Catalog & Content Creation' },
    category: 'Content Creation',
    desc: {
      id: 'Memproduksi foto katalog, video pendek, dan visual storytelling kreatif.',
      en: 'Producing catalog photography, short-form videos, and visual storytelling.',
    },
    tags: ['content', 'visual-storytelling', 'creative', 'branding'],
  },
  {
    id: 'hobby-writing',
    image: '/images/optimized/personal-garden.webp',
    title: { id: 'Menulis di Medium & Substack', en: 'Writing · Medium & Substack' },
    category: 'Writing & Storytelling',
    desc: {
      id: 'Menulis esai reflektif, catatan perjalanan ide, dan storytelling personal.',
      en: 'Writing reflective essays, personal notes, and creative storytelling.',
    },
    tags: ['writing', 'storytelling', 'creative', 'hobbies'],
  },
  {
    id: 'hobby-youtube',
    image: '/images/optimized/grad-bouquet.webp',
    title: { id: 'YouTube & Lifestyle Vlogging', en: 'YouTube & Lifestyle Vlogging' },
    category: 'Content Creation',
    desc: {
      id: 'Mendokumentasikan keseharian dan eksplorasi visual dalam format vlog.',
      en: 'Documenting daily stories and visual explorations through video vlogs.',
    },
    tags: ['content', 'visual-storytelling', 'storytelling', 'hobbies'],
  },
  {
    id: 'hobby-travel',
    image: '/images/optimized/personal-blazer.webp',
    title: { id: 'Solo Traveling & Hiking', en: 'Solo Traveling & Hiking' },
    category: 'Travel & Exploration',
    desc: {
      id: 'Menjelajahi alam, hiking, dan mengunjungi tempat-tempat baru.',
      en: 'Exploring nature trails, hiking, and discovering new places.',
    },
    tags: ['travel', 'exploration', 'hobbies', 'visual-storytelling'],
  },
  {
    id: 'hobby-speaking',
    image: '/images/optimized/org-hmti-podium2.webp',
    title: { id: 'Public Speaking & Presentasi', en: 'Public Speaking & Presentation' },
    category: 'Communication',
    desc: {
      id: 'Menyampaikan ide bisnis dan presentasi strategis secara persuasif.',
      en: 'Delivering persuasive business pitches and strategic presentations.',
    },
    tags: ['communication', 'presentation', 'storytelling', 'skills'],
  },
  {
    id: 'hobby-teaching',
    image: '/images/optimized/org-mengajar-mcc.webp',
    title: { id: 'Teaching & Mentoring', en: 'Teaching & Mentoring' },
    category: 'Teaching & Mentoring',
    desc: {
      id: 'Berbagi pengetahuan dan memfasilitasi sesi belajar bersama komunitas.',
      en: 'Facilitating knowledge sharing and mentoring sessions with student communities.',
    },
    tags: ['teaching', 'mentoring', 'communication', 'community'],
  },
  {
    id: 'hobby-leadership',
    image: '/images/optimized/org-hmti-team.webp',
    title: { id: 'Kepemimpinan Organisasi (HMTI)', en: 'Organizational Leadership (HMTI)' },
    category: 'Leadership & Management',
    desc: {
      id: 'Koordinasi lintas divisi dan tata kelola program kerja di HMTI Polinema.',
      en: 'Cross-division coordination and student governance at HMTI Polinema.',
    },
    tags: ['leadership', 'management', 'collaboration', 'community'],
  },
  {
    id: 'hobby-events',
    image: '/images/optimized/work-manikarumi-main.webp',
    title: { id: 'Event & Partnership Management', en: 'Event & Partnership Management' },
    category: 'Leadership & Management',
    desc: {
      id: 'Membangun kemitraan dengan 20+ event organizer dan operasional stan.',
      en: 'Building 20+ event organizer partnerships and managing booth operations.',
    },
    tags: ['management', 'leadership', 'communication', 'collaboration'],
  },
  {
    id: 'hobby-analysis',
    image: '/images/optimized/proj-sales-main.webp',
    title: { id: 'Analisis Bisnis & Data', en: 'Business & Data Analysis' },
    category: 'Business & Digital',
    desc: {
      id: 'Pemodelan proses bisnis, analisis data, dan rekayasa sistem internal.',
      en: 'Business process modeling, data analysis, and internal system engineering.',
    },
    tags: ['business', 'data', 'technology', 'skills'],
  },
  {
    id: 'hobby-social',
    image: '/images/optimized/proj-yarnup-main.webp',
    title: { id: 'Social Media & Content Planning', en: 'Social Media & Content Planning' },
    category: 'Business & Digital',
    desc: {
      id: 'Perencanaan konten, kampanye digital, dan pengelolaan media sosial.',
      en: 'Content planning, digital campaigns, and creative social media management.',
    },
    tags: ['content', 'business', 'communication', 'branding'],
  },
];

export default function HobbiesCreativitySection({
  lang,
  portfolioData,
  onOpenImageViewer,
}: HobbiesCreativitySectionProps) {
  const hobbiesConfig = portfolioData.hobbies;
  const items: ConstellationItem[] = useMemo(() => {
    const source =
      hobbiesConfig?.items && hobbiesConfig.items.length > 0
        ? hobbiesConfig.items
        : DEFAULT_HOBBY_ITEMS;

    return [...source]
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
      .map((item) => {
        const media = resolveMediaSlot(item.media || item.image, {
          alt: item.title[lang] || item.title.en || item.title.id,
          fit: 'cover',
        });
        return {
          src: media.url,
          title: item.title[lang] || item.title.en || item.title.id,
          alt: media.alt || item.title[lang] || item.title.en,
          category: item.category,
          description: item.desc[lang] || item.desc.en || item.desc.id,
          tags: item.tags || [],
          media,
        };
      });
  }, [hobbiesConfig?.items, lang]);

  return (
    <section
      id="fp-hobbies"
      className="relative w-full bg-transparent text-[#F8F5EF] py-12 sm:py-16 lg:py-14 lg:min-h-[100svh] lg:flex lg:items-center overflow-x-clip"
    >
      <div className="relative z-10 w-full max-w-[1220px] mx-auto px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.55 }}
          className="max-w-3xl mx-auto text-center mb-6 sm:mb-7"
        >
          <h2 className="font-serif text-3xl sm:text-5xl text-[#F8F5EF] leading-[1.06] mb-1.5">
            {hobbiesConfig?.kicker || (
              <>
                BEYOND <span className="editorial-italic text-[#F2D5DC]">THE WORK</span>
              </>
            )}
          </h2>
          <p className="font-serif italic text-lg sm:text-xl text-[#F2D5DC] mb-2">
            {hobbiesConfig?.subtitle || 'A constellation of my interests, skills, and everything in between.'}
          </p>
          <p className="text-xs sm:text-sm text-[#F8F5EF]/85 leading-relaxed">
            {hobbiesConfig?.intro?.[lang] ||
              (lang === 'id'
                ? 'Kemampuan dan ketertarikan saya tidak hanya terbentuk dari pekerjaan formal, tetapi juga dari hal-hal yang saya eksplorasi, pelajari, dan kerjakan di luar pekerjaan. Arahkan kursor atau ketuk salah satu bintang untuk melihat hubungan di antaranya.'
                : 'My strengths and interests are shaped not only by formal work, but also by what I explore, learn, and create beyond it. Hover or tap any star to see how they connect.')}
          </p>
        </motion.div>

        <ConstellationGallery
          items={items}
          autoplay
          autoplayInterval={7200}
          starSize={104}
          drift={8}
          seed={7}
          onOpenImage={(_idx, item) =>
            onOpenImageViewer(item.title || 'Beyond the Work', [item.src])
          }
        />
      </div>
    </section>
  );
}
