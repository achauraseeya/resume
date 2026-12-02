import {BlogPost} from '../data/posts';
import {SiteContent} from '../types/siteContent';

function escapeAttrSelector(selector: string, content: string): void {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.setAttribute('content', content);
}

export function updateDocumentSeo(
  activePost: BlogPost | null,
  siteContent?: SiteContent
): void {
  if (typeof document === 'undefined' || !siteContent) return;

  const {seo, brand, contact} = siteContent;
  const title = activePost
    ? `${activePost.title} — ${brand.fullName}`
    : seo.title;
  const description = activePost ? activePost.excerpt : seo.description;
  const url = activePost ? activePost.url : seo.siteUrl || window.location.origin + window.location.pathname;
  const ogImage = (activePost && activePost.coverImage) || seo.ogImage;

  document.title = title;

  escapeAttrSelector('meta[name="description"]', description);
  escapeAttrSelector('meta[name="keywords"]', seo.keywords);
  escapeAttrSelector('meta[name="author"]', seo.author);
  escapeAttrSelector('meta[property="og:site_name"]', brand.fullName);
  escapeAttrSelector('meta[property="og:title"]', title);
  escapeAttrSelector('meta[property="og:description"]', description);
  escapeAttrSelector('meta[property="og:url"]', url);
  if (ogImage) {
    escapeAttrSelector('meta[property="og:image"]', ogImage);
    escapeAttrSelector('meta[name="twitter:image"]', ogImage);
  }
  escapeAttrSelector('meta[name="twitter:title"]', title);
  escapeAttrSelector('meta[name="twitter:description"]', description);

  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) {
    canonical.setAttribute('href', url);
  }

  // Synchronize primary Schema.org Person & WebSite graph dynamically with live content
  const primaryGraphEl = document.querySelector<HTMLScriptElement>(
    'script[type="application/ld+json"]:not(#dynamic-article-jsonld)'
  );
  if (primaryGraphEl) {
    const cleanSiteUrl = seo.siteUrl.replace(/\/+$/, '');
    primaryGraphEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': `${cleanSiteUrl}/#person`,
          name: brand.fullName,
          url: seo.siteUrl,
          image: seo.ogImage,
          jobTitle: seo.jobTitle,
          worksFor: {
            '@type': 'GovernmentOrganization',
            name: seo.worksFor,
          },
          alumniOf: seo.alumni.map((name) => ({
            '@type': 'CollegeOrUniversity',
            name,
          })),
          email: `mailto:${contact.primaryEmail}`,
          sameAs: contact.socials.map((s) => s.href),
        },
        {
          '@type': 'WebSite',
          '@id': `${cleanSiteUrl}/#website`,
          url: seo.siteUrl,
          name: brand.fullName,
          description: seo.description,
          publisher: {
            '@id': `${cleanSiteUrl}/#person`,
          },
        },
      ],
    });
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
        name: brand.fullName,
        url: seo.siteUrl,
      },
      publisher: {
        '@type': 'Person',
        name: brand.fullName,
      },
      keywords: activePost.categories.join(', '),
    });
    document.head.appendChild(script);
  }
}
