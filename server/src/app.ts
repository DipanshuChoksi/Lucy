import 'dotenv/config';
import express from 'express';
import { EnvVar, getEnv } from './constants/env';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import settingsRoutes from './routes/settings.routes';
import youtubeRoutes from './routes/youtube.routes';
import authRoutes from './routes/auth.routes';
import notesRoutes from './routes/notes.routes';
import { doubleCsrfProtection } from './middlewares/csrf.middleware';
import { errorHandler } from './middlewares/error.middleware';
import { apiLimiter, authLimiter, youtubeLimiter } from './middlewares/rate-limit.middleware';
import pinoHttp from 'pino-http';
import { logger } from './lib/logger';


const app = express();

app.use(pinoHttp({ logger }));

app.use(cors({
  origin: getEnv(EnvVar.FRONTEND_URL, 'http://localhost:3000'),
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

// CSRF Protection for state-changing routes
// Mount this before routes that need protection
app.use(doubleCsrfProtection);

app.use(passport.initialize());

// Register API routes
app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/youtube', youtubeLimiter, youtubeRoutes);
app.use('/api/notes', notesRoutes);

// Global error handler (must be registered after all routes)
app.use(errorHandler);

export default app;
