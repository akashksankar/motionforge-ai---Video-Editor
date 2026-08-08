import { GoogleGenAI, Type } from '@google/genai';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

// Middleware for large payload parsing (base64 images / project state)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || 'MOCK_KEY',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'MotionForge AI Engine' });
});

/**
 * AI Photo Analysis Endpoint
 */
app.post('/api/ai/analyze-photos', async (req, res) => {
  try {
    const { photos } = req.body;
    if (!photos || !Array.isArray(photos)) {
      return res.status(400).json({ error: 'Missing photos array' });
    }

    if (!process.env.GEMINI_API_KEY) {
      // Deterministic fallback if API key is not present
      return res.json({
        recommendedStyle: 'cinematic',
        suggestedPacing: 'medium',
        photoInsights: photos.map((p, idx) => ({
          photoId: p.id,
          mood: idx % 2 === 0 ? 'Lively' : 'Serene',
          motionAdvice: p.orientation === 'portrait' ? 'Push-in focus zoom' : 'Cinematic horizontal pan',
        })),
      });
    }

    const prompt = `Analyze these uploaded photos for an automatic video motion edit.
    Photos metadata: ${JSON.stringify(
      photos.map((p) => ({
        id: p.id,
        name: p.name,
        orientation: p.orientation,
        width: p.width,
        height: p.height,
        faceCount: p.faceCount,
        subjectPosition: p.subjectPosition,
      }))
    )}.
    Recommend optimal editing style (cinematic, romantic, beat_edit, fashion, travel, reels) and pacing.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedStyle: { type: Type.STRING },
            suggestedPacing: { type: Type.STRING },
            photoInsights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  photoId: { type: Type.STRING },
                  mood: { type: Type.STRING },
                  motionAdvice: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (err) {
    console.error('Analyze photos AI error:', err);
    res.status(500).json({ error: 'AI analysis failed', details: String(err) });
  }
});

/**
 * AI Natural Language Timeline Modification Endpoint
 */
app.post('/api/ai/edit-timeline', async (req, res) => {
  try {
    const { currentTimeline, prompt: userPrompt } = req.body;
    if (!currentTimeline || !userPrompt) {
      return res.status(400).json({ error: 'Missing timeline or prompt' });
    }

    if (!process.env.GEMINI_API_KEY) {
      // Fallback timeline modification logic
      const updatedTimeline = { ...currentTimeline };
      const lower = userPrompt.toLowerCase();

      if (lower.includes('fast') || lower.includes('speed') || lower.includes('quick')) {
        updatedTimeline.cutFrequency = 8;
        updatedTimeline.clips = updatedTimeline.clips.map((c: any) => ({
          ...c,
          duration: Math.max(0.7, c.duration * 0.7),
          transition: { ...c.transition, type: 'flash', duration: 0.15 },
        }));
      } else if (lower.includes('cinematic') || lower.includes('slow')) {
        updatedTimeline.style = 'cinematic';
        updatedTimeline.cutFrequency = 3;
        updatedTimeline.clips = updatedTimeline.clips.map((c: any) => ({
          ...c,
          colorTreatment: 'cinematic',
          overlayEffect: 'vignette',
          duration: Math.min(4.0, c.duration * 1.3),
        }));
      } else if (lower.includes('warm') || lower.includes('romantic')) {
        updatedTimeline.style = 'romantic';
        updatedTimeline.clips = updatedTimeline.clips.map((c: any) => ({
          ...c,
          colorTreatment: 'warm',
          overlayEffect: 'light_leak',
          transition: { ...c.transition, type: 'crossfade' },
        }));
      }

      return res.json({
        timeline: updatedTimeline,
        summary: `Applied requested changes: "${userPrompt}"`,
      });
    }

    const systemInstruction = `You are MotionForge AI timeline editing assistant.
    The user gives a natural language editing command to adjust a video timeline.
    Modify the provided timeline JSON according to user instructions.
    Return the modified timeline and a brief explanation summary.`;

    const requestBody = `Current Timeline: ${JSON.stringify(currentTimeline)}
    User Command: "${userPrompt}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: requestBody,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            timeline: {
              type: Type.OBJECT,
              properties: {
                width: { type: Type.INTEGER },
                height: { type: Type.INTEGER },
                aspectRatio: { type: Type.STRING },
                fps: { type: Type.INTEGER },
                duration: { type: Type.NUMBER },
                style: { type: Type.STRING },
                beatSync: { type: Type.BOOLEAN },
                motionIntensity: { type: Type.INTEGER },
                transitionIntensity: { type: Type.INTEGER },
                cutFrequency: { type: Type.INTEGER },
                clips: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      photoId: { type: Type.STRING },
                      photoUrl: { type: Type.STRING },
                      photoName: { type: Type.STRING },
                      start: { type: Type.NUMBER },
                      duration: { type: Type.NUMBER },
                      colorTreatment: { type: Type.STRING },
                      overlayEffect: { type: Type.STRING },
                      shakeIntensity: { type: Type.NUMBER },
                      motion: {
                        type: Type.OBJECT,
                        properties: {
                          type: { type: Type.STRING },
                          fromScale: { type: Type.NUMBER },
                          toScale: { type: Type.NUMBER },
                          startX: { type: Type.NUMBER },
                          startY: { type: Type.NUMBER },
                          endX: { type: Type.NUMBER },
                          endY: { type: Type.NUMBER },
                          easing: { type: Type.STRING },
                        },
                      },
                      transition: {
                        type: Type.OBJECT,
                        properties: {
                          type: { type: Type.STRING },
                          duration: { type: Type.NUMBER },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    const result = JSON.parse(response.text || '{}');
    res.json(result);
  } catch (err) {
    console.error('AI Edit Timeline error:', err);
    res.status(500).json({ error: 'AI edit failed', details: String(err) });
  }
});

// Vite Middleware for Dev vs Production Static Serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MotionForge AI Server listening at http://0.0.0.0:${PORT}`);
  });
}

startServer();
