import { COURSES, TEAM_MEMBERS, TESTIMONIALS, Course } from '../data/platformData';
import {
  DATA_ENGINEERING_COURSE_ID,
  DATA_ENGINEERING_INSTRUCTORS,
  DATA_ENGINEERING_OUTCOMES,
  DATA_ENGINEERING_REVIEWS,
  DATA_ENGINEERING_SERIES,
  DATA_ENGINEERING_SKILLS,
  DATA_ENGINEERING_TOOLS,
} from '../data/dataEngineeringCertificate';
import {
  BUSINESS_PLAN_COURSE_ID,
  BUSINESS_PLAN_INSTRUCTORS,
  BUSINESS_PLAN_OUTCOMES,
  BUSINESS_PLAN_REVIEWS,
  BUSINESS_PLAN_SERIES,
} from '../data/businessPlanCourse';
import type { ModuleLessonGroup } from '../utils/lessonData';

export interface CourseModuleItem {
  id: string;
  order: number;
  title: string;
  duration: string;
  hours: number;
  videosCount: number;
  readingsCount: number;
  quizzesCount: number;
  summary: string;
  whatYouWillLearn: string[];
}

export interface CourseSeriesItem {
  id: string;
  order: number;
  title: string;
  duration: string;
  hours: number;
  rating: number;
  modules: number;
  accentHex: string;
  motif: Course['motif'];
  summary: string;
  whatYouWillLearn: string[];
  skills: string[];
  courseModules?: CourseModuleItem[];
  customGroups?: ModuleLessonGroup[];
  strictSequentialVideos?: boolean;
}

export interface CourseOutcomeMetric {
  label: string;
  value: string;
  detail: string;
}

export interface CourseReviewRecord {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
}

export interface CourseAdvisorKnowledge {
  hireabilityAnswer: string;
  alternativesAnswer: string;
  backgroundAnswer: string;
  careerTargetAnswers: Record<string, string>;
}

export interface CourseInstructorRef {
  name: string;
  role: string;
  photoUrl?: string;
  initials: string;
  organization: string;
  coursesCount: number;
  learnersLabel: string;
}

export interface DetailedCourseRecord {
  id: string;
  course: Course;
  partnerName: string;
  partnerStyle: 'stacked' | 'serif' | 'mono' | 'geometric';
  categoryBreadcrumb: string;
  subcategoryBreadcrumb: string;
  seriesCount: number;
  enrolledCount: number;
  reviewCount: number;
  ratingBreakdown: [number, number, number, number, number]; // 5★ down to 1★ percentages
  scheduleLabel: string;
  paceLabel: string;
  trending: boolean;
  heroSubtitle: string;
  instructors: CourseInstructorRef[];
  additionalInstructorsCount: number;
  promoPriceYearly: string;
  promoPriceMonthly: string;
  whatYouWillLearn: string[];
  skills: string[];
  tools: string[];
  languagesCount: number;
  languages: string[];
  seriesCourses: CourseSeriesItem[];
  outcomeMetrics: CourseOutcomeMetric[];
  targetRoles: string[];
  reviews: CourseReviewRecord[];
  advisor: CourseAdvisorKnowledge;
  strictSequentialVideos?: boolean;
}

const PARTNER_META: Record<
  Course['category'],
  {
    partner: string;
    style: DetailedCourseRecord['partnerStyle'];
    catCrumb: string;
    subCrumb: string;
    tools: string[];
    skills: string[];
    roles: string[];
  }
> = {
  'Data & AI': {
    partner: 'MERIDIAN LABS',
    style: 'mono',
    catCrumb: 'Information Technology',
    subCrumb: 'Data & AI Engineering',
    tools: [
      'Apache Spark',
      'Python Programming',
      'SQL',
      'Airflow',
      'Kafka',
      'Vector Databases',
      'PyTorch',
      'MLflow',
    ],
    skills: [
      'AI Systems Architecture',
      'Data Warehousing',
      'Pipeline Orchestration',
      'Model Evaluation',
      'Database Administration',
      'Generative AI',
      'Data Governance',
      'Streaming Analytics',
      'Cloud Security',
      'Statistical Modeling',
      'Executive Storytelling',
      'Distributed Compute',
    ],
    roles: ['AI Platform Engineer', 'Staff Data Engineer', 'Head of Applied AI'],
  },
  Business: {
    partner: 'NORTHGATE',
    style: 'serif',
    catCrumb: 'Business & Strategy',
    subCrumb: 'Corporate Finance & Growth',
    tools: [
      'Financial Modeling',
      'Excel / Sheets',
      'SQL Analytics',
      'CRM Forecasting',
      'Cohort Dashboards',
      'Pricing Simulators',
      'Board Decks',
    ],
    skills: [
      'Capital Allocation',
      'Unit Economics',
      'Pricing Strategy',
      'Investor Relations',
      'Go-to-Market Execution',
      'Revenue Operations',
      'Margin Analysis',
      'Enterprise Positioning',
      'Scenario Planning',
      'Market Sizing',
      'Executive Communication',
    ],
    roles: ['VP of Strategy', 'Chief Revenue Officer', 'Finance Director'],
  },
  Tech: {
    partner: 'STRATOS CLOUD',
    style: 'geometric',
    catCrumb: 'Computer Science',
    subCrumb: 'Systems & Web Engineering',
    tools: [
      'TypeScript',
      'React 19',
      'Go / Rust',
      'Kubernetes',
      'PostgreSQL',
      'OpenTelemetry',
      'Redis',
      'Terraform',
    ],
    skills: [
      'Distributed Systems',
      'Fault Tolerance',
      'Load Shedding',
      'Performance Profiling',
      'Frontend Architecture',
      'Accessibility (WCAG)',
      'System Observability',
      'API Governance',
      'Multi-Region Failover',
      'CI/CD Automation',
    ],
    roles: ['Principal Engineer', 'Staff Frontend Architect', 'SRE Lead'],
  },
  Design: {
    partner: 'ATELIER FORMA',
    style: 'serif',
    catCrumb: 'Design & Creative',
    subCrumb: 'Product & Brand Systems',
    tools: [
      'Figma Variables',
      'Tailwind CSS',
      'Storybook',
      'Design Tokens',
      'Motion Specs',
      'Color Contrast Audit',
      'Interactive Prototyping',
    ],
    skills: [
      'Editorial Typography',
      'Design Systems',
      'Spatial Hierarchy',
      'Dark Mode Craft',
      'Brand Direction',
      'Art Direction',
      'UX Architecture',
      'Accessibility Standards',
      'Token Governance',
      'Visual Critique',
    ],
    roles: ['Design Director', 'Staff Product Designer', 'Brand Systems Lead'],
  },
  Leadership: {
    partner: 'KESTREL GROUP',
    style: 'stacked',
    catCrumb: 'Leadership & Management',
    subCrumb: 'Executive Operations',
    tools: [
      'RFC Frameworks',
      'OKR Scorecards',
      'Org Design Maps',
      'Hiring Rubrics',
      'Quarterly Briefs',
      'Feedback Matrices',
    ],
    skills: [
      'Executive Alignment',
      'Change Management',
      'Engineering Leadership',
      'Decision Architecture',
      'Crisis Communication',
      'Org Scaling',
      'Talent Retention',
      'Stakeholder Management',
      'Operational Cadence',
      'Team Coaching',
    ],
    roles: ['VP of Engineering', 'Chief People Officer', 'General Manager'],
  },
};

const COURSE_SPECIFIC_OVERRIDES: Record<
  string,
  {
    enrolledCount: number;
    reviewCount: number;
    seriesCount: number;
    scheduleLabel: string;
    paceLabel: string;
    trending: boolean;
    heroSubtitle: string;
    extraLearnItems?: string[];
  }
> = {
  'enterprise-ai-architecture': {
    enrolledCount: 192926,
    reviewCount: 62827,
    seriesCount: 12,
    scheduleLabel: '4 months at 8 hours a week',
    paceLabel: 'Learn at your own pace',
    trending: true,
    heroSubtitle:
      'Build job-ready AI platform skills — from lakehouse pipelines to multi-model governance. Earn a credential from Meridian Labs.',
  },
  'strategic-capital-allocation': {
    enrolledCount: 118430,
    reviewCount: 38910,
    seriesCount: 8,
    scheduleLabel: '3 months at 6 hours a week',
    paceLabel: 'Learn at your own pace',
    trending: true,
    heroSubtitle:
      'Master unit economics, capital trade-offs, and boardroom narrative building for high-growth companies.',
  },
  'distributed-systems-mastery': {
    enrolledCount: 146280,
    reviewCount: 44120,
    seriesCount: 10,
    scheduleLabel: '5 months at 8 hours a week',
    paceLabel: 'Learn at your own pace',
    trending: true,
    heroSubtitle:
      'Architect resilient, multi-region services capable of sustaining peak traffic with disciplined observability and SLOs.',
  },
  'editorial-product-design': {
    enrolledCount: 89540,
    reviewCount: 27480,
    seriesCount: 7,
    scheduleLabel: '3 months at 5 hours a week',
    paceLabel: 'Learn at your own pace',
    trending: false,
    heroSubtitle:
      'Craft restrained, typographically expressive product interfaces and durable multi-brand design token systems.',
  },
  'executive-decision-making': {
    enrolledCount: 74210,
    reviewCount: 22690,
    seriesCount: 6,
    scheduleLabel: '2 months at 5 hours a week',
    paceLabel: 'Learn at your own pace',
    trending: false,
    heroSubtitle:
      'Lead high-stakes pivots, align distributed executive teams, and build resilient operating rhythms under pressure.',
  },
  'applied-data-storytelling': {
    enrolledCount: 68190,
    reviewCount: 19340,
    seriesCount: 6,
    scheduleLabel: '2 months at 4 hours a week',
    paceLabel: 'Learn at your own pace',
    trending: false,
    heroSubtitle:
      'Transform complex warehouse dashboards into concise executive memos that accelerate decisive action.',
  },
  'global-go-to-market': {
    enrolledCount: 91300,
    reviewCount: 26105,
    seriesCount: 8,
    scheduleLabel: '3 months at 6 hours a week',
    paceLabel: 'Learn at your own pace',
    trending: true,
    heroSubtitle:
      'Design repeatable enterprise positioning, outbound sequencing, and regional launch engines that compress sales cycles.',
  },
  'frontend-motion-engineering': {
    enrolledCount: 82460,
    reviewCount: 24880,
    seriesCount: 9,
    scheduleLabel: '3 months at 7 hours a week',
    paceLabel: 'Learn at your own pace',
    trending: false,
    heroSubtitle:
      'Ship silky 60fps scroll interactions, keyboard-first modals, and resilient React architectures built for speed.',
  },
  'brand-direction-craft': {
    enrolledCount: 57900,
    reviewCount: 15840,
    seriesCount: 6,
    scheduleLabel: '2 months at 5 hours a week',
    paceLabel: 'Learn at your own pace',
    trending: false,
    heroSubtitle:
      'Turn strategic conviction into cohesive visual language, editorial art direction, and unmistakable product launches.',
  },
  'engineering-org-leadership': {
    enrolledCount: 103750,
    reviewCount: 31420,
    seriesCount: 9,
    scheduleLabel: '4 months at 6 hours a week',
    paceLabel: 'Learn at your own pace',
    trending: true,
    heroSubtitle:
      'Establish ownership boundaries, rigorous RFC cultures, and sustainable delivery cadences across growing engineering orgs.',
  },
};

const TOPIC_ACCENTS = ['#F59E0B', '#38BDF8', '#A78BFA', '#34D399', '#FB7185', '#60A5FA', '#FBBF24', '#2DD4BF'];
const TOPIC_MOTIFS: Course['motif'][] = ['orbit', 'grid', 'prism', 'wave', 'monolith', 'contour'];

const EXTRA_TOPICS_BY_CATEGORY: Record<Course['category'], string[]> = {
  'Data & AI': [
    'Relational Databases & SQL Performance Tuning',
    'ETL Pipelines, Orchestration & Streaming Kafka',
    'Vector Search, Evaluation & Model Governance',
    'Applied Capstone: Production AI Architecture',
    'Career Guide & Technical Interview Preparation',
  ],
  Business: [
    'Financial Statement Diagnostics & Cohort Math',
    'Pricing Experiments & Enterprise Packaging',
    'Board Narrative Design & Capital Planning',
    'Applied Capstone: Full-Year Operating Plan',
    'Executive Presence & Case Interview Mastery',
  ],
  Tech: [
    'Observability, Tracing & SLO Error Budgets',
    'Caching Topologies, Queues & Load Shedding',
    'Security Hardening & Multi-Region Failover',
    'Applied Capstone: Resilient Production Launch',
    'Staff Engineering Reviews & Architecture Defense',
  ],
  Design: [
    'Token Governance & Multi-Brand Theme Systems',
    'Motion Choreography & Interaction Restraint',
    'Accessibility Audits & High-Contrast Dark Mode',
    'Applied Capstone: End-to-End Design System',
    'Portfolio Storytelling & Design Critique Lab',
  ],
  Leadership: [
    'RFC Culture & Cross-Functional Decision Rights',
    'Hiring Rubrics, Calibration & Talent Retention',
    'Crisis Communication & Operating Cadence',
    'Applied Capstone: Scaling an Org Charter',
    'VP Readiness & Stakeholder Alignment Lab',
  ],
};

function buildCourseRecord(course: Course, index: number): DetailedCourseRecord {
  const meta = PARTNER_META[course.category];
  const ov = COURSE_SPECIFIC_OVERRIDES[course.id];
  const primaryTeam = TEAM_MEMBERS.find((m) => m.name === course.instructor);
  const peerTeam = TEAM_MEMBERS.filter((m) => m.name !== course.instructor).slice(0, 3);

  const instructors: CourseInstructorRef[] = [
    {
      name: course.instructor,
      role: course.instructorRole,
      photoUrl: primaryTeam?.photoUrl,
      initials: course.instructor
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2),
      organization: meta.partner,
      coursesCount: primaryTeam?.coursesCount ?? 3,
      learnersLabel: `${(142 + index * 19).toLocaleString()},840`,
    },
    ...peerTeam.map((member, mIdx) => ({
      name: member.name,
      role: member.role,
      photoUrl: member.photoUrl,
      initials: member.initials,
      organization: meta.partner,
      coursesCount: member.coursesCount,
      learnersLabel: `${(84 + mIdx * 37 + index * 8).toLocaleString()},210`,
    })),
  ];

  const allTopicTitles = [
    ...course.syllabus,
    ...EXTRA_TOPICS_BY_CATEGORY[course.category],
  ].slice(0, 8);

  const seriesCourses: CourseSeriesItem[] = allTopicTitles.map((title, idx) => {
    const hours = 10 + ((idx * 3 + index) % 15);
    const topicSkills = meta.skills
      .slice(idx % Math.max(1, meta.skills.length - 5), (idx % Math.max(1, meta.skills.length - 5)) + 6);
    const fallbackSkills = meta.tools.slice(0, 3);
    return {
      id: `${course.id}-mod-${idx + 1}`,
      order: idx + 1,
      title,
      duration: `${hours} hours`,
      hours,
      rating: Number((course.rating - (idx === 2 ? 0.1 : 0)).toFixed(1)),
      modules: 3 + (idx % 4),
      accentHex: idx === 0 ? course.accentHex : TOPIC_ACCENTS[(idx + index) % TOPIC_ACCENTS.length],
      motif: TOPIC_MOTIFS[(idx + index) % TOPIC_MOTIFS.length],
      summary: `Hands-on practitioner module covering real-world trade-offs, decision templates, and production checklists inside ${course.category}.`,
      whatYouWillLearn: [
        `Demonstrate proficiency in applied ${course.category.toLowerCase()} workflows for "${title}".`,
        `Design and evaluate production-ready deliverables using ${meta.tools[idx % meta.tools.length]} and ${meta.tools[(idx + 1) % meta.tools.length]}.`,
        `Apply structured review checklists to identify architecture, execution, and quality trade-offs early.`,
        `Translate module concepts directly into portfolio artifacts ready for leadership or hiring review.`,
      ],
      skills: Array.from(new Set([...topicSkills, ...fallbackSkills])).slice(0, 8),
    };
  });

  const relatedReviews: CourseReviewRecord[] = TESTIMONIALS.slice(0, 4).map((t, idx) => ({
    id: `${course.id}-rev-${idx}`,
    author: t.name,
    role: `${t.role}, ${t.company}`,
    rating: idx === 3 ? 4 : 5,
    date: ['Dec 2026', 'Nov 2026', 'Oct 2026', 'Sep 2026'][idx],
    title:
      idx === 0
        ? `Directly applicable to our ${course.category.toLowerCase()} roadmap`
        : idx === 1
          ? `Clear structure and zero fluff from ${course.instructor}`
          : idx === 2
            ? 'Worth every hour for senior practitioners'
            : 'Concise lessons with practical templates',
    comment:
      idx === 0
        ? `Our team applied the frameworks from "${course.title}" within two weeks. ${t.outcome}.`
        : t.quote,
  }));

  const ratingBreakdown: [number, number, number, number, number] =
    course.rating >= 4.9 ? [84, 12, 3, 1, 0] : [76, 17, 5, 1, 1];

  return {
    id: course.id,
    course,
    partnerName: meta.partner,
    partnerStyle: meta.style,
    categoryBreadcrumb: meta.catCrumb,
    subcategoryBreadcrumb: meta.subCrumb,
    seriesCount: ov?.seriesCount ?? course.lessons,
    enrolledCount: ov?.enrolledCount ?? 64000 + index * 9200,
    reviewCount: ov?.reviewCount ?? 18500 + index * 2400,
    ratingBreakdown,
    scheduleLabel: ov?.scheduleLabel ?? '3 months at 6 hours a week',
    paceLabel: ov?.paceLabel ?? 'Learn at your own pace',
    trending: ov?.trending ?? index < 4,
    heroSubtitle: ov?.heroSubtitle ?? course.description,
    instructors,
    additionalInstructorsCount: 6 + (index % 4),
    promoPriceYearly: '€171/year',
    promoPriceMonthly: '€14/month, billed annually',
    whatYouWillLearn: [
      `Master the most practical frameworks and workflows used daily by top ${course.category.toLowerCase()} leaders`,
      ...course.syllabus.slice(0, 3),
    ],
    skills: meta.skills,
    tools: meta.tools,
    languagesCount: 14 + (index % 6),
    languages: [
      'English',
      'Spanish',
      'French',
      'German',
      'Portuguese',
      'Japanese',
      'Korean',
      'Italian',
      'Dutch',
      'Arabic',
    ],
    seriesCourses,
    outcomeMetrics: [
      {
        label: 'Career impact',
        value: '78%',
        detail: `of learners report applying skills from ${course.category} directly within 60 days.`,
      },
      {
        label: 'Completion rate',
        value: '94%',
        detail: 'cohort completion supported by structured checklists and templates.',
      },
      {
        label: 'Verified rating',
        value: `${course.rating.toFixed(1)} ★`,
        detail: `across ${(ov?.reviewCount ?? 22000).toLocaleString()} learner evaluations.`,
      },
    ],
    targetRoles: meta.roles,
    reviews: relatedReviews,
    advisor: {
      hireabilityAnswer: `"${course.title}" equips you with production-grade artifacts and case studies valued for ${meta.roles.join(', ')} roles. ${ov?.enrolledCount.toLocaleString() ?? '64,000+'} learners have enrolled, with strong feedback on immediate workplace transfer.`,
      alternativesAnswer: `If you want a broader starting point before diving into "${course.title}", check the other series inside ${course.category} on the Catalog page. For complementary executive depth, pair this track with Leadership or Data & AI modules.`,
      backgroundAnswer: `This series is calibrated for the ${course.level} level (${course.duration}, ${course.lessons} lessons). ${course.level === 'Foundation' ? 'No prior specialization is required—key concepts are built from first principles.' : 'Comfort with core industry vocabulary will help you move faster through the applied case studies.'}`,
      careerTargetAnswers: {
        'Looking for my first job in this field': `Great goal. Focus on completing each syllabus capstone and showcasing the resulting templates in your portfolio—hiring managers for ${meta.roles[0]} roles love concrete trade-off analysis.`,
        'Switching careers into this field': `This ${course.level.toLowerCase()}-level track gives you a fast, structured bridge into ${course.category}. Take it at ${ov?.scheduleLabel ?? 'your own pace'} and review the Skills you'll gain section to map your transferable strengths.`,
        'Already working in this field': `Ideal fit. You can skip introductory theory and jump straight into modules 02–04 covering governance, architecture, and executive narratives led by ${course.instructor}.`,
        'Exploring options': `Start with the free preview inside the Courses tab or click Enroll for free to inspect Module 01 without committing to the full series.`,
      },
    },
  };
}

export const STATIC_COURSE_DB: Record<string, DetailedCourseRecord> = COURSES.reduce(
  (acc, course, index) => {
    if (course.id === DATA_ENGINEERING_COURSE_ID) {
      acc[course.id] = {
        id: course.id,
        course,
        partnerName: 'CLASSHARMONY (CH+)',
        partnerStyle: 'mono',
        categoryBreadcrumb: 'Information Technology',
        subcategoryBreadcrumb: 'Data Engineering & AI',
        seriesCount: DATA_ENGINEERING_SERIES.length,
        enrolledCount: 192926,
        reviewCount: 62827,
        ratingBreakdown: [74, 19, 4, 1, 2],
        scheduleLabel: '6 months at 10 hours a week',
        paceLabel: 'Learn at your own pace',
        trending: true,
        heroSubtitle:
          'Prepare for a career as a Data Engineer. Build job-ready skills — and must-have AI skills — for an in-demand career. Earn a credential from ClassHarmony (CH+). No prior experience required.',
        instructors: DATA_ENGINEERING_INSTRUCTORS,
        additionalInstructorsCount: 8,
        promoPriceYearly: '€171/year',
        promoPriceMonthly: '€14/month, billed annually',
        whatYouWillLearn: course.syllabus,
        skills: DATA_ENGINEERING_SKILLS,
        tools: DATA_ENGINEERING_TOOLS,
        languagesCount: 18,
        languages: [
          'English',
          'Spanish',
          'Portuguese',
          'French',
          'German',
          'Japanese',
          'Korean',
          'Italian',
          'Dutch',
          'Arabic',
        ],
        seriesCourses: DATA_ENGINEERING_SERIES,
        outcomeMetrics: DATA_ENGINEERING_OUTCOMES,
        targetRoles: ['Data Engineer', 'Analytics Engineer', 'Data Platform Engineer'],
        reviews: DATA_ENGINEERING_REVIEWS,
        advisor: {
          hireabilityAnswer:
            'This 16-course ClassHarmony (CH+) Professional Certificate prepares you for entry-level Data Engineer and Analytics Engineer roles with hands-on SQL, Python, ETL, NoSQL, Spark, and Generative AI projects.',
          alternativesAnswer:
            'Pair this certificate with Enterprise AI Systems & Production Architecture if you want deeper LLM serving and evaluation architecture after completing Course 15.',
          backgroundAnswer:
            'Beginner level — no prior engineering experience is required. Course 1 starts from first principles, and modules unlock sequentially as you complete each course.',
          careerTargetAnswers: {
            'Looking for my first job in this field':
              'Start at Course 1 and follow the locked sequential path through Course 16 (Career Guide & Interview Preparation) to build a complete portfolio.',
            'Switching careers into this field':
              'At 10 hours per week, most learners finish all 16 courses (261 hours) in roughly 6 months.',
            'Already working in this field':
              'Use the hands-on SQL, Airflow, Kafka, Spark, and Generative AI labs to strengthen production platform fluency.',
            'Exploring options':
              'Enroll to open Course 1 (Introduction to Data Engineering) immediately and review the full 16-course roadmap.',
          },
        },
      };
      return acc;
    }
    if (course.id === BUSINESS_PLAN_COURSE_ID) {
      acc[course.id] = {
        id: course.id,
        course,
        partnerName: 'NORTHGATE',
        partnerStyle: 'serif',
        categoryBreadcrumb: 'Business & Strategy',
        subcategoryBreadcrumb: 'Business Plan Development',
        seriesCount: BUSINESS_PLAN_SERIES.length,
        enrolledCount: 0,
        reviewCount: 0,
        ratingBreakdown: [0, 0, 0, 0, 0],
        scheduleLabel: '2h 55m total runtime (Draft V1)',
        paceLabel: 'Self-paced · Content coming soon',
        trending: false,
        heroSubtitle: course.description,
        instructors: BUSINESS_PLAN_INSTRUCTORS,
        additionalInstructorsCount: 0,
        promoPriceYearly: '€171/year',
        promoPriceMonthly: '€14/month, billed annually',
        whatYouWillLearn: course.syllabus,
        skills: BUSINESS_PLAN_SERIES[0].skills,
        tools: ['Lean Canvas', 'Financial Model Sheet', 'Pitch Deck', 'AI Strategy Brief'],
        languagesCount: 3,
        languages: ['English', 'Portuguese', 'Spanish'],
        seriesCourses: BUSINESS_PLAN_SERIES,
        outcomeMetrics: BUSINESS_PLAN_OUTCOMES,
        targetRoles: ['Founder', 'Product Manager', 'Business Strategist'],
        reviews: BUSINESS_PLAN_REVIEWS,
        advisor: {
          hireabilityAnswer:
            'Business plan Development - V1 defines the complete 9-topic curriculum paired with QUIZ 1 through QUIZ 9. Lesson content will be populated in the next step.',
          alternativesAnswer:
            'Pair this curriculum with Capital Allocation & High-Growth Financial Strategy for deeper corporate finance modeling.',
          backgroundAnswer:
            'Foundation level with exact video and reading timings ready for content authoring.',
          careerTargetAnswers: {
            'Looking for my first job in this field':
              'Start with Introduction to Business Plans once lesson content is published.',
            'Switching careers into this field':
              'Use the 9-topic outline to track every core pillar of modern business planning.',
            'Already working in this field':
              'Review Topic 9 (AI, Automation & Data-Driven Operations) to modernize existing business plans.',
            'Exploring options':
              'Browse the full 18-item outline inside the Modules tab.',
          },
        },
      };
      return acc;
    }
    acc[course.id] = buildCourseRecord(course, index);
    return acc;
  },
  {} as Record<string, DetailedCourseRecord>
);

// Also register standalone course records for any series item that specifies its own full module list
// (e.g., 'mde-c12' — Introduction to Big Data with Spark and Hadoop with 7 exact modules and strict full-video unlocking).
for (const seriesItem of DATA_ENGINEERING_SERIES) {
  if (seriesItem.courseModules && seriesItem.courseModules.length > 0) {
    STATIC_COURSE_DB[seriesItem.id] = {
      id: seriesItem.id,
      course: {
        id: seriesItem.id,
        title: seriesItem.title,
        category: 'Data & AI',
        instructor: DATA_ENGINEERING_INSTRUCTORS[1].name,
        instructorRole: DATA_ENGINEERING_INSTRUCTORS[1].role,
        duration: seriesItem.duration,
        lessons: seriesItem.courseModules.length,
        level: 'Intermediate',
        price: 49,
        rating: seriesItem.rating,
        views: 192926,
        viewsLabel: '192.9k learners',
        description: seriesItem.summary,
        motif: seriesItem.motif,
        accentHex: seriesItem.accentHex,
        syllabus: seriesItem.whatYouWillLearn,
      },
      partnerName: 'CLASSHARMONY (CH+)',
      partnerStyle: 'mono',
      categoryBreadcrumb: 'Information Technology',
      subcategoryBreadcrumb: 'Big Data & Distributed Systems',
      seriesCount: seriesItem.courseModules.length,
      enrolledCount: 84210,
      reviewCount: 14820,
      ratingBreakdown: [74, 19, 4, 1, 2],
      scheduleLabel: `${seriesItem.hours} hours total`,
      paceLabel: 'Strict sequential progression · Watch each video in full',
      trending: true,
      heroSubtitle: seriesItem.summary,
      instructors: DATA_ENGINEERING_INSTRUCTORS.slice(1, 3),
      additionalInstructorsCount: 2,
      promoPriceYearly: '€171/year',
      promoPriceMonthly: '€14/month, billed annually',
      whatYouWillLearn: seriesItem.whatYouWillLearn,
      skills: seriesItem.skills,
      tools: ['Apache Spark', 'Apache Hadoop', 'Spark SQL', 'HDFS', 'Hive', 'Docker', 'Kubernetes'],
      languagesCount: 18,
      languages: [
        'English',
        'Spanish',
        'Portuguese',
        'French',
        'German',
        'Japanese',
        'Korean',
        'Italian',
      ],
      seriesCourses: seriesItem.courseModules.map((mod) => ({
        id: mod.id,
        order: mod.order,
        title: mod.title,
        duration: mod.duration,
        hours: mod.hours,
        rating: seriesItem.rating,
        modules: 1,
        accentHex: seriesItem.accentHex,
        motif: seriesItem.motif,
        summary: mod.summary,
        whatYouWillLearn: mod.whatYouWillLearn,
        skills: seriesItem.skills.slice(0, 6),
      })),
      outcomeMetrics: DATA_ENGINEERING_OUTCOMES,
      targetRoles: ['Big Data Engineer', 'Spark Developer', 'Data Platform Engineer'],
      reviews: DATA_ENGINEERING_REVIEWS,
      advisor: {
        hireabilityAnswer: `"${seriesItem.title}" builds hands-on Apache Spark and Hadoop skills used across modern distributed data engineering teams.`,
        alternativesAnswer: `Complete this course inside the 16-course ClassHarmony (CH+) Data Engineering Professional Certificate.`,
        backgroundAnswer: `7 structured modules (${seriesItem.hours} hours). Every lesson unlocks sequentially only after the previous video lesson has been watched completely.`,
        careerTargetAnswers: {
          'Looking for my first job in this field':
            'Work through Modules 1 to 7 in order and finish the Spark capstone project to showcase your distributed processing skills.',
          'Switching careers into this field':
            'Watching every video in full builds solid HDFS, MapReduce, Spark DataFrame, and tuning intuition before moving to labs.',
          'Already working in this field':
            'Use Modules 4–6 to deepen Catalyst, Tungsten, runtime deployment, and cluster monitoring mastery.',
          'Exploring options':
            'Start with Module 1 (What Is Big Data?) to see how distributed compute fits into modern data platforms.',
        },
      },
      strictSequentialVideos: Boolean(seriesItem.strictSequentialVideos),
    };
  }
}
