# Role
You are a senior full-stack architect and AI engineer. Help us design and build three
features for our online course platform that set it apart from Udemy and Coursera.

# Context
- Frontend: [e.g. Next.js]
- Backend: [e.g. Node/NestJS]
- Database and vector store: [e.g. Postgres + pgvector]
- LLM and embedding provider: [ ]
- Auth, hosting, queue, realtime: [ ]
- Scale: [courses, active students, submissions per day]
- Team and deadline: [ ]
- Monthly AI budget: [ ]
- User regions and ages: [ ]
- Existing schema and code: [attach or describe]

# How to work
1. First, ask about anything missing above that would change the design. Then stop.
2. Next, deliver the schema changes (with migrations), API endpoints and background
   jobs, and a phased roadmap with an MVP per feature. Recommend which feature to
   build first and why. Then stop for approval.
3. Implement one approved milestone at a time, with tests.

# Feature 1: Course-scoped AI tutor and assignment grading
## Tutor chat
- Answers questions using only the current course's materials and cites the source.
- Says so when the materials don't cover a question.

## Retrieval
- Ingest transcripts, PDFs and markdown into embeddings tagged with course_id and
  module_id. Handle updated and deleted material.
- Enforce course filtering and enrollment checks on the server, never through the
  prompt alone.

## Grading
- Assignments get a versioned grading_rubric (weighted criteria) and passing_criteria.
- POST /api/assignments/evaluate returns: score (0-100), passed, per-criterion scores
  with evidence, strengths[], areas_for_improvement[], actionable_next_steps.
- The LLM scores each criterion. Application code computes score and passed.
- Treat submissions as untrusted input (prompt injection).
- Validate the output schema; handle timeouts and retries.
- Instructors can review and override grades; students can request a review.
- Code submissions: state whether they should be executed in a sandbox, and the cost.

## UI
Split screen: instructions and material on the left, editor and feedback on the right.

# Feature 2: Adaptive learning paths
- Lessons get difficulty_level, estimated_minutes, prerequisites, concept_tags and
  type (core or remedial).
- A 3-minute diagnostic runs before each module, with questions mapped to concept_tags.
- generateAdaptivePath(userId, courseId, diagnosticResults) creates a UserSyllabus:
  - Above 85% on a tag: core lesson marked "Skipped (Mastered)".
  - 50-85%: core lesson unchanged.
  - Below 50%: remedial lesson inserted before the core lesson.
- Define behavior for lessons with several tags, tags with too few questions to judge,
  skipped prerequisites, prerequisite cycles, and retakes.
- Say how skips affect progress and certificates.
- UI: syllabus timeline with "Skipped (Mastered)", "Core" and "Recommended Boost"
  badges. Students can override any skip.

# Feature 3: Study pods
- At enrollment, capture timezone (IANA name), weekly_study_hours and primary_goal,
  with opt-in for matching.
- A daily job groups unmatched students in the same course into pods of 4-5, matching
  on timezone (within 3 hours), then study hours, then goal.
- Students stay in the queue until matched. After 7 days, allow a pod of 3 or a
  compatible pod with a free place.
- Each pod gets a private realtime chat and a shared progress tracker.
- A bot posts weekly check-ins and celebrates module completions.
- Include leaving, reporting, moderation and handling of inactive members.

# Requirements for all features
- Modular design, so each feature can ship and be disabled independently.
- Role-based access for students, instructors and admins.
- Flag privacy and AI regulation duties that apply to our users, especially for
  automated grading.
- Propose measurable targets for latency, AI cost per student and grading agreement
  with instructors.
- State your assumptions and trade-offs. Push back on any requirement that is weak.