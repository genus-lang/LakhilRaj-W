import 'dotenv/config';
import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import { errorHandler } from './middleware/error.middleware';
import { notFoundHandler } from './middleware/not-found.middleware';
import { logger } from './utils/logger';
import routes from './routes';
import './config/passport.config';

const app: Application = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(passport.initialize());
app.use(
  morgan('combined', { stream: { write: (message: string) => logger.info(message.trim()) } })
);

// Health check
app.get('/', (_req, res) => {
  res.status(200).json({ message: 'Lakhilraj Welfare Foundation API is running', timestamp: new Date().toISOString() });
});

import { prisma } from './lib/prisma';

app.get('/health', async (_req, res) => {
  try {
    // Ping the DB to prevent Serverless DB (Neon) from sleeping
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });  
  } catch (error) {
    logger.error('Database health check failed:', error);
    res.status(500).json({ status: 'error', database: 'disconnected', timestamp: new Date().toISOString() });
  }
});

// API Routes
app.use('/api/v1', routes);

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
const server = app.listen(Number(PORT), '0.0.0.0', () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV}`);
});

// Graceful shutdown
const gracefulShutdown = () => {
  logger.info('Received shutdown signal, shutting down gracefully...');
  server.close(async () => {
    logger.info('Closed out remaining connections.');
    // Close database connection
    const { prisma } = await import('./lib/prisma');
    await prisma.$disconnect();
    // Close redis connection
    const { default: redisClient } = await import('./lib/redis');
    redisClient.quit();
    process.exit(0);
  });

  // Force close after 10s
  setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

export default app;
