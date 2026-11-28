import { Response } from 'express';

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

interface SendResponseOptions<T> {
  statusCode: number;
  success?: boolean;
  message: string;
  data: T;
}

export const sendResponse = <T>(res: Response, options: SendResponseOptions<T>): Response => {
  const { statusCode, message, data } = options;
  const success = options.success ?? statusCode < 400;

  const payload: ApiResponse<T> = {
    success,
    statusCode,
    message,
    data,
  };

  return res.status(statusCode).json(payload);
};
