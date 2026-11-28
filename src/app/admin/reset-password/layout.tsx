import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Reset Password Admin | Chikal Portfolio',
  robots: {
    index: false,
    follow: false,
  },
  referrer: 'no-referrer',
};

export default function ResetPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
