import express from 'express';
import dotenv from 'dotenv';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';

import { connectToDatabase } from './config/db.js';

// Route imports
import authRouter from './routes/auth.routes.js';
import chatRouter from './routes/chat.routes.js';
import conversationRouter from './routes/conversation.routes.js';

dotenv.config();

const app = express();

// Security & parsing middleware
app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// CORS - flexible origin matching to handle with/without trailing slash
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5173/',
  process.env.CLIENT_URL || 'http://localhost:5173',
  (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, ''),
];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Logging
app.use(morgan('dev'));

// Health check (does not require a DB connection)
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Ensure a (cached) DB connection before handling data routes. In serverless
// there is no long-lived bootstrap, so we connect lazily per invocation.
app.use(async (_req, res, next) => {
  try {
    await connectToDatabase();
    next();
  } catch (error) {
    next(error);
  }
});

// Mount routes
app.use('/api/auth', authRouter);
app.use('/api/chat', chatRouter);
app.use('/api/conversation', conversationRouter);

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal Server Error' });
});

export default app;
