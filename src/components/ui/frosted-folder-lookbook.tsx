"use client";

import * as React from "react";

export type FolderSheet = {
  image: string;
  alt?: string;
  code?: string;
  title: string;
  detail?: string;
  orgId?: string;
};

export type FrostedFolderLookbookProps = {
  title?: string;
  subtitle?: string;
  line?: string;
  footer?: string;
  wordmark?: string;
  sheets?: FolderSheet[];
  openLabel?: string;
  closeLabel?: string;
  tint?: string;
  paper?: string;
  background?: string;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSheetSelect?: (sheet: FolderSheet, index: number) => void;
  activeOrgId?: string | null;
  height?: string;
  className?: string;
};

const ASPECT = 0.75;
const SPINE = 0.07;
const HINT_H = 32;
const PRINT_RATIO = 0.92;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

const PAPER = [
  { dx: 0.05, dy: -0.04, w: 0.9, h: 0.955, r: -1.6 },
  { dx: 0.062, dy: 0.004, w: 0.94, h: 0.93, r: 1.1 },
  { dx: 0.055, dy: 0.036, w: 0.86, h: 0.96, r: -0.5 },
];

const STACK = [
  { dx: -0.02, r: -2.2 },
  { dx: 0.025, r: 1.4 },
  { dx: -0.01, r: -0.8 },
  { dx: 0.015, r: 0.6 },
];

// Curated organic scatter coordinates (normalized [-0.5..0.5] of usable stage)
// Combines large focal-point photographs with smaller supporting prints
const SCATTER_SLOTS = [
  { x: -0.34, y: -0.26, r: -10.5, s: 1.24, z: 8 },
  { x: 0.04, y: -0.30, r: 5.8, s: 0.88, z: 4 },
  { x: 0.36, y: -0.22, r: -5.4, s: 1.20, z: 7 },
  { x: -0.24, y: 0.04, r: 7.6, s: 0.92, z: 5 },
  { x: 0.08, y: -0.02, r: -3.8, s: 1.28, z: 10 },
  { x: 0.37, y: 0.08, r: 9.4, s: 0.84, z: 3 },
  { x: -0.35, y: 0.27, r: -8.2, s: 1.14, z: 9 },
  { x: -0.03, y: 0.28, r: 4.8, s: 0.86, z: 5 },
  { x: 0.30, y: 0.29, r: -9.0, s: 1.16, z: 7 },
  { x: -0.14, y: -0.15, r: 11.2, s: 0.80, z: 3 },
  { x: 0.22, y: -0.13, r: -6.8, s: 0.94, z: 6 },
  { x: 0.15, y: 0.18, r: 7.2, s: 0.82, z: 4 },
];

function layoutFor(W: number, H: number, n: number) {
  const compact = W < 640;
  const g = compact ? 10 : W < 1024 ? 18 : 24;
  const vp = compact ? 14 : 20;
  const cy = (H - vp - HINT_H) / 2;
  const areaH = cy * 2 - vp * 2;
  const fh = Math.max(
    160,
    Math.round(
      compact
        ? Math.min(areaH / 1.12, (W - g * 2) / 1.05 / ASPECT)
        : Math.min(areaH / 1.18, H * 0.72, (W * 0.56) / ASPECT)
    )
  );
  const fw = Math.round(fh * ASPECT);
  const closed = { x: W / 2 - fw / 2, y: cy - fh / 2 };

  const pw = Math.round(
    compact
      ? Math.min(180, Math.max(120, (W - g * 2) * 0.48))
      : Math.min(252, Math.max(165, W * 0.34))
  );
  const ph = Math.round(pw * PRINT_RATIO);

  const usableW = Math.max(140, W - g * 2 - pw * 0.72);
  const usableH = Math.max(160, H - vp * 2 - HINT_H - ph * 0.72);

  const cards = [];
  for (let i = 0; i < n; i++) {
    const slot = SCATTER_SLOTS[i % SCATTER_SLOTS.length];
    const jitter = i >= SCATTER_SLOTS.length ? (i % 2 === 0 ? 18 : -18) : 0;
    cards.push({
      x: W / 2 + slot.x * usableW + jitter,
      y: cy + slot.y * usableH + (jitter ? -jitter * 0.5 : 0),
      r: compact ? slot.r * 0.72 : slot.r,
      s: compact ? Math.min(1.02, slot.s * 0.92) : slot.s,
      z: slot.z,
    });
  }

  const bcW = fw * (compact ? 0.24 : 0.27);
  const jaw = {
    x: closed.x + fw - (bcW * 8) / 120,
    y: closed.y + fh * 0.415,
  };
  const hintTop = H - vp - HINT_H;
  const rest = compact
    ? { x: W / 2 + fw * 0.3, y: closed.y + fh + (hintTop - closed.y - fh) * 0.52, r: -16 }
    : { x: jaw.x + fw * 0.43 + bcW * 0.92, y: closed.y + fh * 0.97, r: 18 };
  const via = compact
    ? { x: jaw.x + bcW * 0.55, y: jaw.y + (rest.y - jaw.y) * 0.35 }
    : { x: jaw.x + (rest.x - jaw.x) * 0.85, y: jaw.y };

  return { W, H, compact, g, vp, cy, fw, fh, closed, pw, ph, cards, n, bcW, jaw, rest, via };
}

type Layout = ReturnType<typeof layoutFor>;
type MotionState = {
  cover: number;
  vc: number;
  clip: number;
  vk: number;
  prints: number[];
  vp: number[];
};

function restState(n: number, open: boolean): MotionState {
  const v = open ? 1 : 0;
  return {
    cover: v,
    vc: 0,
    clip: v,
    vk: 0,
    prints: Array.from({ length: n }, () => v),
    vp: Array.from({ length: n }, () => 0),
  };
}

function step(S: MotionState, open: boolean, ms: number) {
  const n = S.prints.length;
  let left = Math.min(ms, 100) / 1000;
  while (left > 1e-6) {
    const dt = Math.min(left, 0.008);
    left -= dt;
    const clipTo = open || S.cover > 0.02 ? 1 : 0;
    S.vk += ((clipTo - S.clip) * 110 - S.vk * 19) * dt;
    S.clip += S.vk * dt;

    let home = true;
    for (let i = 0; i < n; i++) if (S.prints[i] > 0.06) home = false;
    const coverTo = open
      ? S.clip > 0.4 || S.cover > 0.001
        ? 1.07
        : -0.07
      : home
        ? -0.07
        : 1.07;
    S.vc += ((coverTo - S.cover) * 22 - S.vc * 5.4) * dt;
    S.cover += S.vc * dt;
    if (S.cover > 1) {
      S.cover = 1;
      S.vc = S.vc > 0.3 ? -S.vc * 0.3 : 0;
    } else if (S.cover < 0) {
      S.cover = 0;
      S.vc = S.vc < -0.3 ? -S.vc * 0.24 : 0;
    }

    for (let i = 0; i < n; i++) {
      const p = S.prints[i];
      const to = open
        ? (S.cover > 0.56 && (i === n - 1 || S.prints[i + 1] > 0.2)) || p > 0.02
          ? 1
          : 0
        : i === 0 || S.prints[i - 1] < 0.8 || p < 0.98
          ? 0
          : 1;
      S.vp[i] += ((to - p) * 90 - S.vp[i] * 15.5) * dt;
      S.prints[i] = p + S.vp[i] * dt;
    }
  }
  const goal = open ? 1 : 0;
  let still =
    Math.abs(S.clip - goal) < 0.002 &&
    Math.abs(S.vk) < 0.02 &&
    S.cover === goal &&
    S.vc === 0;
  for (let i = 0; i < n; i++) {
    if (Math.abs(S.prints[i] - goal) > 0.002 || Math.abs(S.vp[i]) > 0.02) still = false;
  }
  if (still) {
    S.clip = goal;
    S.vk = 0;
    for (let i = 0; i < n; i++) {
      S.prints[i] = goal;
      S.vp[i] = 0;
    }
  }
  return still;
}

function pose(L: Layout, S: MotionState, lift: number) {
  const angle = clamp01(S.cover) * 180;
  const bx = L.W / 2 - L.fw / 2;
  const by = L.closed.y;
  const prints = [];
  for (let i = 0; i < L.n; i++) {
    const k = STACK[i % 4];
    const p = S.prints[i];
    const pc = clamp01(p);
    const hx = bx + L.fw * (0.5 + k.dx);
    const hy =
      by +
      L.fh * (0.04 + (i % 4) * 0.012) +
      L.ph / 2 -
      lift * (1 - clamp01(S.cover * 6)) * (0.06 + 0.01 * (i % 4)) * L.fh;
    const c = L.cards[i];
    const swing = Math.max(-5, Math.min(5, S.vp[i] * 1.5)) * (c.x < hx ? 1 : -1);
    prints.push({
      x: hx + (c.x - hx) * p,
      y: hy + (c.y - hy) * p,
      r: k.r + (c.r - k.r) * p + swing * Math.sin(pc * Math.PI),
      s: 0.72 + (c.s - 0.72) * pc,
      z: c.z,
      p,
    });
  }
  const u = Math.max(0, Math.min(1.02, S.clip));
  const jx = (1 - u) * (1 - u) * L.jaw.x + 2 * (1 - u) * u * L.via.x + u * u * L.rest.x;
  const jy = (1 - u) * (1 - u) * L.jaw.y + 2 * (1 - u) * u * L.via.y + u * u * L.rest.y;
  return {
    bx,
    by,
    angle,
    front: angle < 90,
    flash: Math.sin((angle * Math.PI) / 180) * 0.22,
    clip: { x: jx, y: jy, r: L.rest.r * u },
    prints,
  };
}

const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>\")";

const CSS =
  ".ffl-root{position:relative;overflow:visible;width:100%;background:transparent;color:#F8F5EF;font-family:var(--font-main,'Manrope',sans-serif);-webkit-font-smoothing:antialiased;isolation:isolate}" +
  ".ffl-glow{position:absolute;inset:0;pointer-events:none;background:radial-gradient(60% 52% at 50% 48%,rgba(41,51,38,0.42),transparent 72%)}" +
  ".ffl-rig{position:absolute;inset:0;perspective:1900px}" +
  ".ffl-shell{position:absolute;left:0;top:0;perspective:2600px;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
  ".ffl-back{position:absolute;inset:0;z-index:1;border-radius:3px 12px 12px 3px;background:linear-gradient(180deg,#2d382a 0%,#232b20 55%,#1b2219 100%);box-shadow:inset 0 0 0 1px rgba(242,213,220,.22),0 36px 70px -26px rgba(10,14,10,.7)}" +
  ".ffl-tab{position:absolute;z-index:1;left:100%;top:52%;width:3.8%;height:25%;margin-left:-1px;border-radius:0 7px 7px 0;background:linear-gradient(180deg,#394735,#263023);box-shadow:inset -1px 0 0 rgba(242,213,220,.28)}" +
  ".ffl-paper{position:absolute;z-index:1;border-radius:2px;background:linear-gradient(180deg,#F8F5EF,#ECE5D9);box-shadow:0 0 0 1px rgba(36,32,30,.12),0 6px 16px -8px rgba(0,0,0,.42)}" +
  ".ffl-ruled:after{content:'';position:absolute;inset:9% 11% 12%;background:repeating-linear-gradient(180deg,transparent 0 3.2%,rgba(70,84,66,.12) 3.2% 3.5%)}" +
  ".ffl-sheet{position:absolute;left:0;top:0;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:z-index 0s}" +
  ".ffl-print-img{display:block;max-width:100%;max-height:100%;width:auto;height:auto;border-radius:6px;border:1px solid rgba(242,213,220,.34);box-shadow:0 16px 34px -10px rgba(10,14,10,.62);transition:transform .38s cubic-bezier(.2,.8,.2,1),box-shadow .38s,border-color .25s}" +
  ".ffl-sheet-active .ffl-print-img{border-color:rgba(242,213,220,.88);box-shadow:0 0 0 2px rgba(135,63,80,.75),0 22px 42px -12px rgba(10,14,10,.72)}" +
  ".ffl-open .ffl-sheet:hover{z-index:25 !important}" +
  ".ffl-open .ffl-sheet:hover .ffl-print-img{transform:translateY(-6px) scale(1.04);box-shadow:0 24px 44px -12px rgba(10,14,10,.72);border-color:rgba(242,213,220,.7)}" +
  ".ffl-cover{position:absolute;z-index:3;top:0;bottom:0;right:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:2px 12px 12px 2px;background:linear-gradient(155deg,rgba(56,69,52,.94) 0%,rgba(37,47,34,.97) 58%,rgba(74,28,40,.9) 100%);-webkit-backdrop-filter:blur(14px) saturate(1.15);backdrop-filter:blur(14px) saturate(1.15);box-shadow:inset 0 0 0 1px rgba(242,213,220,.34),inset 0 1px 0 rgba(255,255,255,.42),0 22px 48px -18px rgba(10,14,10,.65)}" +
  ".ffl-cover:before{content:'';position:absolute;inset:0;border-radius:inherit;background-image:" +
  NOISE +
  ";opacity:.12;mix-blend-mode:overlay;pointer-events:none}" +
  ".ffl-cover-frame{position:absolute;inset:7% 7% 7% 10%;border:1px solid rgba(242,213,220,.2);border-radius:2px 8px 8px 2px;pointer-events:none}" +
  ".ffl-sheen{position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(100deg,transparent 22%,rgba(255,255,255,var(--ffl-fl)) 50%,transparent 78%),radial-gradient(60% 46% at var(--ffl-lx) var(--ffl-ly),rgba(255,255,255,.18),rgba(255,255,255,.04) 46%,transparent 70%)}" +
  ".ffl-face{position:absolute;inset:0}" +
  ".ffl-head{position:absolute;left:15%;top:28%;right:12%;display:grid;row-gap:10px;color:rgba(248,245,239,.92)}" +
  ".ffl-kicker{margin:0;text-transform:uppercase;font-size:var(--ffl-s);letter-spacing:.26em;color:rgba(242,213,220,.85)}" +
  ".ffl-title{margin:0;font-size:var(--ffl-t);font-weight:400;line-height:1.08;letter-spacing:.04em;color:#F8F5EF;font-family:var(--font-serif,'Newsreader',serif)}" +
  ".ffl-sub{margin:0;font-size:var(--ffl-s);letter-spacing:.16em;text-transform:uppercase;line-height:1.45;color:rgba(248,245,239,.78)}" +
  ".ffl-foot{position:absolute;left:15%;right:12%;bottom:10%;display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid rgba(242,213,220,.18);padding-top:10px}" +
  ".ffl-foot p{margin:0;flex:none;text-transform:uppercase;font-size:var(--ffl-s);letter-spacing:.22em;line-height:1;color:rgba(242,213,220,.85)}" +
  ".ffl-spine{position:absolute;z-index:4;left:0;top:0;bottom:0;border-radius:3px 0 0 3px;pointer-events:none;background:linear-gradient(90deg,rgba(74,28,40,.92),rgba(135,63,80,.72) 45%,rgba(41,51,38,.85));box-shadow:inset 1px 0 0 rgba(242,213,220,.38)}" +
  ".ffl-pclip{position:absolute;left:5.6%;overflow:visible;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.4))}" +
  ".ffl-bclip{position:absolute;z-index:9;left:0;top:0;overflow:visible;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(0,0,0,.45))}" +
  ".ffl-hint{position:absolute;left:0;right:0;margin:0 auto;width:max-content;display:flex;align-items:center;gap:.8em;padding:0 16px;border:1px solid rgba(255,255,255,.28);background:rgba(41,51,38,.55);backdrop-filter:blur(12px);cursor:pointer;color:#F8F5EF;font:inherit;font-size:10px;line-height:1;letter-spacing:.24em;text-transform:uppercase;border-radius:999px;transition:background .25s,color .25s}" +
  ".ffl-hint:hover{background:rgba(135,63,80,.55)}" +
  ".ffl-hint i{display:block;width:6px;height:6px;border-radius:50%;background:#F2D5DC;box-shadow:0 0 8px #F2D5DC}" +
  "@media (prefers-reduced-motion:reduce){.ffl-print-img,.ffl-hint{transition:none}.ffl-open .ffl-sheet:hover .ffl-print-img{transform:none}}";

export function FrostedFolderLookbook({
  title = "MY ORGANIZATIONAL JOURNEY",
  subtitle = "Leadership · Collaboration · Community",
  line = "Polinema · 2022–2025",
  footer = "Click to open",
  sheets = [],
  openLabel = "Open Archive Folder",
  closeLabel = "Close Archive Folder",
  tint = "#873F50",
  paper = "#F8F5EF",
  defaultOpen = false,
  onOpenChange,
  onSheetSelect,
  activeOrgId,
  height = "600px",
  className,
}: FrostedFolderLookbookProps) {
  const [isCompactViewport, setIsCompactViewport] = React.useState(false);

  React.useEffect(() => {
    const check = () => setIsCompactViewport(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const list = React.useMemo(
    () => sheets.slice(0, isCompactViewport ? 8 : 12),
    [sheets, isCompactViewport]
  );
  const n = list.length;
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const [open, setOpen] = React.useState(defaultOpen);
  const [L, setL] = React.useState<Layout | null>(null);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const shellRef = React.useRef<HTMLDivElement | null>(null);
  const coverRef = React.useRef<HTMLDivElement | null>(null);
  const faceRef = React.useRef<HTMLDivElement | null>(null);
  const bclipRef = React.useRef<SVGSVGElement | null>(null);
  const sheetRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const gradRef = React.useRef<SVGLinearGradientElement | null>(null);

  const m = React.useRef({
    L: null as Layout | null,
    S: restState(n, defaultOpen),
    open: defaultOpen,
    raf: 0,
    last: 0,
    reduced: false,
    mx: 0,
    my: 0,
    tx: 0,
    ty: 0,
    vx: 0,
    vy: 0,
    hover: 0,
    lift: 0,
    vl: 0,
  });

  const paint = React.useCallback(() => {
    const s = m.current;
    const lay = s.L;
    const shell = shellRef.current;
    const cover = coverRef.current;
    if (!lay || !shell || !cover) return;
    const P = pose(lay, s.S, s.lift);
    const amp = 10 - 7.5 * (P.angle / 180);
    shell.style.transformOrigin =
      (lay.W / 2 - P.bx).toFixed(1) + "px " + (lay.cy - P.by).toFixed(1) + "px";
    shell.style.transform =
      "translate3d(" +
      P.bx.toFixed(2) +
      "px," +
      P.by.toFixed(2) +
      "px,0) rotateX(" +
      (-s.ty * amp).toFixed(3) +
      "deg) rotateY(" +
      (s.tx * amp).toFixed(3) +
      "deg)";
    shell.style.setProperty("--ffl-lx", (50 + s.tx * 40).toFixed(1) + "%");
    shell.style.setProperty("--ffl-ly", (38 + s.ty * 34).toFixed(1) + "%");
    shell.style.setProperty("--ffl-fl", P.flash.toFixed(3));
    cover.style.transform = "rotateY(" + (-P.angle).toFixed(2) + "deg)";
    cover.style.zIndex = P.front ? "3" : "0";
    cover.style.opacity = P.front
      ? "1"
      : Math.max(0, 1 - (P.angle - 88) / 28).toFixed(3);
    if (faceRef.current) faceRef.current.style.opacity = P.front ? "1" : "0";
    for (let i = 0; i < P.prints.length; i++) {
      const el = sheetRefs.current[i];
      if (!el) continue;
      const q = P.prints[i];
      const deep =
        (1 - Math.max(0, Math.min(1, q.p))) * lay.fw * 0.007 * (1 + (i % 4) * 0.2);
      el.style.zIndex = String(q.p > 0.15 ? 4 + q.z : 2);
      el.style.transform =
        "translate3d(" +
        (q.x - P.bx - lay.pw / 2).toFixed(2) +
        "px," +
        (q.y - P.by - lay.ph / 2).toFixed(2) +
        "px," +
        deep.toFixed(2) +
        "px) rotate(" +
        q.r.toFixed(2) +
        "deg) scale(" +
        q.s.toFixed(3) +
        ")";
      el.style.opacity = q.p < 0.02 && !s.open ? "0" : "1";
    }
    const bc = bclipRef.current;
    if (bc) {
      bc.style.transform =
        "translate3d(" +
        (P.clip.x - P.bx).toFixed(2) +
        "px," +
        (P.clip.y - P.by).toFixed(2) +
        "px,1px) rotate(" +
        P.clip.r.toFixed(2) +
        "deg)";
    }
    if (gradRef.current) {
      gradRef.current.setAttribute(
        "gradientTransform",
        "rotate(" + (18 + s.tx * 22).toFixed(1) + " .5 .5)"
      );
    }
  }, []);

  const kick = React.useCallback(() => {
    if (m.current.raf) return;
    m.current.last = performance.now();
    const tick = (now: number) => {
      const s = m.current;
      const dt = Math.min(50, now - s.last);
      s.last = now;
      const settled = step(s.S, s.open, dt);
      const t = Math.min(dt / 1000, 0.032);
      s.vx += ((s.mx - s.tx) * 180 - s.vx * 18) * t;
      s.tx += s.vx * t;
      s.vy += ((s.my - s.ty) * 180 - s.vy * 18) * t;
      s.ty += s.vy * t;
      s.vl += ((s.hover - s.lift) * 180 - s.vl * 18) * t;
      s.lift += s.vl * t;
      paint();
      const pointerSettled =
        Math.abs(s.mx - s.tx) < 0.002 &&
        Math.abs(s.my - s.ty) < 0.002 &&
        Math.abs(s.vx) < 0.01 &&
        Math.abs(s.vy) < 0.01 &&
        Math.abs(s.hover - s.lift) < 0.002 &&
        Math.abs(s.vl) < 0.01;
      if (settled && pointerSettled) {
        s.raf = 0;
        return;
      }
      s.raf = requestAnimationFrame(tick);
    };
    m.current.raf = requestAnimationFrame(tick);
  }, [paint]);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    m.current.reduced = mq.matches;
    const onMq = (e: MediaQueryListEvent) => {
      m.current.reduced = e.matches;
    };
    mq.addEventListener("change", onMq);

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const lay = layoutFor(rect.width, rect.height, n);
      m.current.L = lay;
      setL(lay);
      paint();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", onMq);
      if (m.current.raf) {
        cancelAnimationFrame(m.current.raf);
        m.current.raf = 0;
      }
    };
  }, [n, paint]);

  React.useEffect(() => {
    m.current.S = restState(n, m.current.open);
    paint();
  }, [n, paint]);

  const toggle = React.useCallback(
    (next?: boolean) => {
      const target = typeof next === "boolean" ? next : !m.current.open;
      m.current.open = target;
      setOpen(target);
      onOpenChange?.(target);
      if (m.current.reduced) {
        m.current.S = restState(n, target);
        paint();
        return;
      }
      kick();
    },
    [n, onOpenChange, paint, kick]
  );

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (m.current.reduced || !rootRef.current) return;
    const r = rootRef.current.getBoundingClientRect();
    m.current.mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    m.current.my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    kick();
  };

  const onPointerLeave = () => {
    m.current.mx = 0;
    m.current.my = 0;
    m.current.hover = 0;
    kick();
  };

  const onShellPointerEnter = () => {
    if (!m.current.open && !m.current.reduced) {
      m.current.hover = 1;
      kick();
    }
  };

  const onShellPointerLeave = () => {
    if (m.current.hover !== 0) {
      m.current.hover = 0;
      kick();
    }
  };

  const fw = L ? L.fw : 240;
  const fh = L ? L.fh : 320;
  const pw = L ? L.pw : 150;

  const vars = {
    "--ffl-tint": tint,
    "--ffl-paper": paper,
    "--ffl-t": (L ? Math.max(18, Math.min(27, fw * 0.088)) : 22).toFixed(2) + "px",
    "--ffl-s": (L ? Math.max(8, Math.min(10.5, fw * 0.03)) : 9).toFixed(2) + "px",
    "--ffl-lx": "50%",
    "--ffl-ly": "38%",
    "--ffl-fl": "0",
  } as React.CSSProperties;

  const pcH = fh * 0.17;
  const bcW = L ? L.bcW : 0;

  return (
    <div
      ref={rootRef}
      className={"ffl-root" + (open ? " ffl-open" : "") + (className ? " " + className : "")}
      style={{ ...vars, height, minHeight: height }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="ffl-glow" aria-hidden="true" />
      <div className="ffl-rig" style={{ visibility: L ? "visible" : "hidden" }}>
        <div
          ref={shellRef}
          className="ffl-shell"
          style={{ width: fw, height: fh }}
          onClick={() => toggle()}
          onPointerEnter={onShellPointerEnter}
          onPointerLeave={onShellPointerLeave}
        >
          <div className="ffl-back" aria-hidden="true" />
          {L && !L.compact ? <div className="ffl-tab" aria-hidden="true" /> : null}
          {PAPER.map((k, i) => (
            <div
              key={i}
              className={"ffl-paper" + (i === PAPER.length - 1 ? " ffl-ruled" : "")}
              aria-hidden="true"
              style={{
                left: ((0.5 + k.dx - k.w / 2) * 100).toFixed(2) + "%",
                top: ((0.5 + k.dy - k.h / 2) * 100).toFixed(2) + "%",
                width: (k.w * 100).toFixed(2) + "%",
                height: (k.h * 100).toFixed(2) + "%",
                transform: "rotate(" + k.r + "deg)",
              }}
            />
          ))}
          {list.map((sh, i) => {
            const isActive = activeOrgId && sh.orgId === activeOrgId;
            return (
              <div
                key={`${sh.image}-${i}`}
                ref={(el) => {
                  sheetRefs.current[i] = el;
                }}
                className={"ffl-sheet" + (isActive ? " ffl-sheet-active" : "")}
                style={{ width: pw, height: L ? L.ph : 0 }}
                role="button"
                tabIndex={open ? 0 : -1}
                aria-label={(sh.code ? sh.code + ": " : "") + sh.title}
                aria-hidden={!open}
                onClick={(e) => {
                  if (open) {
                    e.stopPropagation();
                    onSheetSelect?.(sh, i);
                  }
                }}
                onKeyDown={(e) => {
                  if (open && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    e.stopPropagation();
                    onSheetSelect?.(sh, i);
                  }
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sh.image}
                  alt={sh.alt || sh.title}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="ffl-print-img"
                />
              </div>
            );
          })}
          <div
            ref={coverRef}
            className="ffl-cover"
            style={{
              left: SPINE * 100 + "%",
              transformOrigin: "left center",
              transformStyle: "preserve-3d",
            }}
          >
            <div className="ffl-sheen" aria-hidden="true" />
            <div className="ffl-cover-frame" aria-hidden="true" />
            <div ref={faceRef} className="ffl-face">
              <div className="ffl-head">
                <p className="ffl-kicker">Archive · Memory Book</p>
                <h3 className="ffl-title">{title}</h3>
                {subtitle ? <p className="ffl-sub">{subtitle}</p> : null}
              </div>
              <div className="ffl-foot">
                <p>{line}</p>
                <p>{footer}</p>
              </div>
              <svg
                className="ffl-pclip"
                viewBox="0 0 24 94"
                width={pcH * (24 / 94)}
                height={pcH}
                style={{ top: -pcH * 0.13 }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    ref={gradRef}
                    id={uid + "p"}
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                    gradientTransform="rotate(18 .5 .5)"
                  >
                    <stop offset="0" stopColor="#b5c2b0" />
                    <stop offset=".3" stopColor="#ffffff" />
                    <stop offset=".5" stopColor="#8fa089" />
                    <stop offset=".72" stopColor="#f8f5ef" />
                    <stop offset="1" stopColor="#7c8d77" />
                  </linearGradient>
                </defs>
                <path
                  d="M9 26V72a4.5 4.5 0 0 0 9 0V12a8 8 0 0 0-16 0V80a10 10 0 0 0 20 0V30"
                  fill="none"
                  stroke={"url(#" + uid + "p)"}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
          <div className="ffl-spine" style={{ width: SPINE * 100 + "%" }} aria-hidden="true" />
          <svg
            ref={bclipRef}
            className="ffl-bclip"
            viewBox="0 0 120 76"
            width={bcW}
            height={bcW * (76 / 120)}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={uid + "b"} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#3c4838" />
                <stop offset="1" stopColor="#1e251c" />
              </linearGradient>
            </defs>
            <path
              d="M8 22H112L106 58C105 62 101 65 96 65H24C19 65 15 62 14 58L8 22Z"
              fill={"url(#" + uid + "b)"}
              stroke="rgba(242,213,220,0.28)"
              strokeWidth="1.5"
            />
            <path
              d="M28 22C28 10 42 5 60 5C78 5 92 10 92 22"
              fill="none"
              stroke="#b5c2b0"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <button
          type="button"
          className="ffl-hint"
          style={{
            height: HINT_H,
            bottom: L ? L.vp : 20,
          }}
          onClick={() => toggle()}
        >
          <i aria-hidden="true" />
          <span>{open ? closeLabel : openLabel}</span>
        </button>
      </div>
    </div>
  );
}

export default FrostedFolderLookbook;
