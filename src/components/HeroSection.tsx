import React, {useEffect, useState} from 'react';
import {AnimatePresence, motion, useMotionValue, useSpring, useTransform} from 'motion/react';
import {ArrowDown, ArrowUpRight, Camera} from 'lucide-react';
import {PROFILE_DATA} from '../data/profile';
import {AnimatedCounter} from './AnimatedCounter';
import {HeroPortraitStudioModal} from './HeroPortraitStudioModal';
import portraitCutoutImg from '../assets/images/abhishek_portrait_cutout.png';

const STORAGE_KEY = 'achaurasiya_hero_cutout_v2';

interface HeroRoleSlide {
  id: string;
  title: string;
  subtitle: string;
  gradientClass: string;
  accentBarClass: string;
}

const ROLE_SLIDES: HeroRoleSlide[] = [
  {
    id: 'structural',
    title: 'Structural Engineer',
    subtitle: 'Seismic Retrofit & Performance-Based Design · IIT Bombay',
    gradientClass: 'from-[#1D4ED8] via-[#6D28D9] to-[#DB2777]',
    accentBarClass: 'bg-gradient-to-r from-[#2563EB] to-[#DB2777]',
  },
  {
    id: 'moud',
    title: 'Government Civil Servant',
    subtitle: 'Engineer · Ministry of Urban Development, Government of Nepal',
    gradientClass: 'from-[#047857] via-[#0D9488] to-[#2563EB]',
    accentBarClass: 'bg-gradient-to-r from-[#059669] to-[#2563EB]',
  },
  {
    id: 'msrit',
    title: 'MSRIT Gold Medalist',
    subtitle: 'Top 2% Graduate · Particle Tuned Mass Damper Research',
    gradientClass: 'from-[#B45309] via-[#E11D48] to-[#7C3AED]',
    accentBarClass: 'bg-gradient-to-r from-[#D97706] to-[#E11D48]',
  },
  {
    id: 'writer',
    title: 'Essayist & Policy Analyst',
    subtitle: 'Macroeconomics, Sovereign Debt & South Asian Geopolitics',
    gradientClass: 'from-[#4338CA] via-[#9333EA] to-[#D97706]',
    accentBarClass: 'bg-gradient-to-r from-[#4F46E5] to-[#D97706]',
  },
];

const MARQUEE_ITEMS = [
  'Er. Abhishek Kumar Chaurasiya',
  'Structural Engineer',
  'Ministry of Urban Development, Nepal',
  'M.Tech, IIT Bombay',
  'Gold Medalist, MSRIT',
  'Performance-Based Seismic Design',
  'Macroeconomics & Geopolitics',
];

export const HeroSection: React.FC<{postCount: number}> = ({postCount}) => {
  const [customPortrait, setCustomPortrait] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [studioOpen, setStudioOpen] = useState(false);
  const [activeRoleIdx, setActiveRoleIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const activePortraitUrl = customPortrait || portraitCutoutImg;
  const activeRole = ROLE_SLIDES[activeRoleIdx];

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveRoleIdx((prev) => (prev + 1) % ROLE_SLIDES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isPaused]);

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
    setCustomPortrait(dataUrl);
    try {
      window.localStorage.setItem(STORAGE_KEY, dataUrl);
    } catch {
      // Ignore storage quota restrictions
    }
  };

  const handleResetPortrait = () => {
    setCustomPortrait(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const metrics = PROFILE_DATA.metrics.map((m) =>
    m.label === 'Long-Form Essays' ? {...m, value: String(postCount)} : m
  );

  return (
    <section
      id="top"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden bg-white text-[#141413]"
    >
      {/* Ronaldo-Inspired 50/50 Vertical Split Backdrop + Structural Elevation Pattern */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <motion.div
          initial={{opacity: 0, x: -24}}
          animate={{opacity: 1, x: 0}}
          transition={{duration: 0.75, ease: [0.16, 1, 0.3, 1]}}
          className="absolute inset-y-0 left-0 w-1/2 bg-[#EDF0FA]"
        />
        <div className="absolute inset-y-0 right-0 w-1/2 bg-white" />
        <div className="absolute inset-y-0 left-1/2 w-[1px] -translate-x-1/2 bg-[#D5DCEE]" />

        {/* Ambient Vibrant Halo Behind Cutout */}
        <motion.div
          animate={{opacity: [0.35, 0.55, 0.35], scale: [0.98, 1.04, 0.98]}}
          transition={{duration: 7, repeat: Infinity, ease: 'easeInOut'}}
          className="absolute top-[18%] left-1/2 h-[320px] w-[320px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-[#6366F1]/20 via-[#EC4899]/15 to-[#F59E0B]/20 blur-3xl sm:h-[420px] sm:w-[420px]"
        />

        <svg
          viewBox="0 0 1440 780"
          fill="none"
          className="absolute inset-0 h-full w-full opacity-[0.26]"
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
      <div className="relative mx-auto max-w-6xl px-6 pt-5 pb-12 lg:px-8 lg:pt-7 lg:pb-14">
        {/* Top Utility Row: Subtle Coordinates & Upload Photo Control */}
        <div className="relative z-30 flex items-center justify-between gap-4">
          <span className="font-mono-tabular text-[11px] font-medium text-[#57534E]">
            27.7172° N · 85.3240° E · Nepal
          </span>

          <button
            type="button"
            onClick={() => setStudioOpen(true)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#D5DCEE] bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-[#1E3A5F] backdrop-blur-xs transition-colors hover:border-[#7C3AED] hover:text-[#141413]"
          >
            <Camera className="h-3.5 w-3.5 text-[#7C3AED]" aria-hidden="true" />
            <span>Upload Hero Photo</span>
          </button>
        </div>

        {/* Centerpiece Hero Stage: Transparent Cutout + Blended Vibrant "Hey! I Am" Slider Over Image */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative mt-2 flex flex-col items-center justify-end"
          style={{perspective: 1400}}
        >
          {/* Layer 1 (z-10): Transparent Monochrome Portrait Cutout with Soft Lower Blend */}
          <motion.div
            initial={{opacity: 0, y: 24, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            transition={{duration: 0.75, ease: [0.16, 1, 0.3, 1]}}
            style={{rotateX, rotateY}}
            className="relative z-10 flex w-full max-w-[320px] items-end justify-center sm:max-w-[390px] lg:max-w-[440px]"
          >
            <div
              className="w-full"
              style={{
                maskImage: 'linear-gradient(to bottom, black 64%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, black 64%, transparent 100%)',
              }}
            >
              <img
                src={activePortraitUrl}
                alt="Er. Abhishek Kumar Chaurasiya"
                fetchPriority="high"
                decoding="async"
                className={`h-auto w-full select-none object-contain drop-shadow-[0_18px_32px_rgba(29,78,216,0.16)] ${
                  customPortrait ? '' : 'grayscale contrast-[1.08]'
                }`}
              />
            </div>
          </motion.div>

          {/* Soft Luminous Blending Scrim Across Lower Portrait Seam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-white via-white/75 to-transparent sm:h-52"
          />

          {/* Layer 2 (z-20): Vibrant Animated "Hey! I Am" Slider Seamlessly Floating OVER Hero Image */}
          <div className="relative z-20 -mt-28 flex w-full max-w-4xl flex-col items-center text-center sm:-mt-32 lg:-mt-36">
            {/* Animated Vibrant Greeting Line */}
            <motion.div
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
              className="inline-flex items-center gap-3"
            >
              <span className="h-[2px] w-7 bg-gradient-to-r from-[#2563EB] to-[#DB2777]" />
              <span className="text-xs font-extrabold tracking-[0.28em] uppercase bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#DB2777] bg-clip-text text-transparent sm:text-sm">
                Hey! I Am
              </span>
              <span className="h-[2px] w-7 bg-gradient-to-r from-[#DB2777] to-[#F59E0B]" />
            </motion.div>

            {/* Primary Name */}
            <motion.h1
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
              className="mt-2 font-serif-display text-4xl font-bold tracking-tight sm:text-6xl lg:text-[4.5rem] lg:leading-[1.02] bg-gradient-to-r from-[#0F172A] via-[#312E81] to-[#9A3412] bg-clip-text text-transparent drop-shadow-[0_2px_18px_rgba(255,255,255,0.9)]"
            >
              Abhishek Chaurasiya
            </motion.h1>

            {/* Animated Sliding Vibrant Role Showcase */}
            <div className="mt-3 flex min-h-[4.6rem] w-full flex-col items-center justify-center sm:min-h-[5.25rem]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeRole.id}
                  initial={{opacity: 0, y: 20, scale: 0.96}}
                  animate={{opacity: 1, y: 0, scale: 1}}
                  exit={{opacity: 0, y: -18, scale: 0.96}}
                  transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
                  className="flex flex-col items-center"
                >
                  <p
                    className={`font-serif-display text-2xl font-bold tracking-tight bg-gradient-to-r ${activeRole.gradientClass} bg-clip-text text-transparent sm:text-4xl`}
                  >
                    {activeRole.title}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-[#475569] sm:text-sm">
                    {activeRole.subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Interactive Slide Progress Indicators */}
            <div
              role="tablist"
              aria-label="Hero identity slider"
              className="mt-3 flex items-center justify-center gap-2"
            >
              {ROLE_SLIDES.map((slide, idx) => {
                const active = idx === activeRoleIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={slide.title}
                    onClick={() => setActiveRoleIdx(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                      active
                        ? `w-9 ${slide.accentBarClass}`
                        : 'w-3 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Supporting Editorial Intro + Action Row */}
        <motion.div
          initial={{opacity: 0, y: 16}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1]}}
          className="relative z-20 mt-8 flex flex-col items-center justify-between gap-6 border-t border-[#E4DFD4] pt-7 md:flex-row"
        >
          <p className="max-w-xl text-center text-[15px] leading-[1.72] text-[#3F3F46] md:text-left">
            Structural Engineer (IIT Bombay, MSRIT Gold Medalist) serving at Nepal’s Ministry of
            Urban Development—designing resilient infrastructure and writing on macroeconomics &amp;
            South Asian geopolitics.
          </p>

          <div className="flex flex-wrap items-center justify-center shrink-0">
            <a
              href={PROFILE_DATA.cvDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-gradient-to-r from-[#1E3A8A] via-[#6D28D9] to-[#BE185D] px-6 py-2.5 text-xs font-semibold tracking-wide text-white whitespace-nowrap shadow-sm transition-transform duration-150 hover:opacity-95 active:scale-[0.97]"
            >
              <span>Download CV</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </motion.div>

        {/* Bottom Strip: Count-Up Metrics + Ronaldo Centered Diamond Scroll Cue */}
        <div className="relative z-20 mt-8 flex flex-col items-center gap-8 border-t border-[#E4DFD4]/85 pt-7 md:flex-row md:justify-between">
          <div className="grid w-full grid-cols-2 gap-6 sm:grid-cols-4 md:flex-1">
            {metrics.map((metric, idx) => {
              const numeric = parseInt(metric.value, 10) || 0;
              return (
                <motion.div
                  key={metric.label}
                  initial={{opacity: 0, y: 12}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, amount: 'some'}}
                  transition={{duration: 0.4, delay: idx * 0.06}}
                  className="flex flex-col text-center md:text-left"
                >
                  <span className="font-mono-tabular text-2xl font-semibold text-[#141413] sm:text-3xl">
                    <AnimatedCounter target={numeric} />
                  </span>
                  <span className="mt-0.5 text-xs font-medium text-[#57534E]">{metric.label}</span>
                </motion.div>
              );
            })}
          </div>

          <a
            href="#about"
            aria-label="Scroll to About section"
            className="group relative flex h-12 w-12 shrink-0 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#090D16]"
          >
            <span
              aria-hidden="true"
              className="absolute inset-1.5 rotate-45 border border-[#C7CFE6] bg-[#EDF0FA] transition-transform duration-300 group-hover:rotate-[135deg] group-hover:border-[#7C3AED]"
            />
            <motion.span
              animate={{y: [0, 3, 0]}}
              transition={{duration: 1.5, repeat: Infinity, ease: 'easeInOut'}}
              className="relative z-10"
            >
              <ArrowDown className="h-4 w-4 text-[#1E3A5F]" aria-hidden="true" />
            </motion.span>
          </a>
        </div>
      </div>

      {/* Architectural Marquee Ribbon */}
      <div className="relative z-20 overflow-hidden border-t border-[#E4DFD4] bg-[#090D16] py-3">
        <div className="animate-editorial-marquee text-xs font-medium tracking-[0.16em] text-[#CBD5E1] uppercase">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="inline-flex items-center whitespace-nowrap">
              <span className="px-6">{item}</span>
              <span aria-hidden="true" className="text-[#C8A25A]">
                ·
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Transparent Portrait Upload Studio Modal */}
      <HeroPortraitStudioModal
        open={studioOpen}
        initialPreviewUrl={activePortraitUrl}
        hasCustomPortrait={Boolean(customPortrait)}
        onClose={() => setStudioOpen(false)}
        onApply={handleApplyPortrait}
        onReset={handleResetPortrait}
      />
    </section>
  );
};
