const OPTIMIZED_LOCAL_ASSET_RE = /^\/(?:[1-9]|1[0-7])\.png$/;

/**
 * Maps static local PNG/JPG assets in /film-preview to their pre-generated WebP
 * counterparts while leaving custom/remote CMS URLs untouched.
 */
export function toOptimizedAsset(src: string | undefined | null): string {
  if (!src) return '';
  if (OPTIMIZED_LOCAL_ASSET_RE.test(src)) {
    return src.replace(/\.png$/, '.webp');
  }
  if (src === '/portrait-cutout.png') return '/portrait-cutout.webp';
  if (src === '/portrait-bg.jpg') return '/portrait-bg.webp';
  if (src === '/chikal_hero_cutout.png') return '/chikal_hero_cutout.webp';
  return src;
}
