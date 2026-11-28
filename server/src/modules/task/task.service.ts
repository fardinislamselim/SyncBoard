import { TaskStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { assertBoardAccess, isBoardMember } from '../board/board.service';
import { CreateTaskInput, UpdateTaskInput } from './task.validation';

const taskInclude = {
  assignee: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
} as const;

const validateAssigneeMembership = async (
  boardId: string,
  assigneeId: string | null | undefined,
): Promise<void> => {
  if (!assigneeId) {
    return;
  }

  const member = await isBoardMember(boardId, assigneeId);
  if (!member) {
    throw new AppError(400, 'Assignee must be a member of the board');
  }
};

export const createTask = async (
  boardId: string,
  requesterId: string,
  input: CreateTaskInput,
) => {
  await assertBoardAccess(boardId, requesterId);
  await validateAssigneeMembership(boardId, input.assigneeId);

  return prisma.$transaction(async (tx) => {
    const status = input.status ?? TaskStatus.TODO;
    const columnCount = await tx.task.count({
      where: { boardId, status },
    });

    const targetPosition =
      input.position === undefined
        ? columnCount
        : Math.max(0, Math.min(input.position, columnCount));

    if (targetPosition < columnCount) {
      await tx.task.updateMany({
        where: {
          boardId,
          status,
          position: { gte: targetPosition },
        },
        data: {
          position: { increment: 1 },
        },
      });
    }

    return tx.task.create({
      data: {
        title: input.title,
        description: input.description,
        status,
        priority: input.priority,
        position: targetPosition,
        boardId,
        assigneeId: input.assigneeId ?? null,
      },
      include: taskInclude,
    });
  });
};

export const updateTask = async (
  taskId: string,
  requesterId: string,
  input: UpdateTaskInput,
) => {
  const existingTask = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!existingTask) {
    throw new AppError(404, 'Task not found');
  }

  await assertBoardAccess(existingTask.boardId, requesterId);

  if (input.assigneeId !== undefined) {
    await validateAssigneeMembership(existingTask.boardId, input.assigneeId);
  }

  return prisma.$transaction(async (tx) => {
    const targetStatus = input.status ?? existingTask.status;
    const isStatusChanged = targetStatus !== existingTask.status;
    const isPositionProvided = input.position !== undefined;

    let nextPosition = existingTask.position;

    if (!isStatusChanged && isPositionProvided) {
      const columnCount = await tx.task.count({
        where: { boardId: existingTask.boardId, status: targetStatus },
      });
      const maxPos = Math.max(0, columnCount - 1);
      nextPosition = Math.max(0, Math.min(input.position!, maxPos));

      if (nextPosition > existingTask.position) {
        await tx.task.updateMany({
          where: {
            boardId: existingTask.boardId,
            status: targetStatus,
            position: {
              gt: existingTask.position,
              lte: nextPosition,
            },
          },
          data: {
            position: { decrement: 1 },
          },
        });
      } else if (nextPosition < existingTask.position) {
        await tx.task.updateMany({
          where: {
            boardId: existingTask.boardId,
            status: targetStatus,
            position: {
              gte: nextPosition,
              lt: existingTask.position,
            },
          },
          data: {
            position: { increment: 1 },
          },
        });
      }
    } else if (isStatusChanged) {
      // Close the position gap left in the source column
      await tx.task.updateMany({
        where: {
          boardId: existingTask.boardId,
          status: existingTask.status,
          position: { gt: existingTask.position },
        },
        data: {
          position: { decrement: 1 },
        },
      });

      const targetColumnCount = await tx.task.count({
        where: { boardId: existingTask.boardId, status: targetStatus },
      });

      nextPosition = isPositionProvided
        ? Math.max(0, Math.min(input.position!, targetColumnCount))
        : targetColumnCount;

      if (nextPosition < targetColumnCount) {
        await tx.task.updateMany({
          where: {
            boardId: existingTask.boardId,
            status: targetStatus,
            position: { gte: nextPosition },
          },
          data: {
            position: { increment: 1 },
          },
        });
      }
    }

    return tx.task.update({
      where: { id: taskId },
      data: {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.priority !== undefined && { priority: input.priority }),
        ...(input.assigneeId !== undefined && { assigneeId: input.assigneeId }),
        status: targetStatus,
        position: nextPosition,
      },
      include: taskInclude,
    });
  });
};

export interface DeleteTaskResult {
  taskId: string;
  boardId: string;
}

export const deleteTask = async (
  taskId: string,
  requesterId: string,
): Promise<DeleteTaskResult> => {
  const existingTask = await prisma.task.findUnique({
    where: { id: taskId },
    select: {
      id: true,
      boardId: true,
      status: true,
      position: true,
    },
  });

  if (!existingTask) {
    throw new AppError(404, 'Task not found');
  }

  await assertBoardAccess(existingTask.boardId, requesterId);

  await prisma.$transaction(async (tx) => {
    await tx.task.delete({
      where: { id: existingTask.id },
    });

    await tx.task.updateMany({
      where: {
        boardId: existingTask.boardId,
        status: existingTask.status,
        position: { gt: existingTask.position },
      },
      data: {
        position: { decrement: 1 },
      },
    });
  });

  return {
    taskId: existingTask.id,
    boardId: existingTask.boardId,
  };
};
