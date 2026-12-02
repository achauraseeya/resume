import {BlogPost, IMPORTED_POSTS} from '../data/posts';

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

interface BloggerJsonpResponse {
  feed?: {
    entry?: BloggerFeedEntry[];
  };
}

function upgradeThumbnail(url?: string): string {
  if (!url) return '';
  return url
    .replace(/\/s72-w\d+-h\d+-c\//, '/w1200/')
    .replace(/\/s72-c\//, '/s1200/')
    .replace(/=s72-w\d+-h\d+-c$/, '=w1200')
    .replace(/=s72-c$/, '=s1200');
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

export function fetchLiveBloggerPosts(timeoutMs = 5000): Promise<BlogPost[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(IMPORTED_POSTS);
      return;
    }

    const callbackName = `__bloggerFeedCb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement('script');
    let settled = false;

    const cleanup = () => {
      try {
        delete (window as unknown as Record<string, unknown>)[callbackName];
      } catch {
        (window as unknown as Record<string, unknown>)[callbackName] = undefined;
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(IMPORTED_POSTS);
    }, timeoutMs);

    (window as unknown as Record<string, unknown>)[callbackName] = (
      payload: BloggerJsonpResponse
    ) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();

      const entries = payload?.feed?.entry;
      if (!Array.isArray(entries) || entries.length === 0) {
        resolve(IMPORTED_POSTS);
        return;
      }

      const livePosts: BlogPost[] = entries.map((entry, idx) => {
        const title = (entry.title?.$t || 'Untitled Essay').trim();
        const url =
          entry.link?.find((l) => l.rel === 'alternate')?.href || BLOGGER_FEED_ORIGIN;
        const contentHtml = entry.content?.$t || entry.summary?.$t || '';
        const categories =
          entry.category && entry.category.length > 0
            ? entry.category.map((c) => c.term || '').filter(Boolean)
            : ['Commentary'];

        return {
          id: entry.id?.$t || `live-${idx}`,
          title,
          slug: extractSlug(url, title),
          url,
          publishedAt: entry.published?.$t || new Date().toISOString(),
          updatedAt: entry.updated?.$t || new Date().toISOString(),
          categories,
          excerpt: createExcerpt(contentHtml),
          contentHtml,
          coverImage: upgradeThumbnail(entry.media$thumbnail?.url),
          readingMinutes: estimateReadingMinutes(contentHtml),
          location: entry.georss$featurename?.$t || undefined,
        };
      });

      // Merge any live posts with pre-imported posts by URL/slug so nothing is ever lost
      const mergedMap = new Map<string, BlogPost>();
      for (const p of livePosts) {
        mergedMap.set(p.slug, p);
      }
      for (const p of IMPORTED_POSTS) {
        if (!mergedMap.has(p.slug)) {
          mergedMap.set(p.slug, p);
        }
      }

      const merged = Array.from(mergedMap.values()).sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
      resolve(merged);
    };

    script.src = `${BLOGGER_FEED_ORIGIN}/feeds/posts/default?alt=json-in-script&max-results=50&callback=${callbackName}`;
    script.async = true;
    script.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(IMPORTED_POSTS);
    };

    document.body.appendChild(script);
  });
}

export function detectInitialPostFromLocation(posts: BlogPost[]): BlogPost | null {
  if (typeof window === 'undefined') return null;

  const pathname = window.location.pathname;
  const searchParams = new URLSearchParams(window.location.search);
  const queryPost = searchParams.get('post');

  if (queryPost) {
    const matchByQuery = posts.find(
      (p) => p.slug === queryPost || p.slug.endsWith(queryPost) || p.id === queryPost
    );
    if (matchByQuery) return matchByQuery;
  }

  if (pathname && pathname !== '/' && pathname.endsWith('.html')) {
    const matchByPath = posts.find(
      (p) => p.slug === pathname || pathname.endsWith(p.slug)
    );
    if (matchByPath) return matchByPath;
  }

  // Fallback for Blogger hidden #Blog1 DOM when rendered on a newly published single-post route
  const hiddenBlog = document.getElementById('Blog1');
  if (hiddenBlog && pathname.endsWith('.html') && !pathname.startsWith('/p/')) {
    const titleEl = hiddenBlog.querySelector('.post-title, .entry-title');
    const bodyEl = hiddenBlog.querySelector('.post-body, .entry-content');
    if (titleEl && bodyEl) {
      const title = titleEl.textContent?.trim() || 'Article';
      const contentHtml = bodyEl.innerHTML;
      return {
        id: `dom-${pathname}`,
        title,
        slug: pathname,
        url: window.location.href,
        publishedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        categories: ['Essay'],
        excerpt: createExcerpt(contentHtml),
        contentHtml,
        coverImage: '',
        readingMinutes: estimateReadingMinutes(contentHtml),
      };
    }
  }

  return null;
}
