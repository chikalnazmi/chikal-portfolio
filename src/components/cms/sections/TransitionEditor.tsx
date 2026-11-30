'use client';

import React from 'react';
import type { EditorialTransitionContent, PortfolioData } from '@/lib/portfolio-store';
import { DEFAULT_TRANSITION_CONTENT } from '@/components/cms/defaults';
import CmsMediaSlotInput from '@/components/cms/CmsMediaSlotInput';

interface TransitionEditorProps {
  data: PortfolioData;
  onChange: (next: PortfolioData) => void;
}

export default function TransitionEditor({ data, onChange }: TransitionEditorProps) {
  const transition: EditorialTransitionContent = {
    ...DEFAULT_TRANSITION_CONTENT,
    ...data.editorialTransition,
    title: {
      ...DEFAULT_TRANSITION_CONTENT.title,
      ...data.editorialTransition?.title,
    },
    photos:
      data.editorialTransition?.photos && data.editorialTransition.photos.length === 4
        ? data.editorialTransition.photos
        : DEFAULT_TRANSITION_CONTENT.photos,
  };

  const patchTransition = (patch: Partial<EditorialTransitionContent>) => {
    onChange({
      ...data,
      editorialTransition: {
        ...transition,
        ...patch,
      },
    });
  };

  const photos = transition.photos || DEFAULT_TRANSITION_CONTENT.photos;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#24201E]">Editorial Transition (Chapter 02)</h2>
        <p className="text-xs text-[#667761] mt-1">
          Kelola teks transisi dan 4 foto arsip parallax antara About Me dan Work Experience.
        </p>
      </div>

      <div className="rounded-2xl border border-[#CAD7C5] bg-white p-5 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Kicker</label>
          <input
            type="text"
            value={transition.kicker || ''}
            onChange={(e) => patchTransition({ kicker: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
              Judul Transisi (Indonesia)
            </label>
            <input
              type="text"
              value={transition.title?.id || ''}
              onChange={(e) =>
                patchTransition({
                  title: { id: e.target.value, en: transition.title?.en || '' },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
              Judul Transisi (English)
            </label>
            <input
              type="text"
              value={transition.title?.en || ''}
              onChange={(e) =>
                patchTransition({
                  title: { id: transition.title?.id || '', en: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {photos.map((photo, idx) => (
          <CmsMediaSlotInput
            key={`trans-photo-${idx}`}
            label={`Foto Arsip #${idx + 1}`}
            aspectRatio="certificate"
            value={photo.media || { url: photo.src, alt: photo.alt, fit: 'cover' }}
            onChange={(slot) => {
              const next = [...photos];
              next[idx] = {
                src: slot.url,
                alt: slot.alt,
                media: slot,
              };
              patchTransition({ photos: next });
            }}
          />
        ))}
      </div>
    </div>
  );
}
