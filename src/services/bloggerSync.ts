import {BlogPost, IMPORTED_POSTS} from '../data/posts';
import {IMPORTED_PAGES} from '../data/pages';

const BLOGGER_FEED_ORIGIN = 'https://www.achaurasiya.com.np';

interface BloggerFeedLink {
  rel?: string;
  href?: string;
}

interface BloggerFeedCategory {
  term?: string;
}

interface BloggerFeedEntry {
  id?: {$t?: string};
  title?: {$t?: string};
  published?: {$t?: string};
  updated?: {$t?: string};
  category?: BloggerFeedCategory[];
  link?: BloggerFeedLink[];
  content?: {$t?: string};
  summary?: {$t?: string};
  media$thumbnail?: {url?: string};
  georss$featurename?: {$t?: string};
}

interface BloggerFeedResponse {
  feed?: {
    entry?: BloggerFeedEntry[];
  };
}

function upgradeThumbnail(url?: string): string {
  if (!url) return '';
  const normalized = url.startsWith('//') ? `https:${url}` : url;
  return normalized
    .replace(/\/s72-w\d+-h\d+-c\//, '/w720/')
    .replace(/\/s72-c\//, '/s720/')
    .replace(/=s72-w\d+-h\d+-c$/, '=w720')
    .replace(/=s72-c$/, '=s720');
}

function extractFirstImageFromHtml(html: string): string {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (!match?.[1]) return '';
  return match[1].startsWith('//') ? `https:${match[1]}` : match[1];
}

function titleFromSlug(slug: string, fallback = 'Untitled Page'): string {
  const base = slug
    .replace(/^\/p\//i, '')
    .replace(/^\/\d{4}\/\d{2}\//, '')
    .replace(/\.html$/i, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  if (!base) return fallback;
  return base.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function createExcerpt(html: string): string {
  let plain = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  plain = plain.replace(/^Disclaimer:\s*[^.]+\.\s*/i, '');
  if (plain.length <= 210) return plain;
  return plain.slice(0, 210).replace(/\s+\S*$/, '') + '...';
}

function estimateReadingMinutes(html: string): number {
  const words = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(2, Math.round(words / 210));
}

function extractSlug(url: string, title: string): string {
  try {
    return new URL(url).pathname;
  } catch {
    return '/' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }
}

function normalizeFeedEntryUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname === 'achaurasiya.com.np') {
      parsed.hostname = 'www.achaurasiya.com.np';
      return parsed.toString();
    }
    return rawUrl;
  } catch {
    return rawUrl;
  }
}

export function isSameSiteBloggerUrl(href: string): boolean {
  if (!href) return false;
  const trimmed = href.trim();
  if (trimmed.startsWith('/')) {
    return trimmed.endsWith('.html') || trimmed.startsWith('/p/');
  }
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    const isBlogDomain = host === 'achaurasiya.com.np' || host === 'www.achaurasiya.com.np';
    if (!isBlogDomain) return false;
    // Only treat root or post/page HTML routes as same-tab internal routes (exclude /feeds/ etc.)
    return (
      parsed.pathname === '/' ||
      parsed.pathname.endsWith('.html') ||
      parsed.pathname.startsWith('/p/')
    );
  } catch {
    return false;
  }
}

export function extractNormalizedPathname(hrefOrPath: string): string {
  try {
    if (hrefOrPath.startsWith('/')) {
      return hrefOrPath.split('?')[0].split('#')[0];
    }
    const parsed = new URL(hrefOrPath);
    return parsed.pathname;
  } catch {
    return hrefOrPath;
  }
}

export function findItemByUrlOrSlug(
  hrefOrSlug: string,
  posts: BlogPost[],
  pages: BlogPost[] = IMPORTED_PAGES
): BlogPost | null {
  const targetPath = extractNormalizedPathname(hrefOrSlug).toLowerCase();
  if (!targetPath || targetPath === '/') return null;

  const all = [...posts, ...pages];
  return (
    all.find((item) => {
      const itemSlug = item.slug.toLowerCase();
      return (
        itemSlug === targetPath ||
        targetPath.endsWith(itemSlug) ||
        itemSlug.endsWith(targetPath)
      );
    }) || null
  );
}

function mergeBloggerEntries(
  entries: BloggerFeedEntry[],
  fallbackList: BlogPost[],
  isPage = false
): BlogPost[] {
  const liveItems: BlogPost[] = entries.map((entry, idx) => {
    const rawUrl = entry.link?.find((l) => l.rel === 'alternate')?.href || BLOGGER_FEED_ORIGIN;
    const url = normalizeFeedEntryUrl(rawUrl);
    const slug = extractSlug(url, entry.title?.$t || `item-${idx}`);
    const rawTitle = (entry.title?.$t || '').trim();
    const title = rawTitle || titleFromSlug(slug, isPage ? 'Page' : 'Untitled Article');
    const contentHtml = entry.content?.$t || entry.summary?.$t || '';
    const categories =
      entry.category && entry.category.length > 0
        ? entry.category.map((c) => c.term || '').filter(Boolean)
        : isPage
        ? [slug.includes('about') ? 'Biography' : 'Page']
        : ['Commentary'];

    const coverImage =
      upgradeThumbnail(entry.media$thumbnail?.url) || extractFirstImageFromHtml(contentHtml);

    return {
      id: entry.id?.$t || `live-${isPage ? 'page-' : ''}${idx}`,
      title,
      slug,
      url,
      publishedAt: entry.published?.$t || new Date().toISOString(),
      updatedAt: entry.updated?.$t || new Date().toISOString(),
      categories,
      excerpt: createExcerpt(contentHtml),
      contentHtml,
      coverImage,
      readingMinutes: estimateReadingMinutes(contentHtml),
      location: entry.georss$featurename?.$t || undefined,
    };
  });

  const mergedMap = new Map<string, BlogPost>();
  for (const p of liveItems) {
    mergedMap.set(p.slug, p);
  }
  for (const p of fallbackList) {
    if (!mergedMap.has(p.slug)) {
      mergedMap.set(p.slug, p);
    }
  }

  return Array.from(mergedMap.values()).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

function fetchFeedViaJsonp(
  feedType: 'posts' | 'pages',
  fallbackList: BlogPost[],
  timeoutMs = 8000
): Promise<BlogPost[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(fallbackList);
      return;
    }

    const callbackName = `__bloggerFeedCb_${feedType}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement('script');
    const winRecord = window as unknown as Record<string, unknown>;
    let settled = false;

    const cleanup = () => {
      winRecord[callbackName] = () => undefined;
      window.setTimeout(() => {
        try {
          delete winRecord[callbackName];
        } catch {
          winRecord[callbackName] = undefined;
        }
      }, 60000);

      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(fallbackList);
    }, timeoutMs);

    winRecord[callbackName] = (payload: BloggerFeedResponse) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();

      try {
        const entries = payload?.feed?.entry;
        if (!Array.isArray(entries) || entries.length === 0) {
          resolve(fallbackList);
          return;
        }
        resolve(mergeBloggerEntries(entries, fallbackList, feedType === 'pages'));
      } catch {
        resolve(fallbackList);
      }
    };

    script.src = `${BLOGGER_FEED_ORIGIN}/feeds/${feedType}/default?alt=json-in-script&max-results=50&callback=${callbackName}`;
    script.async = true;
    script.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(fallbackList);
    };

    document.body.appendChild(script);
  });
}

async function fetchBloggerFeed(
  feedType: 'posts' | 'pages',
  fallbackList: BlogPost[],
  timeoutMs = 8000
): Promise<BlogPost[]> {
  if (typeof window === 'undefined') {
    return fallbackList;
  }

  const host = window.location.hostname.toLowerCase();

  // Same-origin Fetch when hosted directly on achaurasiya.com.np or www.achaurasiya.com.np
  if (host === 'achaurasiya.com.np' || host.endsWith('.achaurasiya.com.np')) {
    try {
      const res = await fetch(`/feeds/${feedType}/default?alt=json&max-results=50`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as BloggerFeedResponse;
        const entries = data?.feed?.entry;
        if (Array.isArray(entries) && entries.length > 0) {
          return mergeBloggerEntries(entries, fallbackList, feedType === 'pages');
        }
      }
    } catch {
      return fallbackList;
    }
    return fallbackList;
  }

  // Express backend proxy when running in local workspace / preview server
  if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.run.app')) {
    try {
      const res = await fetch(`/api/blogger-${feedType}`, {cache: 'no-store'});
      if (res.ok) {
        const data = (await res.json()) as BloggerFeedResponse;
        const entries = data?.feed?.entry;
        if (Array.isArray(entries) && entries.length > 0) {
          return mergeBloggerEntries(entries, fallbackList, feedType === 'pages');
        }
      }
      if (res.status !== 404) {
        return fallbackList;
      }
    } catch {
      return fallbackList;
    }
  }

  return fetchFeedViaJsonp(feedType, fallbackList, timeoutMs);
}

export async function fetchLiveBloggerPosts(timeoutMs = 8000): Promise<BlogPost[]> {
  return fetchBloggerFeed('posts', IMPORTED_POSTS, timeoutMs);
}

export async function fetchLiveBloggerPages(timeoutMs = 8000): Promise<BlogPost[]> {
  return fetchBloggerFeed('pages', IMPORTED_PAGES, timeoutMs);
}

export function detectInitialPostFromLocation(
  posts: BlogPost[],
  pages: BlogPost[] = IMPORTED_PAGES
): BlogPost | null {
  if (typeof window === 'undefined') return null;

  const allItems = [...posts, ...pages];
  const pathname = window.location.pathname;
  const searchParams = new URLSearchParams(window.location.search);
  const queryPost = searchParams.get('post');

  if (queryPost) {
    const matchByQuery = allItems.find(
      (p) => p.slug === queryPost || p.slug.endsWith(queryPost) || p.id === queryPost
    );
    if (matchByQuery) return matchByQuery;
  }

  if (pathname && pathname !== '/' && pathname.endsWith('.html')) {
    const matchByPath = allItems.find(
      (p) => p.slug === pathname || pathname.endsWith(p.slug)
    );
    if (matchByPath) return matchByPath;
  }

  // Fallback for Blogger hidden #Blog1 DOM when rendered on a newly published single-post or static page route
  const hiddenBlog = document.getElementById('Blog1');
  if (hiddenBlog && pathname.endsWith('.html')) {
    const titleEl = hiddenBlog.querySelector('.post-title, .entry-title');
    const bodyEl = hiddenBlog.querySelector('.post-body, .entry-content');
    if (titleEl && bodyEl) {
      const contentHtml = bodyEl.innerHTML;
      const rawTitle = titleEl.textContent?.trim() || '';
      const isPageRoute = pathname.startsWith('/p/');
      const title = rawTitle || titleFromSlug(pathname, isPageRoute ? 'Page' : 'Article');
      return {
        id: `dom-${pathname}`,
        title,
        slug: pathname,
        url: window.location.href,
        publishedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        categories: [isPageRoute ? 'Page' : 'Article'],
        excerpt: createExcerpt(contentHtml),
        contentHtml,
        coverImage: extractFirstImageFromHtml(contentHtml),
        readingMinutes: estimateReadingMinutes(contentHtml),
      };
    }
  }

  return null;
}
