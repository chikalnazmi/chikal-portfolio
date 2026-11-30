'use client';

import React, { useState } from 'react';
import type { PortfolioData, PrologueContent } from '@/lib/portfolio-store';
import { DEFAULT_PROLOGUE_CONTENT } from '@/components/cms/defaults';
import CmsMediaSlotInput from '@/components/cms/CmsMediaSlotInput';

interface PrologueHeroEditorProps {
  data: PortfolioData;
  onChange: (next: PortfolioData) => void;
}

export default function PrologueHeroEditor({ data, onChange }: PrologueHeroEditorProps) {
  const [subTab, setSubTab] = useState<'copy' | 'portrait' | 'polaroids' | 'ornaments'>('copy');

  const prologue: PrologueContent = {
    ...DEFAULT_PROLOGUE_CONTENT,
    ...data.prologue,
    introText: {
      ...DEFAULT_PROLOGUE_CONTENT.introText,
      ...data.prologue?.introText,
    },
    tablePrints:
      data.prologue?.tablePrints && data.prologue.tablePrints.length > 0
        ? data.prologue.tablePrints
        : DEFAULT_PROLOGUE_CONTENT.tablePrints,
    propsOrnaments:
      data.prologue?.propsOrnaments && data.prologue.propsOrnaments.length > 0
        ? data.prologue.propsOrnaments
        : DEFAULT_PROLOGUE_CONTENT.propsOrnaments,
  };

  const patchPrologue = (patch: Partial<PrologueContent>) => {
    onChange({
      ...data,
      prologue: {
        ...prologue,
        ...patch,
      },
    });
  };

  const prints = prologue.tablePrints || DEFAULT_PROLOGUE_CONTENT.tablePrints;
  const ornaments = prologue.propsOrnaments || DEFAULT_PROLOGUE_CONTENT.propsOrnaments;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#24201E]">Prologue &amp; Hero</h2>
        <p className="text-xs text-[#667761] mt-1">
          Kelola identitas pembuka, intro bilingual, 15 foto Polaroid meja, portrait zoom, ornamen floral, dan tautan PDF.
        </p>
      </div>

      {/* Internal sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#CAD7C5] pb-3">
        {[
          { id: 'copy', label: 'Identitas & Teks' },
          { id: 'portrait', label: 'Portrait & Meja' },
          { id: 'polaroids', label: `15 Polaroids (${prints.length})` },
          { id: 'ornaments', label: 'Ornamen & PDF' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id as typeof subTab)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              subTab === tab.id
                ? 'bg-[#465442] text-white'
                : 'bg-[#EEF3EC] text-[#465442] hover:bg-[#DFE8DC]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'copy' && (
        <div className="rounded-2xl border border-[#CAD7C5] bg-white p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                Preloader Label
              </label>
              <input
                type="text"
                value={prologue.preloaderLabel || ''}
                onChange={(e) => patchPrologue({ preloaderLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                Role / Subheadline Line
              </label>
              <input
                type="text"
                value={prologue.roleLine || ''}
                onChange={(e) => patchPrologue({ roleLine: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                Headline Baris 1
              </label>
              <input
                type="text"
                value={prologue.headlineFirst || ''}
                onChange={(e) => patchPrologue({ headlineFirst: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                Headline Baris 2 (Italic)
              </label>
              <input
                type="text"
                value={prologue.headlineSecond || ''}
                onChange={(e) => patchPrologue({ headlineSecond: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                Intro Card (Bahasa Indonesia)
              </label>
              <textarea
                rows={3}
                value={prologue.introText?.id || ''}
                onChange={(e) =>
                  patchPrologue({
                    introText: { id: e.target.value, en: prologue.introText?.en || '' },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                Intro Card (English)
              </label>
              <textarea
                rows={3}
                value={prologue.introText?.en || ''}
                onChange={(e) =>
                  patchPrologue({
                    introText: { id: prologue.introText?.id || '', en: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {subTab === 'portrait' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CmsMediaSlotInput
            label="Portrait Utama (Target Polaroid & About Backdrop)"
            aspectRatio="portrait"
            value={prologue.portraitMedia || prologue.portraitImg || '/portrait-bg.jpg'}
            onChange={(slot) =>
              patchPrologue({
                portraitImg: slot.url,
                portraitMedia: slot,
              })
            }
            helperText="Gunakan Fokus & Alt untuk mengatur posisi wajah (default Y=24%)."
          />
          <CmsMediaSlotInput
            label="Latar Meja Tabletop (/table.webp)"
            aspectRatio="landscape"
            value={prologue.tableBgMedia || prologue.tableBgImg || '/table.webp'}
            onChange={(slot) =>
              patchPrologue({
                tableBgImg: slot.url,
                tableBgMedia: slot,
              })
            }
          />
        </div>
      )}

      {subTab === 'polaroids' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {prints.map((item, idx) => (
            <CmsMediaSlotInput
              key={`polaroid-${idx}`}
              label={`Polaroid #${idx + 1} (x:${item.x}%, y:${item.y}%)`}
              aspectRatio="square"
              value={item.media || { url: item.src, alt: item.alt || `Polaroid ${idx + 1}`, fit: 'cover' }}
              onChange={(slot) => {
                const next = [...prints];
                next[idx] = {
                  ...item,
                  src: slot.url,
                  alt: slot.alt,
                  media: slot,
                };
                patchPrologue({ tablePrints: next });
              }}
            />
          ))}
        </div>
      )}

      {subTab === 'ornaments' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#CAD7C5] bg-white p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                URL File Portfolio PDF
              </label>
              <input
                type="text"
                value={prologue.portfolioPdfUrl || ''}
                onChange={(e) => patchPrologue({ portfolioPdfUrl: e.target.value })}
                placeholder="/chikal-nazmi-portfolio.pdf"
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                URL File CV PDF
              </label>
              <input
                type="text"
                value={prologue.cvPdfUrl || ''}
                onChange={(e) => patchPrologue({ cvPdfUrl: e.target.value })}
                placeholder="/chikal-nazmi-cv.pdf"
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {ornaments.map((item, idx) => (
              <CmsMediaSlotInput
                key={`ornament-${idx}`}
                label={`Ornamen Floral #${idx + 1}`}
                aspectRatio="square"
                defaultFit="contain"
                value={item.media || { url: item.src, alt: item.alt || `Ornament ${idx + 1}`, fit: 'contain' }}
                onChange={(slot) => {
                  const next = [...ornaments];
                  next[idx] = {
                    ...item,
                    src: slot.url,
                    alt: slot.alt,
                    media: slot,
                  };
                  patchPrologue({ propsOrnaments: next });
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
