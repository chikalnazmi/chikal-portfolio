'use client';

import React, { useCallback, useRef } from 'react';
import { DynamicWaveBackground } from '@/components/ui/dynamic-wave-canvas-background';

/**
 * Persistent full-viewport background for /film-preview.
 * Maintains #465442 forest green with the 21st.dev Dynamic Wave effect from About Me
 * through Beyond the Work, then smoothly transitions with a background-only atmospheric
 * blur crossfade into #4A1C28 burgundy upon entering #fp-contact (Final Chapter).
 */
export default function PersistentFilmBackground() {
  const blurVeilRef = useRef<HTMLDivElement>(null);
  const lastBlurRef = useRef(-1);

  const handleMixChange = useCallback((mix: number) => {
    const veil = blurVeilRef.current;
    if (!veil) return;
    // Background-only atmospheric blur peaks mid-transition (mix ~ 0.5) and settles cleanly
    const blurPx = Math.round(Math.sin(Math.PI * mix) * 14 * 2) / 2;
    const tintOp = Math.min(0.45, Math.sin(Math.PI * mix) * 0.45);
    if (blurPx !== lastBlurRef.current) {
      lastBlurRef.current = blurPx;
      veil.style.backdropFilter = blurPx > 0.2 ? `blur(${blurPx}px)` : 'none';
      veil.style.setProperty('-webkit-backdrop-filter', blurPx > 0.2 ? `blur(${blurPx}px)` : 'none');
    }
    veil.style.opacity = String(tintOp);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#465442]"
    >
      <DynamicWaveBackground
        variant="persistent-journey"
        transitionTargetId="fp-contact"
        onMixChange={handleMixChange}
        parallaxSpeed={0.08}
      />
      {/* Background-only soft atmospheric blur veil during green -> burgundy shift */}
      <div
        ref={blurVeilRef}
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(74, 28, 40, 0.55) 0%, rgba(70, 84, 66, 0.35) 100%)',
        }}
      />
    </div>
  );
}
