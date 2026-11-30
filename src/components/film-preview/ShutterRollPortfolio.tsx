'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  PortfolioData,
  DEFAULT_PORTFOLIO_DATA,
  type ProloguePolaroid,
  type PrologueOrnament,
} from '@/lib/portfolio-store';
import { getMediaImgStyle, resolveMediaSlot } from '@/lib/media-utils';
import { Language } from '@/lib/translations';
import type { OpenImageViewerFn } from '@/components/film-preview/GlobalImageViewer';
import OtherCertificatesModal from '@/components/film-preview/OtherCertificatesModal';

export interface ShutterRollPortfolioProps {
  lang: Language;
  onSetLang: (lang: Language) => void;
  portfolioData: PortfolioData;
  onOpenImageViewer?: OpenImageViewerFn;
}

// 15 unique Polaroid documentation photos from public/ arranged across upper, mid, and lower tabletop (uniform 1:1)
const TABLE_PRINTS: ProloguePolaroid[] = [
  { src: '/1.webp', x: 11, y: 18, w: 7.4, r: 14, d: 0.55 },
  { src: '/2.webp', x: 25, y: 11, w: 7.4, r: -4, d: 0.35 },
  { src: '/3.webp', x: 38, y: 17, w: 7.4, r: 12, d: 0.5 },
  { src: '/4.webp', x: 53, y: 12, w: 7.4, r: -9, d: 0.4 },
  { src: '/5.webp', x: 12, y: 42, w: 7.4, r: 7, d: 0.78 },
  { src: '/6.webp', x: 27, y: 35, w: 7.4, r: -12, d: 0.65 },
  { src: '/7.webp', x: 81, y: 17, w: 7.4, r: 10, d: 0.5 },
  { src: '/8.webp', x: 91, y: 32, w: 7.4, r: 6, d: 0.6 },
  { src: '/9.webp', x: 77, y: 40, w: 7.4, r: -8, d: 0.58 },
  { src: '/10.webp', x: 62, y: 37, w: 7.4, r: -7, d: 0.68 },
  { src: '/11.webp', x: 75, y: 56, w: 7.4, r: -14, d: 0.82 },
  { src: '/12.webp', x: 19, y: 58, w: 7.4, r: -6, d: 0.72 },
  { src: '/13.webp', x: 35, y: 54, w: 7.4, r: 9, d: 0.62 },
  { src: '/14.webp', x: 51, y: 57, w: 7.4, r: -10, d: 0.74 },
  { src: '/15.webp', x: 44, y: 73, w: 7.4, r: 6, d: 0.8 },
];

// Target Polaroid on tabletop: uses the same /portrait-bg.jpg as About Me for a seamless visual bridge (1:1)
const TARGET = { x: 46.5, y: 34, w: 7.4, r: -2, src: '/portrait-bg.jpg' };

// Botanical floral ornaments replacing film canisters
const PROPS: PrologueOrnament[] = [
  { src: '/floral_bouquet.webp', x: 67, y: 17, w: 14, r: -4, d: 0.5 },
  { src: '/floral_rose_branch.webp', x: 20, y: 24, w: 9.5, r: -16, d: 0.6 },
  { src: '/floral_vine.webp', x: 87, y: 52, w: 9.0, r: 14, d: 0.7 },
  { src: '/floral_butterflies.webp', x: 61, y: 24, w: 5.5, r: 8, d: 0.65 },
];

const DIGITS = [
  '011101000110001100011000101110',
  '001000110000100001000010001110',
  '011101000100011001100110011111',
  '111100000101110000010000111110',
  '001100101010010111110001000010',
  '111111000011110000010000111110',
  '011101000011110100011000101110',
  '111110000100010001000100001000',
  '011101000101110100011000101110',
  '011101000101110000010000101110',
];

// Continuous pinned timeline (sticky unpins at s = screens - 1):
// Desktop (screens = 3.0 -> unpins at s = 2.0):
//   0.10 -> 1.15: Target Polaroid expands continuously into full-viewport sharp portrait (/portrait-bg.webp)
//   1.22 -> 1.60: 3-Zone About Me (Left Bio | Center Portrait | Right Education & Certs)
//   2.00+: Stage unpins & scrolls naturally into Work Experience (zero blank-page gap)
const REEL = {
  screensDesktop: 3.0,
  screensMobile: 1.85,
  diveFrom: 0.1,
  diveTo: 1.15,
  aboutFrom: 1.22,
  aboutTo: 1.6,
  fadeOutFrom: 2.15,
  fadeOutTo: 2.75,
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};

function Matrix({ value }: { value: number }) {
  const s = String(Math.max(0, Math.min(99, value))).padStart(2, '0');
  return (
    <div className="sr-matrix" aria-hidden="true">
      {[0, 1].map((i) => (
        <div className="sr-digit" key={i}>
          {DIGITS[Number(s[i])].split('').map((b, j) => (
            <i key={j} className={b === '1' ? 'sr-dot sr-on' : 'sr-dot'} />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function ShutterRollPortfolio({
  lang,
  onSetLang,
  portfolioData,
  onOpenImageViewer,
}: ShutterRollPortfolioProps) {
  const root = useRef<HTMLDivElement | null>(null);
  const reel = useRef<HTMLElement | null>(null);
  const stage = useRef<HTMLDivElement | null>(null);
  const far = useRef<HTMLDivElement | null>(null);
  const near = useRef<HTMLDivElement | null>(null);
  const target = useRef<HTMLDivElement | null>(null);
  const targetFrame = useRef<HTMLDivElement | null>(null);
  const words = useRef<HTMLDivElement | null>(null);
  const card = useRef<HTMLDivElement | null>(null);
  const heroScrollBtn = useRef<HTMLButtonElement | null>(null);
  const bgLayer = useRef<HTMLDivElement | null>(null);
  const bgImg = useRef<HTMLImageElement | null>(null);
  const aboutPanels = useRef<HTMLDivElement | null>(null);
  const blendMask = useRef<HTMLDivElement | null>(null);

  const [count, setCount] = useState(1);
  const [phase, setPhase] = useState<'wind' | 'fade' | 'slit' | 'open'>('wind');
  const [isMobile, setIsMobile] = useState(false);
  const [showCertificates, setShowCertificates] = useState(false);

  const academic = portfolioData.academic || DEFAULT_PORTFOLIO_DATA.academic!;
  const { socials } = portfolioData;
  const prologue = portfolioData.prologue;
  const creds = portfolioData.credentials;

  const tablePrints =
    prologue?.tablePrints && prologue.tablePrints.length > 0
      ? prologue.tablePrints
      : TABLE_PRINTS;
  const propOrnaments =
    prologue?.propsOrnaments && prologue.propsOrnaments.length > 0
      ? prologue.propsOrnaments
      : PROPS;
  const tableBgMedia = resolveMediaSlot(
    prologue?.tableBgMedia || prologue?.tableBgImg || '/table.webp',
    { alt: '', fit: 'cover' }
  );
  const portraitMedia = resolveMediaSlot(
    prologue?.portraitMedia || prologue?.portraitImg || TARGET.src,
    { alt: 'Chikal Documentation', fit: 'cover', focalX: 50, focalY: 24 }
  );
  const toeicMedia = resolveMediaSlot(
    creds?.toeicMedia || creds?.toeicImg || '/images/optimized/cert-toeic.webp',
    { alt: 'Sertifikat TOEIC 775', fit: 'contain' }
  );
  const bnspImages =
    creds?.bnspImages && creds.bnspImages.length > 0
      ? creds.bnspImages
      : ['/images/optimized/cert-bnsp-front.webp', '/images/optimized/cert-bnsp-back.webp'];
  const bnspMedia = resolveMediaSlot(
    creds?.bnspMedia?.[0] || bnspImages[0],
    { alt: 'Sertifikat BNSP', fit: 'contain' }
  );

  const courseCertificates = (
    portfolioData.certifications && portfolioData.certifications.length > 0
      ? portfolioData.certifications
      : DEFAULT_PORTFOLIO_DATA.certifications || []
  ).filter((c) => c.id !== 'toeic-ets');

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const update = () => setIsMobile(mq.matches);
    const t = window.setTimeout(update, 0);
    mq.addEventListener('change', update);
    return () => {
      window.clearTimeout(t);
      mq.removeEventListener('change', update);
    };
  }, []);

  // Preloader winding counter -> slit shutter
  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      const id = window.setTimeout(() => setPhase('open'), 0);
      return () => window.clearTimeout(id);
    }
    let raf = 0;
    const t0 = performance.now();
    const timers: number[] = [];
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 950);
      setCount(1 + Math.round(35 * (1 - Math.pow(1 - p, 1.8))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    timers.push(window.setTimeout(() => setPhase('fade'), 1150));
    timers.push(window.setTimeout(() => setPhase('slit'), 1320));
    timers.push(window.setTimeout(() => setPhase('open'), 1660));
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((x) => clearTimeout(x));
    };
  }, []);

  // Scroll & pointer choreography
  useEffect(() => {
    const el = root.current;
    const rl = reel.current;
    const st = stage.current;
    if (!el || !rl || !st) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let mx = 0;
    let my = 0;
    let cmx = 0;
    let cmy = 0;
    let cs = NaN;
    let isInView = true;
    let cachedW = st.clientWidth;
    let cachedH = st.clientHeight;
    let lastFarBlur = '';
    let lastFarVis = '';
    let lastBgVis = '';
    let lastCardVis = '';
    let lastAboutPe = '';

    const depthEls = Array.from(el.querySelectorAll('[data-depth]')) as HTMLElement[];

    const updateViewportMetrics = () => {
      cachedW = st.clientWidth;
      cachedH = st.clientHeight;
      const u = Math.max(cachedW, cachedH * 1.2) / 100;
      el.style.setProperty('--u', `${u.toFixed(3)}px`);
    };
    updateViewportMetrics();

    const frame = () => {
      raf = 0;
      if (!isInView) return;
      const W = cachedW;
      const H = cachedH;
      const mobile = W < 1024;
      const u = Math.max(W, H * 1.2) / 100;

      const r = rl.getBoundingClientRect();
      const want = -r.top / H;
      cs =
        !isFinite(cs) || reduce || Math.abs(want - cs) > 0.85
          ? want
          : cs + (want - cs) * 0.18;
      if (Math.abs(want - cs) < 0.0004) cs = want;

      const s = cs;
      const dive = smooth((s - REEL.diveFrom) / ((mobile ? 0.78 : REEL.diveTo) - REEL.diveFrom));
      const aboutProg = smooth((s - REEL.aboutFrom) / (REEL.aboutTo - REEL.aboutFrom));
      const endFade = mobile
        ? smooth((s - 0.85) / 0.35)
        : smooth((s - REEL.fadeOutFrom) / (REEL.fadeOutTo - REEL.fadeOutFrom));

      // Pointer parallax on tabletop (skip once tabletop has dived)
      if (!reduce && dive < 0.99) {
        cmx += (mx - cmx) * 0.08;
        cmy += (my - cmy) * 0.08;
        for (const d of depthEls) {
          const k = Number(d.dataset.depth) * (1 - dive);
          d.style.translate = `${(cmx * k * 16).toFixed(2)}px ${(cmy * k * 11).toFixed(2)}px`;
        }
      }

      // Phase 1: Tabletop recedes while Target Polaroid expands smoothly to full W x H viewport
      const cx = (TARGET.x / 100) * W;
      const cy = (TARGET.y / 100) * H;
      const photoW = TARGET.w * u;
      const expandEase = 1 - Math.pow(1 - dive, 1.35);
      const curW = photoW + (W - photoW) * expandEase;
      const curH = photoW + (H - photoW) * expandEase;
      const px = cx + (W / 2 - cx) * dive;
      const py = cy + (H / 2 - cy) * dive;
      const roll = reduce ? 0 : 7 * Math.sin(Math.PI * Math.min(1, dive * 1.1));

      if (far.current) {
        const farOp = 1 - smooth(dive * 1.18);
        const farVis = farOp > 0.005 ? 'visible' : 'hidden';
        if (farVis !== lastFarVis) {
          far.current.style.visibility = farVis;
          lastFarVis = farVis;
        }
        if (farOp > 0.005) {
          const farScale = 1 + dive * 0.25;
          far.current.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) scale(${farScale.toFixed(4)}) translate3d(${(-cx).toFixed(1)}px,${(-cy).toFixed(1)}px,0)`;
          far.current.style.opacity = String(farOp);
          // Quantize blur to 0.5px steps so GPU does not re-filter every subpixel scroll tick
          const farBlurVal = !reduce && dive > 0.02 ? Math.round(Math.min(1, dive * 1.4) * 10) * 0.5 : 0;
          const farBlurStr = farBlurVal > 0 ? `blur(${farBlurVal}px)` : 'none';
          if (farBlurStr !== lastFarBlur) {
            far.current.style.filter = farBlurStr;
            lastFarBlur = farBlurStr;
          }
        }
      }

      // Polaroid expands to exact W x H and hands off pixel-for-pixel to sharp background
      const slotEl = near.current && (near.current.firstChild as HTMLElement | null);
      if (slotEl) {
        const showSlot = dive < 0.995;
        slotEl.style.visibility = showSlot ? 'visible' : 'hidden';
        slotEl.style.opacity = showSlot ? '1' : '0';
        if (showSlot) {
          slotEl.style.left = `${px.toFixed(1)}px`;
          slotEl.style.top = `${py.toFixed(1)}px`;
          slotEl.style.width = `${curW.toFixed(1)}px`;
          slotEl.style.height = `${curH.toFixed(1)}px`;
        }
      }

      if (targetFrame.current) {
        targetFrame.current.style.opacity = String(1 - smooth((dive - 0.18) / 0.44));
      }

      if (target.current && dive < 0.995) {
        target.current.style.transform = `rotate(${roll.toFixed(2)}deg) rotateX(${(16 * Math.pow(1 - dive, 0.7)).toFixed(2)}deg) rotate(${(TARGET.r * (1 - dive)).toFixed(2)}deg)`;
      }

      if (words.current) {
        const w = clamp01(dive * 2.2);
        words.current.style.transform = `translate3d(${(-w * 16).toFixed(2)}vw,${(w * 18).toFixed(2)}vh,0) scale(${(1 + w * 0.25).toFixed(3)})`;
        words.current.style.opacity = String(1 - clamp01(dive * 2.6));
      }

      if (card.current) {
        const cardVis = dive > 0.36 ? 'hidden' : 'visible';
        if (cardVis !== lastCardVis) {
          card.current.style.visibility = cardVis;
          lastCardVis = cardVis;
        }
        if (cardVis === 'visible') {
          card.current.style.opacity = String(1 - clamp01(dive * 2.8));
          card.current.style.transform = `translate3d(0,${(clamp01(dive * 2.8) * 32).toFixed(1)}px,0)`;
        }
      }

      if (heroScrollBtn.current) {
        const btnVis = dive > 0.36 ? 'hidden' : 'visible';
        heroScrollBtn.current.style.visibility = btnVis;
        if (btnVis === 'visible') {
          heroScrollBtn.current.style.opacity = String(1 - clamp01(dive * 2.8));
          heroScrollBtn.current.style.transform = `translate3d(-50%,${(clamp01(dive * 2.8) * 24).toFixed(1)}px,0)`;
        }
      }

      // Phase 2 & 3: Crisp, Unblurred Single-Image Portrait Backdrop (pixel-matched W x H)
      const handoffOpacity = smooth((dive - 0.92) / 0.08);
      const portraitVis = handoffOpacity * (1 - endFade);
      if (bgLayer.current) {
        const bgVis = portraitVis > 0.005 ? 'visible' : 'hidden';
        if (bgVis !== lastBgVis) {
          bgLayer.current.style.visibility = bgVis;
          lastBgVis = bgVis;
        }
        bgLayer.current.style.opacity = String(portraitVis);
      }

      if (aboutPanels.current && !mobile) {
        aboutPanels.current.style.opacity = String(aboutProg * (1 - endFade));
        aboutPanels.current.style.transform = `translate3d(0, ${((1 - aboutProg) * 24 - endFade * 22).toFixed(1)}px, 0)`;
        const aboutPe = aboutProg > 0.5 && endFade < 0.7 ? 'auto' : 'none';
        if (aboutPe !== lastAboutPe) {
          aboutPanels.current.style.pointerEvents = aboutPe;
          lastAboutPe = aboutPe;
        }
      }

      if (blendMask.current) {
        // Smoothly blend the blurred green portrait backdrop into solid #465442 before Work Experience
        blendMask.current.style.opacity = String(endFade);
      }

      if (
        (!reduce && dive < 0.99 && (Math.abs(mx - cmx) > 0.002 || Math.abs(my - cmy) > 0.002)) ||
        cs !== want
      ) {
        raf = requestAnimationFrame(frame);
      }
    };

    const ask = () => {
      if (isInView && !raf) raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      if (!isInView) return;
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      ask();
    };
    const onResize = () => {
      updateViewportMetrics();
      ask();
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInView = entry.isIntersecting;
        if (isInView) {
          ask();
        } else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: '120px 0px', threshold: 0 }
    );
    io.observe(rl);

    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', move, { passive: true });
    const ro = new ResizeObserver(onResize);
    ro.observe(st);
    ask();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', move);
      ro.disconnect();
    };
  }, []);

  const totalScreens = isMobile ? REEL.screensMobile : REEL.screensDesktop;

  return (
    <div
      ref={root}
      className="sr-root"
      data-phase={phase}
      style={{ '--h': '100svh' } as React.CSSProperties}
    >
      <style>{SHUTTER_CSS}</style>

      {/* Preloader Winding Counter */}
      {phase !== 'open' && (
        <div className="sr-loader" role="status" aria-label="Loading">
          <div className="sr-loader-in">
            <Matrix value={count} />
            <p className="sr-loader-label">{prologue?.preloaderLabel || 'Chikal Nazmi · Roll 01'}</p>
          </div>
        </div>
      )}

      {/* Floating Editorial Header */}
      <header className="sr-nav">
        <a className="sr-logo" href="#sr-top">
          CNM
        </a>
        <nav className="sr-links" aria-label="Sections">
          <a href="#fp-about">About</a>
          <a href="#sr-exp">Experience</a>
          <a href="#fp-projects">Projects</a>
          <a href="#fp-contact">Contact</a>
        </nav>
        <div className="sr-lang-wrap">
          <button
            type="button"
            onClick={() => onSetLang('id')}
            className={lang === 'id' ? 'sr-lang-active' : ''}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => onSetLang('en')}
            className={lang === 'en' ? 'sr-lang-active' : ''}
          >
            EN
          </button>
        </div>
      </header>

      {/* Pinned Reel: Homepage Polaroid Tabletop -> Two-Layer Portrait Zoom -> Desktop 3-Zone About Me */}
      <section
        ref={reel}
        className="sr-reel"
        id="sr-top"
        style={{ height: `calc(var(--h) * ${totalScreens})` }}
      >
        <div ref={stage} className="sr-stage" style={{ height: '100svh' }}>
          {/* 1. Tabletop Hero Stage (Original Shutter Roll Polaroid Composition) */}
          <div className="sr-table">
            <div ref={far} className="sr-layer">
              <img
                className="sr-felt"
                src={tableBgMedia.url}
                alt={tableBgMedia.alt || ''}
                style={getMediaImgStyle(tableBgMedia)}
                decoding="async"
                draggable={false}
              />
              {propOrnaments.map((p, i) => {
                const propMedia = resolveMediaSlot(p.media || p.src, { alt: p.alt || '', fit: 'contain' });
                return (
                  <div
                    key={`p${i}`}
                    className="sr-prop"
                    data-depth={p.d}
                    style={
                      {
                        left: `${p.x}%`,
                        top: `${p.y}%`,
                        width: `calc(var(--u) * ${p.w})`,
                        '--r': `${p.r}deg`,
                        '--i': String(i + 3),
                      } as React.CSSProperties
                    }
                  >
                    <img src={propMedia.url} alt={propMedia.alt || ''} draggable={false} />
                  </div>
                );
              })}
              {tablePrints.map((p, i) => {
                const printMedia = resolveMediaSlot(p.media || p.src, { alt: p.alt || '', fit: 'cover' });
                return (
                  <div
                    key={i}
                    className="sr-drop"
                    data-depth={p.d}
                    style={
                      {
                        left: `${p.x}%`,
                        top: `${p.y}%`,
                        width: `calc(var(--u) * ${p.w})`,
                        '--r': `${p.r}deg`,
                        '--i': String(i),
                      } as React.CSSProperties
                    }
                  >
                    <div className="sr-print-in">
                      <img src={printMedia.url} alt={printMedia.alt || ''} style={getMediaImgStyle(printMedia)} draggable={false} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Target Polaroid that zooms into the Portrait Background */}
            <div ref={near} className="sr-layer sr-near">
              <div
                className="sr-target-slot"
                style={
                  {
                    left: `${TARGET.x}%`,
                    top: `${TARGET.y}%`,
                    width: `calc(var(--u) * ${TARGET.w})`,
                    height: `calc(var(--u) * ${TARGET.w})`,
                  } as React.CSSProperties
                }
              >
                <div ref={target} className="sr-target w-full h-full">
                  <div ref={targetFrame} className="sr-target-frame" aria-hidden="true" />
                  <img
                    src={portraitMedia.url}
                    alt={portraitMedia.alt || 'Chikal Documentation'}
                    style={getMediaImgStyle(portraitMedia)}
                    fetchPriority="high"
                    decoding="async"
                    draggable={false}
                    className="sr-target-img"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Left Bottom Hero Identity */}
          <div ref={words} className="sr-hero-copy">
            <h1 className="sr-headline font-serif">
              <span>{prologue?.headlineFirst || 'Chikal Nazmi'}</span>
              <span className="editorial-italic">{prologue?.headlineSecond || 'Mahira'}</span>
            </h1>
            <p className="sr-role-line">
              {prologue?.roleLine || 'Business & Data Analyst · Software Engineer · Creative Content Creator'}
            </p>
          </div>

          {/* Right Bottom Intro Card with PDF & Socials */}
          <div ref={card} className="sr-card-wrap">
            <div className="sr-card">
              <p>
                {prologue?.introText?.[lang] ||
                  (lang === 'id'
                    ? 'Lulusan D4 Sistem Informasi Bisnis Polinema yang memadukan analisis bisnis & data, rekayasa perangkat lunak, serta produksi konten kreatif.'
                    : 'Business Information Systems graduate from Polinema combining business & data analysis, software engineering, and creative content production.')}
              </p>
              <div className="sr-card-actions">
                <a
                  className="sr-btn"
                  href={prologue?.portfolioPdfUrl || '/chikal-nazmi-portfolio.pdf'}
                  download="Chikal_Nazmi_Mahira_Portfolio.pdf"
                >
                  Download Portfolio PDF
                </a>
                <a
                  className="sr-btn sr-btn-outline"
                  href={prologue?.cvPdfUrl || '/chikal-nazmi-cv.pdf'}
                  download="Chikal_Nazmi_Mahira_CV.pdf"
                >
                  Download CV PDF
                </a>
              </div>
              <div className="sr-card-socials">
                <a href={socials.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn ↗
                </a>
                <a href={socials.instagram} target="_blank" rel="noopener noreferrer">
                  Instagram ↗
                </a>
                <a href={`mailto:${socials.email}`}>Email ↗</a>
              </div>
            </div>
          </div>

          {/* Homepage Bottom-Center Scroll Button to About Me */}
          <button
            ref={heroScrollBtn}
            type="button"
            onClick={() => {
              const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              const behavior = reduceMotion ? 'auto' : 'smooth';
              if (window.innerWidth < 1024) {
                document.getElementById('fp-education')?.scrollIntoView({ behavior });
                return;
              }
              const rl = reel.current;
              const st = stage.current;
              if (!rl || !st) return;
              const targetY = window.scrollY + rl.getBoundingClientRect().top + st.clientHeight * REEL.aboutTo;
              window.scrollTo({ top: targetY, behavior });
            }}
            className="sr-hero-scroll-btn"
          >
            <span>Explore About Me</span>
            <svg
              className="w-3.5 h-3.5 sr-about-scroll-arrow"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M19 12l-7 7-7-7" />
            </svg>
          </button>

          {/* 2. CRISP SINGLE-IMAGE PORTRAIT BACKDROP (Original /portrait-bg.jpg, zero filter/tint) */}
          <div ref={bgLayer} className="sr-portrait-bg-layer" aria-hidden="true">
            <img
              ref={bgImg}
              src={portraitMedia.url}
              alt=""
              style={getMediaImgStyle(portraitMedia)}
              decoding="async"
              draggable={false}
              className="sr-portrait-bg-img"
            />
          </div>

          {/* 3. DESKTOP THREE-ZONE ABOUT ME & EDUCATION (LEFT Bio | CENTER Portrait | RIGHT Education & Certs) */}
          <div ref={aboutPanels} className="sr-about-desktop" id="fp-about">
            <div className="sr-about-grid">
              {/* LEFT ZONE: About Me Description */}
              <div className="sr-about-left">
                <div className="text-center">
                  <span className="inline-block px-3 py-1 rounded-full bg-white/12 border border-white/25 backdrop-blur-md text-[10px] font-mono uppercase tracking-[0.24em] text-[#F8F5EF] mb-4">
                    {prologue?.aboutBadge || 'A LITTLE INTRODUCTION'}
                  </span>
                  <h2 className="font-serif text-4xl xl:text-5xl text-[#F8F5EF] leading-[1.04] mb-4">
                    {prologue?.aboutHeading ? (
                      prologue.aboutHeading
                    ) : (
                      <>
                        Chikal Nazmi{' '}
                        <span className="editorial-italic text-[#F2D5DC]">Mahira</span>
                      </>
                    )}
                  </h2>
                  <div className="h-px w-14 bg-white/35 mx-auto mb-4" />
                </div>
                <p className="text-sm leading-relaxed text-[#F8F5EF]/90 mb-4">
                  {prologue?.aboutParagraphs?.[0]?.[lang] ||
                    (lang === 'id'
                      ? 'Saya lulusan D4 Sistem Informasi Bisnis Politeknik Negeri Malang dengan minat pada analisis bisnis, data, teknologi, kreativitas, dan komunikasi.'
                      : 'I am a Business Information Systems graduate from Politeknik Negeri Malang with interests spanning business analysis, data, technology, creativity, and communication.')}
                </p>
                <p className="text-xs sm:text-sm leading-relaxed text-[#F8F5EF]/80">
                  {prologue?.aboutParagraphs?.[1]?.[lang] ||
                    (lang === 'id'
                      ? 'Melalui pengalaman magang rekayasa sistem, kepemimpinan kemitraan, dan membangun brand sendiri, saya senang mempelajari hal baru dan menghubungkan logika sistem dengan komunikasi yang efektif.'
                      : 'Through software engineering, partnership leadership, and building an independent brand, I enjoy learning across disciplines and connecting structured systems with clear communication.')}
                </p>
              </div>

              {/* CENTER SPACER: Transparent Cutout Portrait sits here in Foreground */}
              <div aria-hidden="true" className="sr-about-center-spacer" />

              {/* RIGHT ZONE: Education & Certifications (Refined Glassmorphism) */}
              <div className="sr-about-right">
                <div className="rounded-2xl bg-[#293326]/55 border border-white/25 backdrop-blur-xl p-5 shadow-[0_20px_50px_rgba(12,16,12,0.35)]">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#F2D5DC]">
                      EDUCATION · {academic.period}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-xs font-serif text-[#F8F5EF]">
                      {academic.gpaValue ? (academic.gpaValue.toUpperCase().startsWith('GPA') ? academic.gpaValue : `GPA ${academic.gpaValue}`) : 'GPA 3.73'}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#F8F5EF] leading-snug">
                    {academic.degree || 'D4 Sistem Informasi Bisnis'}
                  </h3>
                  <p className="text-xs font-semibold text-[#F8F5EF]/80 mt-0.5">
                    {academic.institution || 'Politeknik Negeri Malang'}
                  </p>
                </div>

                {/* Certifications: Actual TOEIC 775 & BNSP Document Previews */}
                <div className="grid grid-cols-2 gap-3.5 mt-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenImageViewer?.(creds?.toeicSubtitle || 'Official TOEIC Certification', [toeicMedia.url])
                    }
                    className="group flex flex-col items-center text-center rounded-2xl bg-[#293326]/55 border border-white/25 hover:border-white/50 backdrop-blur-xl p-3.5 shadow-[0_16px_38px_rgba(12,16,12,0.32)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                  >
                    <div className="w-20 aspect-[3/4] rounded-lg overflow-hidden border border-white/30 bg-white/10 p-1 mb-2.5">
                      <img
                        src={toeicMedia.url}
                        alt={toeicMedia.alt || 'Sertifikat TOEIC 775'}
                        style={getMediaImgStyle(toeicMedia)}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <span className="font-serif text-base text-[#F8F5EF] leading-tight">
                      {creds?.toeicTitle || 'TOEIC 775'}
                    </span>
                    <span className="text-[10px] font-mono text-[#F2D5DC] mt-0.5">
                      {lang === 'id' ? 'Perbesar ↗' : 'Enlarge ↗'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenImageViewer?.(
                        lang === 'id'
                          ? creds?.bnspSubtitleId || 'Sertifikasi Kompetensi BNSP'
                          : creds?.bnspSubtitleEn || 'BNSP Competency Certification',
                        bnspImages
                      )
                    }
                    className="group flex flex-col items-center text-center rounded-2xl bg-[#293326]/55 border border-white/25 hover:border-white/50 backdrop-blur-xl p-3.5 shadow-[0_16px_38px_rgba(12,16,12,0.32)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                  >
                    <div className="w-20 aspect-[3/4] rounded-lg overflow-hidden border border-white/30 bg-white/10 p-1 mb-2.5">
                      <img
                        src={bnspMedia.url}
                        alt={bnspMedia.alt || 'Sertifikat BNSP'}
                        style={getMediaImgStyle(bnspMedia)}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <span className="font-serif text-base text-[#F8F5EF] leading-tight">
                      {creds?.bnspTitle || 'BNSP'}
                    </span>
                    <span className="text-[10px] font-mono text-[#F2D5DC] mt-0.5">
                      {lang === 'id' ? 'Perbesar ↗' : 'Enlarge ↗'}
                    </span>
                  </button>
                </div>

                {courseCertificates.length > 0 && (
                  <div className="mt-3">
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      aria-expanded={showCertificates}
                      onClick={() => setShowCertificates(true)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#293326]/65 hover:bg-[#873F50]/80 border border-white/25 backdrop-blur-xl text-xs font-semibold text-[#F8F5EF] transition-colors cursor-pointer"
                    >
                      <span>View Other Certificates</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom-center Scroll Navigation to Work Experience */}
            <button
              type="button"
              onClick={() => {
                const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                document.getElementById('sr-exp')?.scrollIntoView({
                  behavior: reduceMotion ? 'auto' : 'smooth',
                });
              }}
              className="sr-about-scroll-btn"
            >
              <span>Explore Work Experience</span>
              <svg
                className="w-3.5 h-3.5 sr-about-scroll-arrow"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 5v14M19 12l-7 7-7-7" />
              </svg>
            </button>
          </div>

          {/* Smooth transition mask blending into #465442 Work Experience */}
          <div ref={blendMask} className="sr-blend-mask" aria-hidden="true" />
        </div>
      </section>

      <OtherCertificatesModal
        isOpen={showCertificates}
        onClose={() => setShowCertificates(false)}
        lang={lang}
        certificates={courseCertificates}
        kicker={creds?.otherCertsKicker}
        onOpenImageViewer={onOpenImageViewer}
      />
    </div>
  );
}

const EASE = 'cubic-bezier(.2,.7,.2,1)';

const SHUTTER_CSS = `
.sr-root{--u:15px;--g:4.5%;position:relative;width:100%;background:transparent;color:#F8F5EF;font-family:var(--font-main,'Manrope',sans-serif);overflow-x:clip}
.sr-root img{max-width:none;display:block;user-select:none}
.sr-loader{position:fixed;inset:0;z-index:60;pointer-events:none}
.sr-loader::before,.sr-loader::after{content:'';position:absolute;left:0;right:0;height:50.5%;background:linear-gradient(90deg,#667761 0%,#465442 50%,#293326 100%);transition:transform .42s cubic-bezier(.55,0,.75,.2)}
.sr-loader::before{top:0}.sr-loader::after{bottom:0}
.sr-root[data-phase=slit] .sr-loader::before{transform:translateY(-101%)}
.sr-root[data-phase=slit] .sr-loader::after{transform:translateY(101%)}
.sr-loader-in{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;transition:opacity .2s linear}
.sr-root[data-phase=fade] .sr-loader-in,.sr-root[data-phase=slit] .sr-loader-in{opacity:0}
.sr-matrix{display:flex;gap:18px}
.sr-digit{display:grid;grid-template-columns:repeat(5,18px);grid-auto-rows:17px;place-items:center}
.sr-dot{width:15px;height:15px;border-radius:50%;background:#6D2E3D;opacity:0;transform:scale(.7);transition:opacity .14s,background-color .14s}
.sr-dot.sr-on{background:#C98291;opacity:1;transform:none}
.sr-loader-label{font-size:13px;letter-spacing:.22em;text-transform:uppercase;color:#F8F5EF}

.sr-nav{position:fixed;top:0;left:0;right:0;z-index:50;display:flex;align-items:center;gap:12px;padding:16px var(--g) 0;pointer-events:none;transition:opacity .4s ${EASE}}
.sr-root:not([data-phase=open]) .sr-nav{opacity:0}
.sr-nav a,.sr-nav button{pointer-events:auto}
.sr-logo{padding:10px 15px;border-radius:999px;background:rgba(135,63,80,.76);border:1px solid rgba(255,255,255,.32);backdrop-filter:blur(16px);color:#F8F5EF;font-weight:700;font-size:11px;letter-spacing:.12em;margin-right:auto;box-shadow:0 10px 26px rgba(18,22,16,.28),inset 0 1px 0 rgba(255,255,255,.45)}
.sr-links{display:flex;gap:4px;padding:5px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.26);backdrop-filter:blur(18px);box-shadow:0 12px 30px rgba(15,18,14,.22),inset 0 1px 0 rgba(255,255,255,.4)}
.sr-links a{padding:7px 14px;border-radius:999px;font-size:12px;font-weight:600;color:#F8F5EF;transition:background .25s ease}
.sr-links a:hover{background:rgba(255,255,255,.22)}
.sr-lang-wrap{display:flex;gap:2px;padding:4px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(16px);box-shadow:inset 0 1px 0 rgba(255,255,255,.4)}
.sr-lang-wrap button{padding:5px 10px;border-radius:999px;font-size:10px;font-weight:700;color:#F8F5EF;cursor:pointer;transition:background .25s ease}
.sr-lang-wrap button.sr-lang-active{background:rgba(135,63,80,.88);color:#F8F5EF;box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}

.sr-reel{position:relative;z-index:1}
.sr-stage{position:sticky;top:0;width:100%;overflow:hidden;background:#465442}
.sr-table{position:absolute;inset:0;transform-origin:50% 50%}
.sr-layer{position:absolute;inset:0;transform-origin:0 0;perspective:1100px}
.sr-felt{position:absolute;left:-3%;top:-3%;width:106%;height:106%;object-fit:cover;filter:brightness(.88) saturate(.76) sepia(.12)}
.sr-drop,.sr-prop{position:absolute;opacity:0;transform:translate(-50%,-50%) rotateX(24deg) rotate(var(--r));transform-style:preserve-3d}
.sr-root[data-phase=open] .sr-drop,.sr-root[data-phase=open] .sr-prop{animation:sr-drop .7s ${EASE} both;animation-delay:calc(var(--i) * 45ms + 50ms)}
@keyframes sr-drop{from{opacity:0;transform:translate(-50%,-50%) translateY(-45%) rotateX(24deg) rotate(calc(var(--r) - 10deg)) scale(1.4)}to{opacity:1;transform:translate(-50%,-50%) rotateX(24deg) rotate(var(--r))}}
.sr-target-slot{position:absolute;opacity:0;transform:translate3d(-50%,-50%,0);perspective:2400px}
.sr-root[data-phase=open] .sr-target-slot{opacity:1}
.sr-target{position:relative;width:100%;height:100%;transform-style:preserve-3d}
.sr-root[data-phase=open] .sr-target{animation:sr-target-enter .7s ${EASE} backwards;animation-delay:230ms}
@keyframes sr-target-enter{from{opacity:0;transform:translateY(-45%) rotateX(24deg) rotate(-10deg) scale(1.4)}to{opacity:1;transform:none}}
.sr-target-frame{position:absolute;inset:-6% -6% -18% -6%;background:#F8F5EF;border:1px solid #E2DBD0;box-shadow:9px 14px 16px rgba(24,30,8,.38);pointer-events:none}
.sr-target-img{position:relative;z-index:1;width:100%;height:100%;object-fit:cover;object-position:50% 24%;background:#465442}
.sr-prop img{width:100%;height:auto;filter:drop-shadow(10px 16px 14px rgba(25,30,8,.45))}
.sr-print-in{background:#F8F5EF;padding:6% 6% 18%;box-shadow:9px 14px 16px rgba(24,30,8,.38);border:1px solid #E2DBD0}
.sr-print-in img{width:100%;aspect-ratio:1/1;object-fit:cover}

.sr-hero-copy{position:absolute;left:var(--g);bottom:7%;z-index:3;pointer-events:none;max-width:48%}
.sr-headline{font-size:clamp(42px,calc(var(--u) * 5.6),88px);line-height:.98;color:#F8F5EF;text-shadow:0 8px 24px rgba(18,22,4,.45);display:flex;flex-direction:column}
.sr-role-line{margin-top:12px;font-size:clamp(12px,1.05vw,15px);font-weight:600;letter-spacing:.08em;color:#F2D5DC;text-shadow:0 4px 14px rgba(18,22,4,.55)}
.sr-card-wrap{position:absolute;right:var(--g);bottom:7%;z-index:4;width:min(410px,36%)}
.sr-card{position:relative;overflow:hidden;padding:24px;background:rgba(41,51,38,.58);backdrop-filter:blur(22px);border:1px solid rgba(255,255,255,.28);border-radius:22px;color:#F8F5EF;font-size:14px;line-height:1.62;box-shadow:0 24px 55px -12px rgba(10,14,10,.45),inset 0 1px 0 rgba(255,255,255,.45)}
.sr-card::after{content:'';position:absolute;inset:0;width:55%;transform:translateX(-140%) skewX(-16deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.18),transparent);pointer-events:none;transition:transform 1.1s ${EASE}}
.sr-card:hover::after{transform:translateX(240%) skewX(-16deg)}
.sr-card-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.sr-btn{display:inline-flex;align-items:center;justify-content:center;padding:9px 16px;border-radius:999px;background:rgba(135,63,80,.86);border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(10px);color:#F8F5EF;font-weight:600;font-size:11px;transition:background .2s,transform .2s;box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
.sr-btn:hover{background:#873F50;transform:translateY(-1px)}
.sr-btn-outline{background:rgba(255,255,255,.14);color:#F8F5EF;border:1px solid rgba(255,255,255,.3)}
.sr-btn-outline:hover{background:rgba(255,255,255,.24);color:#F8F5EF}
.sr-card-socials{display:flex;gap:12px;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,.18);font-size:11px;font-weight:600;color:#F8F5EF}

.sr-hero-scroll-btn{position:absolute;bottom:7%;left:50%;transform:translate3d(-50%,0,0);z-index:5;display:inline-flex;align-items:center;gap:8px;padding:9px 18px;border-radius:999px;background:rgba(41,51,38,.66);border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(14px);color:#F8F5EF;font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;cursor:pointer;transition:background .25s ease,border-color .25s ease}
.sr-hero-scroll-btn:hover{background:rgba(135,63,80,.78);border-color:rgba(242,213,220,.55)}
.sr-root:not([data-phase=open]) .sr-hero-scroll-btn{opacity:0;pointer-events:none}

.sr-portrait-bg-layer{position:absolute;inset:0;z-index:10;opacity:0;pointer-events:none;overflow:hidden;-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 62%,rgba(0,0,0,.45) 84%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0%,#000 62%,rgba(0,0,0,.45) 84%,transparent 100%)}
.sr-portrait-bg-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 24%}

.sr-about-desktop{position:absolute;inset:0;z-index:18;opacity:0;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:74px var(--g) 22px}
.sr-about-grid{width:100%;max-width:1320px;display:grid;grid-template-columns:minmax(260px,360px) minmax(220px,1fr) minmax(260px,360px);align-items:center;gap:clamp(20px,3vw,44px)}
.sr-about-left{position:relative;z-index:1;padding:24px;border-radius:24px;background:rgba(41,51,38,.54);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(20px);box-shadow:0 22px 50px rgba(12,16,12,.32),inset 0 1px 0 rgba(255,255,255,.4)}
.sr-about-center-spacer{min-height:1px}
.sr-about-right{position:relative;z-index:1}
.sr-about-scroll-btn{position:relative;z-index:25;display:inline-flex;align-items:center;gap:8px;padding:9px 18px;border-radius:999px;background:rgba(41,51,38,.72);border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(14px);color:#F8F5EF;font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;transition:background .25s ease,border-color .25s ease}
.sr-about-scroll-btn:hover{background:rgba(135,63,80,.78);border-color:rgba(242,213,220,.55)}
.sr-about-scroll-arrow{animation:sr-arrow-bob 2.2s ease-in-out infinite}
@keyframes sr-arrow-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}
@media (prefers-reduced-motion:reduce){.sr-about-scroll-arrow{animation:none}}

.sr-blend-mask{position:absolute;inset:0;z-index:30;background:transparent;opacity:0;pointer-events:none}

@media (max-width: 1023px) {
  .sr-about-desktop{display:none}
}

@media (max-width: 767px) {
  .sr-links{display:none}
  .sr-hero-copy{left:var(--g);right:var(--g);bottom:auto;top:14%;max-width:100%}
  .sr-card-wrap{left:var(--g);right:var(--g);bottom:62px;width:auto}
  .sr-hero-scroll-btn{bottom:14px}
}
`;
