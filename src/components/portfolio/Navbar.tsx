'use client';

import React, { useState } from 'react';
import { Language } from '@/lib/translations';

interface NavbarProps {
  lang: Language;
  onSetLang: (lang: Language) => void;
}

export default function Navbar({ lang, onSetLang }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: '#works', label: 'Works' },
    { href: '#journey', label: 'Journey' },
    { href: '#education', label: 'Education' },
    { href: '#courses', label: 'Courses' },
    { href: '#social-media', label: 'Social' },
    { href: '#beyond', label: 'Beyond' },
    { href: '#contact', label: 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F8F5EF]/85 backdrop-blur-md border-b border-[#E2DBD0]/60">
      <nav
        aria-label="Primary Navigation"
        className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-12 h-16 flex items-center justify-between"
      >
        <a href="#hero" className="font-serif text-lg sm:text-xl text-[#24201E] tracking-tight shrink-0">
          Chikal Nazmi
        </a>

        <div className="hidden lg:flex items-center gap-6 text-[11px] font-mono uppercase tracking-[0.16em] text-[#5F5752]">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="py-1 hover:text-[#873F50] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-[#F2EDE4] border border-[#E2DBD0] rounded-full p-0.5">
            <button
              onClick={() => onSetLang('id')}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider cursor-pointer ${
                lang === 'id' ? 'bg-[#24201E] text-[#F8F5EF]' : 'text-[#5F5752]'
              }`}
              aria-label="Bahasa Indonesia"
            >
              ID
            </button>
            <button
              onClick={() => onSetLang('en')}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider cursor-pointer ${
                lang === 'en' ? 'bg-[#24201E] text-[#F8F5EF]' : 'text-[#5F5752]'
              }`}
              aria-label="English"
            >
              EN
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-[#24201E] border border-[#E2DBD0] bg-[#FCFBF8]"
            aria-label="Toggle Menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FCFBF8] border-t border-[#E2DBD0] px-5 py-4 flex flex-col gap-1">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 rounded-xl text-xs font-mono uppercase tracking-[0.14em] text-[#24201E] hover:bg-[#F2EDE4]"
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
