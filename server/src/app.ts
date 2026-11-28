import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { globalErrorHandler } from './middlewares/globalErrorHandler';
import { authRoutes } from './modules/auth/auth.route';
import { boardRoutes } from './modules/board/board.route';
import { taskRoutes } from './modules/task/task.route';
import { AppError } from './utils/AppError';
import { sendResponse } from './utils/sendResponse';

const app: Application = express();

const allowedOrigins =
  env.CORS_ORIGIN === '*'
    ? '*'
    : env.CORS_ORIGIN.split(',')
        .map((origin) => origin.trim())
        .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: allowedOrigins !== '*',
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/v1/health', (_req: Request, res: Response) => {
  sendResponse(res, {
    statusCode: 200,
    message: 'SyncBoard API is healthy',
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
    },
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/boards', boardRoutes);
app.use('/api/v1/tasks', taskRoutes);

app.use((req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
});

app.use(globalErrorHandler);

export default app;
