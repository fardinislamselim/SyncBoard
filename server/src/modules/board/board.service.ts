import { BoardRole, TaskStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { AddBoardMemberInput, CreateBoardInput } from './board.validation';

const userSummarySelect = {
  id: true,
  name: true,
  email: true,
} as const;

export interface BoardAccessResult {
  boardId: string;
  ownerId: string;
  role: BoardRole;
}

export const assertBoardAccess = async (
  boardId: string,
  userId: string,
  requiredRole?: BoardRole,
): Promise<BoardAccessResult> => {
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    select: {
      id: true,
      ownerId: true,
      members: {
        where: { userId },
        select: { role: true },
      },
    },
  });

  if (!board) {
    throw new AppError(404, 'Board not found');
  }

  const membership = board.members[0];
  const isOwner = board.ownerId === userId;

  if (!isOwner && !membership) {
    throw new AppError(403, 'You do not have permission to access this board');
  }

  const effectiveRole: BoardRole = isOwner ? BoardRole.OWNER : membership.role;

  if (requiredRole === BoardRole.OWNER && effectiveRole !== BoardRole.OWNER) {
    throw new AppError(403, 'Only board owners can perform this action');
  }

  return {
    boardId: board.id,
    ownerId: board.ownerId,
    role: effectiveRole,
  };
};

export const isBoardMember = async (boardId: string, userId: string): Promise<boolean> => {
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    select: {
      ownerId: true,
      members: {
        where: { userId },
        select: { id: true },
      },
    },
  });

  if (!board) {
    return false;
  }

  return board.ownerId === userId || board.members.length > 0;
};

export const createBoard = async (userId: string, input: CreateBoardInput) => {
  return prisma.$transaction(async (tx) => {
    const board = await tx.board.create({
      data: {
        title: input.title,
        description: input.description,
        ownerId: userId,
        members: {
          create: {
            userId,
            role: BoardRole.OWNER,
          },
        },
      },
      include: {
        owner: { select: userSummarySelect },
        members: {
          include: {
            user: { select: userSummarySelect },
          },
        },
        _count: {
          select: { tasks: true },
        },
      },
    });

    return board;
  });
};

export const getUserBoards = async (userId: string) => {
  return prisma.board.findMany({
    where: {
      OR: [
        { ownerId: userId },
        { members: { some: { userId } } },
      ],
    },
    orderBy: { updatedAt: 'desc' },
    include: {
      owner: { select: userSummarySelect },
      members: {
        orderBy: { createdAt: 'asc' },
        include: {
          user: { select: userSummarySelect },
        },
      },
      _count: {
        select: { tasks: true },
      },
    },
  });
};

export const getBoardById = async (boardId: string, userId: string) => {
  await assertBoardAccess(boardId, userId);

  const board = await prisma.board.findUnique({
    where: { id: boardId },
    include: {
      owner: { select: userSummarySelect },
      members: {
        orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
        include: {
          user: { select: userSummarySelect },
        },
      },
      tasks: {
        orderBy: [{ status: 'asc' }, { position: 'asc' }, { createdAt: 'asc' }],
        include: {
          assignee: { select: userSummarySelect },
        },
      },
    },
  });

  if (!board) {
    throw new AppError(404, 'Board not found');
  }

  const columns: Record<TaskStatus, typeof board.tasks> = {
    [TaskStatus.TODO]: [],
    [TaskStatus.IN_PROGRESS]: [],
    [TaskStatus.DONE]: [],
  };

  for (const task of board.tasks) {
    columns[task.status].push(task);
  }

  return {
    ...board,
    columns,
  };
};

export const addBoardMember = async (
  boardId: string,
  requesterId: string,
  input: AddBoardMemberInput,
) => {
  await assertBoardAccess(boardId, requesterId, BoardRole.OWNER);

  const targetUser = await prisma.user.findUnique({
    where: { email: input.email },
    select: userSummarySelect,
  });

  if (!targetUser) {
    throw new AppError(404, 'No user found with that email address');
  }

  const existingMembership = await prisma.boardMember.findUnique({
    where: {
      boardId_userId: {
        boardId,
        userId: targetUser.id,
      },
    },
  });

  if (existingMembership) {
    throw new AppError(409, 'User is already a member of this board');
  }

  return prisma.boardMember.create({
    data: {
      boardId,
      userId: targetUser.id,
      role: input.role,
    },
    include: {
      user: { select: userSummarySelect },
    },
  });
};
