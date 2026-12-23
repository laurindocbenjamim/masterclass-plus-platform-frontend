import type { BusinessPlanIntroSlide } from './businessPlanIntroSlides';

export const BUSINESS_PLAN_PITCH_SLIDESHOW_ID = 'bpd-v1-l8';

export const BUSINESS_PLAN_PITCH_SLIDES: BusinessPlanIntroSlide[] = [
  {
    id: 'bpd-pitch-s1',
    slideNumber: 1,
    sectionLabel: 'Module 1 · Lesson 8',
    layout: 'title',
    title: 'Presenting and Pitching Your Business Plan',
    subtitle: 'Business plan Development - V1',
    accentNote: 'Turn strategy and financials into a clear, persuasive pitch built for questions.',
    artKey: 'stakeholders',
    estimatedSec: 28,
    narration:
      'Welcome to Presenting and Pitching Your Business Plan. Even a brilliant business plan falls flat if it is buried in dense text or pitched poorly. In this lesson, we will follow our six-part Content Index: Class Overview, structuring a compelling presentation, engaging your audience, tips for handling questions and feedback, key takeaways, and your practical assignment.',
  },
  {
    id: 'bpd-pitch-s2',
    slideNumber: 2,
    sectionLabel: 'Overview',
    layout: 'index',
    title: 'Content Index',
    estimatedSec: 24,
    indexItems: [
      'Class Overview',
      'Structuring a Compelling Presentation',
      'Engaging Your Audience',
      'Tips for Handling Questions and Feedback',
      'Key Takeaways',
      'Assignment',
    ],
    indexJumpMap: [2, 3, 5, 7, 8, 9],
    narration:
      'Here is our six-part Content Index. One, Class Overview. Two, Structuring a Compelling Presentation. Three, Engaging Your Audience. Four, Tips for Handling Questions and Feedback. Five, Key Takeaways. And six, Assignment. Let us get started.',
  },
  {
    id: 'bpd-pitch-s3',
    slideNumber: 3,
    sectionLabel: 'Section 1',
    layout: 'split-bullets',
    title: 'Class Overview',
    subtitle: 'Presenting & Pitching',
    artKey: 'vp-hero',
    estimatedSec: 29,
    bulletItems: [
      {
        label: 'Presentation',
        detail: 'Learn to craft a clear and engaging business plan presentation.',
      },
      {
        label: 'Adaptation',
        detail: 'Adapt your pitch to suit your audience.',
      },
      {
        label: 'Q&A Confidence',
        detail: 'Build confidence in managing questions and feedback.',
      },
    ],
    narration:
      'Here is our Class Overview. First, learn to craft a clear and engaging business plan presentation that hooks decision-makers quickly. Second, adapt your pitch story and numbers to suit your exact audience — whether investors, banks, or partners. And third, build confidence in managing tough questions and constructive feedback during Q and A.',
  },
  {
    id: 'bpd-pitch-s4',
    slideNumber: 4,
    sectionLabel: 'Section 2 · Part A',
    layout: 'concept',
    title: 'Structuring a Compelling Presentation',
    subtitle: 'Budget your speaking minutes intentionally and reserve generous time for live Q&A.',
    artKey: 'blueprint',
    estimatedSec: 36,
    bulletItems: [
      {
        label: 'Lead With the Hook',
        detail: 'State the customer pain and your edge in the first 30 seconds — never bury the lede.',
      },
      {
        label: 'Keep 1 Core Point / Slide',
        detail: 'Short headlines, readable numbers, and clean visuals beat paragraphs of prose.',
      },
      {
        label: 'Show Real Proof Early',
        detail: 'Traction, pilot results, and margins earn far more trust than lofty adjectives.',
      },
      {
        label: 'Close With a Specific Ask',
        detail: 'Name exact capital, equity or loan terms, milestones, and use-of-funds split.',
      },
    ],
    dataTable: {
      title: 'Pitch Time Allocation by Format',
      columns: ['Pitch Segment', '3-Min Pitch', '10-Min Pitch', '20-Min Deep Dive'],
      rows: [
        ['Problem & Solution', '0:45', '2:00', '4:00'],
        ['Market & Traction', '1:00', '3:00', '6:00'],
        ['Model & Financials', '0:45', '3:00', '6:00'],
        ['Team & Funding Ask', '0:30', '2:00', '4:00'],
      ],
      note: 'Always finish early enough to leave 25–30% of the meeting slot for live Q&A.',
    },
    accentNote: 'Rule of thumb: A deck is a visual backdrop for your voice — not a reading script.',
    narration:
      'Section two covers Structuring a Compelling Presentation. Lead with a sharp hook in the first thirty seconds, keep one clear takeaway per slide, showcase proof early, and end with an explicit ask. Notice the pacing table beside the illustration: whether you have three, ten, or twenty minutes, protect balanced time for problem and solution, market traction, financial model, and your funding ask — always leaving room for live questions.',
  },
  {
    id: 'bpd-pitch-s5',
    slideNumber: 5,
    sectionLabel: 'Section 2 · Part B',
    layout: 'template',
    title: 'High-Impact Pitch Deck Flow',
    subtitle: 'Six essential narrative blocks that keep stakeholders following effortlessly.',
    estimatedSec: 32,
    templateRows: [
      {
        section: '1. Hook, Problem & Solution',
        purpose: 'Who suffers, cost of status quo, and how your offer wins',
        length: 'Slides 1–2',
      },
      {
        section: '2. Market Opportunity (SOM)',
        purpose: 'Bottom-up TAM/SAM/SOM tied to verifiable target buyers',
        length: 'Slide 3',
      },
      {
        section: '3. Product & Traction Proof',
        purpose: 'Live demo, MRR growth, retention, pilots, or waitlists',
        length: 'Slides 4–5',
      },
      {
        section: '4. Business Model & Rivals',
        purpose: 'Pricing, CAC/LTV economics, and 2×2 positioning moat',
        length: 'Slides 6–7',
      },
      {
        section: '5. Financials & Runway',
        purpose: '3-year forecast, break-even month, and key assumptions',
        length: 'Slide 8',
      },
      {
        section: '6. Team & Use of Funds Ask',
        purpose: 'Why you win + exact allocation % and 18-month milestones',
        length: 'Slides 9–10',
      },
    ],
    narration:
      'Here is the proven ten-slide pitch flow organized into six crisp narrative blocks. Open with the hook, problem, and solution. Prove a real bottom-up market opportunity. Show product traction and early metrics. Clarify your business model and competitive edge. Present three-year financials and break-even timing. And finish with your team plus an exact Use-of-Funds ask tied to eighteen-month milestones.',
  },
  {
    id: 'bpd-pitch-s6',
    slideNumber: 6,
    sectionLabel: 'Section 3 · Part A',
    layout: 'concept',
    title: 'Engaging Your Audience',
    subtitle: 'Tailor emphasis, vocabulary, and proof points to what each decision-maker actually values.',
    artKey: 'stakeholders',
    estimatedSec: 36,
    bulletItems: [
      {
        label: 'Speak to Their Priority',
        detail: 'Match opening proof to the room’s risk/return lens — never deliver one generic script.',
      },
      {
        label: 'Anchor in One Story',
        detail: 'Walk through one real customer journey so abstract numbers become memorable.',
      },
      {
        label: 'Watch Room Energy',
        detail: 'Pause after key metrics, make eye contact, and adapt depth when listeners lean in.',
      },
      {
        label: 'Use Visual Contrast',
        detail: 'Highlight the single winning chart number instead of crowding slides with spreadsheets.',
      },
    ],
    dataTable: {
      title: 'Audience Focus & Key Proof Matrix',
      columns: ['Audience', 'Core Priority', 'Lead With These Metrics'],
      rows: [
        ['Equity Investors', 'Growth & Moat', 'SOM, LTV:CAC, 3-yr curve'],
        ['Banks / Lenders', 'Repayment Safety', 'DSCR, cash buffer, break-even'],
        ['Partners / Clients', 'Mutual ROI', 'Pilot KPI, SLA, rollout speed'],
      ],
      note: 'Adapt emphasis without changing underlying facts or financial math.',
    },
    accentNote: 'Tip: Research your audience’s past investments or priorities before walking in.',
    narration:
      'Section three focuses on Engaging Your Audience. The exact same business plan should sound different depending on who sits across the table. Check the matrix beside the graphic: equity investors care most about market scale, L T V to C A C, and defensible growth; banks focus on steady repayment coverage, cash buffers, and break-even safety; while enterprise partners care about pilot outcomes and fast rollout. Combine tailored proof with one vivid customer story to hold attention.',
  },
  {
    id: 'bpd-pitch-s7',
    slideNumber: 7,
    sectionLabel: 'Section 3 · Part B',
    layout: 'pillars',
    title: 'Executive Presence & Delivery Mechanics',
    subtitle: 'Clear pacing and visual restraint make complex numbers feel effortless to grasp.',
    estimatedSec: 30,
    bulletItems: [
      {
        tag: 'VOICE',
        label: 'Slow Down on Numbers',
        detail: 'Pause 1–2 seconds after citing revenue, margin, or ask so the figure lands cleanly.',
      },
      {
        tag: 'SLIDES',
        label: 'Headline = Takeaway',
        detail: 'Write "Retention hit 94% in Q3" instead of a vague title like "Customer Metrics".',
      },
      {
        tag: 'ENERGY',
        label: 'Rehearse Out Loud',
        detail: 'Run 3 timed dry runs — and cut any filler slide that breaks your momentum.',
      },
    ],
    narration:
      'Three delivery habits elevate your presence immediately. First, slow down and pause briefly after key numbers so they actually register. Second, turn every slide title into the headline takeaway rather than a generic label. Third, rehearse out loud with a timer at least three times so you stay calm, crisp, and under your allotted slot.',
  },
  {
    id: 'bpd-pitch-s8',
    slideNumber: 8,
    sectionLabel: 'Section 4',
    layout: 'matrix',
    title: 'Tips for Handling Questions and Feedback',
    subtitle: 'Q&A is where most deals are actually won — treat tough questions as buying signals.',
    estimatedSec: 35,
    matrixCells: [
      {
        title: '1. Pause & Clarify',
        audience: 'Listen',
        focus: 'Let the question finish completely; paraphrase briefly if it is complex or multi-part.',
      },
      {
        title: '2. Answer Directly First',
        audience: 'Clarity',
        focus: 'Give the headline answer ("Yes", "18 months", "€45K") before diving into context.',
      },
      {
        title: '3. Own Unknowns Honestly',
        audience: 'Trust',
        focus: 'Never bluff metrics. Say "Great question — I will verify and follow up by 5 PM."',
      },
      {
        title: '4. Bridge to Appendix Backup',
        audience: 'Prepared',
        focus: 'Keep extra sensitivity, cohort, and competitor slides tucked in your appendix.',
      },
    ],
    narration:
      'Section four gives four rules for Handling Questions and Feedback. One, listen all the way through and pause before replying. Two, lead with the direct answer first, then supply brief supporting evidence. Three, never guess or bluff — promising a fast written follow-up builds far more trust than inventing a figure. And four, keep detailed backup slides tucked inside your appendix so you can answer deep financial or technical questions with poise.',
  },
  {
    id: 'bpd-pitch-s9',
    slideNumber: 9,
    sectionLabel: 'Section 5',
    layout: 'takeaways',
    title: 'Key Takeaways',
    subtitle: 'Five habits that turn every pitch meeting into a decisive next step.',
    estimatedSec: 28,
    bulletItems: [
      {
        tag: '01',
        label: 'Hook early and close with a specific ask',
        detail: 'Make your problem, edge, capital ask, and milestones unmistakable.',
      },
      {
        tag: '02',
        label: 'Tailor emphasis to your audience',
        detail: 'Investors, banks, and partners evaluate different risk/return metrics.',
      },
      {
        tag: '03',
        label: 'Design slides for instant scanning',
        detail: 'Use action headlines, clean charts, and minimal text per slide.',
      },
      {
        tag: '04',
        label: 'Leave 25–30% of time for Q&A',
        detail: 'Real conversations close deals — never run past the clock.',
      },
      {
        tag: '05',
        label: 'Answer directly and never bluff data',
        detail: 'Pair honesty with backup appendix slides and crisp follow-up.',
      },
    ],
    narration:
      'Let us summarize five key takeaways. One, hook early and finish with an exact funding or partnership ask. Two, adapt emphasis to what your specific room values. Three, design slides with action headlines and scannable numbers. Four, always protect twenty-five to thirty percent of the meeting for live Q and A. And five, answer questions directly, own unknowns honestly, and keep backup slides ready.',
  },
  {
    id: 'bpd-pitch-s10',
    slideNumber: 10,
    sectionLabel: 'Section 6',
    layout: 'assignment',
    title: 'Assignment',
    subtitle: 'Prepare Your 3-Minute Pitch & Q&A Backup Card',
    assignmentPrompt:
      'Complete these six pitch-readiness steps in your notes before starting Quiz 8.',
    estimatedSec: 29,
    checklist: [
      '30-Second Hook: Write 2 crisp sentences naming buyer, pain, and proof.',
      'Audience Check: Pick Investor, Bank, or Partner and list their top 2 KPIs.',
      'Use-of-Funds Split: Allocate 100% of your ask across 3 clear categories.',
      'Headline Titles: Rewrite 3 weak slide titles into numeric takeaway statements.',
      'Tough-Question Prep: Draft honest 2-sentence answers to 3 likely objections.',
      'Timed Run: Rehearse out loud and confirm at least 25% room remains for Q&A.',
    ],
    narration:
      'Finish this lesson by preparing your three-minute pitch and Q and A backup card. Write a crisp thirty-second hook, list the top two K P Is for your target audience, break down one hundred percent of your Use-of-Funds ask, turn three slide titles into numeric headlines, draft concise answers for three tough objections, and time a full rehearsal out loud. Once this video finishes, Quiz Eight will unlock automatically. Thanks for watching!',
  },
];
