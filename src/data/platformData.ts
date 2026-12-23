import { DATA_ENGINEERING_BASE_COURSE } from './dataEngineeringCertificate';
import { BUSINESS_PLAN_BASE_COURSE } from './businessPlanCourse';

export type CourseCategory =
  | 'All'
  | 'Business'
  | 'Tech'
  | 'Design'
  | 'Leadership'
  | 'Data & AI';

export type VisualMotif =
  | 'orbit'
  | 'grid'
  | 'prism'
  | 'wave'
  | 'monolith'
  | 'contour';

export interface HeroSlide {
  id: string;
  indexLabel: string;
  title: string;
  description: string;
  metric: string;
}

export interface Course {
  id: string;
  title: string;
  category: Exclude<CourseCategory, 'All'>;
  instructor: string;
  instructorRole: string;
  duration: string;
  lessons: number;
  level: 'Foundation' | 'Intermediate' | 'Executive';
  price: number;
  rating: number;
  views: number;
  viewsLabel: string;
  description: string;
  motif: VisualMotif;
  accentHex: string;
  featured?: boolean;
  syllabus: string[];
}

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  specialty: string;
  bio: string;
  coursesCount: number;
  rating: number;
  accentHex: string;
  motif: VisualMotif;
  photoUrl: string;
}

export interface Testimonial {
  id: string;
  name: string;
  initials: string;
  role: string;
  company: string;
  rating: number;
  courseTaken: string;
  outcome: string;
  quote: string;
  avatarVariant: 'daniel' | 'priya' | 'thomas' | 'hannah' | 'samuel' | 'rachel';
}

export const HERO_VIDEO_GIF_URL =
  '/assets/aistudio/Databricks_Product_Announcements_in_5_Minutes___Data___AI_Summit_2026_converted_75d445bd.gif';

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'practitioners',
    indexLabel: '01',
    title: 'Direct instruction from summit speakers & founders',
    description:
      'Skip recycled theory. Study real architectures, boardroom frameworks, and shipping playbooks presented by active industry operators.',
    metric: '180+ Practitioner Instructors',
  },
  {
    id: 'applied',
    indexLabel: '02',
    title: 'Structured tracks built for immediate workplace impact',
    description:
      'Every masterclass pairs concise cinema-grade lessons with downloadable templates, decision matrices, and hands-on capstone briefs.',
    metric: '94% Learner Completion Rate',
  },
  {
    id: 'updated',
    indexLabel: '03',
    title: 'Continuously updated as markets and technologies shift',
    description:
      'From enterprise AI systems to global brand leadership, curricula receive quarterly briefings directly tied to live industry summits.',
    metric: '42k+ Active Professionals',
  },
];

export const COURSE_CATEGORIES: CourseCategory[] = [
  'All',
  'Business',
  'Tech',
  'Design',
  'Leadership',
  'Data & AI',
];

export const COURSES: Course[] = [
  DATA_ENGINEERING_BASE_COURSE,
  BUSINESS_PLAN_BASE_COURSE,
  {
    id: 'enterprise-ai-architecture',
    title: 'Enterprise AI Systems & Production Architecture',
    category: 'Data & AI',
    instructor: 'Dr. Elena Rostova',
    instructorRole: 'VP of Applied AI, Meridian Labs',
    duration: '6h 40m',
    lessons: 18,
    level: 'Executive',
    price: 299,
    rating: 4.9,
    views: 34200,
    viewsLabel: '34.2k views',
    description:
      'Design resilient lakehouse pipelines, evaluation harnesses, and multi-model orchestration ready for regulated enterprise traffic.',
    motif: 'orbit',
    accentHex: '#F59E0B',
    featured: true,
    syllabus: [
      'Unifying batch and streaming data foundations for production AI',
      'Model routing, latency budgets, and deterministic evaluation suites',
      'Governance, lineage tracking, and enterprise security boundaries',
      'Case study: Scaling a real-time analytics copilot to 120k daily users',
    ],
  },
  {
    id: 'strategic-capital-allocation',
    title: 'Capital Allocation & High-Growth Financial Strategy',
    category: 'Business',
    instructor: 'Marcus Thorne',
    instructorRole: 'Managing Partner, Northgate Ventures',
    duration: '5h 15m',
    lessons: 14,
    level: 'Executive',
    price: 249,
    rating: 4.9,
    views: 28700,
    viewsLabel: '28.7k views',
    description:
      'Evaluate unit economics, pricing leverage, and board-level capital trade-offs across expansion, M&A, and downturn cycles.',
    motif: 'monolith',
    accentHex: '#D4A373',
    featured: true,
    syllabus: [
      'Reading margin quality behind top-line revenue growth',
      'Scenario modeling for pricing changes and market expansion',
      'Preparing investor-grade operating narratives for the board',
      'Capital efficiency benchmarks across SaaS and industrial models',
    ],
  },
  {
    id: 'distributed-systems-mastery',
    title: 'Distributed Systems for High-Throughput Engineering',
    category: 'Tech',
    instructor: 'Kenji Takahashi',
    instructorRole: 'Principal Architect, Stratos Cloud',
    duration: '7h 20m',
    lessons: 21,
    level: 'Intermediate',
    price: 219,
    rating: 4.8,
    views: 24900,
    viewsLabel: '24.9k views',
    description:
      'Practical consensus protocols, backpressure design, observability instrumentation, and zero-downtime migration patterns.',
    motif: 'grid',
    accentHex: '#60A5FA',
    featured: true,
    syllabus: [
      'Partitioning, replication topologies, and consistency trade-offs',
      'Load shedding, circuit breakers, and graceful degradation under spikes',
      'Designing observable SLOs that cut incident resolution time',
      'Live teardown of a global multi-region failover drill',
    ],
  },
  {
    id: 'editorial-product-design',
    title: 'Editorial Design Systems & Spatial Craft',
    category: 'Design',
    instructor: 'Claire Dubois',
    instructorRole: 'Design Director, Atelier Forma',
    duration: '4h 50m',
    lessons: 15,
    level: 'Intermediate',
    price: 189,
    rating: 4.9,
    views: 21400,
    viewsLabel: '21.4k views',
    description:
      'Build restrained, typographically driven product interfaces with measurable hierarchy, accessible contrast, and durable token systems.',
    motif: 'prism',
    accentHex: '#E2E8F0',
    featured: true,
    syllabus: [
      'Modular typography scales and dark-mode optical compensation',
      'Replacing noisy decorative containers with structured whitespace',
      'Multi-brand token architecture in Figma and Tailwind CSS',
      'Critique workshop: Auditing and simplifying complex SaaS workflows',
    ],
  },
  {
    id: 'executive-decision-making',
    title: 'Leading Through High-Stakes Organizational Change',
    category: 'Leadership',
    instructor: 'Amara Okafor',
    instructorRole: 'Former Chief People Officer, Kestrel Group',
    duration: '4h 10m',
    lessons: 12,
    level: 'Executive',
    price: 229,
    rating: 4.8,
    views: 19300,
    viewsLabel: '19.3k views',
    description:
      'Align executive teams, communicate difficult pivots with clarity, and retain top performers during rapid organizational scaling.',
    motif: 'wave',
    accentHex: '#FBBF24',
    featured: true,
    syllabus: [
      'Structuring decisive alignment meetings without consensus fatigue',
      'Crisis communication cadence for global distributed teams',
      'Coaching senior directors into autonomous business owners',
      'Designing transparent operating reviews and quarterly rhythms',
    ],
  },
  {
    id: 'applied-data-storytelling',
    title: 'Applied Analytics & Executive Data Storytelling',
    category: 'Data & AI',
    instructor: 'David Lindholm',
    instructorRole: 'Head of Data Strategy, Nordik Pay',
    duration: '3h 55m',
    lessons: 11,
    level: 'Foundation',
    price: 149,
    rating: 4.7,
    views: 16800,
    viewsLabel: '16.8k views',
    description:
      'Turn sprawling warehouse dashboards into focused executive memos that drive clear decisions and measurable revenue action.',
    motif: 'contour',
    accentHex: '#94A3B8',
    featured: false,
    syllabus: [
      'Identifying vanity metrics versus leading operational indicators',
      'Framing causal narratives with confidence intervals and caveats',
      'Visual restraint principles for board decks and live reviews',
      'Running monthly metric alignment sessions across product and sales',
    ],
  },
  {
    id: 'global-go-to-market',
    title: 'Precision Go-to-Market for Category Expansion',
    category: 'Business',
    instructor: 'Sofia Mendoza',
    instructorRole: 'Chief Revenue Officer, Helion Software',
    duration: '4h 45m',
    lessons: 13,
    level: 'Intermediate',
    price: 199,
    rating: 4.8,
    views: 15200,
    viewsLabel: '15.2k views',
    description:
      'Build repeatable enterprise positioning, outbound sequencing, and regional launch playbooks that shorten complex sales cycles.',
    motif: 'prism',
    accentHex: '#F59E0B',
    featured: true,
    syllabus: [
      'Segmenting high-intent accounts beyond surface firmographics',
      'Structuring executive briefings that accelerate procurement',
      'Aligning product marketing, SDRs, and solutions architects',
      'Forecasting pipeline health without optimistic bias',
    ],
  },
  {
    id: 'frontend-motion-engineering',
    title: 'High-Frame-Rate Web Architecture & Interaction',
    category: 'Tech',
    instructor: 'Lucas Meyer',
    instructorRole: 'Staff Frontend Engineer, Kinetic Studio',
    duration: '5h 30m',
    lessons: 16,
    level: 'Intermediate',
    price: 179,
    rating: 4.9,
    views: 14600,
    viewsLabel: '14.6k views',
    description:
      'Engineer silky compositor-driven scroll experiences, accessible modal dialogs, and resilient React architectures built for speed.',
    motif: 'wave',
    accentHex: '#38BDF8',
    featured: false,
    syllabus: [
      'Compositor pipelines: animating transform, opacity, and clip-path',
      'Building keyboard-first modals, search overlays, and focus traps',
      'Bundle discipline and instant perceived interactivity',
      'Testing reduced-motion compliance and low-power mobile devices',
    ],
  },
  {
    id: 'brand-direction-craft',
    title: 'Strategic Brand Direction & Visual Identity',
    category: 'Design',
    instructor: 'Nadia Al-Mansoor',
    instructorRole: 'Creative Partner, Monolith Foundry',
    duration: '4h 25m',
    lessons: 12,
    level: 'Foundation',
    price: 159,
    rating: 4.7,
    views: 12500,
    viewsLabel: '12.5k views',
    description:
      'Translate product conviction into unmistakable visual language, editorial art direction, and cohesive digital launch systems.',
    motif: 'contour',
    accentHex: '#CBD5E1',
    featured: false,
    syllabus: [
      'Distilling positioning into tangible visual principles',
      'Art-directing photography and motion systems for web launches',
      'Pairing display typefaces and color proportions with restraint',
      'Maintaining brand coherence across marketing and product teams',
    ],
  },
  {
    id: 'engineering-org-leadership',
    title: 'Scaling High-Trust Engineering Organizations',
    category: 'Leadership',
    instructor: 'Henrik Solberg',
    instructorRole: 'SVP Engineering, Veridian Health',
    duration: '5h 05m',
    lessons: 15,
    level: 'Executive',
    price: 259,
    rating: 4.9,
    views: 17900,
    viewsLabel: '17.9k views',
    description:
      'Establish clear ownership boundaries, rigorous RFC cultures, and sustainable delivery cadences across 20 to 400 engineers.',
    motif: 'monolith',
    accentHex: '#F59E0B',
    featured: false,
    syllabus: [
      'Structuring platform teams versus stream-aligned product squads',
      'Writing architectural RFCs that resolve ambiguity early',
      'Measuring engineering throughput without gaming individual output',
      'Building resilient career ladders for staff and manager tracks',
    ],
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'elena-rostova',
    name: 'Dr. Elena Rostova',
    initials: 'ER',
    role: 'Chair of Data & AI',
    specialty: 'Enterprise AI & Lakehouse Systems',
    bio: 'Former keynote speaker across global data summits, leading applied ML teams shipping high-reliability enterprise platforms.',
    coursesCount: 4,
    rating: 4.9,
    accentHex: '#F59E0B',
    motif: 'orbit',
    photoUrl: '/src/assets/images/team_elena_rostova_1797808895188.jpg',
  },
  {
    id: 'marcus-thorne',
    name: 'Marcus Thorne',
    initials: 'MT',
    role: 'Lead Faculty, Business',
    specialty: 'Capital Strategy & Governance',
    bio: 'Two-decade venture investor advising Series B to pre-IPO founders on sustainable margin architecture and global expansion.',
    coursesCount: 3,
    rating: 4.9,
    accentHex: '#D4A373',
    motif: 'monolith',
    photoUrl: '/src/assets/images/team_marcus_thorne_1797808893889.jpg',
  },
  {
    id: 'claire-dubois',
    name: 'Claire Dubois',
    initials: 'CD',
    role: 'Director of Design Curriculum',
    specialty: 'Editorial Systems & Typography',
    bio: 'Directed digital brand transformations and scalable design languages for European fintech and cultural institutions.',
    coursesCount: 3,
    rating: 4.9,
    accentHex: '#E2E8F0',
    motif: 'prism',
    photoUrl: '/src/assets/images/team_claire_dubois_1797808892777.jpg',
  },
  {
    id: 'kenji-takahashi',
    name: 'Kenji Takahashi',
    initials: 'KT',
    role: 'Principal Systems Instructor',
    specialty: 'Distributed Infrastructure',
    bio: 'Architected global multi-region compute infrastructure powering billions of daily API requests with five-nines availability.',
    coursesCount: 5,
    rating: 4.8,
    accentHex: '#60A5FA',
    motif: 'grid',
    photoUrl: '/src/assets/images/team_kenji_takahashi_1797808893452.jpg',
  },
  {
    id: 'amara-okafor',
    name: 'Amara Okafor',
    initials: 'AO',
    role: 'Head of Leadership Studies',
    specialty: 'Executive Alignment & Culture',
    bio: 'Guided executive teams across three continents through hypergrowth, acquisitions, and post-merger cultural integration.',
    coursesCount: 3,
    rating: 4.8,
    accentHex: '#FBBF24',
    motif: 'wave',
    photoUrl: '/src/assets/images/team_amara_okafor_1797808894879.jpg',
  },
  {
    id: 'sofia-mendoza',
    name: 'Sofia Mendoza',
    initials: 'SM',
    role: 'Faculty, Growth & GTM',
    specialty: 'Enterprise Positioning',
    bio: 'Scaled enterprise revenue from $8M to $140M ARR by rebuilding sales playbooks around technical proof and buyer trust.',
    coursesCount: 2,
    rating: 4.8,
    accentHex: '#F59E0B',
    motif: 'contour',
    photoUrl: '/src/assets/images/team_sofia_mendoza_1797808895748.jpg',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Daniel Kowalski',
    initials: 'DK',
    role: 'VP of Platform Engineering',
    company: 'Arcadia Financial',
    rating: 5.0,
    courseTaken: 'Enterprise AI Systems & Production Architecture',
    outcome: 'Cut model evaluation latency by 62% within 8 weeks',
    quote:
      'Every module read like an internal design review with a principal engineer. We applied Dr. Rostova’s governance blueprint directly to our Q3 rollout.',
    avatarVariant: 'daniel',
  },
  {
    id: 't2',
    name: 'Priya Subramanian',
    initials: 'PS',
    role: 'Chief Financial Officer',
    company: 'Loomis Freight Systems',
    rating: 5.0,
    courseTaken: 'Capital Allocation & High-Growth Financial Strategy',
    outcome: 'Improved gross margin forecast accuracy from 78% to 96%',
    quote:
      'Marcus cuts through textbook clichés immediately. The board memo templates alone reshaped how our executive team evaluates capital requests.',
    avatarVariant: 'priya',
  },
  {
    id: 't3',
    name: 'Thomas Bergstrom',
    initials: 'TB',
    role: 'Staff Product Designer',
    company: 'Vektor Instruments',
    rating: 4.9,
    courseTaken: 'Editorial Design Systems & Spatial Craft',
    outcome: 'Reduced component variants by 48% across four web apps',
    quote:
      'Rarely does a design course respect dark-mode typography and visual restraint at this level. Our entire product team adopted the spacing and token rubric.',
    avatarVariant: 'thomas',
  },
  {
    id: 't4',
    name: 'Hannah Alverez',
    initials: 'HA',
    role: 'Director of Data Science',
    company: 'Solstice Energy',
    rating: 5.0,
    courseTaken: 'Applied Analytics & Executive Data Storytelling',
    outcome: 'Shortened weekly executive review cycles from 90 to 30 minutes',
    quote:
      'Instead of presenting forty charts nobody read, my analysts now lead with decisive operational narratives that leadership acts on the same afternoon.',
    avatarVariant: 'hannah',
  },
  {
    id: 't5',
    name: 'Samuel Boateng',
    initials: 'SB',
    role: 'Head of Engineering',
    company: 'Corvus Robotics',
    rating: 4.9,
    courseTaken: 'Scaling High-Trust Engineering Organizations',
    outcome: 'Raised cross-team delivery predictability from 61% to 89%',
    quote:
      'Henrik’s framework for architectural RFCs ended months of circular debates and gave our staff engineers a clear path to influence company direction.',
    avatarVariant: 'samuel',
  },
  {
    id: 't6',
    name: 'Rachel Chen',
    initials: 'RC',
    role: 'SVP Global Marketing',
    company: 'Meridian Bio',
    rating: 5.0,
    courseTaken: 'Precision Go-to-Market for Category Expansion',
    outcome: 'Grew qualified enterprise pipeline by 41% in two quarters',
    quote:
      'The positioning exercises forced us to strip away vague buzzwords and anchor every campaign around verifiable buyer outcomes. Immediate ROI.',
    avatarVariant: 'rachel',
  },
];

export const SEARCH_QUICK_TAGS: CourseCategory[] = [
  'All',
  'Data & AI',
  'Business',
  'Tech',
  'Design',
  'Leadership',
];
