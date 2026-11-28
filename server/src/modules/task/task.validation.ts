import { TaskPriority, TaskStatus } from '@prisma/client';
import { z } from 'zod';
import { objectIdSchema } from '../../utils/validation';

export const createTaskSchema = z.object({
  params: z.object({
    boardId: objectIdSchema('board ID'),
  }),
  body: z.object({
    title: z
      .string({ required_error: 'Task title is required' })
      .trim()
      .min(1, 'Task title cannot be empty')
      .max(200, 'Task title must not exceed 200 characters'),
    description: z
      .string()
      .trim()
      .max(5000, 'Description must not exceed 5000 characters')
      .optional(),
    status: z.nativeEnum(TaskStatus).optional().default(TaskStatus.TODO),
    priority: z.nativeEnum(TaskPriority).optional().default(TaskPriority.MEDIUM),
    position: z.number().int().min(0, 'Position must be a non-negative integer').optional(),
    assigneeId: objectIdSchema('assignee ID').nullable().optional(),
  }),
});

export const updateTaskSchema = z.object({
  params: z.object({
    taskId: objectIdSchema('task ID'),
  }),
  body: z
    .object({
      title: z
        .string()
        .trim()
        .min(1, 'Task title cannot be empty')
        .max(200, 'Task title must not exceed 200 characters')
        .optional(),
      description: z
        .string()
        .trim()
        .max(5000, 'Description must not exceed 5000 characters')
        .nullable()
        .optional(),
      status: z.nativeEnum(TaskStatus).optional(),
      priority: z.nativeEnum(TaskPriority).optional(),
      position: z.number().int().min(0, 'Position must be a non-negative integer').optional(),
      assigneeId: objectIdSchema('assignee ID').nullable().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
});

export const moveTaskSchema = z.object({
  params: z.object({
    taskId: objectIdSchema('task ID'),
  }),
  body: z.object({
    status: z.nativeEnum(TaskStatus),
    position: z.number().int().min(0, 'Position must be a non-negative integer'),
  }),
});

export const taskIdParamSchema = z.object({
  params: z.object({
    taskId: objectIdSchema('task ID'),
  }),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>['body'];
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>['body'];
export type MoveTaskInput = z.infer<typeof moveTaskSchema>['body'];
