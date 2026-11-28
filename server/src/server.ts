import http from 'http';
import app from './app';
import { env } from './config/env';
import { disconnectPrisma, prisma } from './config/prisma';

const httpServer = http.createServer(app);

// NOTE: Attach Socket.IO to `httpServer` here when adding real-time collaboration later.

const startServer = async (): Promise<void> => {
  try {
    await prisma.$connect();
    console.log('Connected to MongoDB database');

    httpServer.listen(env.PORT, () => {
      console.log(`SyncBoard API listening on port ${env.PORT} (${env.NODE_ENV})`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    await disconnectPrisma();
    process.exit(1);
  }
};

const gracefulShutdown = async (signal: string): Promise<void> => {
  console.log(`${signal} received. Shutting down gracefully...`);

  httpServer.close(async () => {
    await disconnectPrisma();
    console.log('HTTP server and database connections closed.');
    process.exit(0);
  });
};

process.on('SIGINT', () => {
  void gracefulShutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void gracefulShutdown('SIGTERM');
});

void startServer();
