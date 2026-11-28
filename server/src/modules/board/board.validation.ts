import { BoardRole } from '@prisma/client';
import { z } from 'zod';
import { objectIdSchema } from '../../utils/validation';

export const createBoardSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: 'Board title is required' })
      .trim()
      .min(1, 'Board title cannot be empty')
      .max(120, 'Board title must not exceed 120 characters'),
    description: z
      .string()
      .trim()
      .max(1000, 'Description must not exceed 1000 characters')
      .optional(),
  }),
});

export const boardIdParamSchema = z.object({
  params: z.object({
    boardId: objectIdSchema('board ID'),
  }),
});

export const addBoardMemberSchema = z.object({
  params: z.object({
    boardId: objectIdSchema('board ID'),
  }),
  body: z.object({
    email: z
      .string({ required_error: 'Member email is required' })
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address'),
    role: z.nativeEnum(BoardRole).optional().default(BoardRole.MEMBER),
  }),
});

export type CreateBoardInput = z.infer<typeof createBoardSchema>['body'];
export type AddBoardMemberInput = z.infer<typeof addBoardMemberSchema>['body'];
