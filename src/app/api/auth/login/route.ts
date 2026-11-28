import { NextRequest, NextResponse } from 'next/server';
import {
  applySessionCookies,
  checkLoginThrottle,
  clearLoginThrottle,
  createSignedSessionToken,
  isAdminAuthConfigured,
  recordFailedLoginAttempt,
  verifyAdminPassword,
  verifySameOrigin,
} from '@/lib/admin-auth';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json(
        { error: 'Forbidden: invalid request origin.' },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    if (!isAdminAuthConfigured()) {
      return NextResponse.json(
        { error: 'Admin authentication is not configured on the server.' },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const throttle = checkLoginThrottle(req);
    if (throttle.blocked) {
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${Math.ceil(throttle.retryAfterSeconds / 60)} menit.`,
        },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            'Retry-After': String(throttle.retryAfterSeconds),
          },
        }
      );
    }

    const body = await req.json().catch(() => null);
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!password) {
      return NextResponse.json(
        { error: 'Password wajib diisi.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!verifyAdminPassword(password)) {
      const delayMs = Math.min(1500, 500 + throttle.fails * 200);
      await sleep(delayMs);

      const res = NextResponse.json(
        { error: 'Password tidak valid.' },
        { status: 401, headers: NO_STORE_HEADERS }
      );
      recordFailedLoginAttempt(req, res);
      return res;
    }

    const token = createSignedSessionToken();
    if (!token) {
      return NextResponse.json(
        { error: 'Gagal membuat sesi admin.' },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    const res = NextResponse.json(
      {
        authenticated: true,
        user: {
          id: 'admin',
          email: 'Studio Admin',
        },
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
    clearLoginThrottle(req, res);
    applySessionCookies(res, token);
    return res;
  } catch {
    console.error('Auth login error.');
    return NextResponse.json(
      { error: 'Layanan autentikasi sedang tidak tersedia.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
