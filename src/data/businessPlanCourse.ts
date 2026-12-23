import type { Course } from './platformData';
import type {
  CourseInstructorRef,
  CourseOutcomeMetric,
  CourseReviewRecord,
  CourseSeriesItem,
} from '../server/courseDatabase';
import type { ModuleLessonGroup } from '../utils/lessonData';

export const BUSINESS_PLAN_COURSE_ID = 'business-plan-development-v1';

/**
 * Exact topic structure for "Business plan Development - V1".
 * Content (scripts, reading body text, quiz questions) is intentionally not created yet.
 */
export const BUSINESS_PLAN_BASE_COURSE: Course = {
  id: BUSINESS_PLAN_COURSE_ID,
  title: 'Business plan Development - V1',
  category: 'Business',
  instructor: 'Marcus Thorne',
  instructorRole: 'Lead Faculty, Business & Strategy',
  duration: '2h 55m',
  lessons: 18,
  level: 'Foundation',
  price: 149,
  rating: 4.8,
  views: 0,
  viewsLabel: 'Structure ready',
  description:
    'Structured curriculum covering business plan foundations, value proposition, market analysis, financial projections, marketing integration, sustainability, risk mitigation, pitching, and modern AI & data-driven operations.',
  motif: 'monolith',
  accentHex: '#F59E0B',
  featured: false,
  syllabus: [
    'Introduction to Business Plans & Structuring',
    'Value Proposition, Market Analysis & Financial Feasibility',
    'Marketing Integration, Sustainability & Risk Mitigation',
    'Pitching & AI-Enabled Modern Business Operations',
  ],
};

export const BUSINESS_PLAN_LESSON_GROUPS: ModuleLessonGroup[] = [
  {
    id: 'bpd-v1-g1',
    title: 'Business Plan Development',
    items: [
      {
        id: 'bpd-v1-l1',
        title: 'Introduction to Business Plans',
        kind: 'video',
        durationMin: 25,
        durationSec: 24 * 60 + 31, // 00:24:31
      },
      {
        id: 'bpd-v1-q1',
        title: 'QUIZ 1',
        kind: 'practice',
        durationMin: 5,
        gradeLabel: 'Pending',
        contentPending: true,
      },
      {
        id: 'bpd-v1-l2',
        title: 'Structuring Your Business Plan',
        kind: 'reading',
        durationMin: 15,
        contentPending: true,
      },
      {
        id: 'bpd-v1-q2',
        title: 'QUIZ 2',
        kind: 'practice',
        durationMin: 5,
        gradeLabel: 'Pending',
        contentPending: true,
      },
      {
        id: 'bpd-v1-l3',
        title: 'Incorporating Value Proposition and Market Analysis',
        kind: 'video',
        durationMin: 22,
        durationSec: 22 * 60 + 2, // 00:22:02
        contentPending: true,
      },
      {
        id: 'bpd-v1-q3',
        title: 'QUIZ 3',
        kind: 'practice',
        durationMin: 5,
        gradeLabel: 'Pending',
        contentPending: true,
      },
      {
        id: 'bpd-v1-l4',
        title: 'Financial Projections and Feasibility Analysis',
        kind: 'video',
        durationMin: 30,
        durationSec: 29 * 60 + 36, // 00:29:36
        contentPending: true,
      },
      {
        id: 'bpd-v1-q4',
        title: 'QUIZ 4',
        kind: 'practice',
        durationMin: 5,
        gradeLabel: 'Pending',
        contentPending: true,
      },
      {
        id: 'bpd-v1-l5',
        title: 'Marketing and Strategy Integration',
        kind: 'video',
        durationMin: 17,
        durationSec: 16 * 60 + 32, // 00:16:32
        contentPending: true,
      },
      {
        id: 'bpd-v1-q5',
        title: 'QUIZ 5',
        kind: 'practice',
        durationMin: 5,
        gradeLabel: 'Pending',
        contentPending: true,
      },
      {
        id: 'bpd-v1-l6',
        title: 'Sustainability and Ethical Considerations',
        kind: 'video',
        durationMin: 21,
        durationSec: 21 * 60 + 26, // 00:21:26
        contentPending: true,
      },
      {
        id: 'bpd-v1-q6',
        title: 'QUIZ 6',
        kind: 'practice',
        durationMin: 5,
        gradeLabel: 'Pending',
        contentPending: true,
      },
      {
        id: 'bpd-v1-l7',
        title: 'Risk Assessment and Mitigation Strategies',
        kind: 'video',
        durationMin: 16,
        durationSec: 16 * 60 + 29, // 00:16:29
        contentPending: true,
      },
      {
        id: 'bpd-v1-q7',
        title: 'QUIZ 7',
        kind: 'practice',
        durationMin: 5,
        gradeLabel: 'Pending',
        contentPending: true,
      },
      {
        id: 'bpd-v1-l8',
        title: 'Presenting and Pitching Your Business Plan',
        kind: 'video',
        durationMin: 14,
        durationSec: 14 * 60 + 22, // 00:14:22
        contentPending: true,
      },
      {
        id: 'bpd-v1-q8',
        title: 'QUIZ 8',
        kind: 'practice',
        durationMin: 5,
        gradeLabel: 'Pending',
        contentPending: true,
      },
      // Added modern business topic requested by user
      {
        id: 'bpd-v1-l9',
        title: 'AI, Automation & Data-Driven Operations',
        kind: 'video',
        durationMin: 19,
        durationSec: 18 * 60 + 45, // 00:18:45
        contentPending: true,
      },
      {
        id: 'bpd-v1-q9',
        title: 'QUIZ 9',
        kind: 'practice',
        durationMin: 5,
        gradeLabel: 'Pending',
        contentPending: true,
      },
    ],
  },
];

export const BUSINESS_PLAN_SERIES: CourseSeriesItem[] = [
  {
    id: 'bpd-v1-module-1',
    order: 1,
    title: 'Business Plan Development',
    duration: '2h 55m',
    hours: 3,
    rating: 4.8,
    modules: 1,
    accentHex: '#F59E0B',
    motif: 'monolith',
    summary:
      'Complete topic outline from Introduction to Business Plans through Pitching, plus AI, Automation & Data-Driven Operations.',
    whatYouWillLearn: [
      'Introduction to Business Plans & Structuring Your Business Plan',
      'Incorporating Value Proposition, Market Analysis & Financial Projections',
      'Marketing Integration, Sustainability, Ethics & Risk Mitigation',
      'Presenting & Pitching Your Business Plan and AI, Automation & Data-Driven Operations',
    ],
    skills: [
      'Business Planning',
      'Market Analysis',
      'Financial Projections',
      'Go-to-Market Strategy',
      'ESG & Ethics',
      'Risk Management',
      'Executive Pitching',
      'AI & Automation Strategy',
    ],
    customGroups: BUSINESS_PLAN_LESSON_GROUPS,
  },
];

export const BUSINESS_PLAN_INSTRUCTORS: CourseInstructorRef[] = [
  {
    name: 'Marcus Thorne',
    role: 'Lead Faculty, Business & Strategy',
    initials: 'MT',
    organization: '+Masterclass',
    coursesCount: 14,
    learnersLabel: '184,300 learners',
  },
];

export const BUSINESS_PLAN_OUTCOMES: CourseOutcomeMetric[] = [
  {
    label: 'Course scope',
    value: '9 Topics',
    detail: 'Paired with QUIZ 1 through QUIZ 9 (18 structured items total).',
  },
  {
    label: 'Runtime',
    value: '2h 55m',
    detail: 'Exact video and reading durations configured in the static database.',
  },
  {
    label: 'Content status',
    value: 'Draft V1',
    detail: 'Course structure is ready; lesson scripts, readings, and quizzes can be added next.',
  },
];

export const BUSINESS_PLAN_REVIEWS: CourseReviewRecord[] = [];
