import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase-server';
import { verifyAdminSession, verifySameOrigin } from '@/lib/admin-auth';
import {
  DEFAULT_PORTFOLIO_DATA,
  PortfolioData,
  cleanPortfolioData,
  containsDangerousPortfolioUrl,
} from '@/lib/portfolio-store';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
  'CDN-Cache-Control': 'no-store',
};

type PortfolioWriteMode = 'draft' | 'publish' | 'discard' | 'restore_backup';

function isValidPortfolioPayload(payload: unknown): payload is Partial<PortfolioData> {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return false;
  const p = payload as Partial<PortfolioData>;
  return Boolean(
    Object.keys(p).length > 0 &&
      p.hero &&
      typeof p.hero === 'object' &&
      Object.keys(p.hero).length > 0 &&
      Array.isArray(p.projects) &&
      Array.isArray(p.awards)
  );
}

export async function GET(req: NextRequest) {
  const scope = req.nextUrl.searchParams.get('scope');

  // Admin-only draft inspection
  if (scope === 'draft') {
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

    try {
      const { data: rows, error } = await supabaseAdmin
        .from('portfolio_content')
        .select('id, content, updated_at')
        .in('id', ['main', 'draft', 'main_backup']);

      if (error) {
        console.error('API /api/portfolio GET draft error:', error);
        return NextResponse.json(
          { error: error.message },
          { status: 500, headers: NO_STORE_HEADERS }
        );
      }

      const byId = new Map((rows || []).map((r) => [r.id, r]));
      const mainRow = byId.get('main');
      const draftRow = byId.get('draft');
      const backupRow = byId.get('main_backup');

      const hasDraftContent = Boolean(
        draftRow?.content && Object.keys(draftRow.content).length > 0
      );
      const hasMainContent = Boolean(
        mainRow?.content && Object.keys(mainRow.content).length > 0
      );
      const hasBackupContent = Boolean(
        backupRow?.content && Object.keys(backupRow.content).length > 0
      );

      const resolvedContent = hasDraftContent
        ? (draftRow!.content as Partial<PortfolioData>)
        : hasMainContent
        ? (mainRow!.content as Partial<PortfolioData>)
        : DEFAULT_PORTFOLIO_DATA;

      return NextResponse.json(
        {
          source: hasDraftContent ? 'draft' : hasMainContent ? 'main-fallback' : 'default',
          isSupabaseConnected: true,
          hasDraft: hasDraftContent,
          hasBackup: hasBackupContent,
          draftUpdatedAt: draftRow?.updated_at || null,
          liveUpdatedAt: mainRow?.updated_at || null,
          backupUpdatedAt: backupRow?.updated_at || null,
          data: resolvedContent,
        },
        { headers: NO_STORE_HEADERS }
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch draft portfolio data';
      return NextResponse.json(
        { error: msg },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
  }

  // Public GET (preserves existing live behavior: reads 'main' only)
  try {
    const client = supabaseAdmin || supabase;
    if (!client || (!isSupabaseAdminConfigured && !isSupabaseConfigured)) {
      return NextResponse.json(
        {
          source: 'default',
          isSupabaseConnected: false,
          data: DEFAULT_PORTFOLIO_DATA,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    const { data, error } = await client
      .from('portfolio_content')
      .select('content, updated_at')
      .eq('id', 'main')
      .maybeSingle();

    if (error) {
      console.error('API /api/portfolio GET database error:', error);
      return NextResponse.json(
        {
          source: 'error-fallback',
          isSupabaseConnected: true,
          data: DEFAULT_PORTFOLIO_DATA,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // If row doesn't exist yet, seed initial row with default portfolio data
    if (!data || !data.content || Object.keys(data.content).length === 0) {
      await client.from('portfolio_content').upsert({
        id: 'main',
        content: DEFAULT_PORTFOLIO_DATA,
        updated_at: new Date().toISOString(),
      });

      return NextResponse.json(
        {
          source: 'initial-seeded',
          isSupabaseConnected: true,
          updatedAt: new Date().toISOString(),
          data: DEFAULT_PORTFOLIO_DATA,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        source: 'supabase',
        isSupabaseConnected: true,
        updatedAt: data.updated_at,
        data: data.content,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    console.error('API /api/portfolio GET error:', err);
    return NextResponse.json(
      {
        source: 'fatal-error',
        isSupabaseConnected: false,
        data: DEFAULT_PORTFOLIO_DATA,
      },
      { headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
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
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Invalid request body.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Support both { mode, data } and legacy direct PortfolioData payload (treated as 'publish')
    const hasModeWrapper = 'mode' in body;
    const mode: PortfolioWriteMode = hasModeWrapper
      ? (body as { mode: PortfolioWriteMode }).mode
      : 'publish';
    const nowIso = new Date().toISOString();

    if (mode === 'discard') {
      const { data: discarded, error } = await supabaseAdmin.rpc('discard_portfolio_draft', {
        p_updated_at: nowIso,
      });
      if (error) {
        const isMissingMain = error.message?.includes('MAIN_NOT_FOUND');
        return NextResponse.json(
          { error: isMissingMain ? 'Data Live (main) tidak ditemukan.' : error.message },
          { status: isMissingMain ? 404 : 500, headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(
        {
          success: true,
          mode: 'discard',
          updatedAt: nowIso,
          data: discarded,
          message: 'Perubahan draft dibatalkan dan dikembalikan sesuai data Live.',
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    if (mode === 'restore_backup') {
      const { data: restored, error } = await supabaseAdmin.rpc('restore_portfolio_backup', {
        p_updated_at: nowIso,
      });
      if (error) {
        const isMissingBackup = error.message?.includes('BACKUP_NOT_FOUND');
        return NextResponse.json(
          {
            error: isMissingBackup
              ? 'Backup versi Live sebelumnya tidak tersedia.'
              : error.message,
          },
          { status: isMissingBackup ? 404 : 500, headers: NO_STORE_HEADERS }
        );
      }
      try {
        revalidatePath('/', 'page');
        revalidatePath('/film-preview', 'page');
        revalidatePath('/admin', 'page');
      } catch {}
      return NextResponse.json(
        {
          success: true,
          mode: 'restore_backup',
          updatedAt: nowIso,
          data: restored,
          message: 'Data Live berhasil dipulihkan dari backup sebelumnya.',
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    const rawPayload = hasModeWrapper ? (body as { data?: unknown }).data : body;
    if (!isValidPortfolioPayload(rawPayload)) {
      return NextResponse.json(
        { error: 'Invalid payload: valid PortfolioData object is required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (containsDangerousPortfolioUrl(rawPayload)) {
      return NextResponse.json(
        { error: 'Invalid payload: unsafe URL scheme detected.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const cleaned = cleanPortfolioData(rawPayload);
    if (!isValidPortfolioPayload(cleaned) || containsDangerousPortfolioUrl(cleaned)) {
      return NextResponse.json(
        { error: 'Invalid normalized payload: cannot write empty or unsafe portfolio data.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (mode === 'draft') {
      const { error } = await supabaseAdmin.from('portfolio_content').upsert({
        id: 'draft',
        content: cleaned,
        updated_at: nowIso,
      });
      if (error) {
        console.error('API /api/portfolio POST draft error:', error);
        return NextResponse.json(
          { error: error.message },
          { status: 500, headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(
        {
          success: true,
          mode: 'draft',
          updatedAt: nowIso,
          data: cleaned,
          message: 'Draft berhasil disimpan ke Supabase tanpa mengubah website Live.',
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    if (mode === 'publish') {
      // Atomic publish via PostgreSQL RPC: backups 'main' -> 'main_backup', updates 'main' and 'draft' in 1 transaction
      const { data: rpcResult, error } = await supabaseAdmin.rpc('publish_portfolio_content', {
        p_content: cleaned,
        p_updated_at: nowIso,
      });

      if (error) {
        console.error('API /api/portfolio POST atomic publish error:', error);
        return NextResponse.json(
          { error: error.message },
          { status: 500, headers: NO_STORE_HEADERS }
        );
      }

      try {
        revalidatePath('/', 'page');
        revalidatePath('/film-preview', 'page');
        revalidatePath('/admin', 'page');
      } catch {}

      return NextResponse.json(
        {
          success: true,
          mode: 'publish',
          updatedAt: nowIso,
          backedUp: Boolean((rpcResult as { backed_up?: boolean } | null)?.backed_up),
          data: cleaned,
          message: 'Perubahan berhasil dipublikasikan ke website Live (backup versi sebelumnya tersimpan).',
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { error: `Unsupported mode: ${String(mode)}` },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    const isPaused =
      msg.includes('fetch failed') ||
      msg.includes('ENOTFOUND') ||
      msg.includes('ECONNREFUSED');
    console.error('API /api/portfolio POST error:', err);
    return NextResponse.json(
      {
        error: isPaused
          ? 'Project Supabase Cloud sedang dijeda (paused). Silakan unpause / restore project di Supabase Dashboard.'
          : msg || 'Failed to update portfolio data',
        isPaused,
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }
}
