import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Module-scope Gemini audio client (TTS requires v1beta).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ALLOWED_VOICES = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);
const ALLOWED_LANGUAGES: Record<string, string> = {
  en: 'en-US',
  'en-US': 'en-US',
  pt: 'pt-BR',
  'pt-BR': 'pt-BR',
  es: 'es-ES',
  'es-ES': 'es-ES',
};

interface CachedNarration {
  audioUrl: string;
  mimeType: string;
  durationSec: number;
  wordTimings: { word: string; startSec: number; endSec: number }[];
}

const narrationCache = new Map<string, CachedNarration>();
const MAX_CACHE_ENTRIES = 40;

function parseWavDurationSeconds(wavBuffer: Buffer): number | null {
  if (wavBuffer.length < 44) return null;
  if (wavBuffer.toString('ascii', 0, 4) !== 'RIFF') return null;
  if (wavBuffer.toString('ascii', 8, 12) !== 'WAVE') return null;

  let offset = 12;
  let byteRate = 0;
  let dataSize = 0;

  while (offset + 8 <= wavBuffer.length) {
    const chunkId = wavBuffer.toString('ascii', offset, offset + 4);
    const chunkSize = wavBuffer.readUInt32LE(offset + 4);
    if (chunkId === 'fmt ' && offset + 24 <= wavBuffer.length) {
      byteRate = wavBuffer.readUInt32LE(offset + 16);
    } else if (chunkId === 'data') {
      dataSize = chunkSize;
      break;
    }
    offset += 8 + chunkSize;
  }

  if (byteRate > 0 && dataSize > 0) {
    return dataSize / byteRate;
  }
  return null;
}

function buildWeightedWordTimings(
  text: string,
  totalDurationSec: number
): { word: string; startSec: number; endSec: number }[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  // Allocate speaking time proportional to word length + punctuation pauses
  const weights = words.map((word) => {
    const strippedLen = word.replace(/[^a-zA-Z0-9\u00C0-\u024F]/g, '').length;
    let weight = Math.max(1.5, strippedLen * 0.85 + 1.4);
    if (/[.!?;:]/.test(word)) weight += 2.6;
    else if (/[,]/.test(word)) weight += 1.4;
    return weight;
  });

  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  const safeDuration = Math.max(1, totalDurationSec);
  let cursor = 0;

  return words.map((word, idx) => {
    const span = (weights[idx] / totalWeight) * safeDuration;
    const startSec = Number(cursor.toFixed(3));
    cursor += span;
    const endSec = Number(Math.min(safeDuration, cursor).toFixed(3));
    return { word, startSec, endSec };
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/audio/narrate', async (req: Request, res: Response) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
      const cleanedText = rawText.replace(/\s+/g, ' ').trim();

      if (!cleanedText) {
        res.status(400).json({ error: 'Text content is required for narration.' });
        return;
      }
      if (cleanedText.length > 2200) {
        res.status(400).json({ error: 'Narration text exceeds the 2,200 character limit.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'Server audio narration requires a configured API key in Settings > Secrets.',
        });
        return;
      }

      const rawLang = typeof req.body?.language === 'string' ? req.body.language : 'en-US';
      const language = ALLOWED_LANGUAGES[rawLang] ?? 'en-US';

      const rawVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Kore';
      const voice = ALLOWED_VOICES.has(rawVoice) ? rawVoice : 'Kore';

      const cacheKey = `${language}:${voice}:${cleanedText}`;
      const cached = narrationCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: cleanedText,
            annotations: [
              {
                type: 'speech_metadata',
                style: 'Clear, warm, articulate educator reading a lesson briefing',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language,
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          error: 'No audio stream was returned by the narration service.',
        });
        return;
      }

      const mimeType = audio.mime_type || 'audio/wav';
      const wavBuffer = Buffer.from(audio.data, 'base64');
      const parsedDuration = parseWavDurationSeconds(wavBuffer);
      const wordCount = cleanedText.split(/\s+/).filter(Boolean).length;
      const durationSec = parsedDuration ?? Math.max(2, wordCount / 2.6);
      const wordTimings = buildWeightedWordTimings(cleanedText, durationSec);

      const payload: CachedNarration = {
        audioUrl: `data:${mimeType};base64,${audio.data}`,
        mimeType,
        durationSec: Number(durationSec.toFixed(2)),
        wordTimings,
      };

      if (narrationCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = narrationCache.keys().next().value;
        if (oldestKey) narrationCache.delete(oldestKey);
      }
      narrationCache.set(cacheKey, payload);

      res.json(payload);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to generate lesson narration audio.';
      console.error('TTS narration error:', message);
      res.status(500).json({ error: message });
    }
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
    console.log(`+masterclass server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
