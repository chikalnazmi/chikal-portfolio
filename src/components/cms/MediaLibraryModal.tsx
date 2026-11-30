'use client';

import React from 'react';
import MediaLibraryBrowser from '@/components/cms/MediaLibraryBrowser';
import type { MediaAssetItem } from '@/app/api/media/route';

interface MediaLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (item: MediaAssetItem) => void;
}

export default function MediaLibraryModal({
  isOpen,
  onClose,
  onSelect,
}: MediaLibraryModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[110] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl bg-white border border-[#CAD7C5] shadow-2xl p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#CAD7C5]/70 pb-3">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#24201E]">Media Library</h3>
            <p className="text-xs text-[#667761]">
              Pilih aset Cloud atau aset bawaan website (read-only), atau upload gambar baru.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-[#CAD7C5] text-xs font-semibold text-[#465442] cursor-pointer"
          >
            ✕ Tutup
          </button>
        </div>

        <MediaLibraryBrowser
          onSelectAsset={(item) => {
            onSelect(item);
            onClose();
          }}
        />
      </div>
    </div>
  );
}
