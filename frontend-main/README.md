# EKO

A dark-mode educational platform built by **kemetizlab** showcasing practitioner-led masterclasses across **Business**, **Tech**, **Design**, **Leadership**, and **Data & AI**.

## Platform Features

- **Fixed Summit Hero & Scroll Choreography**: A full-screen hero overlaid on a continuous looping summit presentation GIF with minimal floating controls (top-left `ClassHarmony (CH+)` wordmark, bottom-left social icons, top-right Search & Contact actions), a 3-slide value proposition carousel, and a sticky scroll-driven **About Us → Our Vision** glassmorphism panel.
- **Scroll-Aware Floating Login Trigger**: Once the hero **Get Started** button scrolls out of view, a crisp white **Login** button smoothly slides into place directly beneath the top-right **Contact** button.
- **Filterable Courses Catalog & Pricing**: Sticky category sidebar paired with animated course cards displaying price, duration, level, rating, view count, **Syllabus** preview button, and **Start Now** button. All catalog, series, module, lesson content (transcripts, reading, files, quizzes, labs, peer prompts, interactive text), faculty, testimonials, categories, and filter facets load dynamically from the FastAPI backend database — the former frontend static course database and client-side content generators have been removed.
- **Ranked Top Courses Showcase**: Sticky summary panel with interactive sorting (`Highest Rated` / `Most Viewed`) alongside ranked series cards.
- **Full-Width Team & Testimonials Carousels**: Horizontal scroll-snap slideshows featuring generated studio faculty portraits (`Meet Our Team`) and bespoke editorial reviewer portrait avatars (`Testimonials`) with verified outcome statements.
- **Authentication & Course Dashboard**: Dedicated `/login` and `/register` routes backed by real FastAPI auth: email/password (PBKDF2 hashed), plus **Continue with Google** through the Kemetiz Auth Manager login flow (`/api/v1/auth/sso/login` -> Kemetiz login -> ticket callback). No hardcoded demo users or sessions: protected routes (`/dashboard`, `/my-learning`, `/tutor`, `/adaptive`, `/pods`) redirect to `/login`, and learner enrollments, paid courses, and completed lessons load from `GET /api/v1/enrollments`.
- **Interactive Search & Contact Modals**: Centered search popup (`⌘K` / `Ctrl+K`) backed by the backend `/api/courses` query API with advanced filters (category, level, skill, rating, price, sort), plus a validated contact form modal.
- **Bunny Stream Lesson Video Player**: Lesson player renders the backend-registered Bunny Stream embed iframe (`LessonVideoPlayer`) for lessons with an external `lesson_videos` record (e.g. the `mde-c12` Introduction lesson) and marks those lessons complete manually.
- **AI Tutor, Adaptive Path & Study Pods UI**: Split-screen AI tutor/grading workspace (`/tutor`), adaptive diagnostic + syllabus timeline with student skip override (`/adaptive`), and Study Pods with matching preferences, private chat polling, shared progress tracker, leaving, and moderation reporting (`/pods`). Backend auth cookies, enrollment checkout, progress sync, issues, and CSRF headers are wired through `src/services/platformApi.ts`.
- **Input Validation, Sanitization & Injection Filtering**: All forms and search inputs pass through centralized datatype validators, HTML/control-character sanitizers, URL scheme guards, and script-injection detection rules. Search values are sanitized client-side and validated again by the backend Pydantic/query guards.
- **SEO & Site Maps**: Includes Next.js-equivalent crawl maps (`public/sitemap.xml`, `public/robots.txt`), an interactive `/sitemap` route, dynamic per-route `<title>`, `<meta name="description">`, canonical URLs, OpenGraph/Twitter social cards, and Schema.org JSON-LD (`WebSite`, `EducationalOrganization`, `Course`).

## Route Map

| Route | Page | Purpose |
| --- | --- | --- |
| `/` | `HomePage` | Full landing experience (Hero, About Us, Our Vision, Courses, Top Courses, Team, Testimonials, Footer) |
| `/register` | `AuthPage` | Account creation with real email/password and Google (Kemetiz SSO) |
| `/login` | `AuthPage` | Member sign-in with real email/password and Google (Kemetiz SSO) |
| `/courses` | `CoursesPage` | Standalone full catalog with category filters, prices, Syllabus, and Start Now |
| `/courses/:courseId` | `CourseDetailPage` | Dedicated SEO-indexed course detail page with Schema.org `Course` JSON-LD |
| `/dashboard` | `DashboardPage` | Authenticated learning dashboard (redirects guests to `/login`) |
| `/dashboard/:courseId` | `DashboardPage` | Opens a specific course inside the learning dashboard with module progress |
| `/sitemap` | `SitemapPage` | Interactive HTML sitemap linking all public routes, courses, and XML maps |
| `/tutor` · `/tutor/:courseId` | `TutorPage` | Split-screen course-scoped AI tutor + rubric assignment grading |
| `/adaptive` · `/adaptive/:courseId` | `AdaptivePage` | Diagnostic + syllabus timeline with Skipped (Mastered) / Core / Recommended Boost badges |
| `/pods` | `PodsPage` | Study pod preferences, private chat, shared progress tracker, leave/report |
| `*` | `NotFoundPage` | Clean 404 page with navigation back home or to the sitemap |

## Project Architecture

This project runs on **React 19 + Vite + TypeScript + Tailwind CSS v4** with client-side routing via **`react-router-dom`**.

```text
├── public/
│   ├── assets/aistudio/         # Hero looping summit GIF asset
│   ├── robots.txt               # Search crawler directives
│   └── sitemap.xml              # XML sitemap covering all public routes & courses
├── src/
│   ├── assets/images/           # Generated studio portrait photography for faculty
│   ├── components/
│   │   ├── AvatarPortrait.tsx   # Bespoke studio portrait SVG avatars for testimonials
│   │   ├── ContactModal.tsx     # Validated & sanitized contact form modal
│   │   ├── CourseAdvisorSidebar.tsx # Sticky right-hand course advisor panel
│   │   ├── CoursePreviewModal.tsx # Course syllabus preview modal with Start Now CTA
│   │   ├── CoursesSection.tsx   # Sticky category sidebar + priced course cards
│   │   ├── EditorialArtwork.tsx # Architectural SVG/CSS course artwork covers
│   │   ├── FloatingChrome.tsx   # Floating logo, social icons, Search, Contact, Login
│   │   ├── Footer.tsx           # Structured dark footer, validated newsletter, kemetizlab credit
│   │   ├── HeroAndStorySections.tsx # Fixed GIF hero + sticky About Us / Our Vision panels
│   │   ├── SearchModal.tsx      # Filtered instant search overlay (⌘K / Ctrl+K)
│   │   ├── TeamSection.tsx      # Full-width faculty portrait carousel
│   │   ├── TestimonialsSection.tsx # Full-width reviewer carousel
│   │   └── TopCoursesSection.tsx # Ranked Top Courses showcase with sort toggle
│   ├── context/
│   │   ├── AuthContext.tsx      # Real backend session, enrollments, payments & lesson completion
│   │   ├── CourseCatalogContext.tsx # Dynamic backend catalog provider (records, loading, retry)
│   │   └── SiteContentContext.tsx   # Dynamic faculty/testimonials/hero content provider
│   ├── data/
│   │   └── platformData.ts      # Type/taxonomy compatibility barrel (no hardcoded content)
│   ├── hooks/
│   │   └── useCourseContent.ts  # Loads slide decks and quiz banks from backend
│   ├── types/
│   │   ├── course.ts            # Course, series, module, faculty & site-content contracts
│   │   └── content.ts           # Slide-deck, quiz & lesson-content contracts
│   ├── services/
│   │   └── courseApi.ts         # Real fetch client for /api/courses, /api/site-content, /api/advisor
│   ├── pages/
│   │   ├── AuthPage.tsx         # /login and /register views
│   │   ├── CourseDetailPage.tsx # /courses/:courseId ClassHarmony (CH+) layout backed by backend API
│   │   ├── CoursesPage.tsx      # /courses standalone catalog view
│   │   ├── DashboardPage.tsx    # /dashboard and /dashboard/:courseId workspace
│   │   ├── HomePage.tsx         # / landing page view
│   │   ├── MyLearningPage.tsx   # /my-learning hub with tabs, calendar & pagination
│   │   └── SitemapPage.tsx      # /sitemap HTML directory view
│   ├── utils/
│   │   ├── security.ts          # Datatype validation, sanitization & injection filtering
│   │   └── seo.ts               # Dynamic per-route meta, OpenGraph, Twitter & JSON-LD hook
│   ├── App.tsx                  # Route definitions + catalog/site-content providers
│   ├── index.css                # Tailwind v4 configuration, typography & motion rules
│   └── main.tsx                 # BrowserRouter entry point
├── cypress/                     # End-to-end specs for catalog, search, lesson content & forms
├── cypress.config.ts            # Cypress E2E configuration
├── index.html                   # Base HTML metadata, sitemap link & WebSite JSON-LD
├── metadata.json                # Platform name & capability manifest
└── vite.config.ts               # Vite build config + backend proxy + src/assets copy plugin
```

## Security Safeguards

- **Safe Rendering**: All user-submitted text is rendered strictly through React JSX text bindings (never `dangerouslySetInnerHTML`, `innerHTML`, or `document.write`).
- **Validation & Sanitization (`src/utils/security.ts`)**: Enforces strict field datatypes, character allowlists for names, email format regex, strong password requirements on registration, maximum string lengths, control-character removal, HTML/script tag stripping, and safe URL protocol checks (`/` or `http`/`https`).
- **Script-Injection Filter**: Explicitly flags and rejects payloads containing `<script>`, `<iframe>`, inline event handlers (`on*=`), `javascript:` / `data:text/html` schemes, `eval(`, `document.cookie`, and common SQL-injection patterns.
- **Session Handling**: Demo authentication state lives solely in React memory (`AuthContext`) with no sensitive tokens stored in `localStorage`.

## SEO & Site Maps Note

Because this project is built with **Vite + React** rather than Next.js, Next.js-style SEO maps are implemented directly for the Vite SPA stack:

- Static XML sitemap served at **`/sitemap.xml`** (`public/sitemap.xml`)
- Crawler rules served at **`/robots.txt`** (`public/robots.txt`)
- Dynamic route-level metadata (`<title>`, `<meta name="description">`, `og:*`, `twitter:*`, canonical URL, and Schema.org JSON-LD) managed via `usePageSeo` in `src/utils/seo.ts`
- Human-readable sitemap directory route at **`/sitemap`**

## Development Commands

```bash
npm install      # Install dependencies (including Cypress)
npm run dev      # Start local Vite/Express dev server on port 3000 (proxies /api/* to backend)
npm run lint     # Type-check with TypeScript (tsc --noEmit)
npm run build    # Build production bundle into dist/
npm run cy:run   # Run Cypress end-to-end specs headlessly (needs backend + dev server)
```

The catalog, lesson content, and site content APIs are served by the FastAPI backend
(`masterclass-plus-backend`, default `http://127.0.0.1:8000`). Start it with:

```bash
cd ../masterclass-plus-backend
.venv/bin/uvicorn src.main:app --host 127.0.0.1 --port 8000
```

In development the Express/Vite server proxies `/api/courses`, `/api/advisor`, and
`/api/site-content` to `BACKEND_URL` (`http://127.0.0.1:8000` by default). In production
builds served by FastAPI, requests are same-origin. Cypress tests use the running backend
and dev server (`CYPRESS_CACHE_FOLDER` can point at a writable cache directory on macOS).


## Docker

Build and run the production container from this directory:

```bash
docker compose up -d --build
```

The frontend listens on host port `3000` by default (`EKO_FRONTEND_PORT` overrides it).
Inside the container, the Express server proxies `/api/*` to `EKO_BACKEND_URL` — by default
`http://host.docker.internal:8001`, the backend nginx host port. Point `EKO_BACKEND_URL` at a
different backend URL if your deployment uses another port or hostname.

Useful commands:

```bash
docker compose logs -f
docker compose ps
docker compose down
```

---

© 2026 EKO · **kemetizlab**. All rights reserved.
