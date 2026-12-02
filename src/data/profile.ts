export interface TimelineItem {
  id: string;
  roleOrDegree: string;
  organization: string;
  location: string;
  period: string;
  summary: string;
  highlights: string[];
}

export interface EngineeringFocusItem {
  index: string;
  title: string;
  discipline: string;
  description: string;
}

export interface InitiativeItem {
  name: string;
  period: string;
  role: string;
  description: string;
  url?: string;
}

export interface EndorsementItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  initials: string;
  photoUrl?: string;
}

export const PROFILE_DATA = {
  fullName: 'Er. Abhishek Kumar Chaurasiya',
  shortName: 'Abhishek Chaurasiya',
  pronunciation: '[ə.bʰiː.ʂæː.k kuː.mɑː.r tʃɔː.r.siː.jɑː]',
  birthInfo: 'Born 03 June 1997 · Jeetpur, Nepal',
  headlineTitle: 'Structural Engineer & Government Civil Servant',
  roles: [
    'Structural Engineer',
    'Engineer, Ministry of Urban Development',
    'IIT Bombay Alumnus',
    'Essayist & Analyst',
  ],
  heroHeadline:
    'Designing resilient structures and examining the economic forces that shape nations.',
  heroLead:
    'Structural engineer graduated from IIT Bombay and Gold Medalist from M.S. Ramaiah Institute of Technology, currently serving as an Engineer at the Ministry of Urban Development, Government of Nepal. Alongside public infrastructure work, I write on macroeconomics, South Asian geopolitics, and digital systems.',
  portraitUrl:
    'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEh-Rh1sGLcX14eVFeBueRUBaEac0iuDQbLv0pUAp5cMaDCAJV4V99mB1ITc51iIMqdPubADVmlrVtvJ4WSWADSoBPMAjELS4xjX5aPutnR6825QU-x9zjCwJ5PmeZ30ZQ/s800/29664941_1905707182836135_6914676814031836137_o.jpg',
  cvDownloadUrl:
    'https://drive.google.com/file/d/15QuzNuJDc9epTWiF5LlZCRFqKKtCKRM9/view?usp=sharing',
  websiteUrl: 'https://www.achaurasiya.com.np',
  contact: {
    phone: '+977-9818471605',
    phoneHref: 'tel:+9779818471605',
    primaryEmail: 'contact@achaurasiya.com.np',
    governmentEmail: 'abhishek.chaurasiya@nepal.gov.np',
    address: 'Birgunj-32, Parsa & Kathmandu, Nepal',
  },
  socials: [
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/achaurasiya',
    },
    {
      label: 'Facebook',
      href: 'https://www.facebook.com/achaurasiya',
    },
    {
      label: 'Instagram',
      href: 'https://www.instagram.com/achawrasiya',
    },
    {
      label: 'Blogger RSS',
      href: 'https://www.achaurasiya.com.np/feeds/posts/default',
    },
  ],
  metrics: [
    {value: '6', label: 'Engineering Projects'},
    {value: '4', label: 'Research & Publications'},
    {value: '6', label: 'Academic & Civic Awards'},
    {value: '8', label: 'Long-Form Essays'},
  ],
  biographyParagraphs: [
    'Born in 1997 in Jeetpur to Sunil Prasad Chaurasiya and Rita Devi Chaurasiya, I spent my formative years in Kathmandu—completing schooling at Kathmandu Xavier’s Public School and higher secondary studies at Goldengate International College while travelling extensively across India. Early inspiration from the structural philosophy of Fazlur Rahman Khan drew me toward civil and structural engineering.',
    'Following strong performance in higher secondary school, I was nominated for a prestigious Government of India scholarship to pursue Civil Engineering at M.S. Ramaiah Institute of Technology (MSRIT), Bangalore. Graduating in the top 2% of my cohort, I was conferred the Civil Engineering Gold Medal alongside the Best Achiever Award, Best Student Award, Best Project Award, and Punctuality Award. Under Prof. Prashant Sunagar, I developed an analytical model for Particle Tuned Mass Dampers.',
    'I subsequently completed my M.Tech in Structural Engineering at the Indian Institute of Technology (IIT) Bombay in 2022, conducting thesis research on the performance assessment and seismic retrofit of torsionally irregular structures under Prof. Meera Raghunandan. After working with Spectrum Techno Consultants in Mumbai, I joined the Ministry of Urban Development, Government of Nepal, where I serve as a Government Engineer.',
    'Beyond structural engineering, I maintain an enduring interest in global macroeconomics, public debt, South Asian geopolitics, and financial literacy—having founded the fintech publication StartupBuzz at MSRIT and co-built SharezaNepal during my postgraduate years at IIT Bombay.',
  ],
  honors: [
    {
      title: 'Department Gold Medal in Civil Engineering',
      institution: 'M.S. Ramaiah Institute of Technology, Bangalore',
      year: '2019',
    },
    {
      title: 'Government of India Academic Scholarship Nominee',
      institution: 'Embassy of India / ICCR',
      year: '2015',
    },
    {
      title: 'Best Achiever, Best Student & Best Project Awards',
      institution: 'MSRIT Department of Civil Engineering (Top 2%)',
      year: '2019',
    },
    {
      title: 'Punctuality & Academic Consistency Commendation',
      institution: 'MSRIT Bangalore',
      year: '2019',
    },
  ],
  experience: [
    {
      id: 'moud',
      roleOrDegree: 'Engineer (Civil / Structural)',
      organization: 'Ministry of Urban Development, Government of Nepal',
      location: 'Nepal',
      period: 'Sep 2022 — Present',
      summary:
        'Serving in public infrastructure planning, structural evaluation, and resilient civic engineering across government urban development initiatives.',
      highlights: [
        'Structural review and seismic compliance for public and municipal infrastructure',
        'Coordination across multi-disciplinary engineering teams and regional postings',
        'Peer knowledge-sharing and technical capacity initiatives within the engineering batch',
      ],
    },
    {
      id: 'spectrum',
      roleOrDegree: 'Trainee Design Engineer',
      organization: 'Spectrum Techno Consultants Pvt. Ltd.',
      location: 'Mumbai, India',
      period: 'Jul 2022 — Sep 2022',
      summary:
        'Applied advanced structural analysis, seismic modeling, and engineering design practices to commercial and infrastructure projects in Mumbai.',
      highlights: [
        'Structural analysis and reinforcement detailing aligned with Indian seismic codes',
        'Transitioned directly from IIT Bombay postgraduate research into structural consultancy',
      ],
    },
    {
      id: 'lnt',
      roleOrDegree: 'Engineering Trainee',
      organization: 'Larsen & Toubro (L&T) Constructions',
      location: 'India',
      period: 'Jun 2017 — Jul 2017',
      summary:
        'Field exposure to large-scale construction execution, site supervision, quality control, and structural reinforcement practices.',
      highlights: [
        'On-site inspection of structural concreting, formwork systems, and reinforcement schedules',
        'Execution workflow coordination with site planning and quality assurance engineers',
      ],
    },
  ] as TimelineItem[],
  education: [
    {
      id: 'iitb',
      roleOrDegree: 'M.Tech in Structural Engineering',
      organization: 'Indian Institute of Technology (IIT) Bombay',
      location: 'Mumbai, India',
      period: '2020 — 2022',
      summary:
        'Postgraduate research focused on performance assessment and seismic retrofit of torsionally irregular structures under the guidance of Prof. Meera Raghunandan.',
      highlights: [
        'Non-linear static and dynamic time-history modeling of irregular RC buildings',
        'Evaluation of retrofit strategies to mitigate torsional amplification under seismic loading',
      ],
    },
    {
      id: 'msrit',
      roleOrDegree: 'B.E. in Civil Engineering (Gold Medalist)',
      organization: 'M.S. Ramaiah Institute of Technology (MSRIT)',
      location: 'Bangalore, India',
      period: '2015 — 2019',
      summary:
        'Graduated Top 2% on a Government of India scholarship; developed an analytical model of Particle Tuned Mass Dampers with Prof. Prashant Sunagar.',
      highlights: [
        'Gold Medalist, Best Student Award, Best Achiever Award & Best Project Award',
        'Analytical vibration-mitigation research on Particle Tuned Mass Dampers',
      ],
    },
    {
      id: 'goldengate',
      roleOrDegree: 'Higher Secondary Education (HSEB Science)',
      organization: 'Goldengate International College',
      location: 'Kathmandu, Nepal',
      period: '2012 — 2014',
      summary:
        'Higher secondary science concentration building the analytical foundation that earned a national scholarship nomination for undergraduate engineering.',
      highlights: ['Merit nomination for Government of India engineering scholarship'],
    },
    {
      id: 'kxps',
      roleOrDegree: 'School Leaving Certificate (SLC)',
      organization: 'Kathmandu Xavier’s Public School',
      location: 'Kathmandu, Nepal',
      period: '2012',
      summary: 'Completed foundational schooling in Kathmandu, Nepal.',
      highlights: ['Early interest in architectural engineering and Fazlur Rahman Khan’s structural works'],
    },
  ] as TimelineItem[],
  engineeringFocus: [
    {
      index: '01',
      title: 'Performance-Based Structural Design',
      discipline: 'Seismic Engineering',
      description:
        'Evaluating structural response beyond elastic code baselines to verify life-safety and collapse-prevention performance targets under severe ground motions.',
    },
    {
      index: '02',
      title: 'Non-Linear Modelling of Structures',
      discipline: 'Computational Mechanics',
      description:
        'Constructing inelastic structural models for pushover and non-linear time-history analysis, capturing plastic hinge formation and stiffness degradation.',
    },
    {
      index: '03',
      title: 'Seismic Retrofit of Irregular Buildings',
      discipline: 'IIT Bombay Research',
      description:
        'Assessing torsionally irregular structures and designing targeted retrofit interventions to rebalance stiffness, strength, and lateral drift demand.',
    },
    {
      index: '04',
      title: 'Probabilistic Seismic Hazard Assessment',
      discipline: 'Hazard & Risk Mapping',
      description:
        'Quantifying regional ground-motion exceedance probabilities and developing seismic hazard maps to inform resilient civic infrastructure planning.',
    },
    {
      index: '05',
      title: 'Vibration Control & Damping Systems',
      discipline: 'Structural Dynamics',
      description:
        'Analytical formulation and parametric study of Particle Tuned Mass Dampers for reducing dynamic structural response under lateral excitations.',
    },
    {
      index: '06',
      title: 'Web Engineering & Digital Publishing',
      discipline: 'JavaScript · PHP · XML · React',
      description:
        'Building maintainable static-first web platforms, financial portals, and Blogger-backed publishing architectures for personal and community initiatives.',
    },
  ] as EngineeringFocusItem[],
  initiatives: [
    {
      name: 'SharezaNepal',
      period: 'IIT Bombay Era — Present',
      role: 'Co-Creator & Lead Developer',
      description:
        'Initiated while studying at IIT Bombay to demystify Nepali equity markets and financial literacy; led core web development and early management before handing day-to-day operations to brother Rahul.',
    },
    {
      name: 'StartupBuzz',
      period: 'MSRIT Undergraduate Years',
      role: 'Founder & Writer',
      description:
        'An early fintech and startup commentary blog launched during undergraduate studies in Bangalore to explore emerging digital finance ecosystems.',
    },
    {
      name: 'Chaurasiya Samaj Nepal Portal',
      period: 'Community Digital Architecture',
      role: 'Web Architect',
      description:
        'Community portal uniting Chaurasiya heritage across Nepal through a lightweight GitHub Pages and Blogger publishing architecture.',
      url: 'https://www.chaurasiyasamaj.org.np',
    },
  ] as InitiativeItem[],
  skillProficiencies: [
    {label: 'Performance-Based Structural Design', level: 85},
    {label: 'Non-Linear Modelling of Structures', level: 85},
    {label: 'Earthquake-Resistant Retrofit Design', level: 80},
    {label: 'Probabilistic Seismic Hazard Assessment', level: 75},
    {label: 'Seismic Hazard Mapping', level: 65},
    {label: 'Web Engineering (JavaScript · PHP · XML)', level: 60},
  ],
  endorsements: [
    {
      id: 'akash-soni',
      name: 'Akash Soni',
      role: 'Research Colleague & Fellow Student',
      quote:
        'Abhishek is proactive, result-oriented, responsible, and technically sound. He commits full energy to every structural design challenge and carries an extraordinary drive to deepen his engineering knowledge.',
      initials: 'AS',
      photoUrl: 'https://i.imghippo.com/files/lq67C1714441526.jpg',
    },
    {
      id: 'akash-das',
      name: 'Akash Das',
      role: 'Creative Collaborator',
      quote:
        'He believes in doing every piece of work with a high level of precision. Genuinely sincere as a team leader, he recognizes his own limits clearly and works to overcome them before anyone else notices.',
      initials: 'AD',
      photoUrl: 'https://i.imghippo.com/files/o7wyI1714441556.jpg',
    },
    {
      id: 'sarita',
      name: 'Sarita',
      role: 'Angel Investor',
      quote:
        'When it comes to trust, dependability, and thoughtful execution, Abhishek is someone you can rely on without hesitation.',
      initials: 'SR',
      photoUrl: 'https://i.imghippo.com/files/LWT1t1714441584.jpg',
    },
  ] as EndorsementItem[],
};
