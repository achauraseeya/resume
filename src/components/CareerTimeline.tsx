import React, {useEffect, useState} from 'react';
import {motion} from 'motion/react';
import {Award, BookOpen, Briefcase, Compass, PenSquare} from 'lucide-react';
import {useSiteContent} from '../context/SiteContentContext';
import {TimelineItem} from '../types/siteContent';
import {resolveSiteAssetUrl} from '../utils/assetResolver';

type ChapterId = 'resume-education' | 'resume-experience' | 'resume-skills' | 'resume-honors';

const RESUME_CHAPTERS: Array<{
  id: ChapterId;
  index: string;
  label: string;
}> = [
  {id: 'resume-education', index: '01', label: 'Education'},
  {id: 'resume-experience', index: '02', label: 'Experience'},
  {id: 'resume-skills', index: '03', label: 'Skills & Practice'},
  {id: 'resume-honors', index: '04', label: 'Honors & Awards'},
];

const RadialSkillRing: React.FC<{
  label: string;
  sub: string;
  level: number;
  delay?: number;
}> = ({label, sub, level, delay = 0}) => {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  return (
    <motion.div
      initial={{opacity: 0, y: 16}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 'some'}}
      transition={{duration: 0.45, delay, ease: [0.16, 1, 0.3, 1]}}
      className="flex flex-col items-center rounded-lg border border-[#E4DFD4] bg-[#FBF9F5] p-6 text-center"
    >
      <div className="relative h-28 w-28">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 110 110" aria-hidden="true">
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            stroke="#E4DFD4"
            strokeWidth="6"
          />
          <motion.circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            stroke="#9A6B2F"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{strokeDashoffset: circumference}}
            whileInView={{strokeDashoffset: circumference * (1 - level / 100)}}
            viewport={{once: true, amount: 'some'}}
            transition={{duration: 1.15, delay: 0.12 + delay, ease: [0.16, 1, 0.3, 1]}}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono-tabular text-xl font-semibold text-[#141413]">
            {level}%
          </span>
        </div>
      </div>

      <h4 className="mt-4 font-serif-display text-lg font-semibold leading-snug text-[#141413]">
        {label}
      </h4>
      <p className="mt-1 text-xs text-[#57534E]">{sub}</p>
    </motion.div>
  );
};

const TimelineLogo: React.FC<{
  item: TimelineItem;
  icon: 'education' | 'experience';
}> = ({item, icon}) => {
  const resolvedLogo = resolveSiteAssetUrl(item.logoUrl);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedLogo]);

  if (resolvedLogo && !imgFailed) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E4DFD4] bg-white p-1.5 shadow-xs sm:h-14 sm:w-14">
        <img
          src={resolvedLogo}
          alt={`${item.organization} logo`}
          width={56}
          height={56}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#090D16] text-[#C8A25A] sm:h-14 sm:w-14">
      {icon === 'education' ? (
        <BookOpen className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Briefcase className="h-5 w-5" aria-hidden="true" />
      )}
    </div>
  );
};

const TimelineEntryList: React.FC<{items: TimelineItem[]; icon: 'education' | 'experience'}> = ({
  items,
  icon,
}) => (
  <div className="mt-6 divide-y divide-[#E4DFD4] border-t border-b border-[#E4DFD4]">
    {items.map((item, idx) => (
      <motion.article
        key={item.id}
        initial={{opacity: 0, y: 16}}
        whileInView={{opacity: 1, y: 0}}
        viewport={{once: true, amount: 'some'}}
        transition={{duration: 0.42, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1]}}
        className="flex gap-4 py-7 sm:gap-5"
      >
        <TimelineLogo item={item} icon={icon} />

        <div className="flex-1">
          <p className="font-mono-tabular text-xs font-semibold text-[#9A6B2F]">{item.period}</p>
          <h4 className="mt-1.5 font-serif-display text-2xl font-semibold text-[#141413]">
            {item.roleOrDegree}
          </h4>
          <p className="mt-0.5 text-sm font-semibold text-[#1E3A5F]">
            {item.organization} · <span className="font-normal text-[#57534E]">{item.location}</span>
          </p>
          <p className="mt-3 text-justify text-[15px] leading-[1.72] text-[#292524]">{item.summary}</p>
          {item.highlights.length > 0 && (
            <ul className="mt-3.5 space-y-1.5 text-justify text-sm text-[#4B5563]">
              {item.highlights.map((highlight, hIdx) => (
                <li key={`${item.id}-hl-${hIdx}`} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#9A6B2F]"
                  />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </motion.article>
    ))}
  </div>
);

interface CareerTimelineProps {
  onEditSection?: () => void;
}

export const CareerTimeline: React.FC<CareerTimelineProps> = ({onEditSection}) => {
  const {content, isAdmin} = useSiteContent();
  const {resume} = content;

  const [activeChapter, setActiveChapter] = useState<ChapterId>('resume-education');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.id as ChapterId);
          }
        }
      },
      {rootMargin: '-25% 0px -55% 0px'}
    );

    for (const chapter of RESUME_CHAPTERS) {
      const el = document.getElementById(chapter.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const jumpToChapter = (id: ChapterId) => {
    setActiveChapter(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  return (
    <section id="experience" className="border-b border-[#E4DFD4] bg-white py-18 lg:py-26">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Ronaldo-Style Sticky Chapter Navigator */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#9A6B2F] uppercase">
                  {resume.eyebrow}
                </p>
                {isAdmin && onEditSection && (
                  <button
                    type="button"
                    onClick={onEditSection}
                    className="inline-flex items-center gap-1.5 rounded border border-[#C8A25A] bg-[#090D16] px-2.5 py-1 text-[11px] font-semibold text-[#C8A25A] transition-colors hover:bg-[#1E293B]"
                  >
                    <PenSquare className="h-3 w-3" aria-hidden="true" />
                    <span>Edit Resume</span>
                  </button>
                )}
              </div>
              <h2 className="mt-3 font-serif-display text-3xl font-semibold tracking-tight text-[#141413] sm:text-4xl">
                {resume.heading}
              </h2>
              <p className="mt-3 text-justify text-sm leading-[1.7] text-[#57534E]">{resume.description}</p>

              <nav aria-label="Resume sections" className="mt-8 flex flex-col gap-1.5">
                {RESUME_CHAPTERS.map((chapter) => {
                  const active = activeChapter === chapter.id;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => jumpToChapter(chapter.id)}
                      className={`group flex items-center gap-3 rounded-md px-3.5 py-2.5 text-left text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#090D16] ${
                        active
                          ? 'bg-[#090D16] text-[#F8F6F0]'
                          : 'text-[#57534E] hover:bg-[#F3EFE6] hover:text-[#141413]'
                      }`}
                    >
                      <span
                        className={`h-[1.5px] transition-all duration-200 ${
                          active ? 'w-6 bg-[#C8A25A]' : 'w-2.5 bg-[#D6CEBE] group-hover:w-4'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="font-mono-tabular text-xs opacity-75">{chapter.index}</span>
                      <span>{chapter.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Right Column: Complete Living Resume Chapters */}
          <div className="space-y-18 lg:col-span-8">
            {/* Chapter 01: Education */}
            <div id="resume-education" className="scroll-mt-24">
              <h3 className="font-serif-display text-3xl font-semibold text-[#141413]">
                Education
              </h3>
              <TimelineEntryList items={resume.education} icon="education" />
            </div>

            {/* Chapter 02: Experience */}
            <div id="resume-experience" className="scroll-mt-24">
              <h3 className="font-serif-display text-3xl font-semibold text-[#141413]">
                Professional Experience
              </h3>
              <TimelineEntryList items={resume.experience} icon="experience" />
            </div>

            {/* Chapter 03: Skills & Engineering Practice */}
            <div id="resume-skills" className="scroll-mt-24">
              <h3 className="font-serif-display text-3xl font-semibold text-[#141413]">
                Skills &amp; Engineering Practice
              </h3>

              {/* Animated Circular SVG Radial Rings */}
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
                {resume.radialSkills.map((skill, idx) => (
                  <RadialSkillRing
                    key={skill.id || skill.label}
                    label={skill.label}
                    sub={skill.sub}
                    level={skill.level}
                    delay={idx * 0.08}
                  />
                ))}
              </div>

              {/* Animated Horizontal Competency Bars */}
              <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-5 rounded-lg border border-[#E4DFD4] bg-[#FBF9F5] p-6 sm:grid-cols-2 sm:p-7">
                {resume.competencyBars.map((skill, idx) => (
                  <div key={skill.id || skill.label}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-medium text-[#141413]">{skill.label}</span>
                      <span className="font-mono-tabular text-xs font-semibold text-[#9A6B2F]">
                        {skill.level}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E4DFD4]">
                      <motion.div
                        initial={{scaleX: 0}}
                        whileInView={{scaleX: skill.level / 100}}
                        viewport={{once: true, amount: 'some'}}
                        transition={{
                          duration: 0.9,
                          delay: 0.08 + idx * 0.06,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        style={{transformOrigin: 'left'}}
                        className="h-full w-full rounded-full bg-[#090D16]"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Technical Disciplines Matrix */}
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {resume.focusAreas.map((focus, idx) => (
                  <motion.div
                    key={focus.id || focus.index}
                    initial={{opacity: 0, y: 14}}
                    whileInView={{opacity: 1, y: 0}}
                    viewport={{once: true, amount: 'some'}}
                    transition={{duration: 0.4, delay: idx * 0.04}}
                    className="rounded-lg border border-[#E4DFD4] bg-white p-5 transition-colors hover:border-[#9A6B2F]"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-tabular font-semibold text-[#9A6B2F]">
                        {focus.index} · {focus.discipline}
                      </span>
                      <Compass className="h-3.5 w-3.5 text-[#78716C]" aria-hidden="true" />
                    </div>
                    <h4 className="mt-2 font-serif-display text-xl font-semibold text-[#141413]">
                      {focus.title}
                    </h4>
                    <p className="mt-2 text-justify text-sm leading-[1.68] text-[#57534E]">
                      {focus.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Chapter 04: Honors & Distinctions */}
            <div id="resume-honors" className="scroll-mt-24">
              <h3 className="font-serif-display text-3xl font-semibold text-[#141413]">
                Honors &amp; Distinctions
              </h3>
              <div className="mt-6 divide-y divide-[#E4DFD4] border-t border-b border-[#E4DFD4]">
                {resume.honors.map((honor, idx) => (
                  <motion.div
                    key={honor.id || honor.title}
                    initial={{opacity: 0, x: -12}}
                    whileInView={{opacity: 1, x: 0}}
                    viewport={{once: true, amount: 'some'}}
                    transition={{duration: 0.4, delay: idx * 0.06}}
                    className="flex items-start justify-between gap-4 py-5"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3EFE6] text-[#9A6B2F]">
                        <Award className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-serif-display text-xl font-semibold text-[#141413]">
                          {honor.title}
                        </p>
                        <p className="mt-0.5 text-sm text-[#57534E]">{honor.institution}</p>
                      </div>
                    </div>
                    <span className="font-mono-tabular shrink-0 text-xs font-semibold text-[#9A6B2F]">
                      {honor.year}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
