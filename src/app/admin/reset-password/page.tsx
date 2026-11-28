'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const tokenHash = searchParams.get('token_hash')?.trim() || '';
  const type = searchParams.get('type')?.trim() || '';
  const errorCode = searchParams.get('error_code')?.trim() || '';
  const errorParam = searchParams.get('error')?.trim() || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isExpiredOrInvalidParam =
    Boolean(errorCode || errorParam) || !tokenHash || type !== 'recovery';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (password.length < 8) {
      setErrorMessage('Password baru minimal 8 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Konfirmasi password tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokenHash,
          type,
          password,
          confirmPassword,
        }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setErrorMessage(data?.error || 'Gagal memperbarui password.');
        return;
      }

      setPassword('');
      setConfirmPassword('');
      setSuccessMessage(
        data?.message || 'Password berhasil diperbarui. Mengarahkan ke halaman login...'
      );
      window.setTimeout(() => {
        router.replace('/admin');
      }, 1500);
    } catch {
      setErrorMessage('Gagal terhubung ke server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1E2E1B] text-[#E8EFE5] flex items-center justify-center p-6 selection:bg-rose-blush/30">
      <div className="max-w-md w-full bg-[#243320] border border-[#CAD7C5]/30 rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-forest text-rose-blush font-serif text-2xl font-bold mb-4 shadow-md border border-[#CAD7C5]/20">
            C
          </div>
          <h1 className="font-serif text-2xl font-semibold text-white tracking-tight">
            Reset Password Admin
          </h1>
          <p className="text-xs text-sage-200 mt-1">
            Masukkan password baru untuk akun administrator Studio CMS.
          </p>
        </div>

        {successMessage ? (
          <div className="space-y-5 text-center">
            <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-400/40 text-emerald-200 text-xs leading-relaxed">
              {successMessage}
            </div>
            <Link
              href="/admin"
              className="inline-block w-full py-3 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm tracking-wide transition-all shadow-md"
            >
              Lanjut ke Login Admin ➔
            </Link>
          </div>
        ) : isExpiredOrInvalidParam ? (
          <div className="space-y-5 text-center">
            <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-400/40 text-rose-200 text-xs leading-relaxed">
              {errorCode === 'otp_expired'
                ? 'Tautan reset password sudah kedaluwarsa atau telah digunakan. Silakan ajukan tautan baru dari halaman login.'
                : 'Tautan reset password tidak valid atau parameter pemulihan tidak ditemukan.'}
            </div>
            <Link
              href="/admin"
              className="inline-block w-full py-3 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm tracking-wide transition-all shadow-md"
            >
              ← Kembali ke Login Admin
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-sage-200 mb-1.5 uppercase tracking-wider">
                Password Baru
              </label>
              <input
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMessage(null);
                }}
                placeholder="Minimal 8 karakter"
                className="w-full px-4 py-3 rounded-xl bg-black/40 border border-[#CAD7C5]/40 text-white placeholder-white/30 focus:outline-none focus:border-rose-blush text-sm shadow-inner"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-sage-200 mb-1.5 uppercase tracking-wider">
                Konfirmasi Password Baru
              </label>
              <input
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrorMessage(null);
                }}
                placeholder="Ulangi password baru"
                className="w-full px-4 py-3 rounded-xl bg-black/40 border border-[#CAD7C5]/40 text-white placeholder-white/30 focus:outline-none focus:border-rose-blush text-sm shadow-inner"
              />
            </div>

            {errorMessage && (
              <p className="text-rose-300 text-xs text-center font-medium">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-forest hover:bg-forest-dark disabled:opacity-60 text-white font-bold text-sm tracking-wide transition-all shadow-md active:scale-98 cursor-pointer"
            >
              {isSubmitting ? 'Menyimpan Password...' : 'Simpan Password Baru ➔'}
            </button>
          </form>
        )}

        <div className="mt-6 pt-6 border-t border-white/10 text-center text-xs text-white/50 flex items-center justify-between">
          <span className="font-mono text-[11px]">Supabase Auth · Recovery</span>
          <Link href="/admin" className="hover:text-rose-blush underline">
            ← Ke Login Admin
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#1E2E1B] text-[#E8EFE5] flex items-center justify-center p-6">
          <p className="text-sm font-mono text-sage-200">Memuat halaman reset password...</p>
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
