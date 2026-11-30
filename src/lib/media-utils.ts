import type { CSSProperties } from 'react';
import type { PortfolioData } from './portfolio-store';

export type MediaFit = 'cover' | 'contain';

export interface MediaSlot {
  url: string;
  alt?: string;
  fit?: MediaFit;
  focalX?: number;
  focalY?: number;
  zoom?: number;
}

export type MediaInput = string | MediaSlot | null | undefined;

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/**
 * Normalizes a legacy string URL or a MediaSlot object into a complete, non-destructive MediaSlot.
 */
export function resolveMediaSlot(input: MediaInput, fallback?: Partial<MediaSlot>): MediaSlot {
  const defaultFit: MediaFit = fallback?.fit === 'contain' ? 'contain' : 'cover';
  const defaultFocalX = clampNumber(fallback?.focalX, 0, 100, 50);
  const defaultFocalY = clampNumber(fallback?.focalY, 0, 100, 50);
  const defaultZoom = clampNumber(fallback?.zoom, 1, 2.5, 1);

  if (!input) {
    return {
      url: fallback?.url || '',
      alt: fallback?.alt || '',
      fit: defaultFit,
      focalX: defaultFocalX,
      focalY: defaultFocalY,
      zoom: defaultZoom,
    };
  }

  if (typeof input === 'string') {
    return {
      url: input.trim() || fallback?.url || '',
      alt: fallback?.alt || '',
      fit: defaultFit,
      focalX: defaultFocalX,
      focalY: defaultFocalY,
      zoom: defaultZoom,
    };
  }

  return {
    url: typeof input.url === 'string' && input.url.trim() ? input.url.trim() : fallback?.url || '',
    alt: typeof input.alt === 'string' ? input.alt : fallback?.alt || '',
    fit: input.fit === 'contain' || input.fit === 'cover' ? input.fit : defaultFit,
    focalX: clampNumber(input.focalX, 0, 100, defaultFocalX),
    focalY: clampNumber(input.focalY, 0, 100, defaultFocalY),
    zoom: clampNumber(input.zoom, 1, 2.5, defaultZoom),
  };
}

/**
 * Extracts only the URL string from a legacy string or MediaSlot.
 */
export function resolveMediaUrl(input: MediaInput, fallbackUrl = ''): string {
  return resolveMediaSlot(input, { url: fallbackUrl }).url;
}

/**
 * Produces non-destructive CSS properties for <img> inside fixed aspect-ratio frames.
 */
export function getMediaImgStyle(slot: MediaSlot): CSSProperties {
  const focalX = clampNumber(slot.focalX, 0, 100, 50);
  const focalY = clampNumber(slot.focalY, 0, 100, 50);
  const zoom = clampNumber(slot.zoom, 1, 2.5, 1);
  const fit: MediaFit = slot.fit === 'contain' ? 'contain' : 'cover';

  return {
    objectFit: fit,
    objectPosition: `${focalX}% ${focalY}%`,
    ...(zoom > 1.001
      ? {
          transform: `scale(${zoom})`,
          transformOrigin: `${focalX}% ${focalY}%`,
        }
      : {}),
  };
}

/**
 * Collects all referenced media URLs across a PortfolioData object along with their usage locations.
 * Used by Media Library safety checks to prevent deleting assets still referenced in Draft or Live.
 */
export function collectUsedMediaUrls(
  data: Partial<PortfolioData> | null | undefined
): Map<string, string[]> {
  const usage = new Map<string, string[]>();
  if (!data || typeof data !== 'object') return usage;

  const record = (input: MediaInput, location: string) => {
    const url = resolveMediaUrl(input);
    if (!url) return;
    const list = usage.get(url) || [];
    if (!list.includes(location)) {
      list.push(location);
      usage.set(url, list);
    }
  };

  record(data.hero?.avatarImg, 'Hero Avatar');
  record(data.prologue?.tableBgImg, 'Prologue Tabletop');
  record(data.prologue?.tableBgMedia, 'Prologue Tabletop');
  record(data.prologue?.portraitImg, 'Prologue Portrait');
  record(data.prologue?.portraitMedia, 'Prologue Portrait');
  data.prologue?.tablePrints?.forEach((p, i) => {
    record(p?.src, `Prologue Polaroid #${i + 1}`);
    record(p?.media, `Prologue Polaroid #${i + 1}`);
  });
  data.prologue?.propsOrnaments?.forEach((p, i) => {
    record(p?.src, `Prologue Ornament #${i + 1}`);
    record(p?.media, `Prologue Ornament #${i + 1}`);
  });

  data.academic?.images?.forEach((img, i) => record(img, `Academic Image #${i + 1}`));
  record(data.credentials?.toeicImg, 'Credentials TOEIC');
  record(data.credentials?.toeicMedia, 'Credentials TOEIC');
  data.credentials?.bnspImages?.forEach((img, i) => record(img, `Credentials BNSP #${i + 1}`));
  data.credentials?.bnspMedia?.forEach((m, i) => record(m, `Credentials BNSP #${i + 1}`));

  data.editorialTransition?.photos?.forEach((p, i) => {
    record(p?.src, `Transition Photo #${i + 1}`);
    record(p?.media, `Transition Photo #${i + 1}`);
  });

  if (data.creatorAccounts) {
    for (const [key, acc] of Object.entries(data.creatorAccounts)) {
      if (!acc) continue;
      record(acc.centerImg, `Creator (${key}) Center`);
      record(acc.leftPhoneImg, `Creator (${key}) Left`);
      record(acc.rightPhoneImg, `Creator (${key}) Right`);
    }
  }

  data.experiences?.forEach((exp, i) => {
    const label = exp?.title || `#${i + 1}`;
    record(exp?.image, `Experience: ${label}`);
    record(exp?.media, `Experience: ${label}`);
    exp?.extraImages?.forEach((img, j) => record(img, `Experience (${label}) Extra #${j + 1}`));
    record(exp?.linkThumbnail, `Experience (${label}) Link Thumb`);
    record(exp?.newsThumbnail, `Experience (${label}) News Thumb`);
  });

  data.projects?.forEach((proj, i) => {
    const label = proj?.title || `#${i + 1}`;
    record(proj?.image, `Project: ${label}`);
    record(proj?.media, `Project: ${label}`);
    proj?.extraImages?.forEach((img, j) => record(img, `Project (${label}) Extra #${j + 1}`));
    record(proj?.linkThumbnail, `Project (${label}) Link Thumb`);
    record(proj?.newsThumbnail, `Project (${label}) News Thumb`);
  });

  data.awards?.forEach((aw, i) => {
    const label = aw?.title || `#${i + 1}`;
    record(aw?.certImg, `Award (${label}) Certificate`);
    record(aw?.certMedia, `Award (${label}) Certificate`);
    record(aw?.eventImg, `Award (${label}) Event`);
    record(aw?.eventMedia, `Award (${label}) Event`);
    aw?.extraImages?.forEach((img, j) => record(img, `Award (${label}) Extra #${j + 1}`));
  });

  data.organizations?.forEach((org, i) => {
    const label = org?.institution || `#${i + 1}`;
    org?.images?.forEach((img, j) => record(img, `Organization (${label}) Photo #${j + 1}`));
    org?.mediaSlots?.forEach((m, j) => record(m, `Organization (${label}) Photo #${j + 1}`));
  });

  data.certifications?.forEach((cert, i) => {
    const label = cert?.title || `#${i + 1}`;
    record(cert?.image, `Certification: ${label}`);
    record(cert?.media, `Certification: ${label}`);
    cert?.extraImages?.forEach((img, j) => record(img, `Certification (${label}) Extra #${j + 1}`));
  });

  data.hobbies?.items?.forEach((item, i) => {
    const label = item?.title?.id || item?.title?.en || `#${i + 1}`;
    record(item?.image, `Hobby: ${label}`);
    record(item?.media, `Hobby: ${label}`);
  });

  data.footer?.portraitImages?.forEach((img, i) => record(img, `Footer Portrait #${i + 1}`));
  data.footer?.extraGalleryImages?.forEach((img, i) => record(img, `Footer Gallery #${i + 1}`));
  if (data.footer?.mediaSlots) {
    for (const [k, m] of Object.entries(data.footer.mediaSlots)) {
      record(m, `Footer Slot (${k})`);
    }
  }

  return usage;
}
