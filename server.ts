import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Audio transcription and TTS require v1beta on @google/genai.
const audioAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// In-memory cache of synthesized WAV buffers keyed by scene id + text hash
const ttsCache = new Map<string, string>();
const inFlight = new Map<string, Promise<string>>();

async function synthesizeNarration(text: string, style: string): Promise<string> {
  if (!audioAi) {
    throw new Error('Narration service key is not configured on the server.');
  }

  const interaction = await audioAi.interactions.create({
    model: 'gemini-3.8-flash-lite-tts',
    input: [
      {
        type: 'text',
        text,
        annotations: [
          {
            type: 'speech_metadata',
            style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: 'en-US',
          voice: 'Kore',
        },
      ],
    },
    store: false,
  });

  const audio = interaction.output_audio;
  if (!audio?.data) {
    throw new Error('No audio data returned from narration synthesis.');
  }
  return audio.data;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, ttsConfigured: Boolean(audioAi) });
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    try {
      const body = req.body as { sceneId?: unknown; text?: unknown; style?: unknown };
      const sceneId = typeof body.sceneId === 'string' ? body.sceneId.slice(0, 32) : '';
      const text = typeof body.text === 'string' ? body.text.trim() : '';
      const style =
        typeof body.style === 'string' && body.style.trim().length > 0
          ? body.style.trim().slice(0, 200)
          : 'Warm, confident, compassionate female documentary narrator speaking clearly to an international Hult Prize judging panel, natural pacing with subtle emotional pauses';

      if (!text || text.length > 1800) {
        res.status(400).json({ error: 'Valid narration text is required (max 1800 characters).' });
        return;
      }

      if (!audioAi) {
        res.status(503).json({
          error: 'Voice narration API is unavailable; falling back to local browser speech.',
          code: 'TTS_UNAVAILABLE',
        });
        return;
      }

      const cacheKey = `${sceneId}::${text}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
        return;
      }

      let pending = inFlight.get(cacheKey);
      if (!pending) {
        pending = synthesizeNarration(text, style).finally(() => {
          inFlight.delete(cacheKey);
        });
        inFlight.set(cacheKey, pending);
      }

      const audioBase64 = await pending;
      // Keep cache bounded
      if (ttsCache.size >= 24) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, audioBase64);

      res.json({ audioBase64, mimeType: 'audio/wav', cached: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate narration audio.';
      console.error('[TTS error]', message);
      res.status(500).json({
        error: message,
        code: 'TTS_ERROR',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OptiSight AI server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
