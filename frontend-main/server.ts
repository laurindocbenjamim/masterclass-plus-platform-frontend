import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const isProduction = process.env.NODE_ENV === 'production';
const BACKEND_URL = (process.env.BACKEND_URL ?? 'http://127.0.0.1:8000').replace(/\/+$/, '');

// Routes served by the FastAPI backend. They are proxied in the dev/Express
// server so the browser can keep calling same-origin `/api/...` URLs.
const BACKEND_PROXY_PREFIXES = [
  '/api/health',
  '/api/courses',
  '/api/advisor',
  '/api/site-content',
  '/api/v1',
  '/api/assignments',
  '/api/metrics',
  '/api/business-labs',
  '/api/audio',
];

interface LabRubricItem {
  criterion: string;
  earned: number;
  max: number;
  comment: string;
}

type StoredLabType = 'swot' | 'tam_sam_som' | 'capstone';

interface StoredCharter {
  projectName: string;
  industry: string;
  targetCustomer: string;
  region: string;
  coreProblem: string;
  solutionSummary: string;
  updatedAt: string;
}

interface StoredSubmission {
  id: string;
  userId: string;
  labType: StoredLabType;
  status: 'pending_evaluation' | 'approved' | 'needs_revision';
  submittedAt: string;
  evaluateAt: number;
  evaluatedAt?: string;
  score?: number;
  feedbackSummary?: string;
  rubric?: LabRubricItem[];
  payload: Record<string, unknown>;
}

interface UserLabBucket {
  charter: StoredCharter | null;
  submissions: Partial<Record<StoredLabType, StoredSubmission>>;
}

const businessLabStore = new Map<string, UserLabBucket>();

function sanitizeUserId(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.trim() : '';
  return s.replace(/[^a-zA-Z0-9._@-]/g, '').slice(0, 80) || 'demo-learner';
}

function getBucket(userId: string): UserLabBucket {
  let bucket = businessLabStore.get(userId);
  if (!bucket) {
    bucket = { charter: null, submissions: {} };
    businessLabStore.set(userId, bucket);
  }
  return bucket;
}

function cleanText(raw: unknown, maxLen = 2000): string {
  return typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim().slice(0, maxLen) : '';
}

function cleanList(raw: unknown, maxItems = 6, maxLen = 300): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => cleanText(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function evaluateSubmission(sub: StoredSubmission): void {
  const rubric: LabRubricItem[] = [];

  if (sub.labType === 'swot') {
    const strengths = cleanList(sub.payload.strengths);
    const weaknesses = cleanList(sub.payload.weaknesses);
    const opportunities = cleanList(sub.payload.opportunities);
    const threats = cleanList(sub.payload.threats);
    const summary = cleanText(sub.payload.strategicSummary, 2000);

    const scoreList = (items: string[], label: string): LabRubricItem => {
      const meaningful = items.filter((t) => t.length >= 10).length;
      if (meaningful >= 3) {
        return { criterion: label, earned: 20, max: 20, comment: `Strong — ${meaningful} specific points entered.` };
      }
      if (meaningful === 2) {
        return { criterion: label, earned: 16, max: 20, comment: 'Good baseline; add a 3rd concrete point for full credit.' };
      }
      if (meaningful === 1) {
        return { criterion: label, earned: 9, max: 20, comment: 'Needs more depth — provide at least 2 specific items.' };
      }
      return { criterion: label, earned: 0, max: 20, comment: 'Missing or too brief to evaluate.' };
    };

    rubric.push(scoreList(strengths, 'Internal Strengths'));
    rubric.push(scoreList(weaknesses, 'Internal Weaknesses'));
    rubric.push(scoreList(opportunities, 'External Opportunities'));
    rubric.push(scoreList(threats, 'External Threats'));

    const summaryEarned = summary.length >= 80 ? 20 : summary.length >= 40 ? 14 : summary.length >= 15 ? 7 : 0;
    rubric.push({
      criterion: 'Strategic Action Summary',
      earned: summaryEarned,
      max: 20,
      comment:
        summaryEarned >= 14
          ? 'Connects SWOT factors to concrete strategic action.'
          : 'Explain clearly how strengths capture opportunities and mitigate threats (40+ chars).',
    });
  } else if (sub.labType === 'tam_sam_som') {
    const totalBuyers = Number(sub.payload.totalBuyers ?? 0);
    const samPercent = Number(sub.payload.samPercent ?? 0);
    const somPercent = Number(sub.payload.somPercentOfSam ?? 0);
    const annualPrice = Number(sub.payload.annualPriceEur ?? 0);
    const sources = cleanText(sub.payload.dataSources, 1000);
    const justification = cleanText(sub.payload.justification, 2000);

    const tam = totalBuyers * annualPrice;
    const sam = tam * (samPercent / 100);
    const som = sam * (somPercent / 100);
    const funnelValid = totalBuyers > 0 && annualPrice > 0 && tam >= sam && sam >= som && som > 0;

    rubric.push({
      criterion: 'TAM ≥ SAM ≥ SOM Funnel Integrity',
      earned: funnelValid ? 30 : 0,
      max: 30,
      comment: funnelValid
        ? 'Valid layered bottom-up market sizing equations.'
        : 'Ensure buyers > 0, price > 0, and percentages remain between 0% and 100%.',
    });

    const realisticSom = somPercent > 0 && somPercent <= 15 ? 20 : somPercent <= 30 ? 13 : 5;
    rubric.push({
      criterion: 'Realistic 3-Year SOM Win Rate',
      earned: realisticSom,
      max: 20,
      comment:
        realisticSom === 20
          ? `Credible near-term capture rate (${somPercent}% of SAM).`
          : `Win rate (${somPercent}%) looks aggressive — defend it or use a conservative target (≤15%).`,
    });

    const priceScore = annualPrice > 0 ? 15 : 0;
    rubric.push({
      criterion: 'Annual Contract / Pricing Input',
      earned: priceScore,
      max: 15,
      comment: priceScore > 0 ? `Pricing anchored at €${Math.round(annualPrice).toLocaleString('en-US')}/yr.` : 'Enter a valid annual price.',
    });

    const srcScore = sources.length >= 30 ? 15 : sources.length >= 12 ? 10 : 0;
    rubric.push({
      criterion: 'Data Sources & Assumptions',
      earned: srcScore,
      max: 15,
      comment: srcScore >= 10 ? 'Includes traceable market data references.' : 'Add specific reports, registries, or interview counts.',
    });

    const justScore = justification.length >= 80 ? 20 : justification.length >= 40 ? 14 : 6;
    rubric.push({
      criterion: 'SWOT-Linked Justification',
      earned: justScore,
      max: 20,
      comment:
        justScore >= 14
          ? 'Clear reasoning tying market share assumptions to execution capacity.'
          : 'Expand rationale explaining how your strengths and competition shape SOM.',
    });
  } else {
    // capstone
    const fields: { key: string; label: string; min: number; maxPts: number }[] = [
      { key: 'executiveSummary', label: 'Executive Summary', min: 60, maxPts: 15 },
      { key: 'valueProposition', label: 'Value Proposition & Differentiation', min: 45, maxPts: 15 },
      { key: 'marketingStrategy', label: 'Marketing & Go-to-Market Strategy', min: 45, maxPts: 15 },
      { key: 'operationsAndTeam', label: 'Operations, Team & Milestones', min: 40, maxPts: 10 },
      { key: 'financialProjections', label: '3-Year Financials & Break-Even', min: 45, maxPts: 15 },
      { key: 'sustainabilityAndRisk', label: 'Sustainability, Ethics & Risk Plan', min: 40, maxPts: 15 },
      { key: 'fundingAskAndPitch', label: 'Funding Ask & Pitch Summary', min: 30, maxPts: 15 },
    ];
    for (const f of fields) {
      const txt = cleanText(sub.payload[f.key], 4000);
      const earned =
        txt.length >= f.min
          ? f.maxPts
          : txt.length >= Math.round(f.min * 0.5)
            ? Math.round(f.maxPts * 0.65)
            : 0;
      rubric.push({
        criterion: f.label,
        earned,
        max: f.maxPts,
        comment:
          earned === f.maxPts
            ? 'Complete and well-developed section.'
            : earned > 0
              ? 'Present, but add concrete numbers and detail for full credit.'
              : 'Section missing or too brief — please elaborate.',
      });
    }
  }

  const totalEarned = rubric.reduce((sum, r) => sum + r.earned, 0);
  const totalMax = rubric.reduce((sum, r) => sum + r.max, 0) || 100;
  const pct = Math.round((totalEarned / totalMax) * 100);
  const passed = pct >= 75;

  sub.score = pct;
  sub.rubric = rubric;
  sub.status = passed ? 'approved' : 'needs_revision';
  sub.evaluatedAt = new Date().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  sub.feedbackSummary = passed
    ? 'Validated & approved! Your original work meets the course rubric standards. You may proceed to the next sequential stage.'
    : 'Revision requested — review the rubric notes below, strengthen the flagged areas, and resubmit for re-evaluation.';
}

function flushDueEvaluations(bucket: UserLabBucket): void {
  const now = Date.now();
  (['swot', 'tam_sam_som', 'capstone'] as StoredLabType[]).forEach((t) => {
    const sub = bucket.submissions[t];
    if (sub && sub.status === 'pending_evaluation' && now >= sub.evaluateAt) {
      evaluateSubmission(sub);
    }
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Proxy dynamic catalog/content/advisor requests to the FastAPI backend.
  app.use(async (req: Request, res: Response, next) => {
    const isBackendRoute = BACKEND_PROXY_PREFIXES.some(
      (prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`)
    );
    if (!isBackendRoute) {
      next();
      return;
    }
    try {
      const proxyHeaders: Record<string, string> = { accept: 'application/json' };
      if (typeof req.headers.cookie === 'string') {
        proxyHeaders.cookie = req.headers.cookie;
      }
      if (typeof req.headers['x-csrf-token'] === 'string') {
        proxyHeaders['x-csrf-token'] = req.headers['x-csrf-token'];
      }
      const init: RequestInit = { method: req.method, headers: proxyHeaders, redirect: 'manual' };
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        proxyHeaders['content-type'] = 'application/json';
        init.body = JSON.stringify(req.body ?? {});
      }
      const upstream = await fetch(`${BACKEND_URL}${req.originalUrl}`, init);
      const bodyText = await upstream.text();
      res.status(upstream.status);
      res.setHeader(
        'content-type',
        upstream.headers.get('content-type') ?? 'application/json'
      );
      const location = upstream.headers.get('location');
      if (location) res.setHeader('location', location);
      const setCookies =
        typeof upstream.headers.getSetCookie === 'function'
          ? upstream.headers.getSetCookie()
          : [];
      for (const cookie of setCookies) {
        res.append('set-cookie', cookie);
      }
      res.send(bodyText);
    } catch (error) {
      res.status(502).json({
        ok: false,
        status: 502,
        data: null,
        error: 'The ClassHarmony (CH+) backend is unavailable.',
        detail: error instanceof Error ? error.message : 'Proxy request failed.',
      });
    }
  });

  app.get('/api/business-labs/state', (req: Request, res: Response) => {
    const userId = sanitizeUserId(req.query.userId);
    const bucket = getBucket(userId);
    flushDueEvaluations(bucket);
    res.json(bucket);
  });

  app.post('/api/business-labs/charter', (req: Request, res: Response) => {
    const userId = sanitizeUserId(req.body?.userId);
    const projectName = cleanText(req.body?.projectName, 140);
    const industry = cleanText(req.body?.industry, 120);
    const targetCustomer = cleanText(req.body?.targetCustomer, 240);
    const region = cleanText(req.body?.region, 120);
    const coreProblem = cleanText(req.body?.coreProblem, 1000);
    const solutionSummary = cleanText(req.body?.solutionSummary, 1000);

    if (!projectName || !industry || !targetCustomer || !coreProblem || !solutionSummary) {
      res.status(400).json({ error: 'Complete all required Business Project Charter fields.' });
      return;
    }

    const bucket = getBucket(userId);
    bucket.charter = {
      projectName,
      industry,
      targetCustomer,
      region: region || 'Global / Regional',
      coreProblem,
      solutionSummary,
      updatedAt: new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }),
    };
    res.json(bucket);
  });

  app.post('/api/business-labs/submit', (req: Request, res: Response) => {
    const userId = sanitizeUserId(req.body?.userId);
    const rawType: unknown = req.body?.labType;
    if (rawType !== 'swot' && rawType !== 'tam_sam_som' && rawType !== 'capstone') {
      res.status(400).json({ error: 'Invalid practical lab type.' });
      return;
    }
    const labType: StoredLabType = rawType;

    const bucket = getBucket(userId);
    flushDueEvaluations(bucket);

    if (!bucket.charter) {
      res.status(400).json({ error: 'Define your Business Project Charter before submitting labs.' });
      return;
    }
    if (labType === 'tam_sam_som' && !bucket.submissions.swot) {
      res.status(400).json({ error: 'Submit your SWOT Analysis Lab before TAM/SAM/SOM Sizing.' });
      return;
    }
    if (labType === 'capstone' && (!bucket.submissions.swot || !bucket.submissions.tam_sam_som)) {
      res.status(400).json({ error: 'Submit both SWOT and TAM/SAM/SOM labs before submitting the final Business Plan.' });
      return;
    }

    const payload =
      req.body?.payload && typeof req.body.payload === 'object'
        ? (req.body.payload as Record<string, unknown>)
        : {};

    const submission: StoredSubmission = {
      id: `lab-${labType}-${Date.now()}`,
      userId,
      labType,
      status: 'pending_evaluation',
      submittedAt: new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }),
      evaluateAt: Date.now() + 8000,
      payload,
    };

    bucket.submissions[labType] = submission;
    res.json(bucket);
  });

  app.post('/api/business-labs/evaluate-now', (req: Request, res: Response) => {
    const userId = sanitizeUserId(req.body?.userId);
    const rawType: unknown = req.body?.labType;
    const bucket = getBucket(userId);
    if (rawType === 'swot' || rawType === 'tam_sam_som' || rawType === 'capstone') {
      const labType: StoredLabType = rawType;
      const sub = bucket.submissions[labType];
      if (sub && sub.status === 'pending_evaluation') {
        evaluateSubmission(sub);
      }
    }
    res.json(bucket);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ClassHarmony (CH+) server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
