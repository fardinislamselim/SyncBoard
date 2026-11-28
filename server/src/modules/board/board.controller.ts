import { Request, Response } from 'express';
import { AppError } from '../../utils/AppError';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import * as boardService from './board.service';
import { AddBoardMemberInput, CreateBoardInput } from './board.validation';

export const createBoard = catchAsync(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }

  const board = await boardService.createBoard(req.user.id, req.body as CreateBoardInput);

  sendResponse(res, {
    statusCode: 201,
    message: 'Board created successfully',
    data: board,
  });
});

export const getUserBoards = catchAsync(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }

  const boards = await boardService.getUserBoards(req.user.id);

  sendResponse(res, {
    statusCode: 200,
    message: 'Boards fetched successfully',
    data: boards,
  });
});

export const getBoardById = catchAsync(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }

  const board = await boardService.getBoardById(req.params.boardId, req.user.id);

  sendResponse(res, {
    statusCode: 200,
    message: 'Board fetched successfully',
    data: board,
  });
});

export const addBoardMember = catchAsync(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }

  const member = await boardService.addBoardMember(
    req.params.boardId,
    req.user.id,
    req.body as AddBoardMemberInput,
  );

  sendResponse(res, {
    statusCode: 201,
    message: 'Member added to board successfully',
    data: member,
  });
});
