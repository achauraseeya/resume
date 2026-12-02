import caseRetrofitImg from '../assets/images/case_seismic_retrofit_1796223898496.webp';
import caseDynamicsImg from '../assets/images/case_structural_dynamics_1796223899088.webp';
import heroBridgeImg from '../assets/images/hero_nepal_infrastructure_1796143144528.webp';
import heroAtriumImg from '../assets/images/hero_structural_architecture_1796141885272.webp';
import draftingDeskImg from '../assets/images/engineering_seismic_study_1796141885318.webp';
import heroStudyImg from '../assets/images/hero_editorial_study_1796143145509.webp';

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

export const ENGINEERING_WORKS: EngineeringWorkItem[] = [
  {
    id: 'torsional-retrofit',
    index: '01',
    title: 'Performance Assessment & Seismic Retrofit of Torsionally Irregular Structures',
    category: 'Seismic Research',
    year: '2022',
    institution: 'IIT Bombay — M.Tech Thesis',
    advisorOrRole: 'Guided by Prof. Meera Raghunandan',
    image: caseRetrofitImg,
    imageAlt: 'Diagonal steel seismic bracing retrofit frame on reinforced concrete building',
    summary:
      'Postgraduate structural engineering investigation evaluating inelastic torsional amplification in plan-irregular reinforced concrete structures and benchmarking targeted steel bracing and stiffness-rebalancing retrofit interventions.',
    methodology: [
      'Constructed 3D non-linear structural models for pushover and bi-directional time-history seismic analysis.',
      'Quantified inter-story drift ratios, torsional irregularity indices, and plastic hinge progression across ground motion suites.',
      'Evaluated targeted perimeter retrofit schemes to restore center-of-rigidity symmetry and life-safety compliance.',
    ],
    deliverables: 'M.Tech Dissertation · Non-Linear Structural Models · Seismic Retrofit Framework',
  },
  {
    id: 'particle-tmd',
    index: '02',
    title: 'Analytical Modeling of Particle Tuned Mass Dampers',
    category: 'Seismic Research',
    year: '2019',
    institution: 'MSRIT Bangalore — Best Project Award',
    advisorOrRole: 'Guided by Prof. Prashant Sunagar',
    image: caseDynamicsImg,
    imageAlt: 'Precision brass and steel tuned mass damper laboratory test model',
    summary:
      'Formulated an analytical dynamic response model for Particle Tuned Mass Dampers (PTMD) to suppress excessive lateral acceleration and structural resonance in slender multi-story frames.',
    methodology: [
      'Derived coupled equations of motion incorporating granular impact damping and mass-ratio tuning.',
      'Benchmarked peak displacement and acceleration attenuation across harmonic and seismic excitations.',
      'Conferred Best Project Award in Civil Engineering alongside Department Gold Medal honors.',
    ],
    deliverables: 'Analytical Dynamic Formulation · Parametric Sensitivity Study · Best Project Award',
  },
  {
    id: 'moud-infrastructure',
    index: '03',
    title: 'Public Urban Infrastructure & Civic Engineering Works',
    category: 'Public Infrastructure',
    year: '2022 — Present',
    institution: 'Ministry of Urban Development, Government of Nepal',
    advisorOrRole: 'Government Structural / Civil Engineer',
    image: heroBridgeImg,
    imageAlt: 'Modern cable-stayed bridge and highway infrastructure across misty Himalayan valley in Nepal',
    summary:
      'Engineering evaluation, structural safety compliance, and technical coordination for municipal and public-sector urban infrastructure across Nepal.',
    methodology: [
      'Structural drawing review and earthquake-resistant code compliance for civic and institutional facilities.',
      'Field coordination across regional engineering postings and multi-disciplinary infrastructure teams.',
      'Batch-wide technical learning series supporting young public-sector engineers across Nepal.',
    ],
    deliverables: 'Public Infrastructure Reviews · Municipal Structural Compliance · Civic Works',
  },
  {
    id: 'seismic-hazard-psha',
    index: '04',
    title: 'Probabilistic Seismic Hazard Assessment & Zoning',
    category: 'Seismic Research',
    year: '2021',
    institution: 'Structural & Earthquake Engineering Practice',
    advisorOrRole: 'Seismic Hazard Researcher',
    image: heroAtriumImg,
    imageAlt: 'Seismic braced steel and reinforced concrete structural atrium',
    summary:
      'Quantitative ground-motion exceedance modeling and regional seismic hazard mapping to establish site-specific design spectra for critical structures.',
    methodology: [
      'Cataloged regional seismic source zones, fault recurrence models, and attenuation relationships.',
      'Generated uniform hazard response spectra for 475-year and 2,475-year return periods.',
      'Bridged geotechnical site classification with performance-based structural demand targets.',
    ],
    deliverables: 'PSHA Hazard Curves · Site-Specific Response Spectra · Seismic Zoning Maps',
  },
  {
    id: 'sharezanepal',
    index: '05',
    title: 'SharezaNepal Financial & Equity Analytics Platform',
    category: 'Digital Platforms',
    year: '2021 — Present',
    institution: 'Initiated at IIT Bombay',
    advisorOrRole: 'Co-Creator & Lead Web Architect',
    image: draftingDeskImg,
    imageAlt: 'Technical notebooks and architectural drafting desk',
    summary:
      'Digital financial education and Nepali capital-market insights initiative built during postgraduate years at IIT Bombay to make equity literacy accessible.',
    methodology: [
      'Architected the web platform, data presentation workflows, and editorial publishing structure.',
      'Authored foundational guides on market fundamentals, sovereign economics, and personal finance.',
      'Transitioned ongoing management to brother Rahul while serving in public engineering.',
    ],
    deliverables: 'Web Platform Architecture · Equity Literacy Content · Financial Tooling',
  },
  {
    id: 'chaurasiya-samaj-portal',
    index: '06',
    title: 'Chaurasiya Samaj Nepal Digital Portal',
    category: 'Digital Platforms',
    year: '2024 — Present',
    institution: 'Community Digital Initiative',
    advisorOrRole: 'Web Architect & Maintainer',
    image: heroStudyImg,
    imageAlt: 'Evening architectural study overlooking twilight skyline',
    summary:
      'Modern hybrid GitHub Pages and Blogger publishing architecture uniting community heritage, event archives, and cultural announcements across Nepal.',
    methodology: [
      'Engineered deterministic React bundle delivery from GitHub Pages into a custom Blogger XML shell.',
      'Preserved Blogger SEO, permalinks, and dynamic RSS/JSONP feeds with modern frontend speed.',
      'Maintained zero-maintenance publishing directly from Blogger without redeploying source code.',
    ],
    deliverables: 'GitHub Pages + Blogger Architecture · Responsive Web App · Custom XML Shell',
    externalUrl: 'https://www.chaurasiyasamaj.org.np',
  },
];
