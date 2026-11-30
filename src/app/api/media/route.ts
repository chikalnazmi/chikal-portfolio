import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { verifyAdminSession, verifySameOrigin } from '@/lib/admin-auth';
import { isSupabaseAdminConfigured, supabaseAdmin } from '@/lib/supabase-server';
import { collectUsedMediaUrls } from '@/lib/media-utils';
import type { PortfolioData } from '@/lib/portfolio-store';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

export interface MediaAssetItem {
  id: string;
  url: string;
  storagePath: string | null;
  filename: string;
  mimeType: string;
  sizeBytes: number | null;
  source: 'upload' | 'builtin';
  kind: 'image' | 'document';
  readonly: boolean;
  createdAt: string | null;
  usedInLive: string[];
  usedInDraft: string[];
}

const IMAGE_EXT_RE = /\.(webp|png|jpe?g|gif|avif)$/i;
const DOC_EXT_RE = /\.pdf$/i;

function guessMimeFromName(name: string): string {
  const lower = name.toLowerCase();
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.avif')) return 'image/avif';
  if (lower.endsWith('.pdf')) return 'application/pdf';
  return 'application/octet-stream';
}

async function listBuiltinAssets(): Promise<
  Array<{
    url: string;
    filename: string;
    mimeType: string;
    sizeBytes: number | null;
    kind: 'image' | 'document';
  }>
> {
  const out: Array<{
    url: string;
    filename: string;
    mimeType: string;
    sizeBytes: number | null;
    kind: 'image' | 'document';
  }> = [];

  const publicDir = path.join(process.cwd(), 'public');
  const scanDir = async (dirPath: string, urlPrefix: string) => {
    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isFile()) continue;
        const isImg = IMAGE_EXT_RE.test(entry.name);
        const isDoc = DOC_EXT_RE.test(entry.name);
        if (!isImg && !isDoc) continue;
        const fullPath = path.join(dirPath, entry.name);
        const stat = await fs.stat(fullPath).catch(() => null);
        out.push({
          url: `${urlPrefix}/${entry.name}`,
          filename: entry.name,
          mimeType: guessMimeFromName(entry.name),
          sizeBytes: stat?.size ?? null,
          kind: isDoc ? 'document' : 'image',
        });
      }
    } catch {}
  };

  await scanDir(publicDir, '');
  await scanDir(path.join(publicDir, 'images', 'optimized'), '/images/optimized');

  return out;
}

async function getUsageMaps(): Promise<{
  liveUsage: Map<string, string[]>;
  draftUsage: Map<string, string[]>;
}> {
  if (!supabaseAdmin || !isSupabaseAdminConfigured) {
    return { liveUsage: new Map(), draftUsage: new Map() };
  }
  const { data: rows } = await supabaseAdmin
    .from('portfolio_content')
    .select('id, content')
    .in('id', ['main', 'draft']);

  const byId = new Map((rows || []).map((r) => [r.id, r.content as Partial<PortfolioData>]));
  return {
    liveUsage: collectUsedMediaUrls(byId.get('main')),
    draftUsage: collectUsedMediaUrls(byId.get('draft')),
  };
}

export async function GET() {
  const session = await verifyAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized: admin authentication required.' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { liveUsage, draftUsage } = await getUsageMaps();
    const itemsMap = new Map<string, MediaAssetItem>();

    // 1. Uploaded assets from portfolio_media table + Supabase Storage bucket 'portfolio/uploads'
    if (supabaseAdmin && isSupabaseAdminConfigured) {
      const { data: dbRows } = await supabaseAdmin
        .from('portfolio_media')
        .select('id, url, storage_path, filename, mime_type, size_bytes, source, created_at')
        .order('created_at', { ascending: false });

      for (const row of dbRows || []) {
        if (!row.url) continue;
        itemsMap.set(row.url, {
          id: row.id,
          url: row.url,
          storagePath: row.storage_path || null,
          filename: row.filename,
          mimeType: row.mime_type || guessMimeFromName(row.filename),
          sizeBytes: typeof row.size_bytes === 'number' ? row.size_bytes : null,
          source: 'upload',
          kind: DOC_EXT_RE.test(row.filename) ? 'document' : 'image',
          readonly: false,
          createdAt: row.created_at || null,
          usedInLive: liveUsage.get(row.url) || [],
          usedInDraft: draftUsage.get(row.url) || [],
        });
      }

      // Also list Storage bucket 'portfolio/uploads' for files uploaded before portfolio_media existed
      try {
        const { data: files } = await supabaseAdmin.storage.from('portfolio').list('uploads', {
          limit: 200,
          sortBy: { column: 'created_at', order: 'desc' },
        });
        for (const f of files || []) {
          if (!f.name || f.name.startsWith('.')) continue;
          const storagePath = `uploads/${f.name}`;
          const { data: pub } = supabaseAdmin.storage.from('portfolio').getPublicUrl(storagePath);
          const url = pub?.publicUrl;
          if (!url || itemsMap.has(url)) continue;
          const metaSize =
            f.metadata && typeof (f.metadata as { size?: unknown }).size === 'number'
              ? (f.metadata as { size: number }).size
              : null;
          itemsMap.set(url, {
            id: `storage-${f.name}`,
            url,
            storagePath,
            filename: f.name,
            mimeType: guessMimeFromName(f.name),
            sizeBytes: metaSize,
            source: 'upload',
            kind: DOC_EXT_RE.test(f.name) ? 'document' : 'image',
            readonly: false,
            createdAt: f.created_at || null,
            usedInLive: liveUsage.get(url) || [],
            usedInDraft: draftUsage.get(url) || [],
          });
        }
      } catch {}
    }

    // 2. Built-in assets in public/ (strictly read-only)
    const builtins = await listBuiltinAssets();
    for (const b of builtins) {
      if (itemsMap.has(b.url)) continue;
      itemsMap.set(b.url, {
        id: `builtin-${b.url}`,
        url: b.url,
        storagePath: null,
        filename: b.filename,
        mimeType: b.mimeType,
        sizeBytes: b.sizeBytes,
        source: 'builtin',
        kind: b.kind,
        readonly: true,
        createdAt: null,
        usedInLive: liveUsage.get(b.url) || [],
        usedInDraft: draftUsage.get(b.url) || [],
      });
    }

    return NextResponse.json(
      { items: Array.from(itemsMap.values()) },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error('GET /api/media error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat Media Library.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { error: 'Forbidden: invalid request origin.' },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const session = await verifyAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized: admin authentication required.' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  if (!supabaseAdmin || !isSupabaseAdminConfigured) {
    return NextResponse.json(
      { error: 'Supabase server credentials are not configured.' },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const body = await req.json().catch(() => null);
  const url = typeof body?.url === 'string' ? body.url.trim() : '';
  if (!url) {
    return NextResponse.json(
      { error: 'URL aset wajib disertakan.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // Built-in / local assets are strictly read-only
  if (url.startsWith('/') || !url.includes('/storage/v1/object/public/portfolio/')) {
    return NextResponse.json(
      { error: 'Aset bawaan website bersifat read-only dan tidak dapat dihapus.' },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const { liveUsage, draftUsage } = await getUsageMaps();
  const usedInLive = liveUsage.get(url) || [];
  const usedInDraft = draftUsage.get(url) || [];

  if (usedInLive.length > 0 || usedInDraft.length > 0) {
    return NextResponse.json(
      {
        error: 'Aset masih digunakan oleh konten Live atau Draft dan tidak dapat dihapus.',
        usedInLive,
        usedInDraft,
      },
      { status: 409, headers: NO_STORE_HEADERS }
    );
  }

  const marker = '/storage/v1/object/public/portfolio/';
  const idx = url.indexOf(marker);
  const storagePath = idx >= 0 ? decodeURIComponent(url.slice(idx + marker.length)) : '';
  if (!storagePath || storagePath.includes('..') || !storagePath.startsWith('uploads/')) {
    return NextResponse.json(
      { error: 'Path storage tidak valid untuk dihapus.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const { error: removeErr } = await supabaseAdmin.storage
    .from('portfolio')
    .remove([storagePath]);

  if (removeErr) {
    return NextResponse.json(
      { error: removeErr.message || 'Gagal menghapus file dari Supabase Storage.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  await supabaseAdmin.from('portfolio_media').delete().eq('url', url);

  return NextResponse.json(
    { success: true, message: 'Aset berhasil dihapus dari Media Library.' },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
