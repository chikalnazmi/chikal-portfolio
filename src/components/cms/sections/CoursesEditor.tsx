'use client';

import React, { useState } from 'react';
import {
  DEFAULT_PORTFOLIO_DATA,
  type CertificationItem,
  type PortfolioData,
} from '@/lib/portfolio-store';
import CmsMasterDetailList from '@/components/cms/CmsMasterDetailList';
import CmsMediaSlotInput from '@/components/cms/CmsMediaSlotInput';
import { moveItem, normalizeOrder } from '@/components/cms/array-helpers';

interface CoursesEditorProps {
  data: PortfolioData;
  onChange: (next: PortfolioData) => void;
}

export default function CoursesEditor({ data, onChange }: CoursesEditorProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(0);
  const certifications = data.certifications || DEFAULT_PORTFOLIO_DATA.certifications || [];

  const updateList = (next: CertificationItem[]) => {
    onChange({
      ...data,
      certifications: normalizeOrder(next),
    });
  };

  const handleAdd = () => {
    const newItem: CertificationItem = {
      id: `cert-${Date.now()}`,
      title: 'Sertifikasi / Kursus Baru',
      issuer: 'Penyelenggara',
      year: '2026',
      tag: 'Course',
      image: '',
      desc: '',
      link: '',
      linkLabel: 'Lihat Kredensial',
    };
    const next = [...certifications, newItem];
    updateList(next);
    setSelectedIndex(next.length - 1);
  };

  const handleDuplicate = (idx: number) => {
    const src = certifications[idx];
    const copy: CertificationItem = {
      ...src,
      id: `${src.id}-copy-${Date.now()}`,
      title: `${src.title} (Salinan)`,
    };
    const next = [...certifications];
    next.splice(idx + 1, 0, copy);
    updateList(next);
    setSelectedIndex(idx + 1);
  };

  const handleDelete = (idx: number) => {
    const next = certifications.filter((_, i) => i !== idx);
    updateList(next);
    setSelectedIndex(next.length > 0 ? Math.min(idx, next.length - 1) : null);
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const next = moveItem(certifications, idx, dir);
    updateList(next);
    if (selectedIndex === idx) setSelectedIndex(idx + dir);
  };

  return (
    <CmsMasterDetailList
      title="Courses & Certifications"
      subtitle="Kelola kursus dan sertifikasi tambahan (termasuk modal View Other Certificates)."
      addLabel="Tambah Sertifikat"
      items={certifications}
      selectedIndex={selectedIndex}
      onSelect={setSelectedIndex}
      onAdd={handleAdd}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
      onMove={handleMove}
      getSummary={(item, idx) => ({
        key: item.id || `cert-${idx}`,
        title: item.title,
        subtitle: `${item.issuer} · ${item.year}`,
        badge: item.tag,
        thumbnail: item.media?.url || item.image,
      })}
      renderEditor={(item, idx) => {
        const patchItem = (patch: Partial<CertificationItem>) => {
          const next = [...certifications];
          next[idx] = { ...item, ...patch };
          updateList(next);
        };

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Nama Kursus / Sertifikat</label>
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
                  value={item.issuer}
                  onChange={(e) => patchItem({ issuer: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Tahun / Tanggal</label>
                <input
                  type="text"
                  value={item.year}
                  onChange={(e) => patchItem({ year: e.target.value })}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Tautan Kredensial</label>
                <input
                  type="text"
                  value={item.link || ''}
                  onChange={(e) => patchItem({ link: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Label Tautan</label>
                <input
                  type="text"
                  value={item.linkLabel || ''}
                  onChange={(e) => patchItem({ linkLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>
            </div>

            <CmsMediaSlotInput
              label="Foto Sertifikat"
              aspectRatio="landscape"
              defaultFit="contain"
              value={item.media || item.image}
              onChange={(slot) => patchItem({ image: slot.url, media: slot })}
            />
          </div>
        );
      }}
    />
  );
}
