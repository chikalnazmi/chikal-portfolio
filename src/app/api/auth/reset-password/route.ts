import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerAnonClient, isSupabaseAdminConfigured, supabaseAdmin } from '@/lib/supabase-server';
import {
  ACCESS_COOKIE_NAME,
  clearSessionCookies,
  isAdminAllowlistConfigured,
  isAllowedAdminEmail,
  verifySameOrigin,
} from '@/lib/admin-auth';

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
    const tokenHash = typeof body?.tokenHash === 'string' ? body.tokenHash.trim() : '';
    const type = typeof body?.type === 'string' ? body.type.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const confirmPassword = typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';

    if (!tokenHash || type !== 'recovery') {
      return NextResponse.json(
        { error: 'Token pemulihan tidak valid atau tidak lengkap.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: 'Password baru harus terdiri dari 8 hingga 128 karakter.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: 'Konfirmasi password tidak cocok.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { data: verifyData, error: verifyError } = await client.auth.verifyOtp({
      token_hash: tokenHash,
      type: 'recovery',
    });

    if (verifyError || !verifyData?.session || !verifyData?.user) {
      return NextResponse.json(
        { error: 'Tautan reset password tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!isAllowedAdminEmail(verifyData.user.email)) {
      return NextResponse.json(
        { error: 'Akun ini tidak diizinkan untuk mengakses Admin.' },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    const { error: setSessionError } = await client.auth.setSession({
      access_token: verifyData.session.access_token,
      refresh_token: verifyData.session.refresh_token,
    });

    if (setSessionError) {
      return NextResponse.json(
        { error: 'Sesi pemulihan gagal dibuat. Silakan minta tautan reset baru.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { error: updateError } = await client.auth.updateUser({ password });
    if (updateError) {
      return NextResponse.json(
        { error: updateError.message || 'Gagal memperbarui password.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Revoke any existing admin cookie session on best-effort basis and clear cookies
    try {
      const cookieStore = await cookies();
      const existingToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
      if (existingToken && isSupabaseAdminConfigured && supabaseAdmin) {
        await supabaseAdmin.auth.admin.signOut(existingToken, 'local');
      }
    } catch {
      // Proceed to clear cookies regardless
    }

    const res = NextResponse.json(
      {
        success: true,
        message: 'Password berhasil diperbarui. Silakan login dengan password baru.',
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
    clearSessionCookies(res);
    return res;
  } catch {
    console.error('Reset password endpoint error.');
    return NextResponse.json(
      { error: 'Layanan reset password sedang tidak tersedia.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
