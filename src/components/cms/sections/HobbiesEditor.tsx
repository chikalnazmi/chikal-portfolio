'use client';

import React, { useState } from 'react';
import type {
  HobbiesContent,
  HobbyConstellationItem,
  PortfolioData,
} from '@/lib/portfolio-store';
import { DEFAULT_HOBBIES_CONTENT } from '@/components/cms/defaults';
import CmsMasterDetailList from '@/components/cms/CmsMasterDetailList';
import CmsMediaSlotInput from '@/components/cms/CmsMediaSlotInput';
import { moveItem, normalizeOrder, parseCommaList } from '@/components/cms/array-helpers';

interface HobbiesEditorProps {
  data: PortfolioData;
  onChange: (next: PortfolioData) => void;
}

export default function HobbiesEditor({ data, onChange }: HobbiesEditorProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(0);
  const hobbies: HobbiesContent = {
    ...DEFAULT_HOBBIES_CONTENT,
    ...data.hobbies,
    intro: {
      ...DEFAULT_HOBBIES_CONTENT.intro,
      ...data.hobbies?.intro,
    },
    items:
      data.hobbies?.items && data.hobbies.items.length > 0
        ? data.hobbies.items
        : DEFAULT_HOBBIES_CONTENT.items,
  };

  const items = hobbies.items || DEFAULT_HOBBIES_CONTENT.items || [];

  const patchHobbies = (patch: Partial<HobbiesContent>) => {
    onChange({
      ...data,
      hobbies: {
        ...hobbies,
        ...patch,
      },
    });
  };

  const updateItems = (next: HobbyConstellationItem[]) => {
    patchHobbies({ items: normalizeOrder(next) });
  };

  const handleAdd = () => {
    const newItem: HobbyConstellationItem = {
      id: `hobby-${Date.now()}`,
      title: { id: 'Hobi Baru', en: 'New Hobby' },
      desc: { id: '', en: '' },
      category: 'Creative',
      tags: ['creative'],
      image: '',
    };
    const next = [...items, newItem];
    updateItems(next);
    setSelectedIndex(next.length - 1);
  };

  const handleDuplicate = (idx: number) => {
    const src = items[idx];
    const copy: HobbyConstellationItem = {
      ...src,
      id: `${src.id}-copy-${Date.now()}`,
      title: { id: `${src.title.id} (Salinan)`, en: `${src.title.en} (Copy)` },
    };
    const next = [...items];
    next.splice(idx + 1, 0, copy);
    updateItems(next);
    setSelectedIndex(idx + 1);
  };

  const handleDelete = (idx: number) => {
    const next = items.filter((_, i) => i !== idx);
    updateItems(next);
    setSelectedIndex(next.length > 0 ? Math.min(idx, next.length - 1) : null);
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const next = moveItem(items, idx, dir);
    updateItems(next);
    if (selectedIndex === idx) setSelectedIndex(idx + dir);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CAD7C5] bg-white p-5 space-y-4">
        <h3 className="text-sm font-bold text-[#24201E]">Header Section Beyond the Work</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Heading Kicker</label>
            <input
              type="text"
              value={hobbies.kicker || ''}
              onChange={(e) => patchHobbies({ kicker: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Subtitle</label>
            <input
              type="text"
              value={hobbies.subtitle || ''}
              onChange={(e) => patchHobbies({ subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Intro (Indonesia)</label>
            <textarea
              rows={2}
              value={hobbies.intro?.id || ''}
              onChange={(e) =>
                patchHobbies({
                  intro: { id: e.target.value, en: hobbies.intro?.en || '' },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Intro (English)</label>
            <textarea
              rows={2}
              value={hobbies.intro?.en || ''}
              onChange={(e) =>
                patchHobbies({
                  intro: { id: hobbies.intro?.id || '', en: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
        </div>
      </div>

      <CmsMasterDetailList
        title="Item Constellation Hobi & Minat"
        subtitle="Tambah, edit, duplikat, hapus, dan urutkan bintang hobi tanpa batas jumlah item."
        addLabel="Tambah Hobi"
        items={items}
        selectedIndex={selectedIndex}
        onSelect={setSelectedIndex}
        onAdd={handleAdd}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
        onMove={handleMove}
        getSummary={(item, idx) => ({
          key: item.id || `hobby-${idx}`,
          title: item.title.id || item.title.en,
          subtitle: item.category,
          badge: `${(item.tags || []).length} tags`,
          thumbnail: item.media?.url || item.image,
        })}
        renderEditor={(item, idx) => {
          const patchItem = (patch: Partial<HobbyConstellationItem>) => {
            const next = [...items];
            next[idx] = { ...item, ...patch };
            updateItems(next);
          };

          return (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Judul (Indonesia)</label>
                  <input
                    type="text"
                    value={item.title.id}
                    onChange={(e) => patchItem({ title: { ...item.title, id: e.target.value } })}
                    className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Judul (English)</label>
                  <input
                    type="text"
                    value={item.title.en}
                    onChange={(e) => patchItem({ title: { ...item.title, en: e.target.value } })}
                    className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Kategori</label>
                  <input
                    type="text"
                    value={item.category}
                    onChange={(e) => patchItem({ category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                    Tags Koneksi (koma)
                  </label>
                  <input
                    type="text"
                    value={(item.tags || []).join(', ')}
                    onChange={(e) => patchItem({ tags: parseCommaList(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Deskripsi (Indonesia)</label>
                  <textarea
                    rows={3}
                    value={item.desc.id}
                    onChange={(e) => patchItem({ desc: { ...item.desc, id: e.target.value } })}
                    className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Deskripsi (English)</label>
                  <textarea
                    rows={3}
                    value={item.desc.en}
                    onChange={(e) => patchItem({ desc: { ...item.desc, en: e.target.value } })}
                    className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                  />
                </div>
              </div>

              <CmsMediaSlotInput
                label="Foto Item Hobi"
                aspectRatio="square"
                value={item.media || item.image}
                onChange={(slot) => patchItem({ image: slot.url, media: slot })}
              />
            </div>
          );
        }}
      />
    </div>
  );
}
