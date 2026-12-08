import React, {useEffect, useMemo, useState} from 'react';
import {ArrowLeft, ArrowRight, Check, Copy} from './Icons';
import {BlogPost} from '../data/posts';
import {useSiteContent} from '../context/SiteContentContext';
import {renderSanitizedBloggerHtml} from '../utils/safeHtmlRenderer';

interface StandaloneArticlePageProps {
  post: BlogPost;
  posts: BlogPost[];
  getPostHref: (post: BlogPost) => string;
  onClose: () => void;
  onSelectPost: (post: BlogPost) => void;
  onNavigateInternal: (href: string) => boolean;
}

export const StandaloneArticlePage: React.FC<StandaloneArticlePageProps> = ({
  post,
  posts,
  getPostHref,
  onClose,
  onSelectPost,
  onNavigateInternal,
}) => {
  const {content} = useSiteContent();
  const [copied, setCopied] = useState(false);
  const [lazyBodyHtml, setLazyBodyHtml] = useState<string>('');
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    setCoverFailed(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({top: 0, behavior: 'auto'});
    }
  }, [post.id]);

  useEffect(() => {
    if (post.contentHtml) {
      setLazyBodyHtml(post.contentHtml);
      return;
    }
    let active = true;
    import('../data/postBodies').then((m) => {
      if (active) {
        setLazyBodyHtml(m.IMPORTED_POST_BODIES[post.id] || post.excerpt || '');
      }
    });
    return () => {
      active = false;
    };
  }, [post]);

  const resolvedHtml = post.contentHtml || lazyBodyHtml;
  const hasInlineImages = useMemo(() => /<img\b/i.test(resolvedHtml), [resolvedHtml]);

  const renderedBody = useMemo(() => {
    return renderSanitizedBloggerHtml(resolvedHtml, onNavigateInternal);
  }, [resolvedHtml, onNavigateInternal]);

  const currentIdx = posts.findIndex((p) => p.id === post.id || p.slug === post.slug);
  const prevPost = currentIdx > 0 ? posts[currentIdx - 1] : null;
  const nextPost = currentIdx >= 0 && currentIdx < posts.length - 1 ? posts[currentIdx + 1] : null;

  const formattedDate = new Date(post.publishedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleCopyLink = async () => {
    try {
      const shareUrl = typeof window !== 'undefined' ? window.location.href : post.url;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="reader-shell">
      <div className="reader-card">
        {/* Top Page Action Strip */}
        <div className="reader-topbar">
          <button type="button" onClick={onClose} className="reader-back-link">
            <ArrowLeft className="glyph-sm" aria-hidden="true" />
            <span>Back to Homepage</span>
          </button>

          <div className="reader-topbar-actions">
            <span className="reader-category-tag">
              {post.categories.join(' / ') || 'Article'}
            </span>

            <button type="button" onClick={handleCopyLink} className="reader-copy-btn">
              {copied ? (
                <>
                  <Check className="glyph-14 glyph-navy" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="glyph-14" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Standalone Article / Page Body */}
        <article className="reader-article">
          <div className="story-meta-row">
            <span className="story-kicker">{post.categories.join(' / ')}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{post.readingMinutes} min read</span>
            {post.location && (
              <>
                <span aria-hidden="true">·</span>
                <span>{post.location}</span>
              </>
            )}
          </div>

          <h1 className="reader-title">
            {post.title}
          </h1>

          <div className="reader-byline">
            <span className="writing-domain-strong">{content.brand.fullName}</span>
            <span aria-hidden="true">·</span>
            <span>{content.about.subtitle}</span>
          </div>

          {!hasInlineImages && post.coverImage && !coverFailed && (
            <figure className="reader-cover-figure">
              <img
                src={post.coverImage}
                alt={post.title}
                referrerPolicy="no-referrer"
                loading="eager"
                onError={() => setCoverFailed(true)}
                className="reader-cover-img"
              />
            </figure>
          )}

          <div className="reader-prose-wrap">{renderedBody}</div>

          {/* Previous / Next Article Navigation */}
          {currentIdx >= 0 && (prevPost || nextPost) && (
            <div className="reader-pager">
              {prevPost ? (
                <a
                  href={getPostHref(prevPost)}
                  onClick={(e) => {
                    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectPost(prevPost);
                    }
                  }}
                  className="reader-pager-card is-prev"
                >
                  <span className="case-pager-kicker">
                    <ArrowLeft className="glyph-14" aria-hidden="true" />
                    <span>Newer Article</span>
                  </span>
                  <span className="reader-pager-title">
                    {prevPost.title}
                  </span>
                </a>
              ) : (
                <div />
              )}

              {nextPost && (
                <a
                  href={getPostHref(nextPost)}
                  onClick={(e) => {
                    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectPost(nextPost);
                    }
                  }}
                  className="reader-pager-card is-next"
                >
                  <span className="case-pager-kicker">
                    <span>Older Article</span>
                    <ArrowRight className="glyph-14" aria-hidden="true" />
                  </span>
                  <span className="reader-pager-title">
                    {nextPost.title}
                  </span>
                </a>
              )}
            </div>
          )}

          <div className="reader-footer-bar">
            <button type="button" onClick={onClose} className="reader-home-btn">
              <ArrowLeft className="glyph-sm" aria-hidden="true" />
              <span>Return to Homepage</span>
            </button>
          </div>
        </article>
      </div>
    </main>
  );
};
