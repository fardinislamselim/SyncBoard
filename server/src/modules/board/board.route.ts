import { Router } from 'express';
import { authGuard } from '../../middlewares/authGuard';
import { validateRequest } from '../../middlewares/validateRequest';
import { boardTaskRoutes } from '../task/task.route';
import * as boardController from './board.controller';
import {
  addBoardMemberSchema,
  boardIdParamSchema,
  createBoardSchema,
} from './board.validation';

const router = Router();

router.use(authGuard);

router.post('/', validateRequest(createBoardSchema), boardController.createBoard);
router.get('/', boardController.getUserBoards);
router.get('/:boardId', validateRequest(boardIdParamSchema), boardController.getBoardById);
router.post(
  '/:boardId/members',
  validateRequest(addBoardMemberSchema),
  boardController.addBoardMember,
);

router.use('/:boardId/tasks', boardTaskRoutes);

export const boardRoutes = router;
