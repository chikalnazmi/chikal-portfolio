'use client';

import React, { useRef, useState } from 'react';
import { isHeicFile, isSupportedImage, prepareImageForUpload } from '@/lib/image-helpers';
import type { MediaSlot } from '@/lib/media-utils';
import MediaLibraryModal from '@/components/cms/MediaLibraryModal';

interface CmsMediaGalleryInputProps {
  label: string;
  images: string[];
  onChange: (nextImages: string[]) => void;
  mediaSlots?: MediaSlot[];
  onChangeMediaSlots?: (nextSlots: MediaSlot[]) => void;
  helperText?: string;
}

export default function CmsMediaGalleryInput({
  label,
  images = [],
  onChange,
  mediaSlots,
  onChangeMediaSlots,
  helperText,
}: CmsMediaGalleryInputProps) {
  const [urlInput, setUrlInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const appendUrl = (newUrl: string) => {
    onChange([...images, newUrl]);
    if (onChangeMediaSlots) {
      const currentSlots = mediaSlots || images.map((u) => ({ url: u, fit: 'cover' as const }));
      onChangeMediaSlots([
        ...currentSlots,
        { url: newUrl, fit: 'cover', focalX: 50, focalY: 50, zoom: 1 },
      ]);
    }
  };

  const handleUploadFiles = async (files: FileList) => {
    const valid = Array.from(files).filter(isSupportedImage);
    if (valid.length === 0) {
      setErrorMessage('Pilih file gambar yang valid.');
      return;
    }
    setErrorMessage(null);
    setIsUploading(true);

    const addedUrls: string[] = [];
    for (const file of valid) {
      try {
        const prepared = await prepareImageForUpload(file);
        const formData = new FormData();
        formData.append('file', prepared);
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json?.url) {
          addedUrls.push(json.url);
        } else {
          setErrorMessage(json?.error || `Gagal mengupload ${isHeicFile(file) ? 'HEIC' : file.name}`);
        }
      } catch {
        setErrorMessage(`Gagal mengupload ${file.name}`);
      }
    }

    if (addedUrls.length > 0) {
      onChange([...images, ...addedUrls]);
      if (onChangeMediaSlots) {
        const currentSlots = mediaSlots || images.map((u) => ({ url: u, fit: 'cover' as const }));
        onChangeMediaSlots([
          ...currentSlots,
          ...addedUrls.map((u) => ({ url: u, fit: 'cover' as const, focalX: 50, focalY: 50, zoom: 1 })),
        ]);
      }
    }
    setIsUploading(false);
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    onChange([...images, trimmed]);
    if (onChangeMediaSlots) {
      const currentSlots = mediaSlots || images.map((u) => ({ url: u, fit: 'cover' as const }));
      onChangeMediaSlots([
        ...currentSlots,
        { url: trimmed, fit: 'cover', focalX: 50, focalY: 50, zoom: 1 },
      ]);
    }
    setUrlInput('');
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
    if (onChangeMediaSlots && mediaSlots) {
      const nextSlots = [...mediaSlots];
      if (nextSlots[idx] && nextSlots[target]) {
        [nextSlots[idx], nextSlots[target]] = [nextSlots[target], nextSlots[idx]];
        onChangeMediaSlots(nextSlots);
      }
    }
  };

  const handleRemove = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
    if (onChangeMediaSlots && mediaSlots) {
      onChangeMediaSlots(mediaSlots.filter((_, i) => i !== idx));
    }
  };

  const handleSlotFitChange = (idx: number, fit: 'cover' | 'contain') => {
    if (!onChangeMediaSlots) return;
    const base = mediaSlots ? [...mediaSlots] : images.map((u) => ({ url: u, fit: 'cover' as const }));
    const prev = base[idx] || { url: images[idx] || '', focalX: 50, focalY: 50, zoom: 1 };
    base[idx] = { ...prev, url: images[idx] || prev.url, fit };
    onChangeMediaSlots(base);
  };

  return (
    <div
      onDragOver={(e) => {
        if (
          e.dataTransfer.types.includes('application/x-cms-media-url') ||
          e.dataTransfer.types.includes('Files')
        ) {
          e.preventDefault();
          setIsDragOver(true);
        }
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        const mediaUrl = e.dataTransfer.getData('application/x-cms-media-url');
        if (mediaUrl) {
          e.preventDefault();
          e.stopPropagation();
          setIsDragOver(false);
          appendUrl(mediaUrl);
          return;
        }
        if (e.dataTransfer.files?.length) {
          e.preventDefault();
          e.stopPropagation();
          setIsDragOver(false);
          handleUploadFiles(e.dataTransfer.files);
        }
      }}
      className={`rounded-xl border p-3.5 space-y-3 transition-all ${
        isDragOver
          ? 'border-[#873F50] bg-[#FDF6F7] ring-2 ring-[#873F50]/40'
          : 'border-[#CAD7C5] bg-white'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#2E3A2B]">{label}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsLibraryOpen(true)}
            className="px-2.5 py-1 rounded-lg border border-[#CAD7C5] bg-[#EEF3EC] hover:bg-[#DFE8DC] text-[#2E3A2B] text-[11px] font-semibold cursor-pointer"
          >
            Media Library
          </button>
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1 rounded-lg bg-[#465442] hover:bg-[#354132] disabled:opacity-60 text-white text-[11px] font-semibold cursor-pointer"
          >
            {isUploading ? 'Uploading...' : '+ Upload Galeri'}
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,.heic,.heif"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) handleUploadFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <div className="flex gap-2">
        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Atau tempel URL foto (/images/... atau https://...)"
          className="flex-1 px-3 py-1.5 rounded-lg border border-[#CAD7C5] bg-[#FAFBF9] text-xs"
        />
        <button
          type="button"
          onClick={handleAddUrl}
          className="px-3 py-1.5 rounded-lg border border-[#CAD7C5] bg-[#F4F7F2] hover:bg-[#E7EEE4] text-xs font-semibold text-[#2E3A2B] cursor-pointer"
        >
          Tambah
        </button>
      </div>

      {images.length === 0 ? (
        <p className="text-xs text-[#667761] py-3 text-center border border-dashed border-[#CAD7C5] rounded-lg">
          Belum ada foto di galeri ini.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {images.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="flex items-center gap-2.5 p-2 rounded-lg border border-[#CAD7C5]/80 bg-[#FAFBF9]"
            >
              <div className="w-14 h-12 rounded overflow-hidden bg-[#E9EFE6] shrink-0 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-mono text-[#24201E] truncate">{src}</p>
                {onChangeMediaSlots && (
                  <select
                    value={mediaSlots?.[idx]?.fit || 'cover'}
                    onChange={(e) =>
                      handleSlotFitChange(idx, e.target.value === 'contain' ? 'contain' : 'cover')
                    }
                    className="mt-1 px-1.5 py-0.5 rounded border border-[#CAD7C5] bg-white text-[10px]"
                  >
                    <option value="cover">Cover</option>
                    <option value="contain">Contain</option>
                  </select>
                )}
              </div>
              <div className="flex flex-col gap-1 shrink-0">
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    className="px-1.5 py-0.5 rounded border border-[#CAD7C5] text-[10px] disabled:opacity-30 cursor-pointer"
                    title="Geser naik"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    className="px-1.5 py-0.5 rounded border border-[#CAD7C5] text-[10px] disabled:opacity-30 cursor-pointer"
                    title="Geser turun"
                  >
                    ↓
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {helperText && <p className="text-[11px] text-[#667761]">{helperText}</p>}
      {errorMessage && <p className="text-[11px] text-rose-700 font-medium">{errorMessage}</p>}

      <MediaLibraryModal
        isOpen={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        onSelect={(item) => appendUrl(item.url)}
      />
    </div>
  );
}
