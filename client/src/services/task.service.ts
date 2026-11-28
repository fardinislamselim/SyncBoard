import { apiRequest } from "@/services/api-client";
import type {
  ApiResponse,
  DeleteTaskPayload,
  Task,
  TaskPriority,
  TaskStatus,
} from "@/types/api";

export interface CreateTaskRequest {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  position?: number;
  assigneeId?: string | null;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  position?: number;
  assigneeId?: string | null;
}

export interface MoveTaskRequest {
  status: TaskStatus;
  position: number;
}

export const taskService = {
  createTask(
    boardId: string,
    payload: CreateTaskRequest
  ): Promise<ApiResponse<Task>> {
    return apiRequest<Task>(`/boards/${boardId}/tasks`, {
      method: "POST",
      body: payload,
    });
  },

  updateTask(
    taskId: string,
    payload: UpdateTaskRequest
  ): Promise<ApiResponse<Task>> {
    return apiRequest<Task>(`/tasks/${taskId}`, {
      method: "PATCH",
      body: payload,
    });
  },

  moveTask(
    taskId: string,
    payload: MoveTaskRequest
  ): Promise<ApiResponse<Task>> {
    return apiRequest<Task>(`/tasks/${taskId}/move`, {
      method: "PATCH",
      body: payload,
    });
  },

  deleteTask(taskId: string): Promise<ApiResponse<DeleteTaskPayload>> {
    return apiRequest<DeleteTaskPayload>(`/tasks/${taskId}`, {
      method: "DELETE",
    });
  },
};
