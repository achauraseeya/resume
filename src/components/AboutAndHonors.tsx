import React, {useRef} from 'react';
import {motion, useScroll, useTransform} from 'motion/react';
import {ArrowRight, ArrowUpRight, PenSquare} from './Icons';
import {useSiteContent} from '../context/SiteContentContext';
import {resolveSiteAssetUrl} from '../utils/assetResolver';

interface AboutAndHonorsProps {
  onEditSection?: () => void;
}

export const AboutAndHonors: React.FC<AboutAndHonorsProps> = ({onEditSection}) => {
  const {content, isAdmin} = useSiteContent();
  const {about, brand} = content;

  const sectionRef = useRef<HTMLElement>(null);
  const {scrollYProgress} = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], [-22, 22]);
  const figureSrc = resolveSiteAssetUrl(about.figureImage);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="about-section"
    >
      <div className="section-container">
        <div className="about-grid">
          {/* Left Column: Parallax Drafting Study & Academic Mentors */}
          <div className="about-aside">
            <motion.figure
              initial={{opacity: 0, y: 20}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 'some'}}
              transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
              className="about-figure"
            >
              <div className="about-figure-frame">
                {figureSrc && (
                  <motion.img
                    style={{y: imageParallaxY, scale: 1.1}}
                    src={figureSrc}
                    alt={about.figureImageAlt}
                    width={1200}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="about-figure-img"
                  />
                )}
              </div>
              <figcaption className="about-figcaption">
                <span className="font-serif-display about-figcaption-title">{about.figureCaption}</span>
                <span className="font-mono-tabular about-figcaption-tag">
                  {about.figureTag}
                </span>
              </figcaption>
            </motion.figure>

            {/* Academic Mentors & Current Office */}
            {about.highlights.length > 0 && (
              <motion.div
                initial={{opacity: 0, y: 16}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 'some'}}
                transition={{duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1]}}
                className="about-highlights"
              >
                {about.highlights.map((item) => (
                  <div key={item.id} className="about-highlight-row">
                    <p className="about-highlight-eyebrow">
                      {item.eyebrow}
                    </p>
                    <p className="about-highlight-title">{item.title}</p>
                    <p className="about-highlight-sub">{item.subtitle}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </div>

          {/* Right Column: Biography + Dossier Table */}
          <motion.div
            initial={{opacity: 0, y: 20}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 'some'}}
            transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
            className="about-main"
          >
            <div className="section-header-bar">
              <p className="section-eyebrow">
                {about.eyebrow}
              </p>
              {isAdmin && onEditSection && (
                <button
                  type="button"
                  onClick={onEditSection}
                  className="admin-edit-pill"
                >
                  <PenSquare className="glyph-xs" aria-hidden="true" />
                  <span>Edit About</span>
                </button>
              )}
            </div>

            <h2 className="section-heading-lg">
              {about.heading}
            </h2>

            <div className="about-meta-line">
              <span className="font-mono-tabular">{about.pronunciation}</span>
              <span aria-hidden="true">·</span>
              <span>{about.subtitle}</span>
            </div>

            <div className="about-prose">
              {about.paragraphs.map((paragraph, index) => (
                <motion.p
                  key={index}
                  initial={{opacity: 0, y: 12}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, amount: 'some'}}
                  transition={{duration: 0.45, delay: index * 0.07, ease: [0.16, 1, 0.3, 1]}}
                  className={index === 0 ? 'editorial-dropcap' : ''}
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>

            {/* Structured Personal Dossier Table */}
            <dl className="dossier-list">
              {about.dossier.map((row) => (
                <div key={row.id || row.label} className="dossier-row">
                  <dt className="dossier-term">
                    {row.label}
                  </dt>
                  <dd
                    className={`dossier-value ${
                      row.mono ? 'font-mono-tabular' : ''
                    }`}
                  >
                    {row.href ? (
                      <a
                        href={row.href}
                        className="dossier-link"
                      >
                        {row.value}
                      </a>
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="about-actions">
              {brand.cvDownloadUrl && (
                <a
                  href={brand.cvDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-obsidian-solid"
                >
                  <span>{about.primaryCtaLabel}</span>
                  <ArrowUpRight className="glyph-sm glyph-gold" aria-hidden="true" />
                </a>
              )}
              <a
                href="#works"
                className="btn-paper-outline"
              >
                <span>{about.secondaryCtaLabel}</span>
                <ArrowRight className="glyph-14" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
