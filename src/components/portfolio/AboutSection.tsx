'use client';

import React from 'react';
import { Language } from '@/lib/translations';

interface AboutSectionProps {
  lang: Language;
}

export default function AboutSection({ lang }: AboutSectionProps) {
  const pillars =
    lang === 'id'
      ? [
          {
            title: 'Bisnis & Teknologi',
            desc: 'Memahami alur sistem informasi bisnis, analisis kebutuhan, hingga implementasi produk digital.',
          },
          {
            title: 'Entrepreneurship',
            desc: 'Merintis dan mengelola operasional usaha mandiri dari SOP, kas harian, hingga strategi pasar.',
          },
          {
            title: 'Kreativitas & Konten',
            desc: 'Merancang storytelling visual, kampanye media sosial, dan identitas brand yang relevan.',
          },
          {
            title: 'Kepemimpinan & Kolaborasi',
            desc: 'Terbiasa memimpin tim lintas divisi, negosiasi mitra, dan menjaga target eksekusi.',
          },
        ]
      : [
          {
            title: 'Business & Technology',
            desc: 'Connecting business information systems, requirement analysis, and digital product execution.',
          },
          {
            title: 'Entrepreneurship',
            desc: 'Building and managing independent ventures from daily SOPs and cashflow to market growth.',
          },
          {
            title: 'Creativity & Content',
            desc: 'Crafting visual storytelling, social media campaigns, and cohesive brand identities.',
          },
          {
            title: 'Leadership & Collaboration',
            desc: 'Leading cross-functional teams, negotiating partnerships, and delivering measurable results.',
          },
        ];

  return (
    <section
      id="about"
      className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-20 scroll-mt-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Personal Editorial Visuals (5 cols) */}
        <div className="lg:col-span-5">
          <div className="grid grid-cols-12 gap-3 items-end">
            <div className="col-span-8 rounded-[28px] overflow-hidden border border-[#E2DBD0] bg-[#FCFBF8] aspect-[4/5]">
              <img
                src="/1.png"
                alt="Chikal Nazmi Mahira"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="col-span-4 space-y-3">
              <div className="rounded-2xl overflow-hidden border border-[#E2DBD0] bg-[#FCFBF8] aspect-square">
                <img
                  src="/2.png"
                  alt="Aktivitas Chikal"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-2xl overflow-hidden border border-[#E2DBD0] bg-[#FCFBF8] aspect-[4/3]">
                <img
                  src="/10.png"
                  alt="Dokumentasi Chikal"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Structured Intro & Working Style (7 cols) */}
        <div className="lg:col-span-7">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.24em] text-[#667761] mb-3">
            {lang === 'id' ? 'Tentang Saya' : 'About Me'}
          </span>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#24201E] leading-[1.1] mb-4">
            {lang === 'id' ? (
              <>
                Terstruktur dalam <span className="editorial-italic text-[#873F50]">sistem</span>, ekspresif dalam <span className="editorial-italic text-[#667761]">karya</span>.
              </>
            ) : (
              <>
                Structured in <span className="editorial-italic text-[#873F50]">systems</span>, expressive in <span className="editorial-italic text-[#667761]">craft</span>.
              </>
            )}
          </h2>

          <p className="text-sm sm:text-base text-[#5F5752] leading-relaxed mb-7">
            {lang === 'id'
              ? 'Sebagai lulusan D4 Sistem Informasi Bisnis Politeknik Negeri Malang, saya bekerja dengan pendekatan analitis sekaligus kreatif: memahami data dan proses bisnis, lalu menerjemahkannya menjadi solusi teknologi, usaha, maupun komunikasi visual.'
              : 'As a Business Information Systems graduate from Politeknik Negeri Malang, I combine analytical rigor with creative execution—turning business processes and data into practical technology, ventures, and visual communication.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {pillars.map((item) => (
              <div
                key={item.title}
                className="p-4 rounded-2xl bg-[#FCFBF8] border border-[#E2DBD0]"
              >
                <h3 className="font-serif text-lg text-[#873F50] mb-1">{item.title}</h3>
                <p className="text-xs text-[#5F5752] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
