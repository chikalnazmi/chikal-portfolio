'use client';

import React, { useRef, useState } from 'react';
import { getMediaImgStyle, resolveMediaSlot, type MediaInput, type MediaSlot } from '@/lib/media-utils';
import { isHeicFile, isSupportedImage, prepareImageForUpload } from '@/lib/image-helpers';
import MediaLibraryModal from '@/components/cms/MediaLibraryModal';
import ImageSlotEditorModal from '@/components/cms/ImageSlotEditorModal';

interface CmsMediaSlotInputProps {
  label: string;
  value: MediaInput;
  onChange: (nextSlot: MediaSlot) => void;
  aspectRatio?: 'square' | 'portrait' | 'landscape' | 'certificate' | 'phone';
  defaultFit?: 'cover' | 'contain';
  helperText?: string;
}

export default function CmsMediaSlotInput({
  label,
  value,
  onChange,
  aspectRatio = 'landscape',
  defaultFit = 'cover',
  helperText,
}: CmsMediaSlotInputProps) {
  const slot = resolveMediaSlot(value, { fit: defaultFit });
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isVisualEditorOpen, setIsVisualEditorOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const aspectClass =
    aspectRatio === 'square'
      ? 'aspect-square'
      : aspectRatio === 'portrait'
      ? 'aspect-[4/5]'
      : aspectRatio === 'certificate'
      ? 'aspect-[4/3]'
      : aspectRatio === 'phone'
      ? 'aspect-[9/16]'
      : 'aspect-[16/10]';

  const updateSlot = (patch: Partial<MediaSlot>) => {
    onChange({ ...slot, ...patch });
  };

  const handleFileUpload = async (file: File) => {
    if (!isSupportedImage(file)) {
      setErrorMessage('Format gambar tidak didukung. Gunakan JPG, PNG, WebP, GIF, AVIF, atau HEIC.');
      return;
    }

    setErrorMessage(null);
    setIsUploading(true);
    setStatusMessage(isHeicFile(file) ? 'Mengonversi HEIC...' : 'Mengoptimasi gambar...');

    try {
      const prepared = await prepareImageForUpload(file, (msg) => setStatusMessage(msg));
      setStatusMessage('Mengupload ke Cloud Storage...');

      const formData = new FormData();
      formData.append('file', prepared);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.url) {
        setErrorMessage(json?.error || 'Gagal mengupload gambar ke server. Tidak ada fallback base64 yang disimpan.');
        setStatusMessage(null);
        return;
      }

      updateSlot({ url: json.url });
      setStatusMessage(json.deduplicated ? 'Aset yang sama dipakai ulang dari Cloud.' : 'Gambar terunggah ke Cloud.');
      window.setTimeout(() => setStatusMessage(null), 3000);
    } catch {
      setErrorMessage('Terjadi kesalahan saat mengupload gambar.');
      setStatusMessage(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    const mediaUrl = e.dataTransfer.getData('application/x-cms-media-url');
    if (mediaUrl) {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      setErrorMessage(null);
      updateSlot({ url: mediaUrl });
      setStatusMessage('Aset dari Media Library diterapkan ke slot.');
      window.setTimeout(() => setStatusMessage(null), 2500);
      return;
    }

    const file = e.dataTransfer.files?.[0];
    if (file) {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      handleFileUpload(file);
    }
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
      onDrop={handleDrop}
      className={`rounded-xl border p-3.5 space-y-3 shadow-2xs transition-all ${
        isDragOver
          ? 'border-[#873F50] bg-[#FDF6F7] ring-2 ring-[#873F50]/40'
          : 'border-[#CAD7C5] bg-white'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#2E3A2B]">{label}</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {slot.url && (
            <button
              type="button"
              onClick={() => setIsVisualEditorOpen(true)}
              className="px-2.5 py-1 rounded-lg border border-[#873F50]/40 bg-[#FDF6F7] hover:bg-[#F9E8EB] text-[11px] font-semibold text-[#873F50] cursor-pointer"
            >
              Crop &amp; Posisi
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsLibraryOpen(true)}
            className="px-2.5 py-1 rounded-lg border border-[#CAD7C5] bg-[#EEF3EC] hover:bg-[#DFE8DC] text-[11px] font-semibold text-[#2E3A2B] cursor-pointer"
          >
            Media Library
          </button>
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1 rounded-lg bg-[#465442] hover:bg-[#354132] disabled:opacity-60 text-white text-[11px] font-semibold cursor-pointer"
          >
            {isUploading ? 'Uploading...' : 'Upload'}
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.heic,.heif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileUpload(file);
          e.target.value = '';
        }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-3 items-start">
        <div
          className={`w-full sm:w-[120px] ${aspectClass} rounded-lg overflow-hidden border border-[#CAD7C5]/80 bg-[#F4F7F2] flex items-center justify-center relative`}
        >
          {slot.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={slot.url}
              alt={slot.alt || label}
              style={getMediaImgStyle(slot)}
              className="w-full h-full"
            />
          ) : (
            <div className="text-center px-2">
              <span className="block text-base text-[#667761]">+</span>
              <span className="text-[10px] text-[#667761]">Drop foto di sini</span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-[#667761] mb-1">
              URL Gambar
            </label>
            <input
              type="text"
              value={slot.url}
              onChange={(e) => updateSlot({ url: e.target.value })}
              placeholder="Drop aset/file di sini, pilih dari Library, atau isi URL"
              className="w-full px-3 py-1.5 rounded-lg border border-[#CAD7C5] bg-[#FAFBF9] text-xs text-[#24201E] focus:outline-none focus:border-[#873F50]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-[#667761] mb-1">
              Alt Text
            </label>
            <input
              type="text"
              value={slot.alt || ''}
              onChange={(e) => updateSlot({ alt: e.target.value })}
              placeholder="Deskripsi singkat foto untuk aksesibilitas"
              className="w-full px-3 py-1.5 rounded-lg border border-[#CAD7C5] bg-[#FAFBF9] text-xs text-[#24201E] focus:outline-none focus:border-[#873F50]"
            />
          </div>
        </div>
      </div>

      {helperText && <p className="text-[11px] text-[#667761]">{helperText}</p>}
      {statusMessage && <p className="text-[11px] text-emerald-700 font-medium">{statusMessage}</p>}
      {errorMessage && <p className="text-[11px] text-rose-700 font-medium">{errorMessage}</p>}

      <MediaLibraryModal
        isOpen={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        onSelect={(item) => updateSlot({ url: item.url })}
      />

      <ImageSlotEditorModal
        isOpen={isVisualEditorOpen}
        label={label}
        initialSlot={slot}
        aspectRatio={aspectRatio}
        onClose={() => setIsVisualEditorOpen(false)}
        onSave={(nextSlot) => onChange(nextSlot)}
      />
    </div>
  );
}
