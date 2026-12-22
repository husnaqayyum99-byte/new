import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  deleteUserRoadmap,
  getOrCreateUser,
  getRoadmapsForUser,
  saveUserRoadmap,
  updateRoadmapProgress,
} from './src/db/queries.ts';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { runLegalNavigationPipeline } from './src/server/agents.ts';
import { DOMAIN_META, LEGAL_AID_DIRECTORY } from './src/server/legalKnowledgeBase.ts';
import type {
  AppLanguage,
  ClarificationQA,
  LegalDomainId,
  RoadmapPayload,
} from './src/types/legal.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MAX_QUERY_LENGTH = 8000;
const MAX_CLARIFICATION_ITEMS = 10;
const MAX_CLARIFICATION_TEXT_LENGTH = 1000;

function sanitizeClarificationsMap(input: unknown): Record<string, string> | undefined {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return undefined;
  const out: Record<string, string> = {};
  let count = 0;
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (count >= MAX_CLARIFICATION_ITEMS) break;
    const key = k.trim().slice(0, 120);
    const val = typeof v === 'string' ? v.trim().slice(0, MAX_CLARIFICATION_TEXT_LENGTH) : '';
    if (!key || !val) continue;
    out[key] = val;
    count++;
  }
  return count > 0 ? out : undefined;
}

function sanitizeClarificationQA(input: unknown): ClarificationQA[] | undefined {
  if (!Array.isArray(input)) return undefined;
  const out: ClarificationQA[] = [];
  for (const entry of input) {
    if (out.length >= MAX_CLARIFICATION_ITEMS) break;
    if (!entry || typeof entry !== 'object') continue;
    const raw = entry as { id?: unknown; question?: unknown; answer?: unknown };
    const id = typeof raw.id === 'string' ? raw.id.trim().slice(0, 120) : '';
    const question =
      typeof raw.question === 'string' ? raw.question.trim().slice(0, MAX_CLARIFICATION_TEXT_LENGTH) : '';
    const answer =
      typeof raw.answer === 'string' ? raw.answer.trim().slice(0, MAX_CLARIFICATION_TEXT_LENGTH) : '';
    if (!id || !answer) continue;
    out.push({ id, question, answer });
  }
  return out.length > 0 ? out : undefined;
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'apna-wakeel' });
});

app.get('/api/directory', (_req, res) => {
  res.json({
    domains: DOMAIN_META,
    legalAid: LEGAL_AID_DIRECTORY,
  });
});

app.post('/api/auth/sync', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? '';
    const displayName = (req.user as { name?: string }).name ?? null;
    const user = await getOrCreateUser(uid, email, displayName);
    res.json({ user: { id: user.id, uid: user.uid, email: user.email, displayName: user.displayName } });
  } catch (error) {
    console.error('Auth sync error:', error);
    res.status(500).json({ error: 'Failed to synchronize account.' });
  }
});

app.post('/api/navigate', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const {
      queryText,
      selectedDomain,
      language = 'en',
      province = 'Khyber Pakhtunkhwa',
      district = 'Chitral',
      clarifications,
      clarificationQA,
      skipClarifications = false,
    } = req.body as {
      queryText?: string;
      selectedDomain?: LegalDomainId;
      language?: AppLanguage;
      province?: string;
      district?: string;
      clarifications?: Record<string, string>;
      clarificationQA?: ClarificationQA[];
      skipClarifications?: boolean;
    };

    if (!queryText || typeof queryText !== 'string' || queryText.trim().length < 4) {
      res.status(400).json({ error: 'Please provide a brief description of what happened.' });
      return;
    }

    const trimmedQuery = queryText.trim();
    if (trimmedQuery.length > MAX_QUERY_LENGTH) {
      res.status(400).json({ error: `Description must be ${MAX_QUERY_LENGTH} characters or fewer.` });
      return;
    }

    const safeClarifications = sanitizeClarificationsMap(clarifications);
    const safeClarificationQA = sanitizeClarificationQA(clarificationQA);

    const result = await runLegalNavigationPipeline({
      queryText: trimmedQuery,
      selectedDomain,
      language,
      province,
      district,
      clarifications: safeClarifications,
      clarificationQA: safeClarificationQA,
      skipClarifications,
    });

    if (result.status === 'roadmap_ready' && result.roadmap && req.user) {
      try {
        const saved = await saveUserRoadmap({
          uid: req.user.uid,
          email: req.user.email ?? '',
          displayName: (req.user as { name?: string }).name ?? null,
          title: result.roadmap.summaryTitle,
          queryText: trimmedQuery,
          language,
          province: result.roadmap.jurisdiction,
          district: result.roadmap.district,
          domain: result.roadmap.domain,
          clarifications: safeClarifications,
          roadmapJson: result.roadmap,
        });
        result.savedRoadmapId = saved.id;
      } catch (saveErr) {
        console.error('Non-fatal auto-save error:', saveErr);
      }
    }

    res.json(result);
  } catch (error: unknown) {
    const errObj = error as { status?: number; statusCode?: number; message?: string };
    const statusCode =
      typeof errObj?.status === 'number' && errObj.status >= 400 && errObj.status < 600
        ? errObj.status
        : typeof errObj?.statusCode === 'number' && errObj.statusCode >= 400 && errObj.statusCode < 600
          ? errObj.statusCode
          : 500;
    const errMsg =
      error instanceof Error && error.message
        ? error.message
        : 'Unable to process legal navigation request.';
    console.error(`Navigation pipeline error (HTTP ${statusCode}): ${errMsg}`);
    res.status(statusCode).json({ error: errMsg });
  }
});

app.get('/api/roadmaps', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? '';
    const displayName = (req.user as { name?: string }).name ?? null;
    await getOrCreateUser(uid, email, displayName);
    const rows = await getRoadmapsForUser(uid);
    res.json({ roadmaps: rows });
  } catch (error) {
    console.error('Error fetching roadmaps:', error);
    res.status(500).json({ error: 'Failed to load saved roadmaps.' });
  }
});

app.post('/api/roadmaps', requireAuth, async (req: AuthRequest, res) => {
  try {
    const {
      queryText,
      language = 'en',
      province = 'Khyber Pakhtunkhwa',
      district = 'Chitral',
      clarifications,
      clarificationQA,
      roadmap,
    } = req.body as {
      queryText?: string;
      language?: AppLanguage;
      province?: string;
      district?: string;
      clarifications?: Record<string, string>;
      clarificationQA?: ClarificationQA[];
      roadmap?: RoadmapPayload;
    };

    if (!roadmap || !queryText || typeof queryText !== 'string') {
      res.status(400).json({ error: 'Missing roadmap payload.' });
      return;
    }

    const safeClarifications = sanitizeClarificationsMap(clarifications);
    const safeClarificationQA = sanitizeClarificationQA(clarificationQA);
    const roadmapToSave: RoadmapPayload =
      safeClarificationQA && !roadmap.clarificationContext?.length
        ? { ...roadmap, clarificationContext: safeClarificationQA }
        : roadmap;

    const saved = await saveUserRoadmap({
      uid: req.user!.uid,
      email: req.user!.email ?? '',
      displayName: (req.user as { name?: string }).name ?? null,
      title: roadmapToSave.summaryTitle,
      queryText: queryText.trim().slice(0, MAX_QUERY_LENGTH),
      language,
      province,
      district,
      domain: roadmapToSave.domain,
      clarifications: safeClarifications,
      roadmapJson: roadmapToSave,
    });

    res.status(201).json({ roadmap: saved });
  } catch (error) {
    console.error('Error saving roadmap:', error);
    res.status(500).json({ error: 'Failed to save roadmap.' });
  }
});

app.patch('/api/roadmaps/:id/progress', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid roadmap ID.' });
      return;
    }
    const { checkedDocuments = [], completedSteps = [] } = req.body as {
      checkedDocuments?: string[];
      completedSteps?: number[];
    };

    const updated = await updateRoadmapProgress(
      req.user!.uid,
      id,
      Array.isArray(checkedDocuments) ? checkedDocuments : [],
      Array.isArray(completedSteps) ? completedSteps : [],
    );

    if (!updated) {
      res.status(404).json({ error: 'Saved roadmap not found.' });
      return;
    }

    res.json({ roadmap: updated });
  } catch (error) {
    console.error('Error updating roadmap progress:', error);
    res.status(500).json({ error: 'Failed to update progress.' });
  }
});

app.delete('/api/roadmaps/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid roadmap ID.' });
      return;
    }

    const deleted = await deleteUserRoadmap(req.user!.uid, id);
    if (!deleted) {
      res.status(404).json({ error: 'Saved roadmap not found.' });
      return;
    }

    res.json({ deletedId: id });
  } catch (error) {
    console.error('Error deleting roadmap:', error);
    res.status(500).json({ error: 'Failed to delete roadmap.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Apna Wakeel server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
