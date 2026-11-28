import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookies, verifySameOrigin } from '@/lib/admin-auth';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { error: 'Forbidden: invalid request origin.' },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const res = NextResponse.json(
    { authenticated: false },
    { status: 200, headers: NO_STORE_HEADERS }
  );
  clearSessionCookies(res);
  return res;
}
