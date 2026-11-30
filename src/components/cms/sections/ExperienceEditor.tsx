'use client';

import React, { useState } from 'react';
import {
  DEFAULT_PORTFOLIO_DATA,
  type PortfolioData,
  type ProjectDoc,
} from '@/lib/portfolio-store';
import CmsMasterDetailList from '@/components/cms/CmsMasterDetailList';
import CmsMediaSlotInput from '@/components/cms/CmsMediaSlotInput';
import CmsMediaGalleryInput from '@/components/cms/CmsMediaGalleryInput';
import { moveItem, normalizeOrder, parseCommaList, parseLineList } from '@/components/cms/array-helpers';

interface ExperienceEditorProps {
  data: PortfolioData;
  onChange: (next: PortfolioData) => void;
}

export default function ExperienceEditor({ data, onChange }: ExperienceEditorProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(0);
  const experiences = data.experiences || DEFAULT_PORTFOLIO_DATA.experiences || [];

  const updateList = (next: ProjectDoc[]) => {
    onChange({
      ...data,
      experiences: normalizeOrder(next),
    });
  };

  const handleAdd = () => {
    const newItem: ProjectDoc = {
      id: `exp-${Date.now()}`,
      category: 'Work Experience',
      title: 'Pengalaman Baru',
      role: 'Role / Jabatan',
      organization: 'Nama Perusahaan',
      tag: 'Work Experience',
      period: '2026',
      badgeColor: '#465442',
      summary: '',
      challenge: '',
      strategy: '',
      results: [],
      tools: [],
      image: '',
      extraImages: [],
    };
    const next = [...experiences, newItem];
    updateList(next);
    setSelectedIndex(next.length - 1);
  };

  const handleDuplicate = (idx: number) => {
    const src = experiences[idx];
    const copy: ProjectDoc = {
      ...src,
      id: `${src.id}-copy-${Date.now()}`,
      title: `${src.title} (Salinan)`,
    };
    const next = [...experiences];
    next.splice(idx + 1, 0, copy);
    updateList(next);
    setSelectedIndex(idx + 1);
  };

  const handleDelete = (idx: number) => {
    const next = experiences.filter((_, i) => i !== idx);
    updateList(next);
    setSelectedIndex(next.length > 0 ? Math.min(idx, next.length - 1) : null);
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const next = moveItem(experiences, idx, dir);
    updateList(next);
    if (selectedIndex === idx) setSelectedIndex(idx + dir);
  };

  return (
    <CmsMasterDetailList
      title="Work Experience"
      subtitle="Kelola pengalaman kerja, role, organisasi, periode, deskripsi, tools, hasil, dan urutannya."
      addLabel="Tambah Pengalaman"
      items={experiences}
      selectedIndex={selectedIndex}
      onSelect={setSelectedIndex}
      onAdd={handleAdd}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
      onMove={handleMove}
      getSummary={(item, idx) => ({
        key: item.id || `exp-${idx}`,
        title: item.role || item.title,
        subtitle: `${item.organization || item.category} · ${item.period}`,
        badge: item.period,
        thumbnail: item.media?.url || item.image,
      })}
      renderEditor={(item, idx) => {
        const patchItem = (patch: Partial<ProjectDoc>) => {
          const next = [...experiences];
          next[idx] = { ...item, ...patch };
          updateList(next);
        };

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Role / Jabatan</label>
                <input
                  type="text"
                  value={item.role || ''}
                  onChange={(e) => patchItem({ role: e.target.value })}
                  placeholder="Software Engineer Intern"
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Organisasi / Perusahaan</label>
                <input
                  type="text"
                  value={item.organization || ''}
                  onChange={(e) => patchItem({ organization: e.target.value })}
                  placeholder="PT Digivla Indonesia"
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Judul Tampilan</label>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => patchItem({ title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Periode</label>
                <input
                  type="text"
                  value={item.period}
                  onChange={(e) => patchItem({ period: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Ringkasan / Deskripsi</label>
              <textarea
                rows={4}
                value={item.summary}
                onChange={(e) => patchItem({ summary: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                  Tools (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={(item.tools || []).join(', ')}
                  onChange={(e) => patchItem({ tools: parseCommaList(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                  Hasil / Highlights (1 per baris)
                </label>
                <textarea
                  rows={3}
                  value={(item.results || []).join('\n')}
                  onChange={(e) => patchItem({ results: parseLineList(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
            </div>

            <CmsMediaSlotInput
              label="Foto Utama Pengalaman"
              aspectRatio="certificate"
              defaultFit="contain"
              value={item.media || item.image}
              onChange={(slot) => patchItem({ image: slot.url, media: slot })}
            />

            <CmsMediaGalleryInput
              label="Foto Dokumentasi Tambahan"
              images={item.extraImages || []}
              onChange={(next) => patchItem({ extraImages: next })}
            />
          </div>
        );
      }}
    />
  );
}
