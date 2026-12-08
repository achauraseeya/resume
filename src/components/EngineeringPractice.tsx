import React, {useEffect, useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowLeft, ArrowRight, ArrowUpRight, PenSquare, X} from './Icons';
import {useSiteContent} from '../context/SiteContentContext';
import {EngineeringWorkItem} from '../types/siteContent';
import {resolveSiteAssetUrl} from '../utils/assetResolver';

type WorkCategory = 'All Works' | EngineeringWorkItem['category'];

const FILTER_CATEGORIES: WorkCategory[] = [
  'All Works',
  'Seismic Research',
  'Public Infrastructure',
  'Digital Platforms',
];

interface EngineeringPracticeProps {
  onEditSection?: () => void;
}

export const EngineeringPractice: React.FC<EngineeringPracticeProps> = ({onEditSection}) => {
  const {content, isAdmin} = useSiteContent();
  const {worksSection} = content;
  const works = worksSection.items;

  const [selectedCategory, setSelectedCategory] = useState<WorkCategory>('All Works');
  const [activeWork, setActiveWork] = useState<EngineeringWorkItem | null>(null);

  const filteredWorks = useMemo(() => {
    if (selectedCategory === 'All Works') return works;
    return works.filter((item) => item.category === selectedCategory);
  }, [works, selectedCategory]);

  useEffect(() => {
    if (!activeWork) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveWork(null);
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeWork]);

  const activeWorkIdx = activeWork ? works.findIndex((item) => item.id === activeWork.id) : -1;
  const prevWork = activeWorkIdx > 0 ? works[activeWorkIdx - 1] : null;
  const nextWork = activeWorkIdx >= 0 && activeWorkIdx < works.length - 1 ? works[activeWorkIdx + 1] : null;

  return (
    <section id="works" className="works-section">
      <div className="section-container">
        {/* Section Header + Animated Seismic Response Waveform */}
        <div className="works-intro-grid">
          <motion.div
            initial={{opacity: 0, y: 18}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 'some'}}
            transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
            className="works-intro-copy"
          >
            <div className="section-header-bar">
              <p className="section-eyebrow section-eyebrow-dark">
                {worksSection.eyebrow}
              </p>
              {isAdmin && onEditSection && (
                <button
                  type="button"
                  onClick={onEditSection}
                  className="admin-edit-pill admin-edit-pill-dark"
                >
                  <PenSquare className="glyph-xs" aria-hidden="true" />
                  <span>Edit Works</span>
                </button>
              )}
            </div>
            <h2 className="section-heading-lg section-heading-light">
              {worksSection.heading}
            </h2>
            <p className="works-intro-desc">
              {worksSection.description}
            </p>
          </motion.div>

          {/* Subtle Seismic Waveform Strip */}
          <motion.div
            initial={{opacity: 0, y: 16}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 'some'}}
            transition={{duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1]}}
            className="works-waveform-col"
          >
            <div className="works-waveform-card">
              <div className="works-waveform-meta">
                <span>{worksSection.waveformLabel}</span>
                <span className="font-mono-tabular works-waveform-tag">{worksSection.waveformTag}</span>
              </div>
              <svg viewBox="0 0 360 48" className="works-waveform-svg" fill="none" aria-hidden="true">
                <line
                  x1="0"
                  y1="24"
                  x2="360"
                  y2="24"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="1"
                />
                <motion.path
                  d="M0 24 L28 24 L38 17 L46 33 L56 10 L66 40 L76 5 L88 44 L100 7 L112 40 L124 12 L136 34 L148 16 L162 30 L176 19 L192 28 L210 21 L228 26 L248 23 L272 25 L360 24"
                  stroke="#C8A25A"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{pathLength: 0, opacity: 0.35}}
                  whileInView={{pathLength: 1, opacity: 1}}
                  viewport={{once: true, amount: 'some'}}
                  transition={{duration: 1.5, ease: 'easeInOut'}}
                />
              </svg>
            </div>
          </motion.div>
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter structural engineering works"
          className="works-tablist"
        >
          {FILTER_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`works-tab-btn ${active ? 'is-active' : ''}`}
              >
                {active && (
                  <motion.span
                    layoutId="worksFilterIndicator"
                    transition={{type: 'spring', stiffness: 380, damping: 32}}
                    className="works-tab-indicator"
                  />
                )}
                <span className="works-tab-label">{category}</span>
              </button>
            );
          })}
        </div>

        {/* Staggered Asymmetric Masonry Works Grid */}
        <motion.div layout className="works-masonry">
          <AnimatePresence mode="popLayout">
            {filteredWorks.map((work, idx) => {
              let spanClass = 'work-span-half';
              let isTall = false;
              if (selectedCategory === 'All Works') {
                const pairPos = idx % 4;
                if (pairPos === 0 || pairPos === 3) {
                  spanClass = 'work-span-wide';
                } else {
                  spanClass = 'work-span-narrow';
                  isTall = true;
                }
              }

              const coverSrc = resolveSiteAssetUrl(work.image);

              return (
                <motion.article
                  key={work.id}
                  layout
                  initial={{opacity: 0, y: 22}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, amount: 'some'}}
                  exit={{opacity: 0, scale: 0.96}}
                  transition={{duration: 0.42, delay: (idx % 2) * 0.08, ease: [0.16, 1, 0.3, 1]}}
                  className={spanClass}
                >
                  <button
                    type="button"
                    onClick={() => setActiveWork(work)}
                    className="work-card-btn"
                  >
                    <div className={`work-card-media ${isTall ? 'is-tall' : ''}`}>
                      {coverSrc && (
                        <img
                          src={coverSrc}
                          alt={work.imageAlt}
                          width={960}
                          height={640}
                          loading="lazy"
                          decoding="async"
                          className="work-card-photo"
                        />
                      )}
                      <div className="work-card-scrim" />

                      <span aria-hidden="true" className="work-card-badge">
                        <ArrowUpRight className="glyph-sm" />
                      </span>
                    </div>

                    <div className="work-card-body">
                      <div className="work-card-meta">
                        <span className="font-mono-tabular work-card-index">
                          {work.index}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{work.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{work.year}</span>
                      </div>

                      <span className="work-card-title">
                        {work.title}
                      </span>

                      <span className="work-card-org">
                        {work.institution} · {work.advisorOrRole}
                      </span>

                      <span className="work-card-summary">
                        {work.summary}
                      </span>
                    </div>
                  </button>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Interactive Case Study Lightbox Modal */}
      <AnimatePresence>
        {activeWork && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
            className="modal-backdrop"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveWork(null);
            }}
          >
            <motion.div
              initial={{opacity: 0, y: 20, scale: 0.98}}
              animate={{opacity: 1, y: 0, scale: 1}}
              exit={{opacity: 0, y: 12, scale: 0.98}}
              transition={{duration: 0.28, ease: [0.16, 1, 0.3, 1]}}
              className="case-modal-panel"
            >
              <button
                type="button"
                onClick={() => setActiveWork(null)}
                aria-label="Close case study"
                className="case-modal-close"
              >
                <X className="glyph-sm" aria-hidden="true" />
              </button>

              <div className="case-modal-cover">
                <img
                  src={resolveSiteAssetUrl(activeWork.image)}
                  alt={activeWork.imageAlt}
                  className="case-modal-cover-img"
                />
              </div>

              <div className="case-modal-body">
                <div className="work-card-meta">
                  <span className="font-mono-tabular work-card-index">
                    Case Study {activeWork.index}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeWork.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{activeWork.year}</span>
                </div>

                <h3 id="case-study-title" className="case-modal-title">
                  {activeWork.title}
                </h3>

                <p className="case-modal-org">
                  {activeWork.institution} · {activeWork.advisorOrRole}
                </p>

                <p className="case-modal-summary">
                  {activeWork.summary}
                </p>

                <div className="case-modal-scope">
                  <h4 className="case-modal-scope-heading">
                    Methodology &amp; Engineering Scope
                  </h4>
                  <ul className="case-modal-steps">
                    {activeWork.methodology.map((step, i) => (
                      <li key={i} className="case-modal-step">
                        <span className="font-mono-tabular case-modal-step-idx">
                          0{i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="case-modal-deliverables">
                  <div>
                    <p className="case-modal-deliv-label">
                      Deliverables
                    </p>
                    <p className="case-modal-deliv-val">
                      {activeWork.deliverables}
                    </p>
                  </div>

                  {activeWork.externalUrl && (
                    <a
                      href={activeWork.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="case-modal-portal-link"
                    >
                      <span>Visit Live Portal</span>
                      <ArrowUpRight className="glyph-14" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div className="case-modal-pager">
                  {prevWork ? (
                    <button
                      type="button"
                      onClick={() => setActiveWork(prevWork)}
                      className="case-pager-btn is-prev"
                    >
                      <span className="case-pager-kicker">
                        <ArrowLeft className="glyph-xs" aria-hidden="true" />
                        <span>Previous Work</span>
                      </span>
                      <span className="case-pager-title">
                        {prevWork.title}
                      </span>
                    </button>
                  ) : (
                    <div />
                  )}

                  {nextWork && (
                    <button
                      type="button"
                      onClick={() => setActiveWork(nextWork)}
                      className="case-pager-btn is-next"
                    >
                      <span className="case-pager-kicker">
                        <span>Next Work</span>
                        <ArrowRight className="glyph-xs" aria-hidden="true" />
                      </span>
                      <span className="case-pager-title">
                        {nextWork.title}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
