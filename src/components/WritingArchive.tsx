import React, {useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight, BookOpen, PenSquare, Search} from './Icons';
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
      <div className={`story-thumb-fallback ${className}`}>
        <BookOpen className="glyph-lg glyph-navy" aria-hidden="true" />
        <span className="story-thumb-fallback-title">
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
      className={`story-thumb-img ${className}`}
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
    <section id="writing" className="writing-section">
      <div className="section-container">
        <motion.div
          initial={{opacity: 0, y: 16}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 'some'}}
          transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
          className="writing-top-row"
        >
          <div className="writing-intro">
            <div className="writing-eyebrow-row">
              <p className="section-eyebrow">
                {writingSection.eyebrow}
              </p>
              {isAdmin && onEditSection && (
                <button
                  type="button"
                  onClick={onEditSection}
                  className="admin-edit-pill"
                >
                  <PenSquare className="glyph-xs" aria-hidden="true" />
                  <span>Edit Heading</span>
                </button>
              )}
            </div>
            <h2 className="section-heading">
              {writingSection.heading}
            </h2>
            <p className="writing-desc">
              {writingSection.descriptionLead}{' '}
              <span className="writing-domain-strong">{writingSection.domainLabel}</span>.
            </p>
          </div>

          <div className="writing-search-wrap">
            <Search
              className="glyph-sm writing-search-icon"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search articles"
              className="writing-search-input"
            />
          </div>
        </motion.div>

        <div
          role="tablist"
          aria-label="Filter articles by topic"
          className="writing-topics-bar"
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
                className={`topic-tab-btn ${active ? 'is-active' : ''}`}
              >
                {active && (
                  <motion.span
                    layoutId="writingTopicBg"
                    transition={{type: 'spring', stiffness: 380, damping: 32}}
                    className="topic-tab-pill"
                  />
                )}
                <span className="works-tab-label">{cat}</span>
              </button>
            );
          })}
        </div>

        {filteredPosts.length === 0 && (
          <div className="writing-empty-box">
            <p className="writing-empty-title">
              No matching articles found
            </p>
            <p className="writing-empty-sub">
              Try clearing your search term or switching back to all topics.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="writing-reset-btn"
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
            className="lead-story-card"
          >
            <a
              href={getPostHref ? getPostHref(leadArticle) : leadArticle.url}
              onClick={(e) => handleArticleClick(e, leadArticle)}
              className="story-link lead-story-link"
            >
              <div className="lead-story-media">
                <ArticleThumbnail src={leadArticle.coverImage} title={leadArticle.title} />
              </div>
              <div className="lead-story-body">
                <div>
                  <div className="story-meta-row">
                    <span className="story-kicker">Lead Article</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadArticle.categories.join(' / ')}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {formatEditorialDate(leadArticle.publishedAt)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{leadArticle.readingMinutes} min read</span>
                  </div>

                  <h3 className="lead-story-title">
                    {leadArticle.title}
                  </h3>
                  <p className="lead-story-excerpt">
                    {leadArticle.excerpt}
                  </p>
                </div>

                <div className="lead-story-cta">
                  <span>Read Full Article</span>
                  <ArrowRight className="glyph-sm story-arrow" aria-hidden="true" />
                </div>
              </div>
            </a>
          </motion.article>
        )}

        {/* Tier 2: Secondary Feature Articles */}
        {secondaryFeatures.length > 0 && (
          <motion.div layout className="dispatch-grid">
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
                  className="dispatch-card"
                >
                  <a
                    href={getPostHref ? getPostHref(post) : post.url}
                    onClick={(e) => handleArticleClick(e, post)}
                    className="story-link dispatch-card-link"
                  >
                    <div className="dispatch-card-media">
                      <ArticleThumbnail src={post.coverImage} title={post.title} />
                    </div>

                    <div className="dispatch-card-body">
                      <div>
                        <div className="story-meta-row">
                          <span>{post.categories.join(' / ')}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">
                            {formatEditorialDate(post.publishedAt)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{post.readingMinutes} min</span>
                        </div>

                        <p className="dispatch-card-title">
                          {post.title}
                        </p>

                        <p className="dispatch-card-excerpt">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="dispatch-card-cta">
                        <span>Read Article</span>
                        <ArrowRight className="glyph-14 story-arrow" aria-hidden="true" />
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
          <div className="archive-ledger-section">
            <h3 className="archive-ledger-heading">
              Earlier Dispatches &amp; Archive
            </h3>
            <div className="archive-ledger-list">
              {archiveRows.map((post) => (
                <article key={post.id} className="archive-row-item">
                  <a
                    href={getPostHref ? getPostHref(post) : post.url}
                    onClick={(e) => handleArticleClick(e, post)}
                    className="story-link archive-row-link"
                  >
                    <div className="archive-row-main">
                      <div className="story-meta-row">
                        <span className="story-kicker">
                          {post.categories.join(' / ')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {formatEditorialDate(post.publishedAt)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{post.readingMinutes} min read</span>
                      </div>
                      <p className="archive-row-title">
                        {post.title}
                      </p>
                    </div>

                    <span className="archive-row-cta">
                      <span>Read Article</span>
                      <ArrowRight className="glyph-14 story-arrow" aria-hidden="true" />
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
