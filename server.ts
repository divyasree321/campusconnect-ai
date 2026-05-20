import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini Setup
  const genAI = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  const generateWithRetry = async <T,>(fn: () => Promise<T>, totalAttempts = 3, initialDelay = 1000): Promise<T> => {
    let lastError: unknown;
    for (let i = 0; i < totalAttempts; i++) {
      try {
        // Create an AbortController for a 15s timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          console.log(`Request timeout reached after 15s (Attempt ${i + 1})`);
          controller.abort();
        }, 15000);

        try {
          const timeoutPromise = new Promise<never>((_, reject) => {
            setTimeout(() => reject(new Error('Network timeout: Gemini API took too long to respond')), 15000);
          });

          const result = await Promise.race([fn(), timeoutPromise]);
          clearTimeout(timeoutId);
          return result;
        } finally {
          clearTimeout(timeoutId);
        }
      } catch (error: unknown) {
        lastError = error;
        const err = error as { message?: string, status?: number };
        console.log(`Gemini API Error (Attempt ${i + 1}/${totalAttempts}):`, err.message || err);
        
        // Check for 500 (Internal), 503 (Service Unavailable) or 429 (Too Many Requests)
        const isRetryable = err.message?.includes('500') ||
                           err.message?.includes('503') || 
                           err.message?.includes('429') ||
                           err.status === 500 ||
                           err.status === 503 || 
                           err.status === 429 ||
                           err.message?.includes('high demand') ||
                           err.message?.includes('Internal error');
        
        if (isRetryable && i < totalAttempts - 1) {
          const delay = initialDelay * Math.pow(2, i);
          console.log(`Gemini API busy, retrying in ${delay}ms... (Attempt ${i + 1}/${totalAttempts})`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        throw error;
      }
    }
    throw lastError;
  };

  // API Routes
  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const { prompt, history } = req.body;
      if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

      console.log('Gemini API request started:', { prompt });

      const modelName = 'gemini-flash-latest';
      const systemInstruction = `You are CampusConnect AI, a personalized smart campus assistant. 
      Help students with:
      - Career guidance (resumes, interviews, job search)
      - Hackathons (finding them, preparing, team forming)
      - Study planning (scheduling, focus tips)
      - Notes summarization (ask them to provide text or context)
      - Coding help (debugging, explaining concepts)
      - Event recommendations (based on campus life)
      - Timetable assistance
      
      Your tone is helpful, encouraging, and tech-savvy. Use formatting like bold, lists, and markdown for clarity.
      If you don't know campus-specific details, give general best advice and suggest checking the CampusConnect portals.`;
      
      const CONTENTS = history ? [...history, { parts: [{ text: prompt }], role: 'user' }] : [{ parts: [{ text: prompt }], role: 'user' }];

      // Set headers for streaming
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const result = await generateWithRetry(() => genAI.models.generateContentStream({
        model: modelName,
        contents: CONTENTS,
        config: { systemInstruction }
      }));

      for await (const chunk of result) {
        const text = chunk.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      res.write('data: [DONE]\n\n');
      res.end();
      console.log('Gemini API response completed');
    } catch (error) {
      console.error('Gemini API Error:', error);
      const err = error as { message?: string, status?: number };
      const isBusy = err.message?.includes('503') || err.message?.includes('high demand') || err.status === 503;
      const isInternal = err.message?.includes('500') || err.message?.includes('Internal error') || err.status === 500;
      
      let errorMessage = 'Failed to generate content';
      if (isBusy) errorMessage = 'AI service is currently busy due to high demand. Please try again in a moment.';
      else if (isInternal) errorMessage = 'AI service is temporarily unavailable. Please try again.';
      else if (err.message) errorMessage = err.message;

      // If we already started streaming, we can't change the status code
      if (!res.headersSent) {
        res.status(isBusy ? 503 : (isInternal ? 500 : 500)).json({ error: errorMessage });
      } else {
        res.write(`data: ${JSON.stringify({ error: errorMessage })}\n\n`);
        res.end();
      }
    }
  });

  app.post('/api/gemini/generate', async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

      const response = await generateWithRetry(() => genAI.models.generateContent({
        model: 'gemini-flash-latest',
        contents: [{ parts: [{ text: prompt }], role: 'user' }],
      }));

      res.json({ text: response.text });
    } catch (error) {
      console.error('Gemini API Error:', error);
      const isBusy = error instanceof Error && (error.message.includes('503') || error.message.includes('high demand'));
      res.status(isBusy ? 503 : 500).json({ 
        error: isBusy 
          ? 'AI service is currently busy due to high demand. Please try again in a moment.' 
          : (error instanceof Error ? error.message : 'Failed to generate content') 
      });
    }
  });

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production: serve built files
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
