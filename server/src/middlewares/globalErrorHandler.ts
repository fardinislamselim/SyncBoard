import { Prisma } from '@prisma/client';
import { ErrorRequestHandler } from 'express';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

interface ValidationIssue {
  path: string;
  message: string;
}

export const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let statusCode = 500;
  let message = 'Internal server error';
  let data: unknown = null;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    if (err.errors !== undefined) {
      data = { errors: err.errors };
    }
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation failed';
    const issues: ValidationIssue[] = err.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    data = { errors: issues };
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002': {
        statusCode = 409;
        const target = Array.isArray(err.meta?.target)
          ? err.meta.target.join(', ')
          : typeof err.meta?.target === 'string'
            ? err.meta.target
            : 'unique field';
        message = `A record with this ${target} already exists`;
        break;
      }
      case 'P2025':
        statusCode = 404;
        message = 'Requested resource was not found';
        break;
      case 'P2003':
        statusCode = 400;
        message = 'Invalid relation reference provided';
        break;
      case 'P2023':
        statusCode = 400;
        message = 'Invalid identifier format';
        break;
      default:
        statusCode = 400;
        message = 'Database request error';
        break;
    }
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = 'Invalid database query payload';
  } else if (err instanceof TokenExpiredError) {
    statusCode = 401;
    message = 'Authentication token has expired';
  } else if (err instanceof JsonWebTokenError) {
    statusCode = 401;
    message = 'Invalid authentication token';
  } else if (err instanceof SyntaxError && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON request body';
  } else if (err instanceof Error) {
    message = env.NODE_ENV === 'production' ? 'Internal server error' : err.message;
  }

  if (statusCode >= 500 || env.NODE_ENV === 'development') {
    console.error(`[Error ${statusCode}]:`, err);
  }

  if (env.NODE_ENV === 'development' && data === null && err instanceof Error && statusCode >= 500) {
    data = { stack: err.stack };
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    data,
  });
};
