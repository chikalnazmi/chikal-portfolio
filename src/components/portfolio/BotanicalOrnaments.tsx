import React from 'react';

export function BotanicalSprig({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M70 210C68 160 66 105 74 22"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M70 164C46 150 32 132 24 106C46 112 62 128 70 150"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M70 132C94 116 112 98 118 72C96 80 78 96 70 118"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M71 94C52 80 42 64 38 44C54 52 65 64 71 82"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="74" cy="18" r="3" stroke="#C98291" strokeWidth="1.2" />
      <circle cx="24" cy="106" r="2" fill="#C98291" />
      <circle cx="118" cy="72" r="2" fill="#A8B5A0" />
    </svg>
  );
}

export function BotanicalDivider({ label }: { label?: string }) {
  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-12 flex items-center gap-4 select-none py-2">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#E2DBD0] to-[#E2DBD0]" />
      <div className="flex items-center gap-2.5 text-[#667761]">
        <svg width="20" height="14" viewBox="0 0 20 14" fill="none" aria-hidden="true">
          <path
            d="M1 7C5 7 7 2 10 2C13 2 15 7 19 7C15 7 13 12 10 12C7 12 5 7 1 7Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <circle cx="10" cy="7" r="1.5" fill="#C98291" />
        </svg>
        {label && (
          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#667761]">
            // {label} //
          </span>
        )}
      </div>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#E2DBD0] to-[#E2DBD0]" />
    </div>
  );
}
