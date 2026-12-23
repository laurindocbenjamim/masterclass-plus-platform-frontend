import type { BusinessPlanIntroSlide } from './businessPlanIntroSlides';

export const BUSINESS_PLAN_CHARTER_SLIDESHOW_ID = 'bpd-v1-l-charter';

export const BUSINESS_PLAN_CHARTER_SLIDES: BusinessPlanIntroSlide[] = [
  {
    id: 'bpd-charter-s1',
    slideNumber: 1,
    sectionLabel: 'Module 1 · Pre-Lab Guide',
    layout: 'title',
    title: 'Defining Your Business Project Charter',
    subtitle: 'Business plan Development - V1',
    accentNote: 'Anchor your SWOT, market sizing, and final business plan on one clear venture.',
    artKey: 'blueprint',
    estimatedSec: 26,
    narration:
      'Welcome to Defining Your Business Project Charter. Before jumping into SWOT analysis, market sizing, or financial projections, every strong founder locks down a single, concrete project charter. In this lesson, we will define what a project charter is, how to narrow your customer and region, how to write a sharp solution summary, and how to complete Step Zero of your practical lab workspace.',
  },
  {
    id: 'bpd-charter-s2',
    slideNumber: 2,
    sectionLabel: 'Overview',
    layout: 'index',
    title: 'Content Index',
    estimatedSec: 22,
    indexItems: [
      'Class Overview',
      'What Is a Business Project Charter?',
      'Scoping Problem, Customer & Region',
      'Writing a Sharp Solution Summary',
      'Charter Readiness Template',
      'Key Takeaways',
      'Assignment',
    ],
    indexJumpMap: [2, 3, 4, 5, 6, 7, 8],
    narration:
      'Here is our seven-part Content Index. One, Class Overview. Two, What Is a Business Project Charter. Three, Scoping Problem, Customer, and Region. Four, Writing a Sharp Solution Summary. Five, the Charter Readiness Template. Six, Key Takeaways. And seven, your Step Zero Assignment.',
  },
  {
    id: 'bpd-charter-s3',
    slideNumber: 3,
    sectionLabel: 'Section 1',
    layout: 'split-bullets',
    title: 'Class Overview',
    subtitle: 'Project Charter Essentials',
    artKey: 'vp-hero',
    estimatedSec: 28,
    bulletItems: [
      {
        label: 'One Venture, Full Thread',
        detail: 'Select a single business concept you will evolve from SWOT through your complete business plan.',
      },
      {
        label: 'Specific Over Vague',
        detail: 'Name an exact buyer segment, geographic region, and measurable customer pain.',
      },
      {
        label: 'Evidence-Ready Scope',
        detail: 'Frame assumptions clearly so your TAM, SAM, SOM, and financial models stay realistic.',
      },
    ],
    narration:
      'Here is our Class Overview. First, pick one real or realistic venture to carry seamlessly across every practical lab. Second, replace vague slogans with an exact buyer profile, target region, and quantifiable pain point. Third, build an evidence-ready scope so your market sizing and revenue projections stay credible from day one.',
  },
  {
    id: 'bpd-charter-s4',
    slideNumber: 4,
    sectionLabel: 'Section 2',
    layout: 'concept',
    title: 'What Is a Business Project Charter?',
    subtitle: 'A one-page anchor that aligns strategy, market math, and execution.',
    artKey: 'stakeholders',
    estimatedSec: 34,
    bulletItems: [
      {
        label: 'Single Source of Truth',
        detail: 'Prevents shifting your business idea halfway between SWOT, sizing, and pitching.',
      },
      {
        label: 'Six Core Inputs',
        detail: 'Project Name, Industry, Target Customer, Region, Core Problem, and Solution Summary.',
      },
      {
        label: 'Boundary Setter',
        detail: 'Defines who you serve first — and explicitly who is out of scope for Year 1.',
      },
    ],
    dataTable: {
      title: 'How the Charter Connects Every Lab',
      columns: ['Lab Stage', 'Charter Input Reused', 'Decision Unlocked'],
      rows: [
        ['Lab 1 · SWOT Analysis', 'Industry & Core Problem', 'Internal gaps & external threats'],
        ['Lab 2 · TAM / SAM / SOM', 'Target Customer & Region', 'Total eligible buyers & reach'],
        ['Capstone Business Plan', 'All 6 Charter Fields', 'Cohesive investor narrative'],
      ],
      note: 'A fuzzy charter causes conflicting numbers across your later slides and tables.',
    },
    accentNote: 'Rule of thumb: If two advisors read your charter separately, they should describe the same business.',
    narration:
      'A Business Project Charter is your one-page anchor. It prevents drift by capturing six core inputs: project name, industry, target customer, region, core problem, and solution summary. Look at the table beside the illustration: your industry and problem anchor your SWOT lab, your customer and region determine your TAM and SAM market sizing, and all six inputs weave directly into your complete business plan.',
  },
  {
    id: 'bpd-charter-s5',
    slideNumber: 5,
    sectionLabel: 'Section 3',
    layout: 'concept',
    title: 'Scoping Problem, Customer & Region',
    subtitle: 'Narrowing your beachhead makes market research faster and far more believable.',
    artKey: 'comp-matrix',
    estimatedSec: 36,
    bulletItems: [
      {
        label: 'Describe the Buyer Precisely',
        detail: 'Use role, company size, or household profile — never just "everyone" or "SMEs".',
      },
      {
        label: 'Pick a Launch Region',
        detail: 'Start with a city, metro area, or country where you can reach buyers with known data.',
      },
      {
        label: 'Quantify the Pain',
        detail: 'Capture wasted hours, lost revenue, error rates, or compliance penalties suffered today.',
      },
    ],
    dataTable: {
      title: 'Weak Scope vs. Investment-Ready Scope',
      columns: ['Charter Field', 'Too Vague (Weak)', 'Specific & Testable (Strong)'],
      rows: [
        ['Target Customer', 'Small businesses', 'Independent cafés with 1–3 locations'],
        ['Region', 'Global / Online', 'Lisbon & Porto metro areas'],
        ['Core Problem', 'Inventory is hard', 'Spoilage wastes 9–12% of dairy spend/mo'],
      ],
      note: 'Specific scope lets you count actual buyers in public registries and industry reports.',
    },
    narration:
      'Compare the weak and strong rows in the table. Saying you target small businesses globally with a hard inventory problem makes it impossible to count buyers or design pricing. Saying you serve independent cafés with one to three locations in Lisbon and Porto who lose nine to twelve percent of monthly dairy spend to spoilage gives you a sharp, verifiable market you can actually model.',
  },
  {
    id: 'bpd-charter-s6',
    slideNumber: 6,
    sectionLabel: 'Section 4',
    layout: 'concept',
    title: 'Writing a Sharp Solution Summary',
    subtitle: 'Connect what you deliver directly to the measurable outcome the buyer pays for.',
    artKey: 'vp-canvas',
    estimatedSec: 32,
    bulletItems: [
      {
        label: 'Delivery Mechanism',
        detail: 'State clearly whether it is SaaS, a physical product, a marketplace, or a managed service.',
      },
      {
        label: 'Primary Outcome',
        detail: 'Express the payoff in time saved, revenue gained, risk reduced, or cost cut.',
      },
      {
        label: 'Unfair Difference',
        detail: 'Highlight one practical reason buyers switch away from spreadsheets or incumbents.',
      },
    ],
    accentNote: 'Formula: [Product/Service] helps [Target Customer] in [Region] solve [Core Problem] by [How It Works].',
    dataTable: {
      title: 'Sample Solution Summary Breakdown',
      columns: ['Element', 'Example Entry (FreshLoop)'],
      rows: [
        ['Delivery Model', 'Mobile + POS-synced subscription app (€89/mo)'],
        ['Core Mechanism', 'Predicts 7-day demand & auto-adjusts supplier orders'],
        ['Measurable Outcome', 'Cuts perishable waste by 35% within 60 days'],
      ],
      note: 'Keep your solution summary to 2–4 crisp sentences free of hype adjectives.',
    },
    narration:
      'Use a clean formula for your solution summary: state what you build, who uses it, what painful problem it removes, and how it works in practice. In the FreshLoop example, the model is a POS-synced subscription app at eighty-nine euros per month that predicts seven-day demand and trims perishable waste by thirty-five percent in sixty days. Two to four factual sentences always outperform buzzwords.',
  },
  {
    id: 'bpd-charter-s7',
    slideNumber: 7,
    sectionLabel: 'Section 5',
    layout: 'template',
    title: 'Charter Readiness Template',
    subtitle: 'Every row maps directly to Step 0 in your Practical Lab Workspace.',
    estimatedSec: 28,
    templateRows: [
      { section: '1. Project Name', purpose: 'Memorable working brand or venture name', length: '2–5 words' },
      { section: '2. Industry', purpose: 'Primary sector (e.g., CleanTech, EdTech, FoodTech)', length: '1 phrase' },
      { section: '3. Target Customer', purpose: 'Exact buyer persona & company/segment size', length: '1 sentence' },
      { section: '4. Launch Region', purpose: 'Initial city, country, or geographic territory', length: '1 phrase' },
      { section: '5. Core Problem', purpose: 'Cost, time, or frustration felt without you', length: '2–3 sentences' },
      { section: '6. Solution Summary', purpose: 'How your product works & key payoff', length: '2–4 sentences' },
    ],
    narration:
      'Here is your six-row Charter Readiness Template. Notice how each field maps one-to-one with Step Zero inside the Practical Lab Workspace. Once you save your charter there, it stays linked at the top of your SWOT, TAM SAM SOM, and Capstone Business Plan labs so every strategic choice stays internally consistent.',
  },
  {
    id: 'bpd-charter-s8',
    slideNumber: 8,
    sectionLabel: 'Section 6',
    layout: 'takeaways',
    title: 'Key Takeaways',
    subtitle: 'Three rules before locking down your venture charter.',
    estimatedSec: 22,
    bulletItems: [
      {
        label: 'Commit to One Project',
        detail: 'Completing all labs on one venture builds real strategic continuity.',
      },
      {
        label: 'Stay Specific & Local First',
        detail: 'Exact buyer profiles and metro regions produce defensible TAM/SAM/SOM math.',
      },
      {
        label: 'Anchor Every Claim in Outcomes',
        detail: 'Quantify the customer pain and define clear, realistic product delivery.',
      },
    ],
    narration:
      'Let us recap three key takeaways. One, commit to a single venture across all sequential labs. Two, keep your target customer and launch region specific so you can size the market realistically. Three, write factual, outcome-driven problem and solution statements.',
  },
  {
    id: 'bpd-charter-s9',
    slideNumber: 9,
    sectionLabel: 'Section 7',
    layout: 'assignment',
    title: 'Assignment',
    subtitle: 'Step 0: Save Your Business Project Charter',
    artKey: 'assignment',
    estimatedSec: 22,
    assignmentPrompt:
      'Open the Practical Lab Workspace (Step 0: Business Project) and submit your complete six-field Business Project Charter using your own original ideas. Copy and paste are disabled inside all lab inputs.',
    checklist: [
      'Choose a realistic Project Name and Industry sector.',
      'Specify an exact Target Customer and Launch Region.',
      'Quantify the Core Problem using concrete costs, time, or pain.',
      'Write a 2–4 sentence Solution Summary tied to measurable outcomes.',
    ],
    narration:
      'Your assignment is to complete Step Zero inside the Practical Lab Workspace. Type your six-field Business Project Charter directly into the workspace — remember copy and paste commands are disabled to ensure original thinking. Once saved, you are ready to study SWOT Analysis and tackle Practical Lab One.',
  },
];
