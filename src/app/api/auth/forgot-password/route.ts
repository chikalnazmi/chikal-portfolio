import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerAnonClient } from '@/lib/supabase-server';
import {
  isAdminAllowlistConfigured,
  isAllowedAdminEmail,
  resolveTrustedSiteOrigin,
  verifySameOrigin,
} from '@/lib/admin-auth';

const GENERIC_SUCCESS_MESSAGE =
  'Jika email terdaftar sebagai administrator yang diizinkan, tautan reset password telah dikirim.';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json(
        { error: 'Forbidden: invalid request origin.' },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    if (!isAdminAllowlistConfigured()) {
      return NextResponse.json(
        { error: 'Admin access is not configured: ADMIN_ALLOWED_EMAILS allowlist is required.' },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const client = createSupabaseServerAnonClient();
    if (!client) {
      return NextResponse.json(
        { error: 'Supabase authentication is not configured on the server.' },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const body = await req.json().catch(() => null);
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Masukkan alamat email yang valid.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Only dispatch recovery email for allowlisted admin accounts, while returning
    // a generic response for all valid email inputs to prevent account enumeration.
    if (isAllowedAdminEmail(email)) {
      const origin = resolveTrustedSiteOrigin(req);
      const redirectTo = `${origin}/admin/reset-password`;
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) {
        console.error('Forgot password dispatch failed.');
      }
    }

    return NextResponse.json(
      { success: true, message: GENERIC_SUCCESS_MESSAGE },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch {
    console.error('Forgot password endpoint error.');
    return NextResponse.json(
      { error: 'Layanan pemulihan password sedang tidak tersedia.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
