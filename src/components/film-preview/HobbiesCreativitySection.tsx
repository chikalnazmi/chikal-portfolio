'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { PortfolioData } from '@/lib/portfolio-store';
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

export default function HobbiesCreativitySection({
  lang,
  onOpenImageViewer,
}: HobbiesCreativitySectionProps) {
  const items: ConstellationItem[] = useMemo(
    () => [
      {
        src: '/images/optimized/work-yarnup-1.webp',
        title: lang === 'id' ? 'Rajutan & YarnUp!' : 'Crochet & YarnUp!',
        alt: 'Crochet and handmade accessories YarnUp!',
        category: 'Creative & Handcrafting',
        description:
          lang === 'id'
            ? 'Merancang aksesoris rajut handmade dan membangun brand kreatif YarnUp!.'
            : 'Crafting handmade crochet accessories and building the YarnUp! creative brand.',
        tags: ['creative', 'handcrafting', 'hobbies', 'branding'],
      },
      {
        src: '/images/optimized/work-manikarumi-1.webp',
        title: lang === 'id' ? 'Fotografi Katalog & Konten' : 'Catalog & Content Creation',
        alt: 'Product photography and content creation',
        category: 'Content Creation',
        description:
          lang === 'id'
            ? 'Memproduksi foto katalog, video pendek, dan visual storytelling kreatif.'
            : 'Producing catalog photography, short-form videos, and visual storytelling.',
        tags: ['content', 'visual-storytelling', 'creative', 'branding'],
      },
      {
        src: '/images/optimized/personal-garden.webp',
        title: lang === 'id' ? 'Menulis di Medium & Substack' : 'Writing · Medium & Substack',
        alt: 'Personal writing and storytelling',
        category: 'Writing & Storytelling',
        description:
          lang === 'id'
            ? 'Menulis esai reflektif, catatan perjalanan ide, dan storytelling personal.'
            : 'Writing reflective essays, personal notes, and creative storytelling.',
        tags: ['writing', 'storytelling', 'creative', 'hobbies'],
      },
      {
        src: '/images/optimized/grad-bouquet.webp',
        title: lang === 'id' ? 'YouTube & Lifestyle Vlogging' : 'YouTube & Lifestyle Vlogging',
        alt: 'YouTube video creation and vlogging',
        category: 'Content Creation',
        description:
          lang === 'id'
            ? 'Mendokumentasikan keseharian dan eksplorasi visual dalam format vlog.'
            : 'Documenting daily stories and visual explorations through video vlogs.',
        tags: ['content', 'visual-storytelling', 'storytelling', 'hobbies'],
      },
      {
        src: '/images/optimized/personal-blazer.webp',
        title: lang === 'id' ? 'Solo Traveling & Hiking' : 'Solo Traveling & Hiking',
        alt: 'Travel and nature exploration',
        category: 'Travel & Exploration',
        description:
          lang === 'id'
            ? 'Menjelajahi alam, hiking, dan mengunjungi tempat-tempat baru.'
            : 'Exploring nature trails, hiking, and discovering new places.',
        tags: ['travel', 'exploration', 'hobbies', 'visual-storytelling'],
      },
      {
        src: '/images/optimized/org-hmti-podium2.webp',
        title: lang === 'id' ? 'Public Speaking & Presentasi' : 'Public Speaking & Presentation',
        alt: 'Public speaking and pitching presentation',
        category: 'Communication',
        description:
          lang === 'id'
            ? 'Menyampaikan ide bisnis dan presentasi strategis secara persuasif.'
            : 'Delivering persuasive business pitches and strategic presentations.',
        tags: ['communication', 'presentation', 'storytelling', 'skills'],
      },
      {
        src: '/images/optimized/org-mengajar-mcc.webp',
        title: lang === 'id' ? 'Teaching & Mentoring' : 'Teaching & Mentoring',
        alt: 'Teaching and community mentoring',
        category: 'Teaching & Mentoring',
        description:
          lang === 'id'
            ? 'Berbagi pengetahuan dan memfasilitasi sesi belajar bersama komunitas.'
            : 'Facilitating knowledge sharing and mentoring sessions with student communities.',
        tags: ['teaching', 'mentoring', 'communication', 'community'],
      },
      {
        src: '/images/optimized/org-hmti-team.webp',
        title: lang === 'id' ? 'Kepemimpinan Organisasi (HMTI)' : 'Organizational Leadership (HMTI)',
        alt: 'Organizational leadership in HMTI Polinema',
        category: 'Leadership & Management',
        description:
          lang === 'id'
            ? 'Koordinasi lintas divisi dan tata kelola program kerja di HMTI Polinema.'
            : 'Cross-division coordination and student governance at HMTI Polinema.',
        tags: ['leadership', 'management', 'collaboration', 'community'],
      },
      {
        src: '/images/optimized/work-manikarumi-main.webp',
        title: lang === 'id' ? 'Event & Partnership Management' : 'Event & Partnership Management',
        alt: 'Event and partnership management at Manikarumi.id',
        category: 'Leadership & Management',
        description:
          lang === 'id'
            ? 'Membangun kemitraan dengan 20+ event organizer dan operasional stan.'
            : 'Building 20+ event organizer partnerships and managing booth operations.',
        tags: ['management', 'leadership', 'communication', 'collaboration'],
      },
      {
        src: '/images/optimized/proj-sales-main.webp',
        title: lang === 'id' ? 'Analisis Bisnis & Data' : 'Business & Data Analysis',
        alt: 'Business analysis and data systems',
        category: 'Business & Digital',
        description:
          lang === 'id'
            ? 'Pemodelan proses bisnis, analisis data, dan rekayasa sistem internal.'
            : 'Business process modeling, data analysis, and internal system engineering.',
        tags: ['business', 'data', 'technology', 'skills'],
      },
      {
        src: '/images/optimized/proj-yarnup-main.webp',
        title: lang === 'id' ? 'Social Media & Content Planning' : 'Social Media & Content Planning',
        alt: 'Social media management and content planning',
        category: 'Business & Digital',
        description:
          lang === 'id'
            ? 'Perencanaan konten, kampanye digital, dan pengelolaan media sosial.'
            : 'Content planning, digital campaigns, and creative social media management.',
        tags: ['content', 'business', 'communication', 'branding'],
      },
    ],
    [lang]
  );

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
            BEYOND <span className="editorial-italic text-[#F2D5DC]">THE WORK</span>
          </h2>
          <p className="font-serif italic text-lg sm:text-xl text-[#F2D5DC] mb-2">
            A constellation of my interests, skills, and everything in between.
          </p>
          <p className="text-xs sm:text-sm text-[#F8F5EF]/85 leading-relaxed">
            {lang === 'id'
              ? 'Kemampuan dan ketertarikan saya tidak hanya terbentuk dari pekerjaan formal, tetapi juga dari hal-hal yang saya eksplorasi, pelajari, dan kerjakan di luar pekerjaan. Arahkan kursor atau ketuk salah satu bintang untuk melihat hubungan di antaranya.'
              : 'My strengths and interests are shaped not only by formal work, but also by what I explore, learn, and create beyond it. Hover or tap any star to see how they connect.'}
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
