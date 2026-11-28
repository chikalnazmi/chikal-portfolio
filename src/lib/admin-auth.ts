import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export const ADMIN_SESSION_COOKIE_NAME = 'admin_session';
export const LOGIN_THROTTLE_COOKIE_NAME = 'admin_login_throttle';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

// Legacy Supabase Auth cookie names (cleared on logout/session clear)
const LEGACY_ACCESS_COOKIE_NAME = 'sb_admin_access_token';
const LEGACY_REFRESH_COOKIE_NAME = 'sb_admin_refresh_token';

const COOKIE_BASE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_SECONDS = 15 * 60; // 15 minutes

interface ThrottleState {
  fails: number;
  firstFailAt: number;
  lockUntil: number;
}

// Per-instance in-memory IP limiter (paired with signed throttle cookie + failure delay)
const ipThrottleStore = new Map<string, ThrottleState>();

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || '';
}

function getSessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || '';
}

export function isAdminAuthConfigured(): boolean {
  return Boolean(getAdminPassword() && getSessionSecret());
}

function hmacSha256(secret: string, value: string): Buffer {
  return crypto.createHmac('sha256', secret).update(value, 'utf8').digest();
}

function signBase64Url(secret: string, payloadB64: string): string {
  return crypto.createHmac('sha256', secret).update(payloadB64, 'utf8').digest('base64url');
}

function constantTimeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies the submitted Admin password against ADMIN_PASSWORD using constant-time comparison.
 * Both inputs are HMAC-digested with ADMIN_SESSION_SECRET so buffer lengths are always fixed (32 bytes).
 */
export function verifyAdminPassword(inputPassword: string): boolean {
  const expectedPassword = getAdminPassword();
  const secret = getSessionSecret();
  if (!expectedPassword || !secret || !inputPassword) {
    return false;
  }
  const inputDigest = hmacSha256(secret, inputPassword);
  const expectedDigest = hmacSha256(secret, expectedPassword);
  return crypto.timingSafeEqual(inputDigest, expectedDigest);
}

export interface AdminSessionPayload {
  sub: 'admin';
  iat: number;
  exp: number;
}

export function createSignedSessionToken(nowMs = Date.now()): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;

  const nowSec = Math.floor(nowMs / 1000);
  const payload: AdminSessionPayload = {
    sub: 'admin',
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signBase64Url(secret, payloadB64);
  return `${payloadB64}.${signature}`;
}

export function verifySignedSessionToken(
  token: string | undefined | null,
  nowMs = Date.now()
): AdminSessionPayload | null {
  const secret = getSessionSecret();
  if (!secret || !token || typeof token !== 'string') {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return null;
  }

  const [payloadB64, sigB64] = parts;
  const expectedSig = signBase64Url(secret, payloadB64);
  if (!constantTimeEqualStrings(sigB64, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as Partial<AdminSessionPayload>;
    const nowSec = Math.floor(nowMs / 1000);
    if (
      parsed.sub !== 'admin' ||
      typeof parsed.iat !== 'number' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= nowSec
    ) {
      return null;
    }
    return {
      sub: 'admin',
      iat: parsed.iat,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function applySessionCookies(res: NextResponse, token?: string | null) {
  const signedToken = token || createSignedSessionToken();
  if (!signedToken) return;
  res.cookies.set(ADMIN_SESSION_COOKIE_NAME, signedToken, {
    ...COOKIE_BASE_OPTIONS,
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookies(res: NextResponse) {
  for (const name of [
    ADMIN_SESSION_COOKIE_NAME,
    LEGACY_ACCESS_COOKIE_NAME,
    LEGACY_REFRESH_COOKIE_NAME,
  ]) {
    res.cookies.set(name, '', {
      ...COOKIE_BASE_OPTIONS,
      maxAge: 0,
    });
  }
}

export interface VerifiedAdminSession {
  user: {
    id: string;
    email: string;
  };
  refreshedSession?: string | null;
}

export async function verifyAdminSession(): Promise<VerifiedAdminSession | null> {
  if (!isAdminAuthConfigured()) return null;

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  const payload = verifySignedSessionToken(token);
  if (!payload) return null;

  return {
    user: {
      id: 'admin',
      email: 'Studio Admin',
    },
    refreshedSession: null,
  };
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
    allowedOrigins.add(reqUrl.origin);
  }

  return allowedOrigins.has(parsedOrigin.origin);
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}

function parseSignedThrottleCookie(raw: string | undefined, nowSec: number): ThrottleState | null {
  const secret = getSessionSecret();
  if (!secret || !raw) return null;
  const parts = raw.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const expectedSig = signBase64Url(secret, parts[0]);
  if (!constantTimeEqualStrings(parts[1], expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(parts[0], 'base64url').toString('utf8')
    ) as Partial<ThrottleState>;
    if (
      typeof parsed.fails !== 'number' ||
      typeof parsed.firstFailAt !== 'number' ||
      typeof parsed.lockUntil !== 'number'
    ) {
      return null;
    }
    if (nowSec - parsed.firstFailAt > LOCKOUT_WINDOW_SECONDS && parsed.lockUntil <= nowSec) {
      return null;
    }
    return {
      fails: parsed.fails,
      firstFailAt: parsed.firstFailAt,
      lockUntil: parsed.lockUntil,
    };
  } catch {
    return null;
  }
}

function serializeThrottleCookie(state: ThrottleState): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  const payloadB64 = Buffer.from(JSON.stringify(state), 'utf8').toString('base64url');
  const sig = signBase64Url(secret, payloadB64);
  return `${payloadB64}.${sig}`;
}

export function checkLoginThrottle(
  req: NextRequest,
  nowMs = Date.now()
): { blocked: boolean; retryAfterSeconds: number; fails: number } {
  const nowSec = Math.floor(nowMs / 1000);
  const ip = getClientIp(req);

  const ipState = ipThrottleStore.get(ip);
  const cookieState = parseSignedThrottleCookie(
    req.cookies.get(LOGIN_THROTTLE_COOKIE_NAME)?.value,
    nowSec
  );

  const maxLockUntil = Math.max(ipState?.lockUntil || 0, cookieState?.lockUntil || 0);
  const maxFails = Math.max(ipState?.fails || 0, cookieState?.fails || 0);

  if (maxLockUntil > nowSec) {
    return {
      blocked: true,
      retryAfterSeconds: maxLockUntil - nowSec,
      fails: maxFails,
    };
  }

  return {
    blocked: false,
    retryAfterSeconds: 0,
    fails: maxFails,
  };
}

export function recordFailedLoginAttempt(
  req: NextRequest,
  res: NextResponse,
  nowMs = Date.now()
): number {
  const nowSec = Math.floor(nowMs / 1000);
  const ip = getClientIp(req);

  const prevIp = ipThrottleStore.get(ip);
  const prevCookie = parseSignedThrottleCookie(
    req.cookies.get(LOGIN_THROTTLE_COOKIE_NAME)?.value,
    nowSec
  );

  const baseFails =
    Math.max(
      prevIp && nowSec - prevIp.firstFailAt <= LOCKOUT_WINDOW_SECONDS ? prevIp.fails : 0,
      prevCookie && nowSec - prevCookie.firstFailAt <= LOCKOUT_WINDOW_SECONDS ? prevCookie.fails : 0
    ) + 1;

  const firstFailAt =
    prevIp && nowSec - prevIp.firstFailAt <= LOCKOUT_WINDOW_SECONDS
      ? prevIp.firstFailAt
      : prevCookie && nowSec - prevCookie.firstFailAt <= LOCKOUT_WINDOW_SECONDS
      ? prevCookie.firstFailAt
      : nowSec;

  const lockUntil = baseFails >= MAX_FAILED_ATTEMPTS ? nowSec + LOCKOUT_WINDOW_SECONDS : 0;
  const nextState: ThrottleState = {
    fails: baseFails,
    firstFailAt,
    lockUntil,
  };

  ipThrottleStore.set(ip, nextState);
  const signed = serializeThrottleCookie(nextState);
  if (signed) {
    res.cookies.set(LOGIN_THROTTLE_COOKIE_NAME, signed, {
      ...COOKIE_BASE_OPTIONS,
      maxAge: LOCKOUT_WINDOW_SECONDS,
    });
  }

  return baseFails;
}

export function clearLoginThrottle(req: NextRequest, res: NextResponse) {
  const ip = getClientIp(req);
  ipThrottleStore.delete(ip);
  res.cookies.set(LOGIN_THROTTLE_COOKIE_NAME, '', {
    ...COOKIE_BASE_OPTIONS,
    maxAge: 0,
  });
}
