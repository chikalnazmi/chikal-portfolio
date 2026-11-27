import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import {
  ACCESS_COOKIE_NAME,
  clearSessionCookies,
  verifySameOrigin,
} from '@/lib/admin-auth';
import { isSupabaseAdminConfigured, supabaseAdmin } from '@/lib/supabase-server';

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { error: 'Forbidden: invalid request origin.' },
      { status: 403 }
    );
  }

  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
    if (accessToken && isSupabaseAdminConfigured && supabaseAdmin) {
      await supabaseAdmin.auth.admin.signOut(accessToken, 'local');
    }
  } catch {
    // Always proceed to clear browser cookies even if remote revocation fails
  }

  const res = NextResponse.json({ authenticated: false });
  clearSessionCookies(res);
  return res;
}
