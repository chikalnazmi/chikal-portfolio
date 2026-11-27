'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ProjectCard } from '@/components/ui/project-card';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import { toOptimizedAsset } from '@/components/film-preview/asset-utils';
import type { OpenImageViewerFn } from '@/components/film-preview/GlobalImageViewer';

interface ProjectsFolderSectionProps {
  lang: Language;
  portfolioData: PortfolioData;
  onOpenImageViewer: OpenImageViewerFn;
}

type ProjectCategory = 'it' | 'data' | 'social';

interface ShowcaseProject {
  id: string;
  bucket: ProjectCategory;
  title: string;
  role: string;
  category: string;
  period?: string;
  summary: string;
  tags: string[];
  tools: string[];
  images: string[];
  link?: string;
  linkLabel?: string;
}

const CATEGORY_META: Record<
  ProjectCategory,
  { label: string; dotColor: string }
> = {
  it: { label: 'IT Projects', dotColor: '#465442' },
  data: { label: 'Data Projects', dotColor: '#873F50' },
  social: { label: 'Business & Social Media Projects', dotColor: '#B87983' },
};

const CATEGORY_ORDER: ProjectCategory[] = ['it', 'data', 'social'];

export default function ProjectsFolderSection({
  lang,
  portfolioData,
  onOpenImageViewer,
}: ProjectsFolderSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory | null>(null);
  const [detailProject, setDetailProject] = useState<ShowcaseProject | null>(null);

  useEffect(() => {
    if (!detailProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailProject]);

  const projects = useMemo(
    () =>
      portfolioData.projects && portfolioData.projects.length > 0
        ? portfolioData.projects
        : DEFAULT_PORTFOLIO_DATA.projects || [],
    [portfolioData.projects]
  );

  const experiences = useMemo(
    () =>
      portfolioData.experiences && portfolioData.experiences.length > 0
        ? portfolioData.experiences
        : DEFAULT_PORTFOLIO_DATA.experiences || [],
    [portfolioData.experiences]
  );

  // Unified list of all real projects across IT, Data, and Business & Social Media (no duplicates)
  const allProjects: ShowcaseProject[] = useMemo(() => {
    const list: ShowcaseProject[] = [];

    // 1. IT Projects
    const digivla = experiences.find((e) => e.id === 'digivla-intern');
    if (digivla) {
      list.push({
        id: digivla.id,
        bucket: 'it',
        title: 'Sistem Manajemen Koran — PT Digivla Indonesia',
        role: 'Software Engineer Intern',
        category: digivla.tag || 'Software & Data Systems',
        period: digivla.period,
        summary: digivla.summary,
        tags: (digivla.results || []).slice(0, 4),
        tools: digivla.tools || [],
        images: Array.from(
          new Set(
            [digivla.image || '/9.webp', ...(digivla.extraImages || []), '/10.webp']
              .filter(Boolean)
              .map(toOptimizedAsset)
          )
        ),
        link: digivla.link,
        linkLabel: digivla.linkLabel,
      });
    }

    for (const id of ['surveyku', 'jti-certify', 'media-monitor']) {
      const p = projects.find((item) => item.id === id);
      if (!p) continue;
      list.push({
        id: p.id,
        bucket: 'it',
        title: p.title,
        role: p.category || 'Developer & Analyst',
        category: p.tag || p.category,
        period: p.period,
        summary: p.summary,
        tags: (p.results || []).slice(0, 4),
        tools: p.tools || [],
        images: Array.from(
          new Set([p.image || '/15.webp', ...(p.extraImages || [])].filter(Boolean).map(toOptimizedAsset))
        ),
        link: p.link,
        linkLabel: p.linkLabel,
      });
    }

    // 2. Data Projects (1 dedicated Data & Business Analytics project)
    const salesDash = projects.find((item) => item.id === 'sales-dashboard');
    if (salesDash) {
      list.push({
        id: salesDash.id,
        bucket: 'data',
        title: salesDash.title,
        role: salesDash.category || 'Data & Business Analyst',
        category: salesDash.tag || salesDash.category,
        period: salesDash.period,
        summary: salesDash.summary,
        tags: (salesDash.results || []).slice(0, 4),
        tools: salesDash.tools || [],
        images: Array.from(
          new Set([salesDash.image || '/14.webp', ...(salesDash.extraImages || [])].filter(Boolean).map(toOptimizedAsset))
        ),
        link: salesDash.link,
        linkLabel: salesDash.linkLabel,
      });
    }

    // 3. Business & Social Media Projects
    const creator = portfolioData.creatorAccounts || DEFAULT_PORTFOLIO_DATA.creatorAccounts;
    list.push(
      {
        id: 'yarnup',
        bucket: 'social',
        title: creator.yarnup.name,
        role: 'Founder & Content Creator',
        category: creator.yarnup.handle,
        period: '2024 - Sekarang',
        summary: creator.yarnup.centerDesc,
        tags: [creator.yarnup.stats, 'Creative Direction', 'Catalog Shoot'].filter(Boolean),
        tools: ['Instagram', 'TikTok Shop'],
        images: Array.from(
          new Set(
            [
              '/5.webp',
              '/6.webp',
              creator.yarnup.centerImg,
              creator.yarnup.leftPhoneImg,
              creator.yarnup.rightPhoneImg,
            ]
              .filter(Boolean)
              .map(toOptimizedAsset)
          )
        ),
        link: creator.yarnup.link,
        linkLabel:
          lang === 'id' ? `Buka ${creator.yarnup.handle} ↗` : `Open ${creator.yarnup.handle} ↗`,
      },
      {
        id: 'manikarumi',
        bucket: 'social',
        title: creator.manikarumi.name,
        role: 'Public Relations & Social Media',
        category: creator.manikarumi.handle,
        period: '2024 - Sekarang',
        summary: creator.manikarumi.centerDesc,
        tags: [creator.manikarumi.stats, 'Event Partnerships', 'Visual Docs'].filter(Boolean),
        tools: ['Instagram', 'TikTok'],
        images: Array.from(
          new Set(
            [
              '/7.webp',
              '/8.webp',
              creator.manikarumi.centerImg,
              creator.manikarumi.leftPhoneImg,
              creator.manikarumi.rightPhoneImg,
            ]
              .filter(Boolean)
              .map(toOptimizedAsset)
          )
        ),
        link: creator.manikarumi.link,
        linkLabel:
          lang === 'id'
            ? `Buka ${creator.manikarumi.handle} ↗`
            : `Open ${creator.manikarumi.handle} ↗`,
      },
      {
        id: 'personal',
        bucket: 'social',
        title: creator.personal.name,
        role: 'Content Creator & Storyteller',
        category: creator.personal.handle,
        period: '2023 - Sekarang',
        summary: creator.personal.centerDesc,
        tags: [creator.personal.stats, 'Lifestyle Vlogging', 'Storytelling'].filter(Boolean),
        tools: ['Instagram Reels', 'TikTok', 'YouTube'],
        images: Array.from(
          new Set(
            [
              '/1.webp',
              '/2.webp',
              creator.personal.centerImg,
              creator.personal.leftPhoneImg,
              creator.personal.rightPhoneImg,
            ]
              .filter(Boolean)
              .map(toOptimizedAsset)
          )
        ),
        link: creator.personal.link,
        linkLabel:
          lang === 'id'
            ? `Buka ${creator.personal.handle} ↗`
            : `Open ${creator.personal.handle} ↗`,
      },
      {
        id: 'duasisi',
        bucket: 'social',
        title: creator.duasisi.name,
        role: 'Digital Marketing & Operations',
        category: creator.duasisi.handle,
        period: '2024 - Sekarang',
        summary: creator.duasisi.centerDesc,
        tags: [creator.duasisi.stats, 'Brand Growth', 'Content Planning'].filter(Boolean),
        tools: ['Instagram', 'TikTok'],
        images: Array.from(
          new Set(
            ['/4.webp', '/3.webp', creator.duasisi.rightPhoneImg]
              .filter(Boolean)
              .map(toOptimizedAsset)
          )
        ),
        link: creator.duasisi.link,
        linkLabel:
          lang === 'id'
            ? `Buka ${creator.duasisi.handle} ↗`
            : `Open ${creator.duasisi.handle} ↗`,
      }
    );

    for (const id of ['bpc-canvas', 'creative-campaign']) {
      const p = projects.find((item) => item.id === id);
      if (!p) continue;
      list.push({
        id: p.id,
        bucket: 'social',
        title: p.title,
        role: p.category,
        category: p.tag,
        period: p.period,
        summary: p.summary,
        tags: (p.results || []).slice(0, 4),
        tools: p.tools || [],
        images: Array.from(
          new Set([p.image || '/12.webp', ...(p.extraImages || [])].filter(Boolean).map(toOptimizedAsset))
        ),
        link: p.link,
        linkLabel: p.linkLabel,
      });
    }

    return list;
  }, [experiences, projects, portfolioData.creatorAccounts, lang]);

  const visibleProjects = useMemo(
    () =>
      selectedCategory === null
        ? allProjects
        : allProjects.filter((proj) => proj.bucket === selectedCategory),
    [allProjects, selectedCategory]
  );

  const handleCategoryClick = (cat: ProjectCategory) => {
    setSelectedCategory((prev) => (prev === cat ? null : cat));
  };

  const openProjectImages = useCallback(
    (proj: ShowcaseProject, startIdx = 0) => {
      if (proj.images.length === 0) return;
      const ordered =
        startIdx > 0 && startIdx < proj.images.length
          ? [proj.images[startIdx], ...proj.images.filter((_, i) => i !== startIdx)]
          : proj.images;
      onOpenImageViewer(proj.title, ordered);
    },
    [onOpenImageViewer]
  );

  const isContainImage = (src: string) =>
    /proj-(netra|surveyku|jti|sales|digivla|yarnup|sosmed|video)|award-|cert-/i.test(src);

  return (
    <section
      id="fp-projects"
      className="w-full bg-transparent text-[#F8F5EF] py-14 sm:py-20 overflow-x-clip"
    >
      <div className="max-w-[1260px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* Header + 3 Category Navigation Buttons with Color Identity */}
        <div className="flex flex-col items-center text-center gap-4 mb-8 sm:mb-10">
          <div>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#F8F5EF] leading-[1.08]">
              Selected <span className="editorial-italic text-[#F2D5DC]">Projects</span>
            </h2>
          </div>

          <div
            role="group"
            aria-label="Project categories"
            className="flex flex-wrap items-center justify-center gap-2.5"
          >
            {CATEGORY_ORDER.map((cat) => {
              const meta = CATEGORY_META[cat];
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleCategoryClick(cat)}
                  className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-full border backdrop-blur-xl text-xs font-semibold transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? 'border-white/90 text-[#F8F5EF] ring-2 ring-[#F2D5DC]/75 shadow-[0_10px_28px_rgba(12,16,12,0.45)] scale-[1.03]'
                      : 'bg-white/10 border-white/20 text-[#F8F5EF]/85 hover:bg-white/16 hover:border-white/40'
                  }`}
                  style={
                    isSelected
                      ? { backgroundColor: meta.dotColor }
                      : undefined
                  }
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full border border-white/80 shrink-0"
                    style={{ backgroundColor: meta.dotColor }}
                  />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean 3-Column (Desktop) / 2-Column (Tablet) / 1-Column (Mobile) Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProjects.map((proj) => {
            const meta = CATEGORY_META[proj.bucket];
            const primarySrc = proj.images[0] || '/9.webp';
            return (
              <ProjectCard
                key={proj.id}
                project={{
                  id: proj.id,
                  title: proj.title,
                  categoryLabel: meta.label,
                  dotColor: meta.dotColor,
                  period: proj.period,
                  summary: proj.summary,
                  imageSrc: primarySrc,
                  imageCount: proj.images.length,
                  fit: isContainImage(primarySrc) ? 'contain' : 'cover',
                }}
                actionLabel={lang === 'id' ? 'Lihat Proyek' : 'View Project'}
                onOpenImage={() => openProjectImages(proj, 0)}
                onViewProject={() => setDetailProject(proj)}
              />
            );
          })}
        </div>
      </div>

      {/* Simple Project Detail Modal */}
      <AnimatePresence>
        {detailProject && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={detailProject.title}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setDetailProject(null)}
            className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#242D22] border border-white/20 text-[#F8F5EF] p-5 sm:p-7 shadow-[0_28px_80px_rgba(8,10,8,0.65)]"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F2D5DC] mb-1.5">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full border border-white/75"
                      style={{ backgroundColor: CATEGORY_META[detailProject.bucket].dotColor }}
                    />
                    {CATEGORY_META[detailProject.bucket].label}
                    {detailProject.period ? ` · ${detailProject.period}` : ''}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl text-[#F8F5EF] leading-tight">
                    {detailProject.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-[#F2D5DC]/90 mt-1">
                    {detailProject.role} · {detailProject.category}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setDetailProject(null)}
                  aria-label="Close project detail"
                  className="h-9 w-9 shrink-0 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-[#F8F5EF] flex items-center justify-center cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <p className="text-sm text-[#F8F5EF]/88 leading-relaxed mb-5">
                {detailProject.summary}
              </p>

              {detailProject.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {detailProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs text-[#F8F5EF]/90"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {detailProject.tools.length > 0 && (
                <div className="mb-5">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F2D5DC] mb-2">
                    Tools &amp; Technologies
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {detailProject.tools.map((tool) => (
                      <span
                        key={tool}
                        className="px-2.5 py-1 rounded-full border border-white/20 bg-white/8 text-xs text-[#F8F5EF]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {detailProject.images.length > 0 && (
                <div className="mb-5">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F2D5DC] mb-2.5">
                    {lang === 'id' ? 'Dokumentasi & Tangkapan Layar' : 'Documentation & Screenshots'}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {detailProject.images.map((imgSrc, idx) => {
                      const contain = isContainImage(imgSrc);
                      return (
                        <button
                          key={`${detailProject.id}-doc-${idx}`}
                          type="button"
                          onClick={() => openProjectImages(detailProject, idx)}
                          className={`aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/18 cursor-zoom-in ${
                            contain ? 'bg-[#171E16] p-2' : 'bg-[#1B2219]'
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imgSrc}
                            alt={`${detailProject.title} ${idx + 1}`}
                            loading="lazy"
                            decoding="async"
                            className={`h-full w-full ${
                              contain ? 'object-contain' : 'object-cover object-center'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => openProjectImages(detailProject, 0)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#873F50] hover:bg-[#6D2E3D] border border-white/25 text-xs font-semibold text-[#F8F5EF] transition-colors cursor-pointer"
                >
                  <span>{lang === 'id' ? 'Perbesar Galeri' : 'Open Full Gallery'}</span>
                  <span aria-hidden="true">↗</span>
                </button>

                {detailProject.link && (
                  <a
                    href={detailProject.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/18 border border-white/25 text-xs font-medium text-[#F8F5EF] transition-colors"
                  >
                    {detailProject.linkLabel || 'Visit ↗'}
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
