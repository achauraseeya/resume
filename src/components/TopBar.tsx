import React, {useState} from 'react';
import {motion, useScroll, useSpring} from 'motion/react';
import {Menu, X, ArrowUpRight} from 'lucide-react';
import {PROFILE_DATA} from '../data/profile';

const NAV_ITEMS = [
  {label: 'About', href: '#about'},
  {label: 'Works', href: '#works'},
  {label: 'Resume', href: '#experience'},
  {label: 'Writing', href: '#writing'},
  {label: 'Contact', href: '#contact'},
];

export const TopBar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const {scrollYProgress} = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090D16]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-comic-brand lowercase text-[2.05rem] sm:text-[2.4rem] leading-none font-bold tracking-tight text-[#C8A25A] transition-colors hover:text-[#DFBE7D] whitespace-nowrap shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A]"
        >
          abhishek
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#CBD5E1]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#F8F6F0] hover:underline hover:decoration-[#C8A25A] hover:underline-offset-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A] rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={PROFILE_DATA.cvDownloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-[#C8A25A] px-4 py-2 text-xs font-semibold tracking-wide text-[#090D16] whitespace-nowrap shrink-0 transition-transform duration-150 hover:bg-[#D9B672] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090D16]"
          >
            <span>Download CV</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-white/5 text-[#F8F6F0] md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll-linked Gold Progress Hairline */}
      <motion.div
        aria-hidden="true"
        style={{scaleX, transformOrigin: '0% 50%'}}
        className="h-[2px] w-full bg-[#C8A25A]"
      />

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#090D16] px-6 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center text-sm font-medium text-[#E2E8F0] border-b border-white/10 last:border-b-0"
              >
                {item.label}
              </a>
            ))}
            <a
              href={PROFILE_DATA.cvDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-3 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-[#C8A25A] px-4 py-2.5 text-sm font-semibold text-[#090D16]"
            >
              <span>Download CV</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
};
