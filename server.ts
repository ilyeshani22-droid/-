import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { analyzeHealthData } from './services/gemini';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse JSON request body
  app.use(express.json());

  // API endpoints FIRST
  app.post('/api/analyze-health', async (req, res) => {
    try {
      const { childName, age, growthData, symptoms, location, language } = req.body;
      
      if (!childName) {
        return res.status(400).json({ error: 'Missing required field: childName' });
      }

      const analysis = await analyzeHealthData(
        childName,
        age || '',
        growthData || [],
        symptoms || [],
        location || '',
        language || 'ar'
      );

      res.json({ analysis });
    } catch (error) {
      console.error('Error in analyze-health API:', error);
      res.status(500).json({ error: 'Failed to analyze health data with Gemini' });
    }
  });

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
