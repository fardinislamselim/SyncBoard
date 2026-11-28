import { Router } from 'express';
import { authGuard } from '../../middlewares/authGuard';
import { validateRequest } from '../../middlewares/validateRequest';
import * as taskController from './task.controller';
import {
  createTaskSchema,
  moveTaskSchema,
  taskIdParamSchema,
  updateTaskSchema,
} from './task.validation';

const taskRouter = Router();

taskRouter.use(authGuard);

taskRouter.patch('/:taskId', validateRequest(updateTaskSchema), taskController.updateTask);
taskRouter.patch('/:taskId/move', validateRequest(moveTaskSchema), taskController.moveTask);
taskRouter.delete('/:taskId', validateRequest(taskIdParamSchema), taskController.deleteTask);

const boardTaskRouter = Router({ mergeParams: true });

boardTaskRouter.use(authGuard);
boardTaskRouter.post('/', validateRequest(createTaskSchema), taskController.createTask);

export const taskRoutes = taskRouter;
export const boardTaskRoutes = boardTaskRouter;
