import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { createServer } from 'http';
import { Ollama } from 'ollama';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { searchSketchfab, downloadAndExtractModel } from './sketchfab_service.js';
import { getKnowledgePrompt } from './expert_knowledge.js';
import { masterGenerate } from './master_blueprints.js';
import { parametricGenerate } from './parametric_blueprints.js';

dotenv.config();

const log = (msg) => {
    const timestamp = new Date().toISOString();
    fs.appendFileSync('server.log', `[${timestamp}] ${msg}\n`);
    console.log(msg);
};

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
const ollama = new Ollama({ host: OLLAMA_HOST });

ollama.list().then(res => {
    const models = res.models || [];
    log(`Ollama check - Found ${models.length} models: ${models.map(m => m.name).join(', ')}`);
}).catch(err => {
    log(`Startup Ollama check failed: ${err.message}`);
});

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST'] }
});
const port = process.env.PORT || 3001;

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type']
}));
app.use(express.json({ limit: '50mb' }));

// Serve downloaded models as static files
const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
app.use('/public', express.static(publicDir));

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString(), port });
});

app.get('/api/models', async (req, res) => {
    try {
        const response = await ollama.list();
        res.json({ models: response.models || [] });
    } catch (error) {
        res.json({ models: [] });
    }
});

// === Sketchfab Search (returns multiple results) ===
app.get('/api/sketchfab/search', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.json({ models: [] });
        log(`Sketchfab search: "${q}"`);
        const results = await searchSketchfab(q);
        // results is now an array of { name, uid, thumbnailUrl }
        const models = Array.isArray(results) ? results : (results ? [results] : []);
        res.json({ models });
    } catch (e) {
        log(`Sketchfab search error: ${e.message}`);
        res.json({ models: [] });
    }
});

// === Sketchfab Download & Serve locally ===
app.get('/api/sketchfab/download/:uid', async (req, res) => {
    try {
        const { uid } = req.params;
        log(`Downloading Sketchfab model: ${uid}`);
        
        const localPath = await downloadAndExtractModel(uid);
        
        // Convert absolute path to relative URL for serving
        const relativePath = path.relative(publicDir, localPath).replace(/\\/g, '/');
        const localUrl = `http://127.0.0.1:${port}/public/${relativePath}`;
        
        log(`Model ready at: ${localUrl}`);
        res.json({ success: true, url: localUrl, name: uid });
    } catch (e) {
        log(`Download error: ${e.message}`);
        res.status(500).json({ success: false, error: e.message });
    }
});

// === AI Generation ===
app.post('/api/generate', async (req, res) => {
  const { prompt, model = 'gemma:2b', image } = req.body;
  
  log(`Request: Processing high-fidelity search for "${prompt}" ${image ? 'with image' : ''}`);

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const parametricBase = parametricGenerate(prompt);
  const masterBase = masterGenerate(prompt) || [];
  let statusMsg = masterBase.length > 0 ? "Architect-Grade Blueprint Loaded." : "Basic geometry generated.";
  
  res.json({ 
      primitives: masterBase.length > 0 ? masterBase : [{ id: 'temp-1', type: 'box', position: [0, 0, 0], scale: [2, 0.5, 5], color: '#334155' }],
      status: statusMsg
  });

  // Background: log Sketchfab availability
  try {
      searchSketchfab(prompt).then(results => {
          const models = Array.isArray(results) ? results : [];
          if (models.length > 0) {
              log(`Background: Found ${models.length} Sketchfab models for "${prompt}"`);
          }
      });
  } catch (err) {
      log(`Background task error: ${err.message}`);
  }
});

io.on('connection', (socket) => {
    log(`Client connected: ${socket.id}`);
    socket.on('update-primitives', (primitives) => {
        socket.broadcast.emit('primitives-updated', primitives);
    });
    socket.on('disconnect', () => log(`Client disconnected: ${socket.id}`));
});

httpServer.listen(port, '0.0.0.0', () => {
  log(`Scraper Server listening on port ${port}`);
});

setInterval(() => {}, 30000);
