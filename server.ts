import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  BLOG_POST_JSON_SCHEMA,
  buildBlogGenerationPrompt,
  parseGeneratedBlogPost,
  type BlogGenerationPayload,
  type BlogTonePreset,
} from './src/utils/blogPromptBuilder.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_TONES = new Set<BlogTonePreset>(['investment', 'enduser', 'policy']);

function extractErrorStatus(err: unknown): number {
  if (!err || typeof err !== 'object') return 500;
  const record = err as Record<string, unknown>;
  if (typeof record.status === 'number') return record.status;
  if (typeof record.code === 'number') return record.code;
  const message = typeof record.message === 'string' ? record.message : '';
  if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
    return 403;
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return 429;
  }
  return 502;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/blog/generate', async (req, res) => {
    try {
      const body = req.body as Partial<BlogGenerationPayload> | undefined;

      if (!body || !body.cardData || typeof body.cardData.title !== 'string') {
        res.status(400).json({
          error: '유효한 블로그 캡처 카드 데이터가 전달되지 않았습니다.',
        });
        return;
      }

      const tone: BlogTonePreset =
        body.tone && VALID_TONES.has(body.tone) ? body.tone : 'investment';

      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        res.status(500).json({
          error:
            'Gemini API 키(GEMINI_API_KEY)가 설정되지 않았습니다. AI Studio 우측 상단 Settings > Secrets 패널에서 API 키를 설정해 주세요.',
        });
        return;
      }

      const payload: BlogGenerationPayload = {
        cardData: body.cardData,
        regionId: body.regionId ?? 'all',
        hubId: body.hubId ?? null,
        customTopic: typeof body.customTopic === 'string' ? body.customTopic.slice(0, 200) : '',
        tone,
        watermarkText:
          typeof body.watermarkText === 'string'
            ? body.watermarkText.slice(0, 64)
            : '서울 도시계획 3-Layer 투자 리포트',
        visibleSections: body.visibleSections ?? {
          showHeader: true,
          showThreeLayerMatrix: true,
          showPointsAndRisks: true,
          showScoreBars: true,
          showWatermarkFooter: true,
        },
        livingZoneDigest:
          typeof body.livingZoneDigest === 'string'
            ? body.livingZoneDigest.slice(0, 3000)
            : undefined,
      };

      const { systemInstruction, userPrompt } = buildBlogGenerationPrompt(payload);

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' },
        },
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: userPrompt,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: BLOG_POST_JSON_SCHEMA,
        },
      });

      const outputText = interaction.output_text ?? '';
      const post = parseGeneratedBlogPost(outputText);

      res.json({ post });
    } catch (err) {
      console.error('[api/blog/generate] error:', err);
      const status = extractErrorStatus(err);

      if (status === 401 || status === 403) {
        res.status(403).json({
          error:
            'Gemini API 키가 유효하지 않거나 권한이 없습니다. Settings > Secrets 패널에서 GEMINI_API_KEY를 확인해 주세요.',
        });
        return;
      }

      if (status === 429) {
        res.status(429).json({
          error:
            '현재 Gemini API 요청 한도(Quota)를 초과했습니다. 잠시 후 다시 시도해 주세요.',
        });
        return;
      }

      const message =
        err instanceof Error && err.message
          ? `블로그 원고 생성 중 오류가 발생했습니다: ${err.message}`
          : '블로그 원고 생성 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';

      res.status(status >= 400 && status < 600 ? status : 502).json({
        error: message,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
