import { Request, Response } from 'express';
import { AppError } from '../../utils/AppError';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import * as authService from './auth.service';
import { LoginInput, RegisterInput } from './auth.validation';

export const register = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const result = await authService.registerUser(req.body as RegisterInput);

  sendResponse(res, {
    statusCode: 201,
    message: 'User registered successfully',
    data: result,
  });
});

export const login = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const result = await authService.loginUser(req.body as LoginInput);

  sendResponse(res, {
    statusCode: 200,
    message: 'Login successful',
    data: result,
  });
});

export const getMe = catchAsync(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }

  const user = await authService.getCurrentUser(req.user.id);

  sendResponse(res, {
    statusCode: 200,
    message: 'Current user fetched successfully',
    data: user,
  });
});
