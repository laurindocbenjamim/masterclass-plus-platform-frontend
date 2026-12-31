import elenaPhoto from '../assets/images/team_elena_rostova_1797808895188.jpg';
import marcusPhoto from '../assets/images/team_marcus_thorne_1797808893889.jpg';
import clairePhoto from '../assets/images/team_claire_dubois_1797808892777.jpg';
import kenjiPhoto from '../assets/images/team_kenji_takahashi_1797808893452.jpg';
import amaraPhoto from '../assets/images/team_amara_okafor_1797808894879.jpg';
import sofiaPhoto from '../assets/images/team_sofia_mendoza_1797808895748.jpg';
import mentoringHeroImg from '../assets/images/eko_mentoring_session_1798331927228.webp';
import bootcampHeroImg from '../assets/images/eko_bootcamp_cohort_1798331927216.webp';

export type ServiceTrack =
  | 'All'
  | 'Engineering'
  | 'AI & Data'
  | 'Design'
  | 'GTM & Leadership';

export type ServiceFormat = '1on1' | 'qa' | 'bootcamp';

export type RequestStatus = 'PENDING_MATCH' | 'READY_FOR_CHECKOUT' | 'CONFIRMED';

export interface MentorProfile {
  id: string;
  name: string;
  role: string;
  company: string;
  track: Exclude<ServiceTrack, 'All'>;
  specialty: string;
  bio: string;
  rating: number;
  sessionsCount: number;
  responseTime: string;
  availability: string;
  languages: string[];
  photo: string;
  sessionRate: number;
}

export interface MentoringPlan {
  id: string;
  name: string;
  duration: string;
  format: 'qa' | '1on1';
  price: number;
  billingNote: string;
  checkoutMode: 'direct' | 'match_first';
  highlighted?: boolean;
  summary: string;
  features: string[];
}

export interface BootcampCohort {
  id: string;
  title: string;
  track: Exclude<ServiceTrack, 'All'>;
  lead: string;
  leadRole: string;
  leadPhoto: string;
  startDate: string;
  duration: string;
  schedule: string;
  seatsLeft: number;
  maxSeats: number;
  price: number;
  level: 'Intermediate' | 'Advanced' | 'Executive';
  summary: string;
  capstone: string;
  syllabus: string[];
}

export const SERVICE_MEDIA = {
  mentoring: mentoringHeroImg,
  bootcamp: bootcampHeroImg,
};

export const SERVICE_TRACKS: ServiceTrack[] = [
  'All',
  'Engineering',
  'AI & Data',
  'Design',
  'GTM & Leadership',
];

export const MENTORS: MentorProfile[] = [
  {
    id: 'elena-rostova',
    name: 'Dr. Elena Rostova',
    role: 'Chair of Data & AI',
    company: 'Applied ML Advisory',
    track: 'AI & Data',
    specialty: 'Enterprise AI & Lakehouse Systems',
    bio: 'Leads production ML evaluations, RAG governance, and multi-region lakehouse migrations for regulated enterprises.',
    rating: 4.9,
    sessionsCount: 312,
    responseTime: '< 4h',
    availability: '2 slots open',
    languages: ['English', 'French'],
    photo: elenaPhoto,
    sessionRate: 165,
  },
  {
    id: 'kenji-takahashi',
    name: 'Kenji Takahashi',
    role: 'Principal Systems Architect',
    company: 'Global Compute Labs',
    track: 'Engineering',
    specialty: 'Distributed Infrastructure & Scale',
    bio: 'Architected five-nines API platforms handling billions of daily requests. Focuses on RFC reviews and Staff+ career growth.',
    rating: 4.9,
    sessionsCount: 284,
    responseTime: '< 6h',
    availability: '1 slot open',
    languages: ['English', 'Japanese'],
    photo: kenjiPhoto,
    sessionRate: 155,
  },
  {
    id: 'claire-dubois',
    name: 'Claire Dubois',
    role: 'Director of Design Systems',
    company: 'Studio Nord',
    track: 'Design',
    specialty: 'Editorial Systems & Brand Craft',
    bio: 'Guided European fintechs and cultural brands through unified design token architectures and product launch direction.',
    rating: 4.9,
    sessionsCount: 198,
    responseTime: '< 5h',
    availability: '3 slots open',
    languages: ['English', 'French', 'Portuguese'],
    photo: clairePhoto,
    sessionRate: 140,
  },
  {
    id: 'marcus-thorne',
    name: 'Marcus Thorne',
    role: 'Managing Partner',
    company: 'Thorne Capital Advisory',
    track: 'GTM & Leadership',
    specialty: 'Capital Strategy & Fundraising',
    bio: 'Two decades advising Series B to pre-IPO founders on unit economics, board narratives, and global expansion.',
    rating: 4.9,
    sessionsCount: 226,
    responseTime: '< 8h',
    availability: '2 slots open',
    languages: ['English'],
    photo: marcusPhoto,
    sessionRate: 185,
  },
  {
    id: 'amara-okafor',
    name: 'Amara Okafor',
    role: 'VP Engineering Leadership',
    company: 'Kestrel Systems',
    track: 'GTM & Leadership',
    specialty: 'Org Design & Executive Alignment',
    bio: 'Helps new VPs and directors transition through hypergrowth, high-trust delegation, and cross-functional roadmaps.',
    rating: 4.8,
    sessionsCount: 164,
    responseTime: '< 6h',
    availability: '3 slots open',
    languages: ['English', 'Spanish'],
    photo: amaraPhoto,
    sessionRate: 150,
  },
  {
    id: 'sofia-mendoza',
    name: 'Sofia Mendoza',
    role: 'SVP Revenue & GTM',
    company: 'Meridian Cloud',
    track: 'GTM & Leadership',
    specialty: 'Enterprise Positioning & Launch',
    bio: 'Scaled enterprise ARR from $8M to $140M rebuilding technical buyer trust, outbound rigor, and pricing strategy.',
    rating: 4.8,
    sessionsCount: 149,
    responseTime: '< 4h',
    availability: '2 slots open',
    languages: ['English', 'Spanish', 'Portuguese'],
    photo: sofiaPhoto,
    sessionRate: 145,
  },
];

export const MENTORING_PLANS: MentoringPlan[] = [
  {
    id: 'qa-single',
    name: 'Quick-Help Session',
    duration: '1 hour · One-off',
    format: 'qa',
    price: 140,
    billingNote: 'Direct booking & checkout',
    checkoutMode: 'direct',
    summary:
      'Focused 60-minute working call to unblock a specific architecture review, portfolio critique, or interview strategy.',
    features: [
      '60-minute live working session',
      'Pre-read review of docs or repo link',
      'Written summary & immediate action checklist',
      'Instant checkout after login',
    ],
  },
  {
    id: 'cycle-4w',
    name: '4-Week Focus Sprint',
    duration: '4 weeks · 1-on-1',
    format: '1on1',
    price: 680,
    billingNote: 'Matched before payment',
    checkoutMode: 'match_first',
    summary:
      'Ideal for shipping a milestone, preparing for a major promotion review, or validating a system design.',
    features: [
      '4 weekly 1-on-1 live deep-dives',
      'Unlimited async Q&A between calls',
      'Custom 30-day execution roadmap',
      'No charge until mentor match is confirmed',
    ],
  },
  {
    id: 'cycle-8w',
    name: '8-Week Growth Cycle',
    duration: '8 weeks · 1-on-1',
    format: '1on1',
    price: 1240,
    billingNote: 'Matched before payment',
    checkoutMode: 'match_first',
    highlighted: true,
    summary:
      'Our flagship practitioner cycle combining strategic coaching, hands-on deliverable critiques, and measurable career momentum.',
    features: [
      '8 weekly 1-on-1 live working calls',
      'Direct code, architecture, or deck reviews',
      'Mid-cycle progress audit & milestone check',
      'No charge until mentor match is confirmed',
    ],
  },
  {
    id: 'cycle-12w',
    name: '12-Week Executive Track',
    duration: '12 weeks · 1-on-1',
    format: '1on1',
    price: 1780,
    billingNote: 'Matched before payment',
    checkoutMode: 'match_first',
    summary:
      'Long-term strategic advisory for founders, engineering managers, and directors navigating high-stakes transformation.',
    features: [
      '12 weekly sessions + priority async channel',
      'Stakeholder, board, or RFC preparation',
      'Quarterly capability & leadership blueprint',
      'No charge until mentor match is confirmed',
    ],
  },
];

export const BOOTCAMP_COHORTS: BootcampCohort[] = [
  {
    id: 'production-ai-sprint',
    title: 'Production AI Systems Bootcamp',
    track: 'AI & Data',
    lead: 'Dr. Elena Rostova',
    leadRole: 'Chair of Data & AI',
    leadPhoto: elenaPhoto,
    startDate: 'Jan 19, 2027',
    duration: '8 weeks',
    schedule: 'Tue & Thu · 18:00 UTC + Async Labs',
    seatsLeft: 4,
    maxSeats: 18,
    price: 1490,
    level: 'Advanced',
    summary:
      'Design, evaluate, and ship reliable AI pipelines with retrieval quality checks, observability, latency budgets, and governance controls.',
    capstone: 'Deploy a benchmarked multi-step AI workflow with evaluation suite and cost report.',
    syllabus: [
      'Weeks 1–2: Prompt contracts, structured extraction & evaluation harnesses',
      'Weeks 3–4: Retrieval architectures, hybrid search & grounding reliability',
      'Weeks 5–6: Tool orchestration, guardrails & latency optimization',
      'Weeks 7–8: Production telemetry, capstone hardening & Demo Night',
    ],
  },
  {
    id: 'data-engineering-bootcamp',
    title: 'Applied Data Engineering Sprint',
    track: 'Engineering',
    lead: 'Kenji Takahashi',
    leadRole: 'Principal Systems Architect',
    leadPhoto: kenjiPhoto,
    startDate: 'Feb 02, 2027',
    duration: '6 weeks',
    schedule: 'Mon & Wed · 19:00 UTC + Studio Labs',
    seatsLeft: 6,
    maxSeats: 18,
    price: 1190,
    level: 'Intermediate',
    summary:
      'Build resilient batch and streaming pipelines, dimensional SQL models, and automated quality gates mirroring modern production teams.',
    capstone: 'End-to-end lakehouse pipeline with automated lineage and SLA monitoring.',
    syllabus: [
      'Weeks 1–2: Ingestion patterns, idempotency & schema evolution',
      'Weeks 3–4: Dimensional modeling, query tuning & transformation tests',
      'Weeks 5–6: Orchestration, alerting & live Demo Night review',
    ],
  },
  {
    id: 'design-systems-bootcamp',
    title: 'Editorial Product & Design Systems',
    track: 'Design',
    lead: 'Claire Dubois',
    leadRole: 'Director of Design Systems',
    leadPhoto: clairePhoto,
    startDate: 'Feb 16, 2027',
    duration: '6 weeks',
    schedule: 'Tue & Thu · 17:00 UTC + Critiques',
    seatsLeft: 5,
    maxSeats: 16,
    price: 1090,
    level: 'Intermediate',
    summary:
      'Craft crisp editorial UI systems backed by scalable typography scales, accessible token architectures, and seamless Figma-to-React handoff.',
    capstone: 'Documented multi-theme design system shipped in code with component specs.',
    syllabus: [
      'Weeks 1–2: Typographic hierarchy, layout grids & token foundations',
      'Weeks 3–4: Component APIs, accessibility states & interactive motion',
      'Weeks 5–6: Multi-brand theming, documentation & portfolio defense',
    ],
  },
  {
    id: 'executive-gtm-bootcamp',
    title: 'Executive Business Plan & GTM Lab',
    track: 'GTM & Leadership',
    lead: 'Sofia Mendoza',
    leadRole: 'SVP Revenue & GTM',
    leadPhoto: sofiaPhoto,
    startDate: 'Mar 02, 2027',
    duration: '6 weeks',
    schedule: 'Wed & Fri · 16:00 UTC + Office Hours',
    seatsLeft: 7,
    maxSeats: 16,
    price: 1290,
    level: 'Executive',
    summary:
      'Translate product conviction into an investor-grade business plan, sharp enterprise positioning, pricing tiers, and repeatable launch playbooks.',
    capstone: 'Board-ready business plan, pricing sheet, and 90-day GTM execution brief.',
    syllabus: [
      'Weeks 1–2: Market segmentation, buyer trust & positioning narrative',
      'Weeks 3–4: Pricing architecture, unit economics & channel validation',
      'Weeks 5–6: Financial narrative, board deck critique & final pitch',
    ],
  },
];
