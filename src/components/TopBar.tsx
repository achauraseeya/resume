import React, {useState} from 'react';
import {motion, useScroll, useSpring} from 'motion/react';
import {ArrowUpRight, Menu, PenSquare, X} from './Icons';
import {useSiteContent} from '../context/SiteContentContext';
import {isSameSiteBloggerUrl} from '../services/bloggerSync';

interface TopBarProps {
  onEditNavigation?: () => void;
  onNavigateUrl?: (href: string) => boolean;
  onNavigateSection?: (hash: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  onEditNavigation,
  onNavigateUrl,
  onNavigateSection,
}) => {
  const {content, isAdmin} = useSiteContent();
  const [mobileOpen, setMobileOpen] = useState(false);
  const {scrollYProgress} = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const navItems = content.navigation;
  const {navWordmark, cvButtonLabel, cvDownloadUrl} = content.brand;

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }

    if (href.startsWith('#') && onNavigateSection) {
      e.preventDefault();
      onNavigateSection(href);
      setMobileOpen(false);
      return;
    }

    if (isSameSiteBloggerUrl(href) && onNavigateUrl) {
      if (onNavigateUrl(href)) {
        e.preventDefault();
        setMobileOpen(false);
      }
    }
  };

  return (
    <header className="site-header">
      <div className="section-container header-inner">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => handleNavClick(e, '#top')}
          className="brand-wordmark"
        >
          {navWordmark}
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="primary-nav">
          {navItems.map((item) => {
            const isSameSite = isSameSiteBloggerUrl(item.href);
            const isExternal = /^https?:\/\//i.test(item.href) && !isSameSite;
            return (
              <a
                key={item.id || item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                {...(isExternal ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
                className="primary-nav-link"
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Admin Quick Edit */}
        <div className="header-actions">
          {isAdmin && onEditNavigation && (
            <button
              type="button"
              onClick={onEditNavigation}
              title="Edit navigation & SEO settings"
              className="header-edit-btn"
            >
              <PenSquare className="glyph-14" aria-hidden="true" />
              <span>Edit Site</span>
            </button>
          )}

          {cvDownloadUrl && (
            <a
              href={cvDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="header-cv-btn"
            >
              <span>{cvButtonLabel}</span>
              <ArrowUpRight className="glyph-14" aria-hidden="true" />
            </a>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="mobile-menu-toggle"
          >
            {mobileOpen ? <X className="glyph-md" /> : <Menu className="glyph-md" />}
          </button>
        </div>
      </div>

      {/* Scroll-linked Gold Progress Hairline */}
      <motion.div
        aria-hidden="true"
        style={{scaleX, transformOrigin: '0% 50%'}}
        className="scroll-progress-rule"
      />

      {mobileOpen && (
        <div className="mobile-drawer">
          <nav aria-label="Mobile navigation" className="mobile-nav-list">
            {navItems.map((item) => {
              const isSameSite = isSameSiteBloggerUrl(item.href);
              const isExternal = /^https?:\/\//i.test(item.href) && !isSameSite;
              return (
                <a
                  key={item.id || item.href}
                  href={item.href}
                  {...(isExternal ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
                  onClick={(e) => {
                    handleNavClick(e, item.href);
                    setMobileOpen(false);
                  }}
                  className="mobile-nav-link"
                >
                  {item.label}
                </a>
              );
            })}
            {isAdmin && onEditNavigation && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onEditNavigation();
                }}
                className="mobile-edit-btn"
              >
                <PenSquare className="glyph-sm" aria-hidden="true" />
                <span>Edit Site</span>
              </button>
            )}
            {cvDownloadUrl && (
              <a
                href={cvDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="mobile-cv-btn"
              >
                <span>{cvButtonLabel}</span>
                <ArrowUpRight className="glyph-sm" aria-hidden="true" />
              </a>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};
