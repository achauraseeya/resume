import React, {useEffect, useState} from 'react';
import {motion} from 'motion/react';
import {Award, BookOpen, Briefcase, Compass, PenSquare} from './Icons';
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
      className="skill-ring-card"
    >
      <div className="skill-ring-gauge">
        <svg className="skill-ring-svg" viewBox="0 0 110 110" aria-hidden="true">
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
        <div className="skill-ring-center">
          <span className="font-mono-tabular skill-ring-pct">
            {level}%
          </span>
        </div>
      </div>

      <p className="skill-card-label">
        {label}
      </p>
      <p className="skill-card-sub">{sub}</p>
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
      <div className="timeline-logo-frame">
        <img
          src={resolvedLogo}
          alt={`${item.organization} logo`}
          width={56}
          height={56}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="timeline-logo-img"
        />
      </div>
    );
  }

  return (
    <div className="timeline-logo-fallback">
      {icon === 'education' ? (
        <BookOpen className="glyph-md" aria-hidden="true" />
      ) : (
        <Briefcase className="glyph-md" aria-hidden="true" />
      )}
    </div>
  );
};

const TimelineEntryList: React.FC<{items: TimelineItem[]; icon: 'education' | 'experience'}> = ({
  items,
  icon,
}) => (
  <div className="timeline-list">
    {items.map((item, idx) => (
      <motion.article
        key={item.id}
        initial={{opacity: 0, y: 16}}
        whileInView={{opacity: 1, y: 0}}
        viewport={{once: true, amount: 'some'}}
        transition={{duration: 0.42, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1]}}
        className="timeline-entry"
      >
        <TimelineLogo item={item} icon={icon} />

        <div className="timeline-entry-body">
          <p className="font-mono-tabular timeline-period">{item.period}</p>
          <h4 className="timeline-role">
            {item.roleOrDegree}
          </h4>
          <p className="timeline-org">
            {item.organization} · <span className="timeline-location">{item.location}</span>
          </p>
          <p className="timeline-summary">{item.summary}</p>
          {item.highlights.length > 0 && (
            <ul className="timeline-highlights">
              {item.highlights.map((highlight, hIdx) => (
                <li key={`${item.id}-hl-${hIdx}`} className="timeline-highlight-item">
                  <span aria-hidden="true" className="timeline-bullet" />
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
    <section id="experience" className="resume-section">
      <div className="section-container">
        <div className="resume-grid">
          {/* Left Column: Sticky Chapter Navigator */}
          <aside className="resume-sidebar">
            <div className="resume-sticky-box">
              <div className="section-header-bar">
                <p className="section-eyebrow">
                  {resume.eyebrow}
                </p>
                {isAdmin && onEditSection && (
                  <button
                    type="button"
                    onClick={onEditSection}
                    className="admin-edit-pill"
                  >
                    <PenSquare className="glyph-xs" aria-hidden="true" />
                    <span>Edit Resume</span>
                  </button>
                )}
              </div>
              <h2 className="section-heading">
                {resume.heading}
              </h2>
              <p className="resume-sidebar-desc">{resume.description}</p>

              <nav aria-label="Resume sections" className="chapter-nav">
                {RESUME_CHAPTERS.map((chapter) => {
                  const active = activeChapter === chapter.id;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => jumpToChapter(chapter.id)}
                      className={`chapter-tab ${active ? 'is-active' : ''}`}
                    >
                      <span className="chapter-line" aria-hidden="true" />
                      <span className="font-mono-tabular chapter-index">{chapter.index}</span>
                      <span>{chapter.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Right Column: Complete Living Resume Chapters */}
          <div className="resume-chapters">
            {/* Chapter 01: Education */}
            <div id="resume-education" className="resume-chapter-block">
              <h3 className="chapter-heading">
                Education
              </h3>
              <TimelineEntryList items={resume.education} icon="education" />
            </div>

            {/* Chapter 02: Experience */}
            <div id="resume-experience" className="resume-chapter-block">
              <h3 className="chapter-heading">
                Professional Experience
              </h3>
              <TimelineEntryList items={resume.experience} icon="experience" />
            </div>

            {/* Chapter 03: Skills & Engineering Practice */}
            <div id="resume-skills" className="resume-chapter-block">
              <h3 className="chapter-heading">
                Skills &amp; Engineering Practice
              </h3>

              {/* Animated Circular SVG Radial Rings */}
              <div className="radial-skills-grid">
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
              <div className="competency-panel">
                {resume.competencyBars.map((skill, idx) => (
                  <div key={skill.id || skill.label}>
                    <div className="competency-header">
                      <span className="competency-name">{skill.label}</span>
                      <span className="font-mono-tabular competency-val">
                        {skill.level}%
                      </span>
                    </div>
                    <div className="competency-track">
                      <motion.div
                        initial={{scaleX: 0}}
                        whileInView={{scaleX: skill.level / 100}}
                        viewport={{once: true, amount: 'some'}}
                        transition={{
                          duration: 0.9,
                          delay: 0.08 + idx * 0.06,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="competency-fill"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Technical Disciplines Matrix */}
              <dl className="focus-matrix">
                {resume.focusAreas.map((focus, idx) => (
                  <motion.div
                    key={focus.id || focus.index}
                    initial={{opacity: 0, y: 14}}
                    whileInView={{opacity: 1, y: 0}}
                    viewport={{once: true, amount: 'some'}}
                    transition={{duration: 0.4, delay: idx * 0.04}}
                    className="focus-card"
                  >
                    <div className="focus-card-meta">
                      <span className="font-mono-tabular focus-card-index">
                        {focus.index} · {focus.discipline}
                      </span>
                      <Compass className="glyph-14 glyph-muted" aria-hidden="true" />
                    </div>
                    <dt className="focus-card-title">
                      {focus.title}
                    </dt>
                    <dd className="focus-card-desc">
                      {focus.description}
                    </dd>
                  </motion.div>
                ))}
              </dl>
            </div>

            {/* Chapter 04: Honors & Distinctions */}
            <div id="resume-honors" className="resume-chapter-block">
              <h3 className="chapter-heading">
                Honors &amp; Distinctions
              </h3>
              <div className="honors-list">
                {resume.honors.map((honor, idx) => (
                  <motion.div
                    key={honor.id || honor.title}
                    initial={{opacity: 0, x: -12}}
                    whileInView={{opacity: 1, x: 0}}
                    viewport={{once: true, amount: 'some'}}
                    transition={{duration: 0.4, delay: idx * 0.06}}
                    className="honor-row"
                  >
                    <div className="honor-main">
                      <div className="honor-badge">
                        <Award className="glyph-sm" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="honor-title">
                          {honor.title}
                        </p>
                        <p className="honor-institution">{honor.institution}</p>
                      </div>
                    </div>
                    <span className="font-mono-tabular honor-year">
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
