import React from 'react';
import {isSameSiteBloggerUrl} from '../services/bloggerSync';

function normalizeMediaUrl(src: string): string {
  if (!src) return '';
  const trimmed = src.trim();
  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }
  return trimmed;
}

function isSafeHref(href: string | null): boolean {
  if (!href) return false;
  const trimmed = href.trim().toLowerCase();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('/')
  );
}

function isTrustedEmbedIframe(src: string | null): boolean {
  if (!src) return false;
  try {
    const parsed = new URL(normalizeMediaUrl(src));
    return (
      parsed.hostname === 'docs.google.com' ||
      parsed.hostname === 'form.jotform.com' ||
      parsed.hostname.endsWith('.jotform.com')
    );
  } catch {
    return false;
  }
}

function isImageOnlyAnchor(el: HTMLElement): boolean {
  const hasImg = Boolean(el.querySelector('img'));
  if (!hasImg) return false;
  const text = (el.textContent || '').replace(/\u00a0/g, '').trim();
  return text.length === 0;
}

export function renderSanitizedBloggerHtml(
  html: string,
  onNavigateInternal?: (href: string) => boolean
): React.ReactNode[] {
  if (!html) return [];

  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return [<p key="ssr-fallback" className="prose-paragraph">{plain}</p>];
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  let keyCounter = 0;

  function transformNode(node: ChildNode): React.ReactNode {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? '';
      return text.replace(/\u00a0/g, ' ');
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      return null;
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === 'iframe') {
      const src = el.getAttribute('src');
      if (!isTrustedEmbedIframe(src)) return null;
      const key = `node-${keyCounter++}`;
      return (
        <div key={key} className="prose-embed-box">
          <iframe
            src={normalizeMediaUrl(src!)}
            title={el.getAttribute('title') || 'Embedded Form'}
            className="prose-embed-frame"
            loading="lazy"
          />
        </div>
      );
    }

    if (['script', 'style', 'object', 'embed', 'form'].includes(tag)) {
      return null;
    }

    const key = `node-${keyCounter++}`;
    const children = Array.from(el.childNodes)
      .map((child) => transformNode(child))
      .filter((item) => item !== null && item !== '');

    switch (tag) {
      case 'br':
        return <br key={key} />;
      case 'hr':
        return <hr key={key} className="prose-divider" />;
      case 'img': {
        const rawSrc =
          el.getAttribute('src') ||
          el.getAttribute('data-src') ||
          el.getAttribute('data-lazy-src') ||
          '';
        if (!isSafeHref(rawSrc)) return null;
        const normalizedSrc = normalizeMediaUrl(rawSrc);
        const alt = el.getAttribute('alt') || 'Article illustration';
        return (
          <figure key={key} className="prose-figure">
            <img
              src={normalizedSrc}
              alt={alt}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              className="prose-figure-img"
            />
          </figure>
        );
      }
      case 'a': {
        const href = el.getAttribute('href');
        if (isImageOnlyAnchor(el)) {
          return <React.Fragment key={key}>{children}</React.Fragment>;
        }
        if (!isSafeHref(href) || (href && href.includes('blogger.com/blog/'))) {
          return <React.Fragment key={key}>{children}</React.Fragment>;
        }
        const sameSite = isSameSiteBloggerUrl(href!);
        if (sameSite && onNavigateInternal) {
          return (
            <a
              key={key}
              href={href!}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  if (onNavigateInternal(href!)) {
                    e.preventDefault();
                  }
                }
              }}
              className="prose-link"
            >
              {children}
            </a>
          );
        }
        return (
          <a
            key={key}
            href={href!}
            {...(sameSite ? {} : {target: '_blank', rel: 'noopener noreferrer'})}
            className="prose-link"
          >
            {children}
          </a>
        );
      }
      case 'td': {
        if (el.classList.contains('tr-caption')) {
          return (
            <figcaption key={key} className="prose-caption">
              {children}
            </figcaption>
          );
        }
        return <React.Fragment key={key}>{children}</React.Fragment>;
      }
      case 'p': {
        const textOnly = el.textContent?.replace(/\u00a0/g, '').trim() ?? '';
        const hasMedia = Boolean(el.querySelector('img, iframe'));
        if (!textOnly && !hasMedia) {
          return null;
        }
        return (
          <p key={key} className="prose-paragraph">
            {children}
          </p>
        );
      }
      case 'h1':
      case 'h2':
        return (
          <h2 key={key} className="prose-h2">
            {children}
          </h2>
        );
      case 'h3':
      case 'h4':
        return (
          <h3 key={key} className="prose-h3">
            {children}
          </h3>
        );
      case 'strong':
      case 'b':
        return (
          <strong key={key} className="prose-strong">
            {children}
          </strong>
        );
      case 'em':
      case 'i':
        return (
          <em key={key} className="prose-em">
            {children}
          </em>
        );
      case 'u':
        return (
          <span key={key} className="prose-underline">
            {children}
          </span>
        );
      case 'ul':
        return (
          <ul key={key} className="prose-ul">
            {children}
          </ul>
        );
      case 'ol':
        return (
          <ol key={key} className="prose-ol">
            {children}
          </ol>
        );
      case 'li':
        return <li key={key}>{children}</li>;
      case 'blockquote':
        return (
          <blockquote key={key} className="prose-quote">
            {children}
          </blockquote>
        );
      case 'div': {
        const textOnly = el.textContent?.replace(/\u00a0/g, '').trim() ?? '';
        const hasMedia = Boolean(el.querySelector('img, iframe, p, h1, h2, h3, ul, ol'));
        if (!textOnly && !hasMedia) {
          return null;
        }
        return (
          <div key={key} className="prose-block">
            {children}
          </div>
        );
      }
      default:
        return <React.Fragment key={key}>{children}</React.Fragment>;
    }
  }

  return Array.from(doc.body.childNodes)
    .map((node) => transformNode(node))
    .filter((item) => item !== null && item !== '');
}
