import { NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const headers = {
    'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  };

  const session = await verifyAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 200, headers });
  }

  return NextResponse.json(
    {
      authenticated: true,
      user: session.user,
    },
    { status: 200, headers }
  );
}
