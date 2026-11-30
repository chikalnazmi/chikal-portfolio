'use client';

import React from 'react';

export interface MasterListItemSummary {
  key: string;
  title: string;
  subtitle?: string;
  badge?: string;
  thumbnail?: string;
}

interface CmsMasterDetailListProps<T> {
  title: string;
  subtitle?: string;
  addLabel: string;
  items: T[];
  selectedIndex: number | null;
  onSelect: (index: number | null) => void;
  onAdd: () => void;
  onDuplicate: (index: number) => void;
  onDelete: (index: number) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  getSummary: (item: T, index: number) => MasterListItemSummary;
  renderEditor: (item: T, index: number) => React.ReactNode;
}

export default function CmsMasterDetailList<T>({
  title,
  subtitle,
  addLabel,
  items,
  selectedIndex,
  onSelect,
  onAdd,
  onDuplicate,
  onDelete,
  onMove,
  getSummary,
  renderEditor,
}: CmsMasterDetailListProps<T>) {
  const selectedItem =
    selectedIndex !== null && selectedIndex >= 0 && selectedIndex < items.length
      ? items[selectedIndex]
      : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl font-bold text-[#24201E]">{title}</h3>
          {subtitle && <p className="text-xs text-[#667761] mt-0.5">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="px-4 py-2 rounded-xl bg-[#873F50] hover:bg-[#6D2E3D] text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
        >
          + {addLabel}
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-5 items-start">
        {/* Master List */}
        <div className="space-y-2 max-h-[68vh] overflow-y-auto pr-1">
          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#CAD7C5] bg-white p-6 text-center text-xs text-[#667761]">
              Belum ada item. Klik &ldquo;+ {addLabel}&rdquo; untuk menambahkan.
            </div>
          ) : (
            items.map((item, idx) => {
              const summary = getSummary(item, idx);
              const isSelected = selectedIndex === idx;
              return (
                <div
                  key={summary.key}
                  className={`rounded-xl border p-3 transition-all ${
                    isSelected
                      ? 'border-[#873F50] bg-[#FDF6F7] shadow-sm'
                      : 'border-[#CAD7C5] bg-white hover:border-[#8FA387]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {summary.thumbnail ? (
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#F4F7F2] border border-[#CAD7C5]/70 shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={summary.thumbnail}
                          alt={summary.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-[#EEF3EC] border border-[#CAD7C5]/70 shrink-0 flex items-center justify-center text-xs font-mono text-[#465442]">
                        #{idx + 1}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelect(idx)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5">
                        {summary.badge && (
                          <span className="px-1.5 py-0.5 rounded bg-[#E9EFE6] text-[#465442] text-[10px] font-mono">
                            {summary.badge}
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-xs text-[#24201E] truncate mt-0.5">
                        {summary.title || '(Tanpa Judul)'}
                      </p>
                      {summary.subtitle && (
                        <p className="text-[11px] text-[#667761] truncate">{summary.subtitle}</p>
                      )}
                    </button>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-[#CAD7C5]/50 flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMove(idx, -1)}
                        className="px-2 py-1 rounded border border-[#CAD7C5] bg-white hover:bg-[#F4F7F2] text-[10px] disabled:opacity-30 cursor-pointer"
                        title="Naikkan urutan"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={idx === items.length - 1}
                        onClick={() => onMove(idx, 1)}
                        className="px-2 py-1 rounded border border-[#CAD7C5] bg-white hover:bg-[#F4F7F2] text-[10px] disabled:opacity-30 cursor-pointer"
                        title="Turunkan urutan"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicate(idx)}
                        className="px-2 py-1 rounded border border-[#CAD7C5] bg-white hover:bg-[#F4F7F2] text-[10px] text-[#465442] cursor-pointer"
                      >
                        Duplikat
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onSelect(idx)}
                        className="px-2.5 py-1 rounded bg-[#465442] text-white text-[10px] font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Hapus "${summary.title || 'item ini'}" dari draft?`)) {
                            onDelete(idx);
                          }
                        }}
                        className="px-2 py-1 rounded bg-rose-50 border border-rose-200 text-rose-700 text-[10px] cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Contextual Detail Editor */}
        <div className="rounded-2xl border border-[#CAD7C5] bg-white p-5 shadow-2xs">
          {selectedItem !== null && selectedIndex !== null ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#CAD7C5]/70">
                <span className="text-xs font-mono uppercase tracking-wider text-[#873F50] font-semibold">
                  Mengedit Item #{selectedIndex + 1}
                </span>
                <button
                  type="button"
                  onClick={() => onSelect(null)}
                  className="text-xs text-[#667761] hover:text-[#24201E] cursor-pointer"
                >
                  Tutup Editor
                </button>
              </div>
              {renderEditor(selectedItem, selectedIndex)}
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-[#667761]">
              Pilih salah satu item di sebelah kiri untuk mengedit detailnya, atau klik{' '}
              <strong>+ {addLabel}</strong>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
