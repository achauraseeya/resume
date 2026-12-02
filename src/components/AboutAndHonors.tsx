import React, {useRef} from 'react';
import {motion, useScroll, useTransform} from 'motion/react';
import {ArrowRight, ArrowUpRight} from 'lucide-react';
import {PROFILE_DATA} from '../data/profile';
import draftingDeskImg from '../assets/images/engineering_seismic_study_1796141885318.jpg';

export const AboutAndHonors: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const {scrollYProgress} = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], [-22, 22]);

  const dossierRows = [
    {label: 'Full Name', value: PROFILE_DATA.fullName},
    {label: 'Date of Birth', value: '03 June 1997 (Jeetpur, Nepal)'},
    {label: 'Address', value: PROFILE_DATA.contact.address},
    {
      label: 'Primary Email',
      value: PROFILE_DATA.contact.primaryEmail,
      href: `mailto:${PROFILE_DATA.contact.primaryEmail}`,
    },
    {
      label: 'Official Email',
      value: PROFILE_DATA.contact.governmentEmail,
      href: `mailto:${PROFILE_DATA.contact.governmentEmail}`,
    },
    {
      label: 'Phone',
      value: PROFILE_DATA.contact.phone,
      href: PROFILE_DATA.contact.phoneHref,
      mono: true,
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="about"
      className="border-b border-[#E4DFD4] bg-[#FBF9F5] py-18 lg:py-26"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
          {/* Left Column: Parallax Drafting Study & Academic Mentors */}
          <div className="lg:col-span-5">
            <motion.figure
              initial={{opacity: 0, y: 20}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 'some'}}
              transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
              className="relative overflow-hidden rounded-lg border border-[#D6CEBE] bg-[#F3EFE6]"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <motion.img
                  style={{y: imageParallaxY, scale: 1.1}}
                  src={draftingDeskImg}
                  alt="Structural engineering blueprints and brass scale ruler on drafting desk"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="flex items-center justify-between border-t border-[#D6CEBE] bg-white px-4 py-3 text-xs text-[#57534E]">
                <span className="font-serif-display italic">
                  Seismic research &amp; civic structural practice
                </span>
                <span className="font-mono-tabular font-medium text-[#9A6B2F]">
                  IITB · MSRIT
                </span>
              </figcaption>
            </motion.figure>

            {/* Academic Mentors & Current Office */}
            <motion.div
              initial={{opacity: 0, y: 16}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 'some'}}
              transition={{duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1]}}
              className="mt-8 divide-y divide-[#E4DFD4] border-t border-b border-[#E4DFD4]"
            >
              <div className="py-4">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#9A6B2F] uppercase">
                  Current Appointment
                </p>
                <p className="mt-1 text-sm font-semibold text-[#141413]">
                  Engineer, Ministry of Urban Development
                </p>
                <p className="text-xs text-[#57534E]">Government of Nepal · Sep 2022 — Present</p>
              </div>
              <div className="py-4">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#9A6B2F] uppercase">
                  Postgraduate Research Guidance
                </p>
                <p className="mt-1 text-sm font-semibold text-[#141413]">
                  Prof. Meera Raghunandan
                </p>
                <p className="text-xs text-[#57534E]">
                  Indian Institute of Technology (IIT) Bombay
                </p>
              </div>
              <div className="py-4">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#9A6B2F] uppercase">
                  Undergraduate Thesis Guidance
                </p>
                <p className="mt-1 text-sm font-semibold text-[#141413]">
                  Prof. Prashant Sunagar
                </p>
                <p className="text-xs text-[#57534E]">
                  M.S. Ramaiah Institute of Technology (MSRIT)
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Ronaldo-Style Intro + Dropcap Biography + Dossier Table */}
          <motion.div
            initial={{opacity: 0, y: 20}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 'some'}}
            transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-7"
          >
            <p className="text-xs font-semibold tracking-[0.14em] text-[#9A6B2F] uppercase">
              About Me
            </p>
            <h2 className="mt-3 font-serif-display text-3xl font-semibold tracking-tight text-[#141413] sm:text-5xl">
              Hello, I’m Abhishek.
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#57534E]">
              <span className="font-mono-tabular">{PROFILE_DATA.pronunciation}</span>
              <span aria-hidden="true">·</span>
              <span>{PROFILE_DATA.headlineTitle}</span>
            </div>

            <div className="mt-7 space-y-4 text-[15.5px] leading-[1.78] text-[#292524]">
              {PROFILE_DATA.biographyParagraphs.map((paragraph, index) => (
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
            <dl className="mt-9 grid grid-cols-1 gap-x-8 gap-y-4 border-t border-b border-[#E4DFD4] py-6 sm:grid-cols-2">
              {dossierRows.map((row) => (
                <div key={row.label} className="flex flex-col gap-0.5">
                  <dt className="text-[11px] font-semibold tracking-[0.1em] text-[#78716C] uppercase">
                    {row.label}
                  </dt>
                  <dd
                    className={`text-sm font-semibold text-[#141413] ${
                      row.mono ? 'font-mono-tabular' : ''
                    }`}
                  >
                    {row.href ? (
                      <a
                        href={row.href}
                        className="underline decoration-[#D6CEBE] underline-offset-4 transition-colors hover:text-[#9A6B2F] hover:decoration-[#9A6B2F]"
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

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={PROFILE_DATA.cvDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#090D16] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#F8F6F0] transition-colors hover:bg-[#1E3A5F]"
              >
                <span>Download Curriculum Vitae</span>
                <ArrowUpRight className="h-4 w-4 text-[#C8A25A]" aria-hidden="true" />
              </a>
              <a
                href="#works"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#D6CEBE] bg-white px-5 py-2.5 text-xs font-semibold text-[#141413] transition-colors hover:border-[#090D16]"
              >
                <span>View Engineering Works</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
