import React, {useEffect, useMemo, useRef, useState} from 'react';
import {motion} from 'motion/react';
import {X, ArrowLeft, ArrowRight, Check, Copy, ExternalLink} from 'lucide-react';
import {BlogPost} from '../data/posts';
import {useSiteContent} from '../context/SiteContentContext';
import {renderSanitizedBloggerHtml} from '../utils/safeHtmlRenderer';

interface ArticleReaderModalProps {
  post: BlogPost | null;
  posts: BlogPost[];
  onClose: () => void;
  onSelectPost: (post: BlogPost) => void;
}

export const ArticleReaderModal: React.FC<ArticleReaderModalProps> = ({
  post,
  posts,
  onClose,
  onSelectPost,
}) => {
  const {content} = useSiteContent();
  const [copied, setCopied] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [lazyBodyHtml, setLazyBodyHtml] = useState<string>('');
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!post) return;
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

  useEffect(() => {
    if (!post) return;
    setScrollProgress(0);
    if (overlayRef.current) {
      overlayRef.current.scrollTop = 0;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [post, onClose]);

  const handleScroll = () => {
    const el = overlayRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) {
      setScrollProgress(100);
      return;
    }
    setScrollProgress(Math.min(100, Math.round((el.scrollTop / max) * 100)));
  };

  const renderedBody = useMemo(() => {
    if (!post) return null;
    return renderSanitizedBloggerHtml(post.contentHtml || lazyBodyHtml);
  }, [post, lazyBodyHtml]);

  if (!post) return null;

  const currentIdx = posts.findIndex((p) => p.id === post.id);
  const prevPost = currentIdx > 0 ? posts[currentIdx - 1] : null;
  const nextPost = currentIdx >= 0 && currentIdx < posts.length - 1 ? posts[currentIdx + 1] : null;

  const formattedDate = new Date(post.publishedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(post.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      ref={overlayRef}
      onScroll={handleScroll}
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-reader-title"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#0B1220]/80 p-0 sm:p-6 lg:p-10 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{opacity: 0, y: 18}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.25, ease: [0.16, 1, 0.3, 1]}}
        className="relative w-full max-w-3xl bg-[#FBF9F5] shadow-2xl sm:rounded-lg sm:border sm:border-[#E4DFD4]"
      >
        {/* Sticky Reader Top Strip + Reading Progress Line */}
        <div className="sticky top-0 z-10 border-b border-[#E4DFD4] bg-[#FBF9F5]/95 backdrop-blur-sm sm:rounded-t-lg">
          <div className="flex items-center justify-between gap-4 px-6 py-4 sm:px-10">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[38px] items-center gap-2 text-xs font-semibold text-[#57534E] transition-colors hover:text-[#141413] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] rounded-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Articles</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] transition-colors hover:border-[#0B1220]"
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

              <a
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                title="Open permanent link on achaurasiya.com.np"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] transition-colors hover:border-[#0B1220]"
              >
                <span>Permalink</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close reader"
                className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-md border border-[#D6CEBE] bg-white text-[#141413] transition-colors hover:border-[#0B1220]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="h-[2px] w-full bg-[#E4DFD4]">
            <div
              className="h-full bg-[#9A6B2F] transition-[width] duration-100"
              style={{width: `${scrollProgress}%`}}
            />
          </div>
        </div>

        {/* Article Body */}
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

          <h1
            id="article-reader-title"
            className="mt-4 font-serif-display text-3xl font-semibold leading-[1.15] tracking-tight text-[#141413] sm:text-4xl"
          >
            {post.title}
          </h1>

          <div className="mt-5 flex items-center gap-3 border-b border-[#E4DFD4] pb-6 text-xs text-[#57534E]">
            <span className="font-semibold text-[#141413]">{content.brand.fullName}</span>
            <span aria-hidden="true">·</span>
            <span>{content.about.subtitle}</span>
          </div>

          <div className="mt-8 max-w-[68ch] text-justify">{renderedBody}</div>

          {/* Previous / Next Article Navigation */}
          <div className="mt-12 grid grid-cols-1 gap-4 border-t border-[#E4DFD4] pt-8 sm:grid-cols-2">
            {prevPost ? (
              <button
                type="button"
                onClick={() => onSelectPost(prevPost)}
                className="flex flex-col items-start rounded-lg border border-[#E4DFD4] bg-white p-4 text-left transition-colors hover:border-[#0B1220]"
              >
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E]">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Newer Article</span>
                </span>
                <span className="mt-1.5 line-clamp-2 font-serif-display text-lg font-semibold text-[#141413]">
                  {prevPost.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextPost && (
              <button
                type="button"
                onClick={() => onSelectPost(nextPost)}
                className="flex flex-col items-end rounded-lg border border-[#E4DFD4] bg-white p-4 text-right transition-colors hover:border-[#0B1220]"
              >
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E]">
                  <span>Older Article</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-1.5 line-clamp-2 font-serif-display text-lg font-semibold text-[#141413]">
                  {nextPost.title}
                </span>
              </button>
            )}
          </div>
        </article>
      </motion.div>
    </div>
  );
};
