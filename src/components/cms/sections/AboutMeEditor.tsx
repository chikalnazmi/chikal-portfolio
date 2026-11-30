'use client';

import React from 'react';
import type { LocalizedText, PortfolioData, PrologueContent } from '@/lib/portfolio-store';
import { DEFAULT_PROLOGUE_CONTENT } from '@/components/cms/defaults';
import { moveItem } from '@/components/cms/array-helpers';

interface AboutMeEditorProps {
  data: PortfolioData;
  onChange: (next: PortfolioData) => void;
}

export default function AboutMeEditor({ data, onChange }: AboutMeEditorProps) {
  const prologue: PrologueContent = {
    ...DEFAULT_PROLOGUE_CONTENT,
    ...data.prologue,
  };
  const paragraphs: LocalizedText[] =
    prologue.aboutParagraphs && prologue.aboutParagraphs.length > 0
      ? prologue.aboutParagraphs
      : DEFAULT_PROLOGUE_CONTENT.aboutParagraphs;

  const patchPrologue = (patch: Partial<PrologueContent>) => {
    onChange({
      ...data,
      prologue: {
        ...prologue,
        ...patch,
      },
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#24201E]">About Me</h2>
        <p className="text-xs text-[#667761] mt-1">
          Kelola badge, heading, dan paragraf perkenalan bilingual (Indonesia &amp; Inggris) pada desktop maupun mobile.
        </p>
      </div>

      <div className="rounded-2xl border border-[#CAD7C5] bg-white p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Badge Kicker</label>
            <input
              type="text"
              value={prologue.aboutBadge || ''}
              onChange={(e) => patchPrologue({ aboutBadge: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Heading Nama</label>
            <input
              type="text"
              value={prologue.aboutHeading || ''}
              onChange={(e) => patchPrologue({ aboutHeading: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#24201E]">Paragraf Perkenalan</h3>
          <button
            type="button"
            onClick={() =>
              patchPrologue({
                aboutParagraphs: [...paragraphs, { id: '', en: '' }],
              })
            }
            className="px-3 py-1.5 rounded-lg bg-[#873F50] text-white text-xs font-semibold cursor-pointer"
          >
            + Tambah Paragraf
          </button>
        </div>

        {paragraphs.map((p, idx) => (
          <div key={idx} className="rounded-2xl border border-[#CAD7C5] bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[#873F50] font-semibold">
                Paragraf #{idx + 1}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => patchPrologue({ aboutParagraphs: moveItem(paragraphs, idx, -1) })}
                  className="px-2 py-0.5 rounded border border-[#CAD7C5] text-xs disabled:opacity-30 cursor-pointer"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={idx === paragraphs.length - 1}
                  onClick={() => patchPrologue({ aboutParagraphs: moveItem(paragraphs, idx, 1) })}
                  className="px-2 py-0.5 rounded border border-[#CAD7C5] text-xs disabled:opacity-30 cursor-pointer"
                >
                  ↓
                </button>
                {paragraphs.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      patchPrologue({
                        aboutParagraphs: paragraphs.filter((_, i) => i !== idx),
                      })
                    }
                    className="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-xs cursor-pointer"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#667761] mb-1">
                  Bahasa Indonesia
                </label>
                <textarea
                  rows={3}
                  value={p.id}
                  onChange={(e) => {
                    const next = [...paragraphs];
                    next[idx] = { ...p, id: e.target.value };
                    patchPrologue({ aboutParagraphs: next });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#667761] mb-1">
                  English
                </label>
                <textarea
                  rows={3}
                  value={p.en}
                  onChange={(e) => {
                    const next = [...paragraphs];
                    next[idx] = { ...p, en: e.target.value };
                    patchPrologue({ aboutParagraphs: next });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
