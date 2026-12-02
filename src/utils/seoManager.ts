import {BlogPost} from '../data/posts';

const DEFAULT_TITLE = 'Er. Abhishek Kumar Chaurasiya — Structural Engineer & Writer';
const DEFAULT_DESCRIPTION =
  'Portfolio, structural engineering research, curriculum vitae, and essays on economics and geopolitics by Er. Abhishek Kumar Chaurasiya (IIT Bombay, MoUD Nepal).';

export function updateDocumentSeo(activePost: BlogPost | null): void {
  if (typeof document === 'undefined') return;

  const title = activePost
    ? `${activePost.title} — Er. Abhishek Kumar Chaurasiya`
    : DEFAULT_TITLE;
  const description = activePost ? activePost.excerpt : DEFAULT_DESCRIPTION;
  const url = activePost ? activePost.url : window.location.origin + window.location.pathname;

  document.title = title;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector<HTMLMetaElement>(selector);
    if (el) el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[property="og:url"]', url);
  setMeta('meta[name="twitter:title"]', title);
  setMeta('meta[name="twitter:description"]', description);

  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) {
    canonical.setAttribute('href', url);
  }

  const existingDynamicLd = document.getElementById('dynamic-article-jsonld');
  if (existingDynamicLd) {
    existingDynamicLd.remove();
  }

  if (activePost) {
    const script = document.createElement('script');
    script.id = 'dynamic-article-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: activePost.title,
      description: activePost.excerpt,
      datePublished: activePost.publishedAt,
      dateModified: activePost.updatedAt,
      url: activePost.url,
      image: activePost.coverImage || undefined,
      author: {
        '@type': 'Person',
        name: 'Er. Abhishek Kumar Chaurasiya',
        url: 'https://www.achaurasiya.com.np/',
      },
      publisher: {
        '@type': 'Person',
        name: 'Er. Abhishek Kumar Chaurasiya',
      },
      keywords: activePost.categories.join(', '),
    });
    document.head.appendChild(script);
  }
}
