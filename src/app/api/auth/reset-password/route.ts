import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    { error: 'Password reset via email token is disabled. Update ADMIN_PASSWORD in server environment variables.' },
    { status: 410, headers: { 'Cache-Control': 'no-store' } }
  );
}
