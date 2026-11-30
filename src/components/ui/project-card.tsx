'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { getMediaImgStyle, type MediaSlot } from '@/lib/media-utils';

export interface ProjectCardData {
  id: string;
  title: string;
  categoryLabel: string;
  dotColor: string;
  period?: string;
  summary: string;
  imageSrc: string;
  imageCount?: number;
  fit?: 'contain' | 'cover';
  imageMedia?: MediaSlot;
}

interface ProjectCardProps {
  project: ProjectCardData;
  actionLabel?: string;
  onViewProject: () => void;
  onOpenImage?: () => void;
  className?: string;
}

export function ProjectCard({
  project,
  actionLabel = 'View Project',
  onViewProject,
  onOpenImage,
  className,
}: ProjectCardProps) {
  const isContain = project.fit === 'contain';

  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-white/18 bg-[#293326]/55 backdrop-blur-md shadow-[0_14px_38px_rgba(12,16,12,0.28)] transition-all duration-300 hover:-translate-y-1 hover:border-[#F2D5DC]/45',
        className
      )}
    >
      {/* Consistent 16:10 Cover Image / Screenshot Container */}
      <button
        type="button"
        onClick={onOpenImage || onViewProject}
        aria-label={`Preview ${project.title}`}
        className={cn(
          'relative aspect-[16/10] w-full overflow-hidden border-b border-white/12 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D5DC]',
          isContain ? 'bg-[#171E16]/90 p-2.5' : 'bg-[#1E261C]'
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.imageSrc}
          alt={project.imageMedia?.alt || project.title}
          style={project.imageMedia ? getMediaImgStyle(project.imageMedia) : undefined}
          loading="lazy"
          decoding="async"
          className={cn(
            'h-full w-full transition-transform duration-500 group-hover:scale-[1.03]',
            isContain ? 'object-contain' : 'object-cover object-center'
          )}
        />

        {project.imageCount && project.imageCount > 1 && (
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-md bg-[#161C15]/80 px-2 py-0.5 text-[10px] font-medium text-[#F8F5EF]/90 backdrop-blur-sm border border-white/15">
            {project.imageCount} photos
          </span>
        )}
      </button>

      {/* Clean Minimal Editorial Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F2D5DC]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full border border-white/75 shrink-0"
              style={{ backgroundColor: project.dotColor }}
            />
            <span className="truncate">{project.categoryLabel}</span>
          </span>
          {project.period && (
            <span className="shrink-0 text-[11px] text-[#F8F5EF]/60">
              {project.period}
            </span>
          )}
        </div>

        <h3 className="font-serif text-xl sm:text-[22px] text-[#F8F5EF] leading-[1.22] mb-2">
          {project.title}
        </h3>

        <p className="text-xs sm:text-[13px] text-[#F8F5EF]/80 leading-relaxed line-clamp-3 mb-4">
          {project.summary}
        </p>

        <div className="mt-auto pt-3.5 border-t border-white/12 flex items-center justify-between">
          <button
            type="button"
            onClick={onViewProject}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F8F5EF] hover:text-[#F2D5DC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D5DC] rounded"
          >
            <span>{actionLabel}</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
