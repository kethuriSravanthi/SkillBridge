import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import discoveryRoutes from './routes/discoveryRoutes.js';
import exchangeRoutes from './routes/exchangeRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';

// app.js configures Express; server.js actually starts it.
const app = express();

// Middleware runs in order for every request before the route handlers.
app.use(cors({ origin: env.clientUrl }));
app.use(express.json()); // Converts incoming JSON text into req.body

// Feature routes are mounted under /api
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/discovery', discoveryRoutes);
app.use('/api/exchanges', exchangeRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/messages', messageRoutes);

// In production the same Express process serves the built React app (client/dist),
// so a single deployment URL handles both the UI and /api with no CORS setup.
// Client-side routes like /explore or /messages need the index.html fallback.
if (env.nodeEnv === 'production') {
  // app.js lives in server/src/, so two levels up is the project root.
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const clientDist = path.resolve(currentDir, '../../client/dist');
  app.use(express.static(clientDist));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(clientDist, 'index.html'));
    }
    return next();
  });
}

// These must be registered after all routes so they can catch unmatched requests/errors.
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
