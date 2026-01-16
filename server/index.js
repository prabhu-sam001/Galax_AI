import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { initializeDatabase } from './database/init.js';
import authRoutes from './routes/auth.js';
import planetRoutes from './routes/planets.js';
import missionRoutes from './routes/missions.js';
import playerRoutes from './routes/players.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
await initializeDatabase();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/planets', planetRoutes);
app.use('/api/missions', missionRoutes);
app.use('/api/players', playerRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'GalaxAI Explorer API is running', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 GalaxAI Explorer API running on port ${PORT}`);
});