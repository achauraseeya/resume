import React, {lazy, Suspense, useEffect, useState} from 'react';
import {AnimatePresence, motion, useMotionValue, useSpring, useTransform} from 'motion/react';
import {ArrowDown, ArrowUpRight, Camera, PenSquare} from './Icons';
import {useSiteContent} from '../context/SiteContentContext';
import {resolveSiteAssetUrl} from '../utils/assetResolver';
import {isSameSiteBloggerUrl} from '../services/bloggerSync';
import {AnimatedCounter} from './AnimatedCounter';

const HeroPortraitStudioModal = lazy(() =>
  import('./HeroPortraitStudioModal').then((m) => ({default: m.HeroPortraitStudioModal}))
);

interface HeroSectionProps {
  postCount: number;
  onEditSection?: () => void;
  onNavigateUrl?: (href: string) => boolean;
}

const ROLE_TONE_CLASSES: Record<string, string> = {
  structural: 'role-tone-structural',
  moud: 'role-tone-moud',
  msrit: 'role-tone-msrit',
  writer: 'role-tone-writer',
};

const ROLE_DOT_CLASSES: Record<string, string> = {
  structural: 'role-dot-structural',
  moud: 'role-dot-moud',
  msrit: 'role-dot-msrit',
  writer: 'role-dot-writer',
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  postCount,
  onEditSection,
  onNavigateUrl,
}) => {
  const {content, isAdmin, updateContentPreview} = useSiteContent();
  const [studioOpen, setStudioOpen] = useState(false);
  const [activeRoleIdx, setActiveRoleIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const {hero, brand} = content;
  const roleSlides = hero.roleSlides;
  const safeSlideIdx = roleSlides.length > 0 ? activeRoleIdx % roleSlides.length : 0;
  const activeRole = roleSlides[safeSlideIdx];
  const activePortraitUrl = resolveSiteAssetUrl(hero.portraitImage);

  useEffect(() => {
    if (isPaused || roleSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveRoleIdx((prev) => (prev + 1) % roleSlides.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isPaused, roleSlides.length]);

  // Interactive 3D tilt for the transparent subject cutout
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, {stiffness: 110, damping: 24});
  const springY = useSpring(mouseY, {stiffness: 110, damping: 24});
  const rotateY = useTransform(springX, [-0.5, 0.5], [-4.5, 4.5]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [3.5, -3.5]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleApplyPortrait = (dataUrl: string) => {
    updateContentPreview({
      ...content,
      hero: {
        ...hero,
        portraitImage: dataUrl,
      },
    });
  };

  const handleResetPortrait = () => {
    updateContentPreview({
      ...content,
      hero: {
        ...hero,
        portraitImage: 'preset:hero-cutout',
      },
    });
  };

  const portraitFilterClass =
    hero.portraitFinish === 'monochrome'
      ? 'finish-monochrome'
      : hero.portraitFinish === 'duotone'
      ? 'finish-duotone'
      : 'finish-natural';

  const metrics = hero.metrics.map((m) => {
    const lower = m.label.toLowerCase();
    if (lower === 'articles' || lower === 'long-form articles' || lower === 'long-form essays') {
      return {
        ...m,
        label: lower.includes('essay') ? 'Articles' : m.label,
        value: String(postCount),
      };
    }
    return m;
  });

  const navAboutHref = content.navigation.find((item) =>
    item.label.toLowerCase().includes('about') && /^https?:\/\//i.test(item.href)
  )?.href;
  const aboutMeUrl =
    hero.aboutCtaUrl?.trim() ||
    navAboutHref ||
    'https://www.achaurasiya.com.np/p/about-abhishek-chaurasiya.html';
  const aboutMeLabel = hero.aboutCtaLabel?.trim() || 'About Me';

  return (
    <section
      id="top"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="hero-section"
    >
      {/* Split Backdrop + Structural Elevation Pattern */}
      <div aria-hidden="true" className="hero-backdrop">
        <motion.div
          initial={{opacity: 0, x: -24}}
          animate={{opacity: 1, x: 0}}
          transition={{duration: 0.75, ease: [0.16, 1, 0.3, 1]}}
          className="hero-split-left"
        />
        <div className="hero-split-right" />
        <div className="hero-split-seam" />

        {/* Ambient Halo Behind Cutout */}
        <motion.div
          animate={{opacity: [0.35, 0.55, 0.35], scale: [0.98, 1.04, 0.98]}}
          transition={{duration: 7, repeat: Infinity, ease: 'easeInOut'}}
          className="hero-ambient-halo"
        />

        <svg
          viewBox="0 0 1440 780"
          fill="none"
          className="hero-truss-svg"
          preserveAspectRatio="xMidYMid slice"
        >
          <motion.path
            d="M0 500 L240 380 L480 500 L720 310 L960 500 L1200 380 L1440 500"
            stroke="#9A6B2F"
            strokeOpacity="0.48"
            strokeWidth="1"
            initial={{pathLength: 0}}
            animate={{pathLength: 1}}
            transition={{duration: 2.0, ease: [0.16, 1, 0.3, 1]}}
          />
          <motion.path
            d="M0 500 L1440 500 M240 380 L240 780 M480 500 L480 780 M960 500 L960 780 M1200 380 L1200 780"
            stroke="#1E3A5F"
            strokeOpacity="0.22"
            strokeWidth="0.7"
            initial={{pathLength: 0}}
            animate={{pathLength: 1}}
            transition={{duration: 1.7, delay: 0.2, ease: [0.16, 1, 0.3, 1]}}
          />
        </svg>
      </div>

      {/* Main Content Container */}
      <div className="section-container hero-content-wrap">
        {/* Top Utility Row: Subtle Coordinates & Admin-only Hero Controls */}
        <div className="hero-utility-row">
          <span className="font-mono-tabular hero-coordinates">
            {hero.coordinates}
          </span>

          {isAdmin && (
            <div className="hero-admin-controls">
              <button
                type="button"
                onClick={() => setStudioOpen(true)}
                className="hero-studio-btn"
              >
                <Camera className="glyph-14 glyph-violet" aria-hidden="true" />
                <span>Cutout Studio</span>
              </button>
              {onEditSection && (
                <button
                  type="button"
                  onClick={onEditSection}
                  className="hero-edit-btn"
                >
                  <PenSquare className="glyph-14" aria-hidden="true" />
                  <span>Edit Hero</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Centerpiece Hero Stage */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="hero-stage"
        >
          <motion.div
            initial={{opacity: 1, y: 0, scale: 1}}
            style={{rotateX, rotateY}}
            className="hero-portrait-frame"
          >
            <div className="hero-portrait-mask">
              {activePortraitUrl && (
                <img
                  src={activePortraitUrl}
                  alt={brand.fullName}
                  width={800}
                  height={800}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className={`hero-portrait-img ${portraitFilterClass}`}
                />
              )}
            </div>
          </motion.div>

          <div aria-hidden="true" className="hero-lower-scrim" />

          <div className="hero-headline-stack">
            <div className="hero-eyebrow-pill">
              <span className="eyebrow-bar-left" />
              <span className="hero-eyebrow-text">
                {hero.greetingEyebrow}
              </span>
              <span className="eyebrow-bar-right" />
            </div>

            <h1 className="hero-display-name">
              {hero.displayName}
            </h1>

            {activeRole && (
              <div className="hero-role-stage">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeRole.id}
                    initial={{opacity: 0, y: 20, scale: 0.96}}
                    animate={{opacity: 1, y: 0, scale: 1}}
                    exit={{opacity: 0, y: -18, scale: 0.96}}
                    transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
                    className="hero-role-inner"
                  >
                    <p
                      className={`hero-role-title ${
                        ROLE_TONE_CLASSES[activeRole.id] || `bg-gradient-to-r ${activeRole.gradientClass}`
                      }`}
                    >
                      {activeRole.title}
                    </p>
                    <p className="hero-role-subtitle">
                      {activeRole.subtitle}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}

            {roleSlides.length > 1 && (
              <div
                role="tablist"
                aria-label="Hero identity slider"
                className="hero-slider-dots"
              >
                {roleSlides.map((slide, idx) => {
                  const active = idx === safeSlideIdx;
                  const activeDotClass = ROLE_DOT_CLASSES[slide.id] || slide.accentBarClass;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={slide.title}
                      onClick={() => setActiveRoleIdx(idx)}
                      className={`hero-slider-dot ${active ? `is-active ${activeDotClass}` : ''}`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Supporting Editorial Intro + Actions */}
        <motion.div
          initial={{opacity: 0, y: 16}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1]}}
          className="hero-intro-band"
        >
          <p className="hero-summary-bio">
            {hero.summaryBio}
          </p>

          <div className="hero-cta-group">
            {brand.cvDownloadUrl && (
              <a
                href={brand.cvDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-cta-gradient"
              >
                <span>{hero.ctaLabel || brand.cvButtonLabel}</span>
                <ArrowUpRight className="glyph-14" aria-hidden="true" />
              </a>
            )}

            {aboutMeUrl && (() => {
              const isSameSite = isSameSiteBloggerUrl(aboutMeUrl);
              return (
                <a
                  href={aboutMeUrl}
                  {...(isSameSite ? {} : {target: '_blank', rel: 'noopener noreferrer'})}
                  onClick={(e) => {
                    if (
                      isSameSite &&
                      onNavigateUrl &&
                      e.button === 0 &&
                      !e.metaKey &&
                      !e.ctrlKey &&
                      !e.shiftKey &&
                      !e.altKey
                    ) {
                      if (onNavigateUrl(aboutMeUrl)) {
                        e.preventDefault();
                      }
                    }
                  }}
                  className="hero-cta-secondary"
                >
                  <span>{aboutMeLabel}</span>
                  <ArrowUpRight className="glyph-14 glyph-bronze" aria-hidden="true" />
                </a>
              );
            })()}
          </div>
        </motion.div>

        {/* Bottom Strip: Count-Up Metrics + Scroll Cue */}
        <div className="hero-metrics-band">
          <div className="hero-metrics-grid">
            {metrics.map((metric, idx) => (
              <motion.div
                key={`${metric.label}-${idx}`}
                initial={{opacity: 0, y: 12}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 'some'}}
                transition={{duration: 0.4, delay: idx * 0.06}}
                className="hero-metric-card"
              >
                <span className="font-mono-tabular hero-metric-value">
                  <AnimatedCounter value={metric.value} />
                </span>
                <span className="hero-metric-label">{metric.label}</span>
              </motion.div>
            ))}
          </div>

          <a
            href="#about"
            aria-label="Scroll to About section"
            className="hero-scroll-cue"
          >
            <span aria-hidden="true" className="hero-scroll-diamond" />
            <motion.span
              animate={{y: [0, 3, 0]}}
              transition={{duration: 1.5, repeat: Infinity, ease: 'easeInOut'}}
              className="hero-scroll-arrow"
            >
              <ArrowDown className="glyph-sm glyph-navy" aria-hidden="true" />
            </motion.span>
          </a>
        </div>
      </div>

      {/* Architectural Marquee Ribbon */}
      {hero.marqueeItems.length > 0 && (
        <div className="hero-marquee-ribbon">
          <div className="animate-editorial-marquee hero-marquee-track">
            {[...hero.marqueeItems, ...hero.marqueeItems].map((item, i) => (
              <span key={i} className="hero-marquee-item">
                <span className="hero-marquee-text">{item}</span>
                <span aria-hidden="true" className="hero-marquee-sep">
                  ·
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Transparent Portrait Upload Studio Modal (Admin Mode) */}
      {isAdmin && studioOpen && (
        <Suspense fallback={null}>
          <HeroPortraitStudioModal
            open={studioOpen}
            initialPreviewUrl={activePortraitUrl}
            hasCustomPortrait={hero.portraitImage !== 'preset:hero-cutout'}
            overlayLabel={hero.displayName}
            onClose={() => setStudioOpen(false)}
            onApply={handleApplyPortrait}
            onReset={handleResetPortrait}
          />
        </Suspense>
      )}
    </section>
  );
};
