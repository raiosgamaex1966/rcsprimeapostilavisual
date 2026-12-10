import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'rcsprimeapostilavisual-api' });
});

app.get('/api/config/status', (_req, res) => {
  res.json({
    serverGeminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    serverOpenaiConfigured: Boolean(process.env.OPENAI_API_KEY),
    supabaseConfigured: Boolean(
      (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL) &&
        process.env.SUPABASE_SERVICE_ROLE_KEY
    ),
  });
});

app.post('/api/ai/plan', async (req, res) => {
  try {
    const { provider, apiKey: clientApiKey, model, prompt } = req.body as {
      provider: 'gemini' | 'openai';
      apiKey?: string;
      model?: string;
      prompt: string;
    };

    const apiKey =
      provider === 'gemini'
        ? process.env.GEMINI_API_KEY || clientApiKey
        : process.env.OPENAI_API_KEY || clientApiKey;

    if (!apiKey) {
      return res.status(400).json({ error: 'Chave de API não informada.' });
    }

    if (provider === 'gemini') {
      const geminiModel = model || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        geminiModel
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7 },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        return res.status(response.status).json({
          error: data?.error?.message || 'Erro na API do Gemini',
        });
      }

      const text =
        data?.candidates?.[0]?.content?.parts
          ?.map((p: { text?: string }) => p.text || '')
          .join('\n') || '';
      return res.json({ text });
    }

    if (provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        return res.status(response.status).json({
          error: data?.error?.message || 'Erro na API da OpenAI',
        });
      }

      const text = data?.choices?.[0]?.message?.content || '';
      return res.json({ text });
    }

    return res.status(400).json({ error: 'Provedor inválido.' });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Erro interno no planejamento.',
    });
  }
});

app.post('/api/ai/generate-image', async (req, res) => {
  try {
    const { provider, apiKey: clientApiKey, prompt } = req.body as {
      provider: 'gemini' | 'openai';
      apiKey?: string;
      prompt: string;
    };

    const apiKey =
      provider === 'gemini'
        ? process.env.GEMINI_API_KEY || clientApiKey
        : process.env.OPENAI_API_KEY || clientApiKey;

    if (!apiKey) {
      return res.status(400).json({ error: 'Chave de API não informada.' });
    }

    if (provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp-image-generation:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseModalities: ['TEXT', 'IMAGE'],
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        return res.status(response.status).json({
          error: data?.error?.message || 'Erro ao gerar imagem no Gemini',
        });
      }

      const parts = data?.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find(
        (p: { inlineData?: { data: string; mimeType: string } }) => p.inlineData?.data
      );
      if (!imgPart?.inlineData?.data) {
        return res.status(422).json({ error: 'O modelo Gemini não retornou imagem.' });
      }

      const mime = imgPart.inlineData.mimeType || 'image/png';
      return res.json({
        imageDataUrl: `data:${mime};base64,${imgPart.inlineData.data}`,
      });
    }

    if (provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'dall-e-3',
          prompt: prompt.slice(0, 3800),
          n: 1,
          size: '1024x1792',
          response_format: 'b64_json',
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        return res.status(response.status).json({
          error: data?.error?.message || 'Erro ao gerar imagem na OpenAI',
        });
      }

      const b64 = data?.data?.[0]?.b64_json;
      if (!b64) {
        return res.status(422).json({ error: 'A OpenAI não retornou imagem.' });
      }

      return res.json({
        imageDataUrl: `data:image/png;base64,${b64}`,
      });
    }

    return res.status(400).json({ error: 'Provedor inválido.' });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Erro interno ao gerar imagem.',
    });
  }
});

export default app;
