import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerAnonClient } from '@/lib/supabase-server';
import {
  applySessionCookies,
  isAdminAllowlistConfigured,
  isAllowedAdminEmail,
  verifySameOrigin,
} from '@/lib/admin-auth';

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json(
        { error: 'Forbidden: invalid request origin.' },
        { status: 403 }
      );
    }

    if (!isAdminAllowlistConfigured()) {
      return NextResponse.json(
        { error: 'Admin access is not configured: ADMIN_ALLOWED_EMAILS allowlist is required.' },
        { status: 503 }
      );
    }

    const client = createSupabaseServerAnonClient();
    if (!client) {
      return NextResponse.json(
        { error: 'Supabase authentication is not configured on the server.' },
        { status: 503 }
      );
    }

    const body = await req.json().catch(() => null);
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const { data, error } = await client.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data?.session || !data?.user) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    if (!isAllowedAdminEmail(data.user.email)) {
      return NextResponse.json(
        { error: 'This account is not authorized to access Admin.' },
        { status: 403 }
      );
    }

    const res = NextResponse.json({
      authenticated: true,
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    });
    applySessionCookies(res, data.session);
    return res;
  } catch (err) {
    console.error('Auth login error:', err);
    return NextResponse.json(
      { error: 'Authentication service unavailable.' },
      { status: 500 }
    );
  }
}
