import React, {useEffect, useMemo, useState} from 'react';
import {ArrowLeft, ArrowRight, Check, Copy} from 'lucide-react';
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
    <main className="min-h-[85vh] bg-[#FBF9F5] px-4 py-8 text-[#141413] sm:px-8 sm:py-12 lg:px-12">
      <div className="mx-auto max-w-3xl rounded-xl border border-[#E4DFD4] bg-white shadow-sm">
        {/* Top Page Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DFD4] px-6 py-4 sm:px-10">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-sm text-xs font-semibold text-[#57534E] transition-colors hover:text-[#141413] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Homepage</span>
          </button>

          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-[#C8A25A]/15 px-3 py-1 text-xs font-semibold text-[#8C6D28]">
              {post.categories.join(' / ') || 'Article'}
            </span>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] transition-colors hover:border-[#0B1220]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#1E3A5F]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Standalone Article / Page Body */}
        <article className="px-6 py-8 sm:px-10 sm:py-12">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
            <span className="font-semibold text-[#9A6B2F]">{post.categories.join(' / ')}</span>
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

          <h1 className="mt-4 font-serif-display text-3xl font-bold leading-[1.15] tracking-tight text-[#141413] sm:text-4xl">
            {post.title}
          </h1>

          <div className="mt-5 flex items-center gap-3 border-b border-[#E4DFD4] pb-6 text-xs text-[#57534E]">
            <span className="font-semibold text-[#141413]">{content.brand.fullName}</span>
            <span aria-hidden="true">·</span>
            <span>{content.about.subtitle}</span>
          </div>

          {!hasInlineImages && post.coverImage && !coverFailed && (
            <figure className="mt-8 overflow-hidden rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-2">
              <img
                src={post.coverImage}
                alt={post.title}
                referrerPolicy="no-referrer"
                loading="eager"
                onError={() => setCoverFailed(true)}
                className="mx-auto block h-auto max-h-[460px] w-auto max-w-full rounded object-contain"
              />
            </figure>
          )}

          <div className="mt-8 max-w-[68ch] text-justify">{renderedBody}</div>

          {/* Previous / Next Article Navigation for Blog Posts */}
          {currentIdx >= 0 && (prevPost || nextPost) && (
            <div className="mt-12 grid grid-cols-1 gap-4 border-t border-[#E4DFD4] pt-8 sm:grid-cols-2">
              {prevPost ? (
                <a
                  href={getPostHref(prevPost)}
                  onClick={(e) => {
                    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectPost(prevPost);
                    }
                  }}
                  className="flex flex-col items-start rounded-lg border border-[#E4DFD4] bg-white p-4 text-left transition-colors hover:border-[#0B1220]"
                >
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E]">
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Newer Article</span>
                  </span>
                  <span className="mt-1.5 line-clamp-2 font-serif-display text-lg font-semibold text-[#141413]">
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
                  className="flex flex-col items-end rounded-lg border border-[#E4DFD4] bg-white p-4 text-right transition-colors hover:border-[#0B1220]"
                >
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E]">
                    <span>Older Article</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 line-clamp-2 font-serif-display text-lg font-semibold text-[#141413]">
                    {nextPost.title}
                  </span>
                </a>
              )}
            </div>
          )}

          <div className="mt-10 flex items-center justify-between border-t border-[#E4DFD4] pt-6">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B1220] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E3A5F]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Homepage</span>
            </button>
          </div>
        </article>
      </div>
    </main>
  );
};
