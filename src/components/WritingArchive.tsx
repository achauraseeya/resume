import React, {useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Search, ArrowRight, BookOpen, PenSquare} from 'lucide-react';
import {BlogPost} from '../data/posts';
import {useSiteContent} from '../context/SiteContentContext';

interface WritingArchiveProps {
  posts: BlogPost[];
  getPostHref?: (post: BlogPost) => string;
  onSelectPost: (post: BlogPost) => void;
  onEditSection?: () => void;
}

function formatEditorialDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

const ArticleThumbnail: React.FC<{src: string; title: string; className?: string}> = ({
  src,
  title,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EBE6DF] p-6 text-center ${className}`}
      >
        <BookOpen className="h-6 w-6 text-[#1E3A5F]/60" aria-hidden="true" />
        <span className="mt-2 line-clamp-2 font-serif-display text-sm font-medium text-[#57534E]">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${className}`}
    />
  );
};

export const WritingArchive: React.FC<WritingArchiveProps> = ({
  posts,
  getPostHref,
  onSelectPost,
  onEditSection,
}) => {
  const handleArticleClick = (e: React.MouseEvent<HTMLAnchorElement>, post: BlogPost) => {
    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      onSelectPost(post);
    }
  };
  const {content, isAdmin} = useSiteContent();
  const {writingSection} = content;

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const post of posts) {
      for (const cat of post.categories) {
        if (cat.trim()) set.add(cat.trim());
      }
    }
    return ['All', ...Array.from(set)];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === 'All' || post.categories.includes(selectedCategory);
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.categories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [posts, selectedCategory, searchQuery]);

  const isDefaultView = selectedCategory === 'All' && !searchQuery.trim();
  const leadArticle = isDefaultView && filteredPosts.length > 0 ? filteredPosts[0] : null;
  const secondaryFeatures = isDefaultView
    ? filteredPosts.slice(1, 4)
    : filteredPosts;
  const archiveRows = isDefaultView ? filteredPosts.slice(4) : [];

  return (
    <section id="writing" className="border-b border-[#E4DFD4] bg-[#FBF9F5] py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <motion.div
          initial={{opacity: 0, y: 16}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 'some'}}
          transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#9A6B2F] uppercase">
                {writingSection.eyebrow}
              </p>
              {isAdmin && onEditSection && (
                <button
                  type="button"
                  onClick={onEditSection}
                  className="inline-flex items-center gap-1.5 rounded border border-[#C8A25A] bg-[#090D16] px-2.5 py-0.5 text-[11px] font-semibold text-[#C8A25A] transition-colors hover:bg-[#1E293B]"
                >
                  <PenSquare className="h-3 w-3" aria-hidden="true" />
                  <span>Edit Heading</span>
                </button>
              )}
            </div>
            <h2 className="mt-3 font-serif-display text-3xl font-semibold tracking-tight text-[#141413] sm:text-4xl">
              {writingSection.heading}
            </h2>
            <p className="mt-3 text-justify text-[15.5px] leading-[1.7] text-[#57534E]">
              {writingSection.descriptionLead}{' '}
              <span className="font-semibold text-[#141413]">{writingSection.domainLabel}</span>.
            </p>
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#78716C]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search articles"
              className="min-h-[42px] w-full rounded-md border border-[#D6CEBE] bg-white pr-4 pl-10 text-sm text-[#141413] placeholder-[#A8A29E] focus:border-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#0B1220]/15"
            />
          </div>
        </motion.div>

        <div
          role="tablist"
          aria-label="Filter articles by topic"
          className="mt-8 flex flex-wrap items-center gap-1.5 border-b border-[#E4DFD4] pb-4"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`relative min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] ${
                  active
                    ? 'text-[#F8F6F0]'
                    : 'bg-[#F3EFE6] text-[#57534E] hover:bg-[#E7E1D4] hover:text-[#141413]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="writingTopicBg"
                    transition={{type: 'spring', stiffness: 380, damping: 32}}
                    className="absolute inset-0 rounded-md bg-[#0B1220]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {filteredPosts.length === 0 && (
          <div className="mt-10 rounded-lg border border-[#E4DFD4] bg-white px-6 py-12 text-center">
            <p className="font-serif-display text-2xl font-semibold text-[#141413]">
              No matching articles found
            </p>
            <p className="mt-2 text-sm text-[#57534E]">
              Try clearing your search term or switching back to all topics.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-5 inline-flex min-h-[40px] items-center rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2 text-xs font-semibold text-[#141413] hover:border-[#0B1220]"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Tier 1: Lead Editorial Story */}
        {leadArticle && (
          <motion.article
            initial={{opacity: 0, y: 18}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 'some'}}
            transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
            whileHover={{y: -3}}
            className="group mt-10 overflow-hidden rounded-lg border border-[#E4DFD4] bg-white transition-colors duration-150 hover:border-[#C8A25A] shadow-xs"
          >
            <a
              href={getPostHref ? getPostHref(leadArticle) : leadArticle.url}
              onClick={(e) => handleArticleClick(e, leadArticle)}
              className="grid w-full grid-cols-1 text-left lg:grid-cols-12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220]"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#F3EFE6] lg:col-span-7 lg:aspect-auto lg:min-h-[360px]">
                <ArticleThumbnail src={leadArticle.coverImage} title={leadArticle.title} />
              </div>
              <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                    <span className="font-semibold text-[#9A6B2F]">Lead Article</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadArticle.categories.join(' / ')}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {formatEditorialDate(leadArticle.publishedAt)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{leadArticle.readingMinutes} min read</span>
                  </div>

                  <h3 className="mt-4 font-serif-display text-2xl font-semibold leading-[1.16] text-[#141413] transition-colors group-hover:text-[#1E3A5F] sm:text-3xl">
                    {leadArticle.title}
                  </h3>
                  <p className="mt-4 text-justify text-[15px] leading-[1.72] text-[#44403C]">
                    {leadArticle.excerpt}
                  </p>
                </div>

                <div className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#1E3A5F]">
                  <span>Read Full Article</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </a>
          </motion.article>
        )}

        {/* Tier 2: Secondary Feature Articles */}
        {secondaryFeatures.length > 0 && (
          <motion.div
            layout
            className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {secondaryFeatures.map((post, idx) => (
                <motion.article
                  key={post.id}
                  layout
                  initial={{opacity: 0, y: 16}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, scale: 0.96}}
                  transition={{duration: 0.32, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1]}}
                  whileHover={{y: -4}}
                  className="group flex flex-col overflow-hidden rounded-lg border border-[#E4DFD4] bg-white transition-colors duration-150 hover:border-[#C8A25A] shadow-xs"
                >
                  <a
                    href={getPostHref ? getPostHref(post) : post.url}
                    onClick={(e) => handleArticleClick(e, post)}
                    className="flex h-full w-full flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220]"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#E4DFD4] bg-[#F3EFE6]">
                      <ArticleThumbnail src={post.coverImage} title={post.title} />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#57534E]">
                          <span>{post.categories.join(' / ')}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">
                            {formatEditorialDate(post.publishedAt)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{post.readingMinutes} min</span>
                        </div>

                        <h3 className="mt-3 font-serif-display text-xl font-semibold leading-snug text-[#141413] transition-colors group-hover:text-[#1E3A5F]">
                          {post.title}
                        </h3>

                        <p className="mt-3 line-clamp-3 text-justify text-sm leading-[1.68] text-[#44403C]">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="mt-5 inline-flex items-center gap-1.5 pt-3 text-xs font-semibold text-[#1E3A5F]">
                        <span>Read Article</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </a>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Tier 3: Editorial Archive Ledger */}
        {archiveRows.length > 0 && (
          <div className="mt-12">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-[#57534E] uppercase">
              Earlier Dispatches &amp; Archive
            </h3>
            <div className="mt-4 divide-y divide-[#E4DFD4] rounded-lg border border-[#E4DFD4] bg-white">
              {archiveRows.map((post) => (
                <article key={post.id} className="group">
                  <a
                    href={getPostHref ? getPostHref(post) : post.url}
                    onClick={(e) => handleArticleClick(e, post)}
                    className="flex w-full flex-col justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#FBF9F5] sm:flex-row sm:items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220]"
                  >
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                        <span className="font-medium text-[#9A6B2F]">
                          {post.categories.join(' / ')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {formatEditorialDate(post.publishedAt)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{post.readingMinutes} min read</span>
                      </div>
                      <h4 className="mt-1.5 font-serif-display text-xl font-semibold text-[#141413] transition-colors group-hover:text-[#1E3A5F]">
                        {post.title}
                      </h4>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#1E3A5F]">
                      <span>Read Article</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </a>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
