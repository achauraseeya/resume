import React, {useEffect, useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowLeft, ArrowRight, ArrowUpRight, PenSquare, X} from 'lucide-react';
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
    <section
      id="works"
      className="border-b border-white/10 bg-[#090D16] py-18 text-[#F8F6F0] lg:py-26"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        {/* Section Header + Animated Seismic Response Waveform */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <motion.div
            initial={{opacity: 0, y: 18}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 'some'}}
            transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-7"
          >
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#C8A25A] uppercase">
                {worksSection.eyebrow}
              </p>
              {isAdmin && onEditSection && (
                <button
                  type="button"
                  onClick={onEditSection}
                  className="inline-flex items-center gap-1.5 rounded border border-[#C8A25A]/60 bg-[#C8A25A]/10 px-2.5 py-1 text-[11px] font-semibold text-[#C8A25A] transition-colors hover:bg-[#C8A25A]/20"
                >
                  <PenSquare className="h-3 w-3" aria-hidden="true" />
                  <span>Edit Works</span>
                </button>
              )}
            </div>
            <h2 className="mt-3 font-serif-display text-3xl font-semibold tracking-tight text-[#F8F6F0] sm:text-5xl">
              {worksSection.heading}
            </h2>
            <p className="mt-4 max-w-2xl text-justify text-[15.5px] leading-[1.72] text-[#CBD5E1]">
              {worksSection.description}
            </p>
          </motion.div>

          {/* Subtle Seismic Waveform Strip */}
          <motion.div
            initial={{opacity: 0, y: 16}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 'some'}}
            transition={{duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-5"
          >
            <div className="rounded-lg border border-white/10 bg-[#0F1624] px-4 py-3">
              <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                <span>{worksSection.waveformLabel}</span>
                <span className="font-mono-tabular text-[#C8A25A]">{worksSection.waveformTag}</span>
              </div>
              <svg viewBox="0 0 360 48" className="mt-1.5 h-11 w-full" fill="none" aria-hidden="true">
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

        {/* Alex Rivera Style Interactive Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter structural engineering works"
          className="mt-10 flex flex-wrap items-center gap-2 border-b border-white/10 pb-5"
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
                className={`relative min-h-[40px] rounded-md px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A] ${
                  active
                    ? 'text-[#090D16]'
                    : 'bg-white/5 text-[#CBD5E1] hover:bg-white/10 hover:text-[#F8F6F0]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="worksFilterIndicator"
                    transition={{type: 'spring', stiffness: 380, damping: 32}}
                    className="absolute inset-0 rounded-md bg-[#C8A25A]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        {/* Marrakesh-Inspired Staggered Asymmetric Masonry Works Grid */}
        <motion.div
          layout
          className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-12 md:items-start lg:gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredWorks.map((work, idx) => {
              let colClass = 'md:col-span-6';
              let aspectClass = 'aspect-[16/10]';
              if (selectedCategory === 'All Works') {
                const pairPos = idx % 4;
                if (pairPos === 0 || pairPos === 3) {
                  colClass = 'md:col-span-7';
                  aspectClass = 'aspect-[16/10]';
                } else {
                  colClass = 'md:col-span-5 md:mt-10';
                  aspectClass = 'aspect-[4/3]';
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
                  className={`group ${colClass}`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveWork(work)}
                    className="block w-full overflow-hidden rounded-lg border border-white/12 bg-[#0F1624] text-left transition-colors duration-200 hover:border-[#C8A25A]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A]"
                  >
                    <div className={`relative w-full overflow-hidden ${aspectClass}`}>
                      {coverSrc && (
                        <img
                          src={coverSrc}
                          alt={work.imageAlt}
                          width={960}
                          height={640}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/25 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-75" />

                      {/* Marrakesh-Style Rotating Circular Corner Action Badge */}
                      <span
                        aria-hidden="true"
                        className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#090D16]/75 text-[#F8F6F0] backdrop-blur-sm transition-all duration-300 group-hover:rotate-45 group-hover:border-[#C8A25A] group-hover:bg-[#C8A25A] group-hover:text-[#090D16]"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>

                    <div className="p-6 sm:p-7">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                        <span className="font-mono-tabular font-semibold text-[#C8A25A]">
                          {work.index}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{work.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{work.year}</span>
                      </div>

                      <h3 className="mt-2.5 font-serif-display text-2xl font-semibold leading-snug text-[#F8F6F0] transition-colors group-hover:text-[#C8A25A]">
                        {work.title}
                      </h3>

                      <p className="mt-2 text-xs font-medium text-[#CBD5E1]">
                        {work.institution} · {work.advisorOrRole}
                      </p>

                      <p className="mt-3 line-clamp-2 text-justify text-sm leading-[1.68] text-[#94A3B8]">
                        {work.summary}
                      </p>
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080E]/85 p-4 backdrop-blur-sm sm:p-6"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveWork(null);
            }}
          >
            <motion.div
              initial={{opacity: 0, y: 20, scale: 0.98}}
              animate={{opacity: 1, y: 0, scale: 1}}
              exit={{opacity: 0, y: 12, scale: 0.98}}
              transition={{duration: 0.28, ease: [0.16, 1, 0.3, 1]}}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-white/15 bg-[#0F1624] text-[#F8F6F0] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveWork(null)}
                aria-label="Close case study"
                className="sticky top-4 float-right z-20 mr-4 mt-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#090D16]/85 text-[#F8F6F0] backdrop-blur-sm transition-colors hover:border-[#C8A25A] hover:text-[#C8A25A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="aspect-[16/9] w-full overflow-hidden bg-[#090D16]">
                <img
                  src={resolveSiteAssetUrl(activeWork.image)}
                  alt={activeWork.imageAlt}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                  <span className="font-mono-tabular font-semibold text-[#C8A25A]">
                    Case Study {activeWork.index}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeWork.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{activeWork.year}</span>
                </div>

                <h3
                  id="case-study-title"
                  className="mt-3 font-serif-display text-3xl font-semibold leading-tight text-[#F8F6F0] sm:text-4xl"
                >
                  {activeWork.title}
                </h3>

                <p className="mt-2 text-sm font-medium text-[#C8A25A]">
                  {activeWork.institution} · {activeWork.advisorOrRole}
                </p>

                <p className="mt-5 text-justify text-[15.5px] leading-[1.78] text-[#CBD5E1]">
                  {activeWork.summary}
                </p>

                <div className="mt-7 border-t border-white/10 pt-6">
                  <h4 className="text-xs font-semibold tracking-[0.12em] text-[#C8A25A] uppercase">
                    Methodology &amp; Engineering Scope
                  </h4>
                  <ul className="mt-4 space-y-3 text-justify text-sm leading-[1.7] text-[#E2E8F0]">
                    {activeWork.methodology.map((step, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="font-mono-tabular mt-0.5 text-xs font-semibold text-[#C8A25A]">
                          0{i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-[#94A3B8] uppercase">
                      Deliverables
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#F8F6F0]">
                      {activeWork.deliverables}
                    </p>
                  </div>

                  {activeWork.externalUrl && (
                    <a
                      href={activeWork.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md bg-[#C8A25A] px-4 py-2 text-xs font-semibold text-[#090D16] transition-colors hover:bg-[#D9B672]"
                    >
                      <span>Visit Live Portal</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div className="mt-7 grid grid-cols-1 gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
                  {prevWork ? (
                    <button
                      type="button"
                      onClick={() => setActiveWork(prevWork)}
                      className="flex flex-col items-start rounded-md border border-white/10 bg-[#090D16] p-3.5 text-left transition-colors hover:border-[#C8A25A]"
                    >
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#94A3B8]">
                        <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                        <span>Previous Work</span>
                      </span>
                      <span className="mt-1 line-clamp-1 font-serif-display text-base font-semibold text-[#F8F6F0]">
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
                      className="flex flex-col items-end rounded-md border border-white/10 bg-[#090D16] p-3.5 text-right transition-colors hover:border-[#C8A25A]"
                    >
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#94A3B8]">
                        <span>Next Work</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                      <span className="mt-1 line-clamp-1 font-serif-display text-base font-semibold text-[#F8F6F0]">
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
