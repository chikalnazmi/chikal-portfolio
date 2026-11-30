'use client';

import React, { useState } from 'react';
import {
  DEFAULT_PORTFOLIO_DATA,
  type CreatorAccount,
  type PortfolioData,
  type ProjectDoc,
} from '@/lib/portfolio-store';
import CmsMasterDetailList from '@/components/cms/CmsMasterDetailList';
import CmsMediaSlotInput from '@/components/cms/CmsMediaSlotInput';
import CmsMediaGalleryInput from '@/components/cms/CmsMediaGalleryInput';
import { moveItem, normalizeOrder, parseCommaList, parseLineList } from '@/components/cms/array-helpers';

interface ProjectsEditorProps {
  data: PortfolioData;
  onChange: (next: PortfolioData) => void;
}

export default function ProjectsEditor({ data, onChange }: ProjectsEditorProps) {
  const [subTab, setSubTab] = useState<'projects' | 'creators'>('projects');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(0);
  const [selectedCreatorKey, setSelectedCreatorKey] = useState<string>('yarnup');

  const projects = data.projects || DEFAULT_PORTFOLIO_DATA.projects || [];
  const creatorAccounts = data.creatorAccounts || DEFAULT_PORTFOLIO_DATA.creatorAccounts;
  const creatorKeys = Object.keys(creatorAccounts);

  const updateProjects = (next: ProjectDoc[]) => {
    onChange({
      ...data,
      projects: normalizeOrder(next),
    });
  };

  const handleAddProject = () => {
    const item: ProjectDoc = {
      id: `proj-${Date.now()}`,
      sectionCategory: 'it',
      category: 'Software Development',
      role: 'Developer & Analyst',
      title: 'Proyek Baru',
      tag: 'Web App',
      period: '2026',
      badgeColor: '#465442',
      summary: '',
      challenge: '',
      strategy: '',
      results: [],
      tools: [],
      image: '',
      extraImages: [],
      link: '',
      linkLabel: 'Lihat Proyek',
    };
    const next = [...projects, item];
    updateProjects(next);
    setSelectedIndex(next.length - 1);
  };

  const handleDuplicateProject = (idx: number) => {
    const src = projects[idx];
    const copy: ProjectDoc = {
      ...src,
      id: `${src.id}-copy-${Date.now()}`,
      title: `${src.title} (Salinan)`,
    };
    const next = [...projects];
    next.splice(idx + 1, 0, copy);
    updateProjects(next);
    setSelectedIndex(idx + 1);
  };

  const handleDeleteProject = (idx: number) => {
    const next = projects.filter((_, i) => i !== idx);
    updateProjects(next);
    setSelectedIndex(next.length > 0 ? Math.min(idx, next.length - 1) : null);
  };

  const handleMoveProject = (idx: number, dir: -1 | 1) => {
    const next = moveItem(projects, idx, dir);
    updateProjects(next);
    if (selectedIndex === idx) setSelectedIndex(idx + dir);
  };

  const activeCreator: CreatorAccount | undefined = creatorAccounts[selectedCreatorKey];

  const patchCreator = (key: string, patch: Partial<CreatorAccount>) => {
    const current = creatorAccounts[key];
    if (!current) return;
    onChange({
      ...data,
      creatorAccounts: {
        ...creatorAccounts,
        [key]: { ...current, ...patch },
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 border-b border-[#CAD7C5] pb-3">
        <button
          type="button"
          onClick={() => setSubTab('projects')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
            subTab === 'projects'
              ? 'bg-[#465442] text-white'
              : 'bg-[#EEF3EC] text-[#465442] hover:bg-[#DFE8DC]'
          }`}
        >
          Daftar Proyek ({projects.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('creators')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
            subTab === 'creators'
              ? 'bg-[#465442] text-white'
              : 'bg-[#EEF3EC] text-[#465442] hover:bg-[#DFE8DC]'
          }`}
        >
          Creator &amp; Brand Accounts ({creatorKeys.length})
        </button>
      </div>

      {subTab === 'projects' ? (
        <CmsMasterDetailList
          title="Selected Projects"
          subtitle="Kelola proyek IT, Data, dan Business/Social Media beserta galeri, tools, hasil, dan tautan."
          addLabel="Tambah Proyek"
          items={projects}
          selectedIndex={selectedIndex}
          onSelect={setSelectedIndex}
          onAdd={handleAddProject}
          onDuplicate={handleDuplicateProject}
          onDelete={handleDeleteProject}
          onMove={handleMoveProject}
          getSummary={(item, idx) => ({
            key: item.id || `proj-${idx}`,
            title: item.title,
            subtitle: `${item.role || item.category} · ${item.period}`,
            badge: (item.sectionCategory || 'auto').toUpperCase(),
            thumbnail: item.media?.url || item.image,
          })}
          renderEditor={(item, idx) => {
            const patchItem = (patch: Partial<ProjectDoc>) => {
              const next = [...projects];
              next[idx] = { ...item, ...patch };
              updateProjects(next);
            };

            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Judul Proyek</label>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => patchItem({ title: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                      Kategori Section Website
                    </label>
                    <select
                      value={item.sectionCategory || 'it'}
                      onChange={(e) => patchItem({ sectionCategory: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm bg-white"
                    >
                      <option value="it">IT Projects</option>
                      <option value="data">Data Projects</option>
                      <option value="social">Business &amp; Social Media Projects</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Role</label>
                    <input
                      type="text"
                      value={item.role || ''}
                      onChange={(e) => patchItem({ role: e.target.value })}
                      placeholder={item.category}
                      className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Tag / Subkategori</label>
                    <input
                      type="text"
                      value={item.tag}
                      onChange={(e) => patchItem({ tag: e.target.value })}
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
                    <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Kategori Label</label>
                    <input
                      type="text"
                      value={item.category}
                      onChange={(e) => patchItem({ category: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Ringkasan Proyek</label>
                  <textarea
                    rows={3}
                    value={item.summary}
                    onChange={(e) => patchItem({ summary: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
                      Tools &amp; Technologies (koma)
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
                      Hasil / Tags (1 per baris)
                    </label>
                    <textarea
                      rows={3}
                      value={(item.results || []).join('\n')}
                      onChange={(e) => patchItem({ results: parseLineList(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Tautan Proyek (URL)</label>
                    <input
                      type="text"
                      value={item.link || ''}
                      onChange={(e) => patchItem({ link: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Label Tombol Tautan</label>
                    <input
                      type="text"
                      value={item.linkLabel || ''}
                      onChange={(e) => patchItem({ linkLabel: e.target.value })}
                      placeholder="Visit ↗"
                      className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                    />
                  </div>
                </div>

                <CmsMediaSlotInput
                  label="Foto Sampul Proyek"
                  aspectRatio="landscape"
                  defaultFit="contain"
                  value={item.media || item.image}
                  onChange={(slot) => patchItem({ image: slot.url, media: slot })}
                />

                <CmsMediaGalleryInput
                  label="Screenshot / Dokumentasi Tambahan"
                  images={item.extraImages || []}
                  onChange={(next) => patchItem({ extraImages: next })}
                />
              </div>
            );
          }}
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {creatorKeys.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedCreatorKey(key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  selectedCreatorKey === key
                    ? 'border-[#873F50] bg-[#FDF6F7] text-[#873F50]'
                    : 'border-[#CAD7C5] bg-white text-[#465442]'
                }`}
              >
                {creatorAccounts[key]?.name || key}
              </button>
            ))}
          </div>

          {activeCreator && (
            <div className="rounded-2xl border border-[#CAD7C5] bg-white p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Nama Akun / Brand</label>
                  <input
                    type="text"
                    value={activeCreator.name}
                    onChange={(e) => patchCreator(selectedCreatorKey, { name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Handle (@...)</label>
                  <input
                    type="text"
                    value={activeCreator.handle}
                    onChange={(e) => patchCreator(selectedCreatorKey, { handle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Statistik Ringkas</label>
                  <input
                    type="text"
                    value={activeCreator.stats}
                    onChange={(e) => patchCreator(selectedCreatorKey, { stats: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">URL Profil</label>
                  <input
                    type="text"
                    value={activeCreator.link}
                    onChange={(e) => patchCreator(selectedCreatorKey, { link: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Deskripsi</label>
                <textarea
                  rows={3}
                  value={activeCreator.centerDesc}
                  onChange={(e) => patchCreator(selectedCreatorKey, { centerDesc: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <CmsMediaSlotInput
                  label="Foto Tengah"
                  aspectRatio="portrait"
                  value={activeCreator.centerImg}
                  onChange={(slot) => patchCreator(selectedCreatorKey, { centerImg: slot.url })}
                />
                <CmsMediaSlotInput
                  label="Foto Kiri"
                  aspectRatio="phone"
                  value={activeCreator.leftPhoneImg}
                  onChange={(slot) => patchCreator(selectedCreatorKey, { leftPhoneImg: slot.url })}
                />
                <CmsMediaSlotInput
                  label="Foto Kanan"
                  aspectRatio="phone"
                  value={activeCreator.rightPhoneImg}
                  onChange={(slot) => patchCreator(selectedCreatorKey, { rightPhoneImg: slot.url })}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
