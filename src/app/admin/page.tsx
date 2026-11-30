'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminCmsShell from '@/components/cms/AdminCmsShell';

export default function AdminPortal() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminLabel, setAdminLabel] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((res) => res.json())
      .then((json) => {
        if (json?.authenticated) {
          setIsAuthenticated(true);
          setAdminLabel(json.user?.email || 'Studio Admin');
        } else {
          setIsAuthenticated(false);
          setAdminLabel(null);
        }
      })
      .catch(() => {
        setIsAuthenticated(false);
      })
      .finally(() => {
        setIsCheckingAuth(false);
      });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsLoggingIn(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json?.authenticated) {
        setIsAuthenticated(true);
        setAdminLabel(json.user?.email || 'Studio Admin');
        setPasswordInput('');
      } else {
        setAuthError(json?.error || 'Password tidak valid.');
      }
    } catch {
      setAuthError('Gagal terhubung ke server autentikasi.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    setIsAuthenticated(false);
    setAdminLabel(null);
    setPasswordInput('');
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#1E2E1B] text-[#F4F7F2] flex items-center justify-center p-4">
        <p className="text-xs font-mono tracking-widest uppercase text-white/70">
          Verifying Admin Session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#1E2E1B] text-[#F4F7F2] flex items-center justify-center p-4 selection:bg-rose-dusty selection:text-white">
        <div className="max-w-md w-full bg-[#1F191B] border-2 border-[#CAD7C5]/30 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-48 h-48 bg-rose-dark/20 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-white/10 border border-[#CAD7C5]/30 flex items-center justify-center mx-auto mb-4 text-2xl shadow-inner">
              ✦
            </div>
            <h1 className="font-serif text-2xl font-bold text-white tracking-wide">
              Chikal Content Studio
            </h1>
            <p className="text-xs text-sage-200/80 mt-1 font-source">
              Masukkan password administrator untuk mengelola portofolio.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-sage-200 mb-1.5 uppercase tracking-wider">
                Password Admin
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setAuthError(null);
                }}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl bg-black/40 border border-[#CAD7C5]/40 text-white placeholder-white/30 focus:outline-none focus:border-rose-blush text-sm shadow-inner"
                autoFocus
              />
            </div>

            {authError && (
              <p className="text-rose-300 text-xs text-center font-medium">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 rounded-xl bg-forest hover:bg-forest-dark disabled:opacity-60 text-white font-bold text-sm tracking-wide transition-all shadow-md active:scale-98 cursor-pointer"
            >
              {isLoggingIn ? 'Memverifikasi...' : 'Buka Studio Edit ➔'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10 text-center text-xs text-white/50 flex items-center justify-between">
            <span className="font-mono text-[11px]">Signed Session · HTTP-Only</span>
            <Link href="/" className="hover:text-rose-blush underline">
              ← Ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminCmsShell
      adminLabel={adminLabel}
      onLogout={handleLogout}
      onSessionExpired={() => {
        setIsAuthenticated(false);
        setAuthError('Sesi Anda telah berakhir. Silakan login kembali.');
      }}
    />
  );
}
