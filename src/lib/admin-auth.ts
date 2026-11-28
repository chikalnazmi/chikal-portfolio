import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import type { Session, User } from '@supabase/supabase-js';
import { createSupabaseServerAnonClient } from '@/lib/supabase-server';

export const ACCESS_COOKIE_NAME = 'sb_admin_access_token';
export const REFRESH_COOKIE_NAME = 'sb_admin_refresh_token';

const COOKIE_BASE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

export function getAdminAllowlist(): string[] {
  const allowlistRaw = process.env.ADMIN_ALLOWED_EMAILS || '';
  return allowlistRaw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminAllowlistConfigured(): boolean {
  return getAdminAllowlist().length > 0;
}

// Fail-closed: if ADMIN_ALLOWED_EMAILS is empty or missing, deny all accounts.
export function isAllowedAdminEmail(email: string | undefined | null): boolean {
  if (!email) return false;
  const allowlist = getAdminAllowlist();
  if (allowlist.length === 0) return false;
  return allowlist.includes(email.trim().toLowerCase());
}

/**
 * Validates the Origin header on state-changing requests against explicitly trusted origins.
 * Rejects missing or cross-site Origin headers to protect cookie-authenticated POST endpoints.
 */
export function verifySameOrigin(req: NextRequest): boolean {
  const originHeader = req.headers.get('origin');
  if (!originHeader) return false;

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(originHeader);
  } catch {
    return false;
  }

  const allowedOrigins = new Set<string>();

  // 1. Explicitly configured site origin(s)
  for (const envUrl of [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.SITE_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
  ]) {
    if (!envUrl) continue;
    try {
      allowedOrigins.add(new URL(envUrl).origin);
    } catch {}
  }

  // 2. Request's own parsed URL origin (only if hostname is localhost/127.0.0.1 or matches configured origin)
  const reqUrl = req.nextUrl;
  const isLocalHost =
    reqUrl.hostname === 'localhost' ||
    reqUrl.hostname === '127.0.0.1' ||
    reqUrl.hostname === '[::1]';

  if (isLocalHost) {
    allowedOrigins.add(reqUrl.origin);
    if (reqUrl.port) {
      allowedOrigins.add(`http://localhost:${reqUrl.port}`);
      allowedOrigins.add(`http://127.0.0.1:${reqUrl.port}`);
    }
  } else if (allowedOrigins.size === 0) {
    // On non-local hosts without explicit SITE_URL/VERCEL_URL, match req.nextUrl.origin
    allowedOrigins.add(reqUrl.origin);
  }

  return allowedOrigins.has(parsedOrigin.origin);
}

/**
 * Resolves the trusted base origin for auth redirects (e.g. password recovery).
 * Uses the local request origin on localhost, and prefers configured production URLs otherwise.
 */
export function resolveTrustedSiteOrigin(req: NextRequest): string {
  const reqUrl = req.nextUrl;
  const isLocalHost =
    reqUrl.hostname === 'localhost' ||
    reqUrl.hostname === '127.0.0.1' ||
    reqUrl.hostname === '[::1]';

  if (isLocalHost) {
    return reqUrl.origin;
  }

  for (const envUrl of [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
  ]) {
    if (!envUrl) continue;
    try {
      return new URL(envUrl).origin;
    } catch {}
  }

  return reqUrl.origin;
}

export function applySessionCookies(
  res: NextResponse,
  session: Pick<Session, 'access_token' | 'refresh_token' | 'expires_in'>
) {
  res.cookies.set(ACCESS_COOKIE_NAME, session.access_token, {
    ...COOKIE_BASE_OPTIONS,
    maxAge: session.expires_in || 3600,
  });
  if (session.refresh_token) {
    res.cookies.set(REFRESH_COOKIE_NAME, session.refresh_token, {
      ...COOKIE_BASE_OPTIONS,
      maxAge: 60 * 60 * 24 * 30,
    });
  }
}

export function clearSessionCookies(res: NextResponse) {
  res.cookies.set(ACCESS_COOKIE_NAME, '', {
    ...COOKIE_BASE_OPTIONS,
    maxAge: 0,
  });
  res.cookies.set(REFRESH_COOKIE_NAME, '', {
    ...COOKIE_BASE_OPTIONS,
    maxAge: 0,
  });
}

export interface VerifiedAdminSession {
  user: User;
  refreshedSession?: Session | null;
}

export async function verifyAdminSession(): Promise<VerifiedAdminSession | null> {
  if (!isAdminAllowlistConfigured()) return null;

  const client = createSupabaseServerAnonClient();
  if (!client) return null;

  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;

  if (accessToken) {
    const { data, error } = await client.auth.getUser(accessToken);
    if (!error && data?.user && isAllowedAdminEmail(data.user.email)) {
      return { user: data.user, refreshedSession: null };
    }
  }

  if (refreshToken) {
    const { data, error } = await client.auth.refreshSession({
      refresh_token: refreshToken,
    });
    if (!error && data?.user && data?.session && isAllowedAdminEmail(data.user.email)) {
      return { user: data.user, refreshedSession: data.session };
    }
  }

  return null;
}
