import portraitCutoutImg from '../assets/images/abhishek_portrait_cutout.webp';
import draftingDeskImg from '../assets/images/engineering_seismic_study_1796141885318.webp';
import caseRetrofitImg from '../assets/images/case_seismic_retrofit_1796223898496.webp';
import caseDynamicsImg from '../assets/images/case_structural_dynamics_1796223899088.webp';
import heroBridgeImg from '../assets/images/hero_nepal_infrastructure_1796143144528.webp';
import heroAtriumImg from '../assets/images/hero_structural_architecture_1796141885272.webp';
import heroStudyImg from '../assets/images/hero_editorial_study_1796143145509.webp';
import iitbLogoImg from '../assets/logos/iitb.svg';
import msritLogoImg from '../assets/logos/msrit.webp';
import goldengateLogoImg from '../assets/logos/goldengate.svg';
import kxpsLogoImg from '../assets/logos/kxps.jpg';
import moudLogoImg from '../assets/logos/moud.webp';
import spectrumLogoImg from '../assets/logos/spectrum.png';
import lntLogoImg from '../assets/logos/lnt.svg';

const PRESET_ASSETS: Record<string, string> = {
  'preset:hero-cutout': portraitCutoutImg,
  'preset:drafting-desk': draftingDeskImg,
  'preset:case-retrofit': caseRetrofitImg,
  'preset:case-dynamics': caseDynamicsImg,
  'preset:hero-bridge': heroBridgeImg,
  'preset:hero-atrium': heroAtriumImg,
  'preset:hero-study': heroStudyImg,
  'preset:logo-iitb': iitbLogoImg,
  'preset:logo-msrit': msritLogoImg,
  'preset:logo-goldengate': goldengateLogoImg,
  'preset:logo-kxps': kxpsLogoImg,
  'preset:logo-moud': moudLogoImg,
  'preset:logo-spectrum': spectrumLogoImg,
  'preset:logo-lnt': lntLogoImg,
};

const UPLOAD_PREVIEW_CACHE_KEY = 'achaurasiya_upload_previews_v1';

export function cacheUploadedAssetPreview(relativePath: string, dataUrl: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(UPLOAD_PREVIEW_CACHE_KEY);
    const map: Record<string, string> = raw ? JSON.parse(raw) : {};
    map[relativePath] = dataUrl;
    window.localStorage.setItem(UPLOAD_PREVIEW_CACHE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota restrictions
  }
}

export function getCachedAssetPreview(relativePath: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(UPLOAD_PREVIEW_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, string>;
    return map[relativePath] || null;
  } catch {
    return null;
  }
}

export function clearCachedAssetPreviews(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(UPLOAD_PREVIEW_CACHE_KEY);
  } catch {
    // Ignore storage quota restrictions
  }
}

/**
 * Resolves preset keys, uploaded relative paths (assets/uploads/...), data URLs,
 * and external URLs consistently across localhost dev, static builds, and Blogger custom domains
 * without exposing raw remote repository URLs.
 */
export function resolveSiteAssetUrl(value: string | undefined | null): string {
  if (!value) return '';
  if (value in PRESET_ASSETS) {
    return PRESET_ASSETS[value];
  }
  if (
    value.startsWith('data:') ||
    value.startsWith('blob:') ||
    value.startsWith('http://') ||
    value.startsWith('https://')
  ) {
    return value;
  }

  const normalized = value.replace(/^\/+/, '');
  const cached = getCachedAssetPreview(normalized);
  if (cached) return cached;

  if (import.meta.env.DEV) {
    return `/${normalized}`;
  }

  try {
    return new URL(/* @vite-ignore */ `../${normalized}`, import.meta.url).href;
  } catch {
    return `./${normalized}`;
  }
}

export function readOptimizedUploadDataUrl(file: File, maxDimension = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('Failed to read image'));
        return;
      }

      if (file.type === 'image/svg+xml' || !file.type.startsWith('image/')) {
        resolve(rawDataUrl);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h || (w <= maxDimension && h <= maxDimension && file.size < 160 * 1024)) {
          resolve(rawDataUrl);
          return;
        }

        const scale = Math.min(1, maxDimension / Math.max(w, h));
        const targetW = Math.max(1, Math.round(w * scale));
        const targetH = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const webpUrl = canvas.toDataURL('image/webp', 0.84);
        if (webpUrl.startsWith('data:image/webp') && webpUrl.length < rawDataUrl.length) {
          resolve(webpUrl);
          return;
        }

        const fallbackMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const fallbackUrl = canvas.toDataURL(fallbackMime, 0.84);
        resolve(fallbackUrl.length < rawDataUrl.length ? fallbackUrl : rawDataUrl);
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });
}
