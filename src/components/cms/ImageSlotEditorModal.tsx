'use client';

import React, { useRef, useState } from 'react';
import { getMediaImgStyle, type MediaSlot } from '@/lib/media-utils';

interface ImageSlotEditorModalProps {
  isOpen: boolean;
  label: string;
  initialSlot: MediaSlot;
  aspectRatio: 'square' | 'portrait' | 'landscape' | 'certificate' | 'phone';
  onClose: () => void;
  onSave: (nextSlot: MediaSlot) => void;
}

export default function ImageSlotEditorModal({
  isOpen,
  label,
  initialSlot,
  aspectRatio,
  onClose,
  onSave,
}: ImageSlotEditorModalProps) {
  const [draft, setDraft] = useState<MediaSlot>(initialSlot);
  const [isCropping, setIsCropping] = useState(false);
  const [cropError, setCropError] = useState<string | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  if (!isOpen) return null;

  const aspectClass =
    aspectRatio === 'square'
      ? 'aspect-square max-w-[320px]'
      : aspectRatio === 'portrait'
      ? 'aspect-[4/5] max-w-[280px]'
      : aspectRatio === 'certificate'
      ? 'aspect-[4/3] max-w-[380px]'
      : aspectRatio === 'phone'
      ? 'aspect-[9/16] max-w-[230px]'
      : 'aspect-[16/10] max-w-[420px]';

  const updateFocalFromPointer = (clientX: number, clientY: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.round(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
    const y = Math.round(Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100)));
    setDraft((prev) => ({ ...prev, focalX: x, focalY: y }));
  };

  const handleCanvasCropUpload = async () => {
    if (!draft.url) return;
    setCropError(null);
    setIsCropping(true);

    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Gagal memuat gambar untuk crop.'));
        img.src = draft.url;
      });

      const frameRect = frameRef.current?.getBoundingClientRect();
      const targetRatio = frameRect && frameRect.height > 0 ? frameRect.width / frameRect.height : 4 / 3;
      const outW = 1200;
      const outH = Math.round(outW / targetRatio);

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas tidak tersedia.');

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const zoom = draft.zoom ?? 1;
      const fx = (draft.focalX ?? 50) / 100;
      const fy = (draft.focalY ?? 50) / 100;

      // Compute cover dimensions scaled by zoom, then position by focal point
      let drawW = outW;
      let drawH = outH;
      if (imgRatio > targetRatio) {
        drawH = outH * zoom;
        drawW = drawH * imgRatio;
      } else {
        drawW = outW * zoom;
        drawH = drawW / imgRatio;
      }
      const dx = (outW - drawW) * fx;
      const dy = (outH - drawH) * fy;

      ctx.drawImage(img, dx, dy, drawW, drawH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/webp', 0.9)
      );
      if (!blob) throw new Error('Gagal mengekspor hasil crop.');

      const croppedFile = new File([blob], `crop_${Date.now()}.webp`, { type: 'image/webp' });
      const formData = new FormData();
      formData.append('file', croppedFile);

      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.url) {
        throw new Error(json?.error || 'Gagal mengupload hasil crop.');
      }

      onSave({
        ...draft,
        url: json.url,
        focalX: 50,
        focalY: 50,
        zoom: 1,
      });
      onClose();
    } catch (err: unknown) {
      setCropError(err instanceof Error ? err.message : 'Gagal melakukan crop gambar.');
    } finally {
      setIsCropping(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white border border-[#CAD7C5] shadow-2xl p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#CAD7C5]/70 pb-3">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#24201E]">
              Visual Image Editor — {label}
            </h3>
            <p className="text-[11px] text-[#667761]">
              Klik atau geser langsung pada preview untuk mengatur focal point &amp; posisi gambar secara non-destruktif.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-lg border border-[#CAD7C5] text-xs font-semibold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_240px] gap-5 items-start">
          {/* Interactive Preview Frame */}
          <div className="flex flex-col items-center justify-center bg-[#EEF3EC] rounded-xl p-4">
            <div
              ref={frameRef}
              onPointerDown={(e) => {
                draggingRef.current = true;
                updateFocalFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (draggingRef.current) updateFocalFromPointer(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                draggingRef.current = false;
              }}
              onPointerLeave={() => {
                draggingRef.current = false;
              }}
              className={`relative w-full ${aspectClass} rounded-xl overflow-hidden border-2 border-[#465442] bg-[#1E2E1B] cursor-crosshair select-none`}
            >
              {draft.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={draft.url}
                  alt={draft.alt || label}
                  draggable={false}
                  style={getMediaImgStyle(draft)}
                  className="w-full h-full pointer-events-none"
                />
              ) : null}
              <div
                style={{
                  left: `${draft.focalX ?? 50}%`,
                  top: `${draft.focalY ?? 50}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-white bg-[#873F50]/85 shadow-md pointer-events-none"
              />
            </div>
            <p className="text-[10px] font-mono text-[#465442] mt-2">
              Focal: {draft.focalX ?? 50}% × {draft.focalY ?? 50}% · Zoom: {(draft.zoom ?? 1).toFixed(2)}x
            </p>
          </div>

          {/* Controls */}
          <div className="space-y-3.5 text-xs">
            <div>
              <label className="block font-semibold text-[#2E3A2B] mb-1">Mode Fit</label>
              <select
                value={draft.fit || 'cover'}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, fit: e.target.value === 'contain' ? 'contain' : 'cover' }))
                }
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] bg-white"
              >
                <option value="cover">Cover (Isi Frame)</option>
                <option value="contain">Contain (Utuh)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#2E3A2B] mb-1">
                Zoom ({(draft.zoom ?? 1).toFixed(2)}x)
              </label>
              <input
                type="range"
                min={1}
                max={2.5}
                step={0.05}
                value={draft.zoom ?? 1}
                onChange={(e) => setDraft((p) => ({ ...p, zoom: Number(e.target.value) }))}
                className="w-full accent-[#873F50]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#2E3A2B] mb-1">Alt Text</label>
              <input
                type="text"
                value={draft.alt || ''}
                onChange={(e) => setDraft((p) => ({ ...p, alt: e.target.value }))}
                placeholder="Deskripsi gambar"
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5]"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                setDraft((p) => ({ ...p, focalX: 50, focalY: 50, zoom: 1, fit: 'cover' }))
              }
              className="w-full py-2 rounded-xl border border-[#CAD7C5] hover:bg-[#F4F7F2] font-semibold text-[#465442] cursor-pointer"
            >
              Reset Posisi Awal
            </button>

            <button
              type="button"
              disabled={isCropping || !draft.url}
              onClick={handleCanvasCropUpload}
              className="w-full py-2 rounded-xl border border-[#873F50]/40 bg-[#FDF6F7] hover:bg-[#F9E8EB] font-semibold text-[#873F50] disabled:opacity-50 cursor-pointer"
            >
              {isCropping ? 'Membuat File Crop...' : 'Crop ke File Baru (Non-Destruktif)'}
            </button>

            {cropError && <p className="text-[11px] text-rose-700">{cropError}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-[#CAD7C5]/70">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#CAD7C5] text-xs font-semibold text-[#667761] cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-[#465442] hover:bg-[#354132] text-white text-xs font-semibold cursor-pointer"
          >
            Simpan Posisi &amp; Metadata
          </button>
        </div>
      </div>
    </div>
  );
}
