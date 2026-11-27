import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase-server';
import { applySessionCookies, verifyAdminSession, verifySameOrigin } from '@/lib/admin-auth';
import {
  DEFAULT_PORTFOLIO_DATA,
  PortfolioData,
  cleanPortfolioData,
  containsDangerousPortfolioUrl,
} from '@/lib/portfolio-store';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const headers = {
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
    'CDN-Cache-Control': 'no-store',
  };

  try {
    const client = supabaseAdmin || supabase;
    if (!client || (!isSupabaseAdminConfigured && !isSupabaseConfigured)) {
      return NextResponse.json(
        {
          source: 'default',
          isSupabaseConnected: false,
          data: DEFAULT_PORTFOLIO_DATA,
        },
        { headers }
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
        { headers }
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
        { headers }
      );
    }

    return NextResponse.json(
      {
        source: 'supabase',
        isSupabaseConnected: true,
        updatedAt: data.updated_at,
        data: cleanPortfolioData(data.content as Partial<PortfolioData>),
      },
      { headers }
    );
  } catch (err: unknown) {
    console.error('API /api/portfolio GET fatal error:', err);
    return NextResponse.json(
      {
        source: 'fatal-error',
        isSupabaseConnected: false,
        data: DEFAULT_PORTFOLIO_DATA,
      },
      { headers }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json(
        { error: 'Forbidden: invalid request origin.' },
        { status: 403 }
      );
    }

    const session = await verifyAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized: admin authentication required.' },
        { status: 401 }
      );
    }

    if (!supabaseAdmin || !isSupabaseAdminConfigured) {
      return NextResponse.json(
        { error: 'Supabase server credentials are not configured.' },
        { status: 503 }
      );
    }

    const payload = (await req.json().catch(() => null)) as Partial<PortfolioData> | null;
    if (
      !payload ||
      typeof payload !== 'object' ||
      !payload.hero ||
      typeof payload.hero !== 'object' ||
      !Array.isArray(payload.projects) ||
      !Array.isArray(payload.awards)
    ) {
      return NextResponse.json(
        { error: 'Invalid payload: valid PortfolioData object is required.' },
        { status: 400 }
      );
    }

    if (containsDangerousPortfolioUrl(payload)) {
      return NextResponse.json(
        { error: 'Invalid payload: unsafe URL scheme detected.' },
        { status: 400 }
      );
    }

    const cleaned = cleanPortfolioData(payload);
    const nowIso = new Date().toISOString();

    const { error } = await supabaseAdmin
      .from('portfolio_content')
      .upsert({
        id: 'main',
        content: cleaned,
        updated_at: nowIso,
      });

    if (error) {
      console.error('API /api/portfolio POST database error:', error);
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    // Invalidate Next.js cache so both visitor and admin see fresh data immediately
    try {
      revalidatePath('/', 'page');
      revalidatePath('/film-preview', 'page');
      revalidatePath('/admin', 'page');
    } catch {}

    const res = NextResponse.json({
      success: true,
      updatedAt: nowIso,
      data: cleaned,
      message: 'Portfolio data successfully updated in Supabase Cloud Database',
    });
    if (session.refreshedSession) {
      applySessionCookies(res, session.refreshedSession);
    }
    return res;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    const isPaused = msg.includes('fetch failed') || msg.includes('ENOTFOUND') || msg.includes('ECONNREFUSED');
    console.error('API /api/portfolio POST error:', err);
    return NextResponse.json(
      { 
        error: isPaused
          ? 'Project Supabase Cloud sedang dijeda (paused). Silakan unpause / restore project di Supabase Dashboard.'
          : (msg || 'Failed to update portfolio data'),
        isPaused,
      },
      { status: 503 }
    );
  }
}
