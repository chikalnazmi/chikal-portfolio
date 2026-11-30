'use client';

import React, { useState } from 'react';
import {
  DEFAULT_PORTFOLIO_DATA,
  type AwardItem,
  type PortfolioData,
} from '@/lib/portfolio-store';
import CmsMasterDetailList from '@/components/cms/CmsMasterDetailList';
import CmsMediaSlotInput from '@/components/cms/CmsMediaSlotInput';
import CmsMediaGalleryInput from '@/components/cms/CmsMediaGalleryInput';
import { moveItem, normalizeOrder } from '@/components/cms/array-helpers';

interface AwardsEditorProps {
  data: PortfolioData;
  onChange: (next: PortfolioData) => void;
}

export default function AwardsEditor({ data, onChange }: AwardsEditorProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(0);
  const awards = data.awards || DEFAULT_PORTFOLIO_DATA.awards || [];

  const updateList = (next: AwardItem[]) => {
    onChange({
      ...data,
      awards: normalizeOrder(next),
    });
  };

  const handleAdd = () => {
    const newItem: AwardItem = {
      id: `award-${Date.now()}`,
      year: '2026',
      rank: '1st Winner',
      rankBadge: '🥇',
      title: 'Penghargaan Baru',
      organizer: 'Penyelenggara',
      scope: 'Nasional',
      desc: '',
      certImg: '',
      eventImg: '',
      extraImages: [],
    };
    const next = [...awards, newItem];
    updateList(next);
    setSelectedIndex(next.length - 1);
  };

  const handleDuplicate = (idx: number) => {
    const src = awards[idx];
    const copy: AwardItem = {
      ...src,
      id: `${src.id || 'award'}-copy-${Date.now()}`,
      title: `${src.title} (Salinan)`,
    };
    const next = [...awards];
    next.splice(idx + 1, 0, copy);
    updateList(next);
    setSelectedIndex(idx + 1);
  };

  const handleDelete = (idx: number) => {
    const next = awards.filter((_, i) => i !== idx);
    updateList(next);
    setSelectedIndex(next.length > 0 ? Math.min(idx, next.length - 1) : null);
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const next = moveItem(awards, idx, dir);
    updateList(next);
    if (selectedIndex === idx) setSelectedIndex(idx + dir);
  };

  return (
    <CmsMasterDetailList
      title="Awards & Achievements"
      subtitle="Kelola prestasi, sertifikat lomba, foto acara, deskripsi, dan urutannya."
      addLabel="Tambah Penghargaan"
      items={awards}
      selectedIndex={selectedIndex}
      onSelect={setSelectedIndex}
      onAdd={handleAdd}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
      onMove={handleMove}
      getSummary={(item, idx) => ({
        key: item.id || `award-${idx}`,
        title: item.title,
        subtitle: `${item.organizer} · ${item.year}`,
        badge: item.rank,
        thumbnail: item.eventMedia?.url || item.eventImg || item.certImg,
      })}
      renderEditor={(item, idx) => {
        const patchItem = (patch: Partial<AwardItem>) => {
          const next = [...awards];
          next[idx] = { ...item, ...patch };
          updateList(next);
        };

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Judul Penghargaan</label>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => patchItem({ title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Penyelenggara</label>
                <input
                  type="text"
                  value={item.organizer}
                  onChange={(e) => patchItem({ organizer: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Tahun</label>
                <input
                  type="text"
                  value={item.year}
                  onChange={(e) => patchItem({ year: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Peringkat / Rank</label>
                <input
                  type="text"
                  value={item.rank}
                  onChange={(e) => patchItem({ rank: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Deskripsi</label>
              <textarea
                rows={3}
                value={item.desc}
                onChange={(e) => patchItem({ desc: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CmsMediaSlotInput
                label="Foto Acara / Panggung"
                aspectRatio="certificate"
                defaultFit="contain"
                value={item.eventMedia || item.eventImg}
                onChange={(slot) => patchItem({ eventImg: slot.url, eventMedia: slot })}
              />
              <CmsMediaSlotInput
                label="Foto Sertifikat Lomba"
                aspectRatio="certificate"
                defaultFit="contain"
                value={item.certMedia || item.certImg}
                onChange={(slot) => patchItem({ certImg: slot.url, certMedia: slot })}
              />
            </div>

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
