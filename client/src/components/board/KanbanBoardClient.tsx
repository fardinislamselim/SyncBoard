"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Crown, Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { getInitials, TASK_STATUS_COLUMNS } from "@/lib/formatters";
import { ApiClientError } from "@/services/api-client";
import { taskService } from "@/services/task.service";
import type { BoardDetail, BoardMember, Task, TaskStatus } from "@/types/api";
import { CreateTaskModal } from "@/components/board/CreateTaskModal";
import { InviteMemberModal } from "@/components/board/InviteMemberModal";
import { KanbanColumn } from "@/components/board/KanbanColumn";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface KanbanBoardClientProps {
  initialBoard: BoardDetail;
}

export function KanbanBoardClient({ initialBoard }: KanbanBoardClientProps) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>(initialBoard.tasks);
  const [members, setMembers] = useState<BoardMember[]>(initialBoard.members);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [modalDefaultStatus, setModalDefaultStatus] =
    useState<TaskStatus>("TODO");
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);

  const isOwner = initialBoard.ownerId === user?.id;

  /**
   * Real-time ready state handlers:
   * Wire these directly to Socket.IO listeners (e.g. `task:created`, `task:updated`, `task:deleted`)
   * when adding real-time collaboration later.
   */
  const handleTaskAdded = useCallback((newTask: Task) => {
    setTasks((prev) => {
      if (prev.some((t) => t.id === newTask.id)) {
        return prev;
      }
      return [...prev, newTask].sort((a, b) => a.position - b.position);
    });
  }, []);

  const handleTaskUpdated = useCallback((updatedTask: Task) => {
    setTasks((prev) => {
      const previousTask = prev.find((t) => t.id === updatedTask.id);
      const nextList = prev.map((t) => {
        if (t.id === updatedTask.id) {
          return updatedTask;
        }

        // Keep local column ordering aligned if another task shifted columns or positions
        if (previousTask && previousTask.status !== updatedTask.status) {
          if (
            t.status === previousTask.status &&
            t.position > previousTask.position
          ) {
            return { ...t, position: t.position - 1 };
          }
          if (
            t.status === updatedTask.status &&
            t.position >= updatedTask.position
          ) {
            return { ...t, position: t.position + 1 };
          }
        }

        return t;
      });

      return nextList.sort((a, b) => a.position - b.position);
    });
  }, []);

  const handleTaskDeleted = useCallback((deletedTaskId: string) => {
    setTasks((prev) => {
      const deleted = prev.find((t) => t.id === deletedTaskId);
      const remaining = prev.filter((t) => t.id !== deletedTaskId);
      if (!deleted) {
        return remaining;
      }

      return remaining.map((t) =>
        t.status === deleted.status && t.position > deleted.position
          ? { ...t, position: t.position - 1 }
          : t
      );
    });
  }, []);

  const handleMemberAdded = useCallback((newMember: BoardMember) => {
    setMembers((prev) => {
      if (prev.some((m) => m.id === newMember.id || m.userId === newMember.userId)) {
        return prev;
      }
      return [...prev, newMember];
    });
  }, []);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      TODO: [],
      IN_PROGRESS: [],
      DONE: [],
    };

    for (const task of tasks) {
      grouped[task.status].push(task);
    }

    for (const status of Object.keys(grouped) as TaskStatus[]) {
      grouped[status].sort((a, b) => a.position - b.position);
    }

    return grouped;
  }, [tasks]);

  const openCreateModal = (status: TaskStatus = "TODO") => {
    setTaskToEdit(null);
    setModalDefaultStatus(status);
    setIsTaskModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setTaskToEdit(task);
    setModalDefaultStatus(task.status);
    setIsTaskModalOpen(true);
  };

  const handleTaskSaved = (savedTask: Task, mode: "create" | "edit") => {
    if (mode === "create") {
      handleTaskAdded(savedTask);
    } else {
      handleTaskUpdated(savedTask);
    }
  };

  const handleMoveTaskStatus = async (task: Task, targetStatus: TaskStatus) => {
    if (task.status === targetStatus) {
      return;
    }

    const targetPosition = tasksByStatus[targetStatus].length;
    setBusyTaskId(task.id);

    try {
      const res = await taskService.updateTask(task.id, {
        status: targetStatus,
        position: targetPosition,
      });
      handleTaskUpdated(res.data);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Failed to move task";
      toast.error(message);
    } finally {
      setBusyTaskId(null);
    }
  };

  const handleDropTask = (taskId: string, targetStatus: TaskStatus) => {
    const draggedTask = tasks.find((t) => t.id === taskId);
    if (!draggedTask || draggedTask.status === targetStatus) {
      return;
    }

    void handleMoveTaskStatus(draggedTask, targetStatus);
  };

  const handleDeleteTask = async (task: Task) => {
    setBusyTaskId(task.id);
    try {
      const res = await taskService.deleteTask(task.id);
      handleTaskDeleted(res.data.taskId);
      toast.success("Task deleted");
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Failed to delete task";
      toast.error(message);
    } finally {
      setBusyTaskId(null);
    }
  };

  const visibleMembers = members.slice(0, 5);
  const overflowMembers = Math.max(0, members.length - visibleMembers.length);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6">
      {/* Workspace Header */}
      <div className="mb-6 flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-xs sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/boards"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" />
              Boards
            </Link>
            <span className="text-muted-foreground/40">/</span>
            {isOwner ? (
              <Badge variant="secondary" className="gap-1 text-[11px]">
                <Crown className="size-3 text-amber-500" />
                Owner
              </Badge>
            ) : (
              <Badge variant="outline" className="text-[11px]">
                Member
              </Badge>
            )}
          </div>

          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {initialBoard.title}
          </h1>

          {initialBoard.description && (
            <p className="max-w-2xl text-sm text-muted-foreground">
              {initialBoard.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Online Members Placeholder Section (ready for Socket.IO presence later) */}
          <div className="flex items-center gap-2.5 rounded-lg border bg-muted/40 px-3 py-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span className="size-2 rounded-full bg-emerald-500" />
              <Users className="size-3.5" />
              <span className="hidden sm:inline">Online Members</span>
              <span className="text-foreground">({members.length})</span>
            </div>

            <AvatarGroup>
              {visibleMembers.map((member) => (
                <Avatar
                  key={member.id}
                  size="sm"
                  title={`${member.user.name} (${member.role})`}
                >
                  <AvatarFallback className="bg-primary/10 text-[10px] font-medium text-primary">
                    {getInitials(member.user.name)}
                  </AvatarFallback>
                </Avatar>
              ))}
              {overflowMembers > 0 && (
                <AvatarGroupCount className="size-6 text-[10px]">
                  +{overflowMembers}
                </AvatarGroupCount>
              )}
            </AvatarGroup>
          </div>

          {isOwner && (
            <InviteMemberModal
              boardId={initialBoard.id}
              onMemberAdded={handleMemberAdded}
            />
          )}

          <Button
            type="button"
            size="sm"
            onClick={() => openCreateModal("TODO")}
            className="gap-1.5"
          >
            <Plus className="size-4" />
            New Task
          </Button>
        </div>
      </div>

      {/* 3-Column Kanban Grid */}
      <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-3">
        {TASK_STATUS_COLUMNS.map((column) => (
          <KanbanColumn
            key={column.status}
            status={column.status}
            label={column.label}
            dotClass={column.dotClass}
            emptyText={column.emptyText}
            tasks={tasksByStatus[column.status]}
            busyTaskId={busyTaskId}
            onAddTask={openCreateModal}
            onEditTask={openEditModal}
            onDeleteTask={handleDeleteTask}
            onMoveTaskStatus={handleMoveTaskStatus}
            onDropTask={handleDropTask}
          />
        ))}
      </div>

      <CreateTaskModal
        open={isTaskModalOpen}
        onOpenChange={setIsTaskModalOpen}
        boardId={initialBoard.id}
        members={members}
        defaultStatus={modalDefaultStatus}
        taskToEdit={taskToEdit}
        onTaskSaved={handleTaskSaved}
      />
    </div>
  );
}
