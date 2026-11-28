import { apiRequest } from "@/services/api-client";
import type { ApiResponse, Board, BoardDetail, BoardMember, BoardRole } from "@/types/api";

export interface CreateBoardRequest {
  title: string;
  description?: string;
}

export interface AddBoardMemberRequest {
  email: string;
  role?: BoardRole;
}

export const boardService = {
  getBoards(): Promise<ApiResponse<Board[]>> {
    return apiRequest<Board[]>("/boards", {
      method: "GET",
    });
  },

  createBoard(payload: CreateBoardRequest): Promise<ApiResponse<Board>> {
    return apiRequest<Board>("/boards", {
      method: "POST",
      body: payload,
    });
  },

  getBoardById(boardId: string): Promise<ApiResponse<BoardDetail>> {
    return apiRequest<BoardDetail>(`/boards/${boardId}`, {
      method: "GET",
    });
  },

  addBoardMember(
    boardId: string,
    payload: AddBoardMemberRequest
  ): Promise<ApiResponse<BoardMember>> {
    return apiRequest<BoardMember>(`/boards/${boardId}/members`, {
      method: "POST",
      body: payload,
    });
  },
};
