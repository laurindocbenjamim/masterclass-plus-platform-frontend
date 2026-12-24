# ClassHarmony (CH+)

A dark-mode educational platform built by **kemetizlab** showcasing practitioner-led masterclasses across **Business**, **Tech**, **Design**, **Leadership**, and **Data & AI**.

## Platform Features

- **Fixed Summit Hero & Scroll Choreography**: A full-screen hero overlaid on a continuous looping summit presentation GIF with minimal floating controls, a 3-slide value proposition carousel, and a sticky scroll-driven **About Us → Our Vision** glassmorphism panel.
- **Filterable Courses Catalog & Pricing**: Sticky category sidebar paired with animated course cards displaying price, duration, level, rating, view count, **Syllabus** preview button, and **Start Now** button.
- **Ranked Top Courses, Team & Testimonials**: Interactive ranked course showcase (`Highest Rated` / `Most Viewed`) alongside horizontal scroll-snap faculty and reviewer carousels.
- **Interactive Lesson Player**: Supports narrated slideshow video lessons (with data tables, split-bullet overviews, and downloadable transcripts), interactive text micro-lessons with automatic completion, gamified quizzes, SQL hands-on labs, and sequential Business Plan practical labs.
- **Authentication, Search & Contact**: Dedicated `/login` and `/register` routes, `⌘K` / `Ctrl+K` instant search popup, and a validated contact form modal.
- **Input Validation, Sanitization & Integrity Guards**: Centralized validation/sanitization utilities, server-side API guards, sequential progression locks, and strict clipboard blocking on practical labs.
- **SEO & Site Maps**: Static `public/sitemap.xml` and `public/robots.txt`, interactive `/sitemap` route, dynamic per-route `<title>`, `<meta name="description">`, canonical URLs, OpenGraph/Twitter social cards, and Schema.org JSON-LD.

## How Lessons & Assessments Are Administered

### 1. Centralized Course Access & Progression Rules

Course gating is controlled from a single config file: `src/config/courseAccessRules.ts` (`COURSE_ACCESS_RULES`).

| Rule | Default | Purpose |
| --- | --- | --- |
| `enableTrialPaywall` | `true` | Restricts non-free courses to trial modules until unlocked |
| `freeTrialModuleCount` | `1` | Number of initial modules open in trial mode |
| `requireSequentialCompletion` | `true` | Module *N* stays locked until module *N - 1* is completed |
| `enforceFullVideoWatch` | `false` | Optional per-course override requiring video completion before advancing (enabled for `mde-c12`) |
| `freeCourseIds` | `[]` | Courses that bypass payment gating completely |

`checkModuleAccess` and `checkLessonAccess` evaluate payment/trial paywalls first, followed by sequential completion locks.

### 2. Lesson Delivery Formats

- **Slideshow Video Lessons (`SlideshowVideoPlayer.tsx`)**: Present structured decks (including `split-bullets` Class Overview slides, worked **data tables** beside illustrations, templates, takeaways, and assignments) backed by server-side Gemini TTS narration (`POST /api/audio/narrate`), weighted word-level transcript sync, playback controls, and downloadable `.txt` transcripts. When `enforceFullVideoWatch` is active on a course, skipping ahead is locked until playback completes.
- **Interactive Text Lessons (`StructuringPlanLesson.tsx` & `InteractiveTextLesson.tsx`)**:
  - *Structuring Your Business Plan* (`bpd-v1-l2`) uses a 5-stage hands-on micro-lab with XP tracking and **auto-marks the lesson complete** as soon as all cards and readiness checkpoints are finished.
  - Generic interactive text lessons **auto-mark complete** once both ordering and matching checkpoints pass with perfect accuracy.
- **Hands-On SQL Labs (`LabWorkspacePage.tsx`)**: Read-only browser SQL sandbox with split draggable panels for data courses (separate from the Business Plan practical labs).

### 3. Gamified Quizzes (`QuizSpecsAndAttempts.tsx` & `GamifiedQuizRunner.tsx`)

- **Strict Prerequisite Gating**: Every quiz is locked until the **immediately preceding lesson** in the syllabus (`flatItems[currentFlatIndex - 1]`) is completed. Locked quizzes display a **Go to lesson** shortcut and block launch attempts.
- **Standard Quiz Parameters (`src/data/businessPlanQuizzes.ts`)**:
  - **Time limit**: `20` minutes (live countdown timer)
  - **Passing grade**: `80%`
  - **Maximum attempts**: `10`
  - **Total marks**: `5` (default per quiz)
- **Gamification & Feedback**: Correct answers award `100 + (streak × 25)` XP with live streak counters, best-streak tracking, instant explanations, and embedded calculation tables for applied comprehension.

### 4. Sequential Practical Labs & Capstone Evaluation (`BusinessPlanLabWorkspace.tsx` + `server.ts`)

For **Business plan Development - V1**, learners build one venture sequentially across four gated stages available both inside the lesson player and at `/dashboard/:courseId/module/:moduleIdx/lesson/:lessonId/lab`:

| Stage | Prerequisite | Deliverable |
| --- | --- | --- |
| **Step 0 · Business Project Charter** | None | Project name, industry, target customer, region, core problem, and solution summary |
| **Lab 1 · SWOT Analysis** | Charter saved | Internal strengths & weaknesses, external opportunities & threats, and TOWS-linked strategic summary |
| **Lab 2 · TAM / SAM / SOM Sizing** | Charter + Lab 1 submitted | Bottom-up buyer count, annual price (€), SAM %, SOM % of SAM, live revenue funnel table, data sources, and justification |
| **Capstone · Complete Business Plan** | Charter + Lab 1 + Lab 2 submitted | Executive summary, value proposition, marketing strategy, operations & team, 3-year financials, sustainability & risk, and funding ask (with `.txt` export) |

**Validation & Evaluation Lifecycle**:
1. Submitting a lab stores it server-side (`POST /api/business-labs/submit`) with status **`pending_evaluation`**.
2. The server queues evaluation (`evaluateAt = now + 8000 ms`) and the UI polls `/api/business-labs/state` every `2.5s`. Learners can also trigger an immediate check via **Check validation now** (`POST /api/business-labs/evaluate-now`).
3. `evaluateSubmission` scores the submission out of **100** against a deterministic rubric tailored to each lab:
   - **SWOT**: Internal Strengths (20), Internal Weaknesses (20), External Opportunities (20), External Threats (20), Strategic Action Summary (20).
   - **TAM / SAM / SOM**: Funnel Integrity `TAM ≥ SAM ≥ SOM > 0` (30), Realistic 3-Year SOM Win Rate (20), Annual Pricing Input (15), Data Sources & Assumptions (15), SWOT-Linked Justification (20).
   - **Capstone**: Executive Summary (15), Value Proposition (15), Marketing & GTM (15), Operations & Team (10), 3-Year Financials & Break-Even (15), Sustainability, Ethics & Risk (15), Funding Ask & Pitch (15).
4. Scores **`>= 75%`** become **`approved`** (and automatically mark the corresponding course lab item complete); scores **`< 75%`** become **`needs_revision`** with criterion-level comments so the learner can revise and resubmit.

### 5. Business Plan Development - V1 Structure (24 Items)

Every practical lab requirement is taught directly in the syllabus before learners are assessed on it—including three dedicated pre-lab video lessons added before Labs 1 and 2 while keeping every existing `QUIZ 1`–`QUIZ 9` pairing intact:

1. `bpd-v1-l1` *Introduction to Business Plans* → `bpd-v1-q1` (**QUIZ 1**)
2. `bpd-v1-l2` *Structuring Your Business Plan* (interactive text) → `bpd-v1-q2` (**QUIZ 2**)
3. `bpd-v1-l3` *Incorporating Value Proposition and Market Analysis* → `bpd-v1-q3` (**QUIZ 3**)
4. `bpd-v1-l-charter` *Defining Your Business Project Charter* → `bpd-v1-l-swot` *SWOT Analysis & Strategic Matrix* → `bpd-v1-lab-swot` (**Practical Lab 1: SWOT Analysis**)
5. `bpd-v1-l-tam` *TAM, SAM & SOM Market Sizing* → `bpd-v1-lab-tam` (**Practical Lab 2: TAM / SAM / SOM Sizing**)
6. `bpd-v1-l4`–`bpd-v1-l8` (*Financial Projections*, *Marketing*, *Sustainability*, *Risk*, *Pitching*) paired with **QUIZ 4–8**
7. `bpd-v1-l9` *AI, Automation & Data-Driven Operations* → `bpd-v1-q9` (**QUIZ 9**) *(marked `contentPending`)* → `bpd-v1-lab-capstone` (**Capstone Lab: Complete Business Plan**)

## Security Guards Implemented

### 1. Assessment Integrity & Anti-Clipboard Guards (`BusinessPlanLabWorkspace.tsx`)

All practical lab inputs, textareas, number fields, prompts, headers, and linked summary bars enforce client-side integrity restrictions without blocking UI flows via `window.alert`:

- **Blocked Clipboard Events**: `onCopy`, `onCut`, and `onPaste` call `e.preventDefault()` and surface an inline toast warning.
- **Blocked Drag-and-Drop**: `onDrop` and `onDragOver` prevent dragging external text into inputs.
- **Blocked Context Menu & Selection**: `onContextMenu` blocks right-click copy/paste menus on editable fields, and `select-none` protects prompts, headers, and summary cards from copying.
- **Blocked Keyboard Shortcuts**: `onKeyDown` intercepts `Ctrl/Cmd + C`, `Ctrl/Cmd + V`, `Ctrl/Cmd + X`, and `Shift + Insert`.
- **Disabled Autofill**: Editable lab fields set `autoComplete="off"`.

### 2. Client-Side Validation, Sanitization & Injection Filtering (`src/utils/security.ts`)

- **Safe Rendering**: All user-generated text renders strictly via React JSX text bindings (never `dangerouslySetInnerHTML`, `innerHTML`, or `document.write`).
- **Injection Detection (`detectInjectionAttempt`)**: Flags and blocks `<script>`, `<iframe>`, `<object>`, `<embed>`, `<svg>`, `<math>`, inline event handlers (`on*=`), `javascript:` / `vbscript:` / `data:text/html` schemes, `document.cookie` / `eval(` / `new Function` / `innerHTML` tokens, and common SQL-injection patterns (`UNION SELECT`, `DROP TABLE`, `DELETE FROM`, trailing SQL comment sequences).
- **Sanitizers & Field Validators**:
  - `sanitizeText` / `sanitizeSearchQuery`: Strips control characters, script/style/iframe blocks, HTML tags, dangerous URL schemes, and angle brackets, while enforcing max lengths.
  - `sanitizeSafeUrl`: Allows only relative paths starting with `/` (not `//`) or explicit `http:` / `https:` URLs.
  - Strict validators for names (`validateName`), emails (`validateEmail`), passwords (`validatePassword` — 8–128 chars, letter + number on registration), subjects (`validateSubject`), messages (`validateMessage`), and finite numeric bounds (`validateNumberRange`).

### 3. Server-Side API & Secret Guards (`server.ts`)

- **Payload Size Limit**: `express.json({ limit: '256kb' })` caps incoming JSON body sizes.
- **Input Normalization**: `sanitizeUserId` restricts learner IDs to `[a-zA-Z0-9._@-]` (max 80 chars). `cleanText` and `cleanList` enforce string coercion, whitespace normalization, item count caps, and maximum lengths.
- **Allowlists & Length Limits on Narration Proxy (`/api/audio/narrate`)**:
  - Voice selection restricted to `ALLOWED_VOICES` (`Kore`, `Puck`, `Charon`, `Fenrir`, `Zephyr`).
  - Language restricted to `ALLOWED_LANGUAGES` (`en`/`en-US`, `pt`/`pt-BR`, `es`/`es-ES`).
  - Narration text capped at `2,200` characters.
  - Server-side `GEMINI_API_KEY` stays strictly on the backend (never exposed to browser code), Gemini interactions use `store: false`, and the in-memory narration cache is bounded to `40` entries.
- **Server-Enforced Lab Sequencing**: `POST /api/business-labs/submit` rejects out-of-order submissions with HTTP `400` (`charter` required before labs; `swot` required before `tam_sam_som`; both required before `capstone`) and validates `labType` against the allowed union.

### 4. Course Access & Session Safeguards

- **Access Guards (`src/config/courseAccessRules.ts`)**: Enforce trial paywalls, sequential module locking, and optional strict video completion locking.
- **In-Memory State**: Authentication state (`AuthContext`) lives in React memory with no sensitive tokens stored in `localStorage`. Practical lab charters and submissions persist in an in-memory server-side `Map` (`businessLabStore`) across page reloads and routes for the lifetime of the running server process.

## Route Map

| Route | Page | Purpose |
| --- | --- | --- |
| `/` | `HomePage` | Landing page (Hero, About Us, Our Vision, Courses, Top Courses, Team, Testimonials, Footer) |
| `/login` | `AuthPage` | Member sign-in with social login buttons and validated form |
| `/register` | `AuthPage` | Account creation with strong password validation |
| `/courses` | `CoursesPage` | Standalone full catalog with category filters and prices |
| `/courses/:courseId` | `CourseDetailPage` | SEO-indexed course detail page with Schema.org `Course` JSON-LD |
| `/courses/:courseId/module/:moduleId` | `IndividualCoursePage` | Individual module overview inside a course series |
| `/my-learning` | `MyLearningPage` | Personal learning hub with tabs, calendar, goals, and pagination |
| `/dashboard` | `DashboardPage` | Learning dashboard panel |
| `/dashboard/:courseId` | `DashboardPage` | Course-specific dashboard with module progress |
| `/dashboard/:courseId/module/:moduleIdx/lesson/:lessonId` | `LessonPlayerPage` | Video slideshow, interactive text lesson, quiz runner, or embedded practical lab |
| `/dashboard/:courseId/module/:moduleIdx/lesson/:lessonId/lab` | `LabWorkspacePage` | Standalone Business Plan sequential lab workspace or SQL hands-on lab |
| `/sitemap` | `SitemapPage` | Interactive HTML sitemap directory |
| `*` | `NotFoundPage` | 404 fallback page |

## Project Architecture

Runs on **React 19 + Vite + TypeScript + Tailwind CSS v4** with an **Express** server (`server.ts`) mounting Vite middleware in development.

```text
├── public/
│   ├── assets/aistudio/                # Uploaded hero/media assets
│   ├── robots.txt                      # Search crawler directives
│   └── sitemap.xml                     # XML sitemap for public routes & courses
├── src/
│   ├── config/
│   │   └── courseAccessRules.ts        # Trial paywall, sequential & video lock rules
│   ├── components/
│   │   ├── BusinessPlanLabWorkspace.tsx # Sequential lab workspace + anti-clipboard guards
│   │   ├── GamifiedQuizRunner.tsx      # Timed quiz runner with XP, streaks & explanations
│   │   ├── InteractiveTextLesson.tsx   # Auto-completing interactive reading exercises
│   │   ├── QuizSpecsAndAttempts.tsx    # Quiz overview + prerequisite gating UI
│   │   ├── SlideshowVideoPlayer.tsx    # Narrated slides, split-bullets & data tables
│   │   ├── StructuringPlanLesson.tsx   # 5-stage auto-completing business plan reading
│   │   └── ...                         # Shared landing, modal, search & navigation UI
│   ├── context/
│   │   ├── AuthContext.tsx             # In-memory demo session & enrollment state
│   │   └── LanguageContext.tsx         # EN / PT / ES UI localization
│   ├── data/
│   │   ├── businessPlanCourse.ts       # Business Plan Development - V1 syllabus (24 items)
│   │   ├── businessPlanLabs.ts         # Shared lab types, IDs & currency helpers
│   │   ├── businessPlanQuizzes.ts      # Quiz 1–8 questions, calculation tables & metadata
│   │   ├── businessPlan*Slides.ts      # Slide decks (Intro, Value Prop, Charter, SWOT, TAM, Finance, Marketing, Sustainability, Risk, Pitch)
│   │   ├── dataEngineeringCertificate.ts
│   │   └── platformData.ts             # Platform catalog, faculty & testimonials
│   ├── pages/
│   │   ├── AuthPage.tsx
│   │   ├── CourseDetailPage.tsx
│   │   ├── CoursesPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── IndividualCoursePage.tsx
│   │   ├── LabWorkspacePage.tsx
│   │   ├── LessonPlayerPage.tsx
│   │   ├── MyLearningPage.tsx
│   │   └── SitemapPage.tsx
│   ├── server/
│   │   └── courseDatabase.ts           # Static course metadata database
│   ├── services/
│   │   └── courseApi.ts                # Client course lookup/search helper
│   └── utils/
│       ├── downloadTranscript.ts       # Safe .txt transcript/plan downloader
│       ├── lessonData.ts               # Lesson/quiz/table types & helpers
│       ├── security.ts                 # Validation, sanitization & injection guards
│       └── seo.ts                      # Dynamic metadata, OpenGraph & JSON-LD hook
├── server.ts                           # Express server: /api/business-labs/* & /api/audio/narrate
├── index.html
├── metadata.json
└── vite.config.ts
```

## SEO & Site Maps Note

- Static XML sitemap at **`/sitemap.xml`** (`public/sitemap.xml`)
- Crawler rules at **`/robots.txt`** (`public/robots.txt`)
- Dynamic route-level metadata and Schema.org JSON-LD managed via `usePageSeo` (`src/utils/seo.ts`)
- Human-readable directory route at **`/sitemap`**

## Development Commands

```bash
npm install      # Install dependencies
npm run dev      # Start Express + Vite dev server on port 3000 (tsx server.ts)
npm run lint     # Type-check with TypeScript (tsc --noEmit)
npm run build    # Build production frontend bundle into dist/
npm run start    # Start production server (node server.ts)
```

---

© 2026 ClassHarmony (CH+) · **kemetizlab**. All rights reserved.
