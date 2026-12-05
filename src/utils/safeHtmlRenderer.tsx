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
    return [<p key="ssr-fallback" className="text-justify">{plain}</p>];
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
        <div key={key} className="my-6 overflow-hidden rounded-lg border border-[#E5E2DA] bg-white">
          <iframe
            src={normalizeMediaUrl(src!)}
            title={el.getAttribute('title') || 'Embedded Form'}
            className="min-h-[540px] w-full border-0"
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
        return <hr key={key} className="my-8 border-[#E5E2DA]" />;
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
          <figure
            key={key}
            className="my-7 overflow-hidden rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-2"
          >
            <img
              src={normalizedSrc}
              alt={alt}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              className="mx-auto block h-auto max-h-[520px] w-auto max-w-full rounded object-contain"
            />
          </figure>
        );
      }
      case 'a': {
        const href = el.getAttribute('href');
        // Unwrap image-only lightbox anchors so block <figure> never nests inside an inline <a>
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
              className="font-medium text-[#1E3A5F] underline decoration-[#1E3A5F]/40 underline-offset-4 transition-colors hover:text-[#111827] hover:decoration-[#111827]"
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
            className="font-medium text-[#1E3A5F] underline decoration-[#1E3A5F]/40 underline-offset-4 transition-colors hover:text-[#111827] hover:decoration-[#111827]"
          >
            {children}
          </a>
        );
      }
      case 'td': {
        if (el.classList.contains('tr-caption')) {
          return (
            <figcaption key={key} className="mt-1 mb-5 text-center text-xs italic text-[#57534E]">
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
          <p key={key} className="mb-5 text-justify text-[16px] leading-[1.78] text-[#292524]">
            {children}
          </p>
        );
      }
      case 'h1':
      case 'h2':
        return (
          <h2
            key={key}
            className="mt-9 mb-4 font-serif-display text-2xl font-semibold tracking-tight text-[#111827]"
          >
            {children}
          </h2>
        );
      case 'h3':
      case 'h4':
        return (
          <h3
            key={key}
            className="mt-7 mb-3 font-serif-display text-xl font-semibold text-[#111827]"
          >
            {children}
          </h3>
        );
      case 'strong':
      case 'b':
        return (
          <strong key={key} className="font-semibold text-[#111827]">
            {children}
          </strong>
        );
      case 'em':
      case 'i':
        return (
          <em key={key} className="italic text-[#292524]">
            {children}
          </em>
        );
      case 'u':
        return (
          <span key={key} className="underline underline-offset-4">
            {children}
          </span>
        );
      case 'ul':
        return (
          <ul
            key={key}
            className="mb-5 ml-5 list-disc space-y-2 text-justify text-[16px] leading-[1.75] text-[#292524]"
          >
            {children}
          </ul>
        );
      case 'ol':
        return (
          <ol
            key={key}
            className="mb-5 ml-5 list-decimal space-y-2 text-justify text-[16px] leading-[1.75] text-[#292524]"
          >
            {children}
          </ol>
        );
      case 'li':
        return <li key={key}>{children}</li>;
      case 'blockquote':
        return (
          <blockquote
            key={key}
            className="my-6 rounded-lg border border-[#E5E2DA] bg-[#F3F1EC] px-6 py-4 text-justify font-serif-display text-lg italic leading-relaxed text-[#1F2937]"
          >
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
          <div key={key} className="mb-4 text-justify text-[16px] leading-[1.78] text-[#292524]">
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
