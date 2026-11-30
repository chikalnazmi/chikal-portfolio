'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isSupportedImage, prepareImageForUpload } from '@/lib/image-helpers';
import type { MediaAssetItem } from '@/app/api/media/route';

interface MediaLibraryBrowserProps {
  onSelectAsset?: (item: MediaAssetItem) => void;
  compact?: boolean;
}

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function MediaLibraryBrowser({
  onSelectAsset,
  compact = false,
}: MediaLibraryBrowserProps) {
  const [items, setItems] = useState<MediaAssetItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'upload' | 'builtin' | 'document'>('all');
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadMedia = useCallback(async () => {
    try {
      const res = await fetch('/api/media', { cache: 'no-store' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(json?.error || 'Gagal memuat Media Library.');
        return;
      }
      setErrorMsg(null);
      setItems(Array.isArray(json.items) ? json.items : []);
    } catch {
      setErrorMsg('Gagal terhubung ke server Media Library.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/media', { cache: 'no-store' })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok) {
          setErrorMsg(json?.error || 'Gagal memuat Media Library.');
          return;
        }
        setItems(Array.isArray(json.items) ? json.items : []);
      })
      .catch(() => {
        if (active) setErrorMsg('Gagal terhubung ke server Media Library.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUploadFiles = async (files: FileList | File[]) => {
    const valid = Array.from(files).filter(isSupportedImage);
    if (valid.length === 0) {
      setErrorMsg('Pilih file gambar yang valid (JPG, PNG, WebP, GIF, AVIF, HEIC). SVG ditolak.');
      return;
    }

    setErrorMsg(null);
    setIsUploading(true);
    let uploadedCount = 0;

    for (let i = 0; i < valid.length; i++) {
      const file = valid[i];
      setStatusMsg(`Mengupload ${i + 1}/${valid.length}: ${file.name}...`);
      try {
        const prepared = await prepareImageForUpload(file);
        const formData = new FormData();
        formData.append('file', prepared);
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json?.url) {
          uploadedCount += 1;
        } else {
          setErrorMsg(json?.error || `Gagal mengupload ${file.name}`);
        }
      } catch {
        setErrorMsg(`Gagal memproses ${file.name}`);
      }
    }

    setIsUploading(false);
    if (uploadedCount > 0) {
      setStatusMsg(`${uploadedCount} gambar berhasil masuk Media Library.`);
      window.setTimeout(() => setStatusMsg(null), 3500);
      await loadMedia();
    } else {
      setStatusMsg(null);
    }
  };

  const handleDelete = async (item: MediaAssetItem) => {
    if (item.readonly) return;
    const totalUsage = item.usedInLive.length + item.usedInDraft.length;
    if (totalUsage > 0) {
      setErrorMsg(
        `Tidak bisa menghapus "${item.filename}" karena masih dipakai di: ${[
          ...item.usedInLive.map((u) => `Live (${u})`),
          ...item.usedInDraft.map((u) => `Draft (${u})`),
        ].join(', ')}`
      );
      return;
    }
    if (!window.confirm(`Hapus permanen "${item.filename}" dari Supabase Storage?`)) {
      return;
    }

    setErrorMsg(null);
    const res = await fetch('/api/media', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: item.url }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorMsg(json?.error || 'Gagal menghapus aset.');
      return;
    }
    setStatusMsg(`"${item.filename}" berhasil dihapus.`);
    window.setTimeout(() => setStatusMsg(null), 3000);
    await loadMedia();
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'upload' && item.source !== 'upload') return false;
      if (filter === 'builtin' && item.source !== 'builtin') return false;
      if (filter === 'document' && item.kind !== 'document') return false;
      if (q && !item.filename.toLowerCase().includes(q) && !item.url.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [filter, items, search]);

  return (
    <div className="space-y-3">
      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('Files')) {
            e.preventDefault();
            setIsDraggingFiles(true);
          }
        }}
        onDragLeave={() => setIsDraggingFiles(false)}
        onDrop={(e) => {
          if (e.dataTransfer.files?.length) {
            e.preventDefault();
            setIsDraggingFiles(false);
            handleUploadFiles(e.dataTransfer.files);
          }
        }}
        className={`rounded-xl border-2 border-dashed p-3.5 text-center transition-colors ${
          isDraggingFiles
            ? 'border-[#873F50] bg-[#FDF6F7]'
            : 'border-[#CAD7C5] bg-[#FAFBF9]'
        }`}
      >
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
        <p className="text-xs font-semibold text-[#2E3A2B]">
          {isUploading ? 'Mengupload ke Media Library...' : 'Drag & drop foto dari komputer ke sini'}
        </p>
        <p className="text-[11px] text-[#667761] mt-0.5">
          atau{' '}
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="text-[#873F50] font-semibold underline cursor-pointer"
          >
            pilih file dari komputer
          </button>{' '}
          (JPG, PNG, WebP, GIF, AVIF, HEIC)
        </p>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama file..."
          className="flex-1 px-3 py-1.5 rounded-xl border border-[#CAD7C5] bg-white text-xs"
        />
        <div className="flex flex-wrap gap-1">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'upload', label: 'Cloud Upload' },
            { id: 'builtin', label: 'Built-in' },
            { id: 'document', label: 'Dokumen' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#465442] text-white'
                  : 'bg-[#EEF3EC] text-[#465442] hover:bg-[#DFE8DC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && <p className="text-xs text-emerald-700 font-medium">{statusMsg}</p>}
      {errorMsg && (
        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Asset Grid */}
      {isLoading ? (
        <div className="py-10 text-center text-xs text-[#667761]">Memuat aset media...</div>
      ) : filtered.length === 0 ? (
        <div className="py-10 text-center text-xs text-[#667761] border border-dashed border-[#CAD7C5] rounded-xl">
          Tidak ada aset yang cocok.
        </div>
      ) : (
        <div
          className={`grid gap-2.5 ${
            compact
              ? 'grid-cols-2 max-h-[65vh] overflow-y-auto pr-1'
              : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 max-h-[58vh] overflow-y-auto pr-1'
          }`}
        >
          {filtered.map((item) => {
            const inUse = item.usedInLive.length > 0 || item.usedInDraft.length > 0;
            return (
              <div
                key={item.id}
                draggable={item.kind === 'image'}
                onDragStart={(e) => {
                  e.dataTransfer.setData('application/x-cms-media-url', item.url);
                  e.dataTransfer.setData('text/plain', item.url);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                className="group rounded-xl border border-[#CAD7C5] bg-white p-2 flex flex-col gap-1.5 hover:border-[#873F50] transition-all cursor-grab active:cursor-grabbing"
              >
                <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-[#EEF3EC] flex items-center justify-center">
                  {item.kind === 'image' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.url}
                      alt={item.filename}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs font-mono font-bold text-[#465442]">PDF</span>
                  )}
                  <span
                    className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                      item.readonly
                        ? 'bg-[#293326]/85 text-white'
                        : 'bg-[#873F50]/90 text-white'
                    }`}
                  >
                    {item.readonly ? 'Built-in' : 'Upload'}
                  </span>
                  {inUse && (
                    <span
                      title={[
                        ...item.usedInLive.map((u) => `Live: ${u}`),
                        ...item.usedInDraft.map((u) => `Draft: ${u}`),
                      ].join('\n')}
                      className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-emerald-700/90 text-white text-[9px] font-semibold"
                    >
                      Dipakai
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#24201E] truncate" title={item.filename}>
                    {item.filename}
                  </p>
                  <p className="text-[10px] text-[#667761] font-mono">
                    {formatBytes(item.sizeBytes)}
                  </p>
                </div>

                <div className="flex items-center gap-1 mt-auto pt-1">
                  {onSelectAsset && item.kind === 'image' && (
                    <button
                      type="button"
                      onClick={() => onSelectAsset(item)}
                      className="flex-1 px-2 py-1 rounded-lg bg-[#465442] hover:bg-[#354132] text-white text-[10px] font-semibold cursor-pointer"
                    >
                      Pilih
                    </button>
                  )}
                  {!item.readonly && (
                    <button
                      type="button"
                      disabled={inUse}
                      onClick={() => handleDelete(item)}
                      title={
                        inUse
                          ? 'Aset masih dipakai di Live atau Draft dan tidak dapat dihapus'
                          : 'Hapus aset dari Storage'
                      }
                      className="px-2 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-[10px] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
