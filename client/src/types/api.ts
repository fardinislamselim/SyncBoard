export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface UserSummary {
  id: string;
  name: string;
  email: string;
}

export interface User extends UserSummary {
  createdAt?: string;
  updatedAt?: string;
}

export type BoardRole = "OWNER" | "MEMBER";

export interface BoardMember {
  id: string;
  boardId: string;
  userId: string;
  role: BoardRole;
  user: UserSummary;
  createdAt: string;
}

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  position: number;
  boardId: string;
  assigneeId?: string | null;
  assignee?: UserSummary | null;
  createdAt: string;
  updatedAt: string;
}

export interface Board {
  id: string;
  title: string;
  description?: string | null;
  ownerId: string;
  owner: UserSummary;
  members: BoardMember[];
  _count?: {
    tasks: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface BoardDetail extends Board {
  tasks: Task[];
  columns: Record<TaskStatus, Task[]>;
}

export interface AuthPayload {
  user: User;
  token: string;
}

export interface DeleteTaskPayload {
  taskId: string;
  boardId: string;
}
