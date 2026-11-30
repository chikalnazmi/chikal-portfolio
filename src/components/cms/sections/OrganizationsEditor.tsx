'use client';

import React, { useState } from 'react';
import {
  DEFAULT_PORTFOLIO_DATA,
  type OrganizationItem,
  type PortfolioData,
} from '@/lib/portfolio-store';
import CmsMasterDetailList from '@/components/cms/CmsMasterDetailList';
import CmsMediaGalleryInput from '@/components/cms/CmsMediaGalleryInput';
import { moveItem, normalizeOrder, parseLineList } from '@/components/cms/array-helpers';

interface OrganizationsEditorProps {
  data: PortfolioData;
  onChange: (next: PortfolioData) => void;
}

export default function OrganizationsEditor({ data, onChange }: OrganizationsEditorProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(0);
  const organizations = data.organizations || DEFAULT_PORTFOLIO_DATA.organizations || [];

  const updateList = (next: OrganizationItem[]) => {
    onChange({
      ...data,
      organizations: normalizeOrder(next),
    });
  };

  const handleAdd = () => {
    const newItem: OrganizationItem = {
      id: `org-${Date.now()}`,
      period: '2025 - 2026',
      role: 'Jabatan Baru',
      institution: 'Nama Organisasi',
      tag: 'Leadership',
      desc: '',
      highlights: [],
      images: [],
    };
    const next = [...organizations, newItem];
    updateList(next);
    setSelectedIndex(next.length - 1);
  };

  const handleDuplicate = (idx: number) => {
    const src = organizations[idx];
    const copy: OrganizationItem = {
      ...src,
      id: `${src.id}-copy-${Date.now()}`,
      role: `${src.role} (Salinan)`,
    };
    const next = [...organizations];
    next.splice(idx + 1, 0, copy);
    updateList(next);
    setSelectedIndex(idx + 1);
  };

  const handleDelete = (idx: number) => {
    const next = organizations.filter((_, i) => i !== idx);
    updateList(next);
    setSelectedIndex(next.length > 0 ? Math.min(idx, next.length - 1) : null);
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const next = moveItem(organizations, idx, dir);
    updateList(next);
    if (selectedIndex === idx) setSelectedIndex(idx + dir);
  };

  return (
    <CmsMasterDetailList
      title="Organizational Experience"
      subtitle="Kelola halaman jurnal organisasi, peran, institusi, periode, serta pengaturan cover/contain tiap foto."
      addLabel="Tambah Organisasi"
      items={organizations}
      selectedIndex={selectedIndex}
      onSelect={setSelectedIndex}
      onAdd={handleAdd}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
      onMove={handleMove}
      getSummary={(item, idx) => ({
        key: item.id || `org-${idx}`,
        title: item.role,
        subtitle: `${item.institution} · ${item.period}`,
        badge: `${(item.images || []).length} foto`,
        thumbnail: item.images?.[0],
      })}
      renderEditor={(item, idx) => {
        const patchItem = (patch: Partial<OrganizationItem>) => {
          const next = [...organizations];
          next[idx] = { ...item, ...patch };
          updateList(next);
        };

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Posisi / Role</label>
                <input
                  type="text"
                  value={item.role}
                  onChange={(e) => patchItem({ role: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Nama Organisasi</label>
                <input
                  type="text"
                  value={item.institution}
                  onChange={(e) => patchItem({ institution: e.target.value })}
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
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Tag</label>
                <input
                  type="text"
                  value={item.tag}
                  onChange={(e) => patchItem({ tag: e.target.value })}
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

            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                Highlights (1 per baris)
              </label>
              <textarea
                rows={3}
                value={(item.highlights || []).join('\n')}
                onChange={(e) => patchItem({ highlights: parseLineList(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>

            <CmsMediaGalleryInput
              label="Foto Halaman Jurnal Organisasi"
              images={item.images || []}
              onChange={(next) => patchItem({ images: next })}
              mediaSlots={item.mediaSlots}
              onChangeMediaSlots={(slots) => patchItem({ mediaSlots: slots })}
              helperText="Pilih Contain untuk sertifikat atau tangkapan layar IG agar tidak terpotong."
            />
          </div>
        );
      }}
    />
  );
}
