'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ProjectCard } from '@/components/ui/project-card';
import { PortfolioData, DEFAULT_PORTFOLIO_DATA } from '@/lib/portfolio-store';
import { resolveMediaSlot, type MediaSlot } from '@/lib/media-utils';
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
  primaryMedia?: MediaSlot;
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

function isContainImage(src: string): boolean {
  return /proj-(netra|surveyku|jti|sales|digivla|yarnup|sosmed|video)|award-|cert-/i.test(src);
}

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
    const seenIds = new Set<string>();

    const inferBucket = (p: (typeof projects)[number]): ProjectCategory => {
      if (p.sectionCategory === 'it' || p.sectionCategory === 'data' || p.sectionCategory === 'social') {
        return p.sectionCategory;
      }
      if (p.id === 'sales-dashboard' || /\bdata\b|analytics|power bi|looker/i.test(`${p.category} ${p.tag}`)) {
        return 'data';
      }
      if (
        p.id === 'bpc-canvas' ||
        p.id === 'creative-campaign' ||
        /social|marketing|brand|campaign|business/i.test(`${p.category} ${p.tag}`)
      ) {
        return 'social';
      }
      return 'it';
    };

    // 1. Featured Software Engineering internship project
    const digivla = experiences.find((e) => e.id === 'digivla-intern');
    if (digivla) {
      seenIds.add(digivla.id);
      list.push({
        id: digivla.id,
        bucket: 'it',
        title:
          digivla.organization && digivla.title
            ? `${digivla.title} — ${digivla.organization}`
            : 'Sistem Manajemen Koran — PT Digivla Indonesia',
        role: digivla.role || 'Software Engineer Intern',
        category: digivla.tag || 'Software & Data Systems',
        period: digivla.period,
        summary: digivla.summary,
        tags: (digivla.results || []).slice(0, 4),
        tools: digivla.tools || [],
        images: Array.from(
          new Set(
            [digivla.media?.url || digivla.image || '/9.webp', ...(digivla.extraImages || []), '/10.webp']
              .filter(Boolean)
              .map(toOptimizedAsset)
          )
        ),
        link: digivla.link,
        linkLabel: digivla.linkLabel,
      });
    }

    // 2. Dynamic projects from PortfolioData (sorted by optional order)
    const sortedProjects = [...projects].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    for (const p of sortedProjects) {
      if (!p?.id || seenIds.has(p.id)) continue;
      seenIds.add(p.id);
      const bucket = inferBucket(p);
      const fallbackImg = bucket === 'data' ? '/14.webp' : bucket === 'social' ? '/12.webp' : '/15.webp';
      const primaryMedia = resolveMediaSlot(
        p.media || toOptimizedAsset(p.image) || fallbackImg,
        { alt: p.title, fit: isContainImage(p.image || fallbackImg) ? 'contain' : 'cover' }
      );
      list.push({
        id: p.id,
        bucket,
        title: p.title,
        role: p.role || p.category || (bucket === 'data' ? 'Data & Business Analyst' : 'Developer & Analyst'),
        category: p.tag || p.category,
        period: p.period,
        summary: p.summary,
        tags: (p.results || []).slice(0, 4),
        tools: p.tools || [],
        images: Array.from(
          new Set([primaryMedia.url, ...(p.extraImages || [])].filter(Boolean).map(toOptimizedAsset))
        ),
        primaryMedia,
        link: p.link,
        linkLabel: p.linkLabel,
      });
    }

    // 3. Business & Social Media Creator Accounts
    const creator = portfolioData.creatorAccounts || DEFAULT_PORTFOLIO_DATA.creatorAccounts;
    const creatorEntries: Array<{
      key: string;
      acc: (typeof creator)[string] | undefined;
      role: string;
      period: string;
      extraTags: string[];
      tools: string[];
      fallbacks: string[];
    }> = [
      {
        key: 'yarnup',
        acc: creator.yarnup,
        role: 'Founder & Content Creator',
        period: '2024 - Sekarang',
        extraTags: ['Creative Direction', 'Catalog Shoot'],
        tools: ['Instagram', 'TikTok Shop'],
        fallbacks: ['/5.webp', '/6.webp'],
      },
      {
        key: 'manikarumi',
        acc: creator.manikarumi,
        role: 'Public Relations & Social Media',
        period: '2024 - Sekarang',
        extraTags: ['Event Partnerships', 'Visual Docs'],
        tools: ['Instagram', 'TikTok'],
        fallbacks: ['/7.webp', '/8.webp'],
      },
      {
        key: 'personal',
        acc: creator.personal,
        role: 'Content Creator & Storyteller',
        period: '2023 - Sekarang',
        extraTags: ['Lifestyle Vlogging', 'Storytelling'],
        tools: ['Instagram Reels', 'TikTok', 'YouTube'],
        fallbacks: ['/1.webp', '/2.webp'],
      },
      {
        key: 'duasisi',
        acc: creator.duasisi,
        role: 'Digital Marketing & Operations',
        period: '2024 - Sekarang',
        extraTags: ['Brand Growth', 'Content Planning'],
        tools: ['Instagram', 'TikTok'],
        fallbacks: ['/4.webp', '/3.webp'],
      },
    ];

    for (const entry of creatorEntries) {
      if (!entry.acc || seenIds.has(entry.key)) continue;
      seenIds.add(entry.key);
      const imgs =
        entry.key === 'duasisi'
          ? [...entry.fallbacks, entry.acc.rightPhoneImg]
          : [...entry.fallbacks, entry.acc.centerImg, entry.acc.leftPhoneImg, entry.acc.rightPhoneImg];
      list.push({
        id: entry.key,
        bucket: 'social',
        title: entry.acc.name,
        role: entry.role,
        category: entry.acc.handle,
        period: entry.period,
        summary: entry.acc.centerDesc,
        tags: [entry.acc.stats, ...entry.extraTags].filter(Boolean),
        tools: entry.tools,
        images: Array.from(new Set(imgs.filter(Boolean).map(toOptimizedAsset))),
        link: entry.acc.link,
        linkLabel:
          lang === 'id' ? `Buka ${entry.acc.handle} ↗` : `Open ${entry.acc.handle} ↗`,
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
                  fit: proj.primaryMedia?.fit || (isContainImage(primarySrc) ? 'contain' : 'cover'),
                  imageMedia: proj.primaryMedia,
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
