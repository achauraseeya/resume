export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export interface HeroRoleSlide {
  id: string;
  title: string;
  subtitle: string;
  gradientClass: string;
  accentBarClass: string;
}

export interface HeroMetricItem {
  value: string;
  label: string;
}

export interface AboutHighlightItem {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface DossierRowItem {
  id: string;
  label: string;
  value: string;
  href?: string;
  mono?: boolean;
}

export interface EngineeringWorkItem {
  id: string;
  index: string;
  title: string;
  category: 'Seismic Research' | 'Public Infrastructure' | 'Digital Platforms';
  year: string;
  institution: string;
  advisorOrRole: string;
  image: string;
  imageAlt: string;
  summary: string;
  methodology: string[];
  deliverables: string;
  externalUrl?: string;
}

export interface RadialSkillItem {
  id: string;
  label: string;
  sub: string;
  level: number;
}

export interface SkillBarItem {
  id: string;
  label: string;
  level: number;
}

export interface EngineeringFocusItem {
  id: string;
  index: string;
  title: string;
  discipline: string;
  description: string;
}

export interface TimelineItem {
  id: string;
  roleOrDegree: string;
  organization: string;
  location: string;
  period: string;
  logoUrl?: string;
  summary: string;
  highlights: string[];
}

export interface HonorItem {
  id: string;
  title: string;
  institution: string;
  year: string;
}

export interface EndorsementItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  initials: string;
  photoUrl: string;
}

export interface SocialLinkItem {
  id: string;
  label: string;
  href: string;
}

export interface SiteContent {
  updatedAt: string;
  seo: {
    title: string;
    description: string;
    keywords: string;
    author: string;
    siteUrl: string;
    ogImage: string;
    jobTitle: string;
    worksFor: string;
    alumni: string[];
  };
  brand: {
    navWordmark: string;
    fullName: string;
    cvButtonLabel: string;
    cvDownloadUrl: string;
    footerLocation: string;
    copyrightName: string;
  };
  navigation: NavLinkItem[];
  hero: {
    coordinates: string;
    greetingEyebrow: string;
    displayName: string;
    portraitImage: string;
    portraitFinish: 'monochrome' | 'natural' | 'duotone';
    summaryBio: string;
    ctaLabel: string;
    aboutCtaLabel?: string;
    aboutCtaUrl?: string;
    roleSlides: HeroRoleSlide[];
    metrics: HeroMetricItem[];
    marqueeItems: string[];
  };
  about: {
    eyebrow: string;
    heading: string;
    pronunciation: string;
    subtitle: string;
    paragraphs: string[];
    figureImage: string;
    figureImageAlt: string;
    figureCaption: string;
    figureTag: string;
    highlights: AboutHighlightItem[];
    dossier: DossierRowItem[];
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
  };
  worksSection: {
    eyebrow: string;
    heading: string;
    description: string;
    waveformLabel: string;
    waveformTag: string;
    items: EngineeringWorkItem[];
  };
  resume: {
    eyebrow: string;
    heading: string;
    description: string;
    radialSkills: RadialSkillItem[];
    competencyBars: SkillBarItem[];
    focusAreas: EngineeringFocusItem[];
    education: TimelineItem[];
    experience: TimelineItem[];
    honors: HonorItem[];
  };
  writingSection: {
    eyebrow: string;
    heading: string;
    descriptionLead: string;
    domainLabel: string;
  };
  endorsementsSection: {
    eyebrow: string;
    heading: string;
    items: EndorsementItem[];
  };
  contact: {
    eyebrow: string;
    heading: string;
    description: string;
    primaryEmail: string;
    governmentEmail: string;
    phone: string;
    phoneHref: string;
    address: string;
    socials: SocialLinkItem[];
  };
}
