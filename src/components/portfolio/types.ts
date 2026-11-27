import { Variants } from 'framer-motion';

export interface ModalPayload {
  isOpen: boolean;
  title: string;
  category: string;
  description: string;
  images: string[];
  role?: string;
  period?: string;
  challenge?: string;
  strategy?: string;
  results?: string[];
  caseStudySlug?: string;
  link?: string;
  linkLabel?: string;
  videoLink?: string;
  videoLinkLabel?: string;
  newsLink?: string;
  newsLinkLabel?: string;
  newsPublisher?: string;
  newsThumbnail?: string;
}

export type OpenModalFn = (
  title: string,
  category: string,
  description: string,
  images: string[],
  link?: string,
  linkLabel?: string,
  videoLink?: string,
  videoLinkLabel?: string,
  newsLink?: string,
  newsLinkLabel?: string,
  newsPublisher?: string,
  newsThumbnail?: string,
  extra?: {
    role?: string;
    period?: string;
    challenge?: string;
    strategy?: string;
    results?: string[];
    caseStudySlug?: string;
  }
) => void;

export const PROJECT_SLUG_MAP: Record<string, string> = {
  'media-monitor': 'sistem-manajemen-koran',
  'data': 'sistem-manajemen-koran',
  'digivla-intern': 'sistem-manajemen-koran',
  'surveyku': 'website-surveyku',
  'jti-certify': 'jti-certify',
  'sales-dashboard': 'sales-performance-dashboard',
};

export function getDomainBadge(url?: string): string {
  if (!url) return 'Link';
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
    return parsed.hostname.replace('www.', '');
  } catch {
    return 'Tautan';
  }
}

export const editorialStagger: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

export const editorialItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

export const editorialFadeUp = editorialItem;
export const editorialCardItem = editorialItem;
