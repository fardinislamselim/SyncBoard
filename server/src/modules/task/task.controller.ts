import { Request, Response } from 'express';
import { AppError } from '../../utils/AppError';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import * as taskService from './task.service';
import { CreateTaskInput, MoveTaskInput, UpdateTaskInput } from './task.validation';

export const createTask = catchAsync(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }

  const task = await taskService.createTask(
    req.params.boardId,
    req.user.id,
    req.body as CreateTaskInput,
  );

  sendResponse(res, {
    statusCode: 201,
    message: 'Task created successfully',
    data: task,
  });
});

export const updateTask = catchAsync(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }

  const task = await taskService.updateTask(
    req.params.taskId,
    req.user.id,
    req.body as UpdateTaskInput,
  );

  sendResponse(res, {
    statusCode: 200,
    message: 'Task updated successfully',
    data: task,
  });
});

export const moveTask = catchAsync(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }

  const task = await taskService.updateTask(
    req.params.taskId,
    req.user.id,
    req.body as MoveTaskInput,
  );

  sendResponse(res, {
    statusCode: 200,
    message: 'Task moved successfully',
    data: task,
  });
});

export const deleteTask = catchAsync(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }

  const result = await taskService.deleteTask(req.params.taskId, req.user.id);

  sendResponse(res, {
    statusCode: 200,
    message: 'Task deleted successfully',
    data: result,
  });
});
