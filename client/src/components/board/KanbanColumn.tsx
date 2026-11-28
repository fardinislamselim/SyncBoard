"use client";

import type React from "react";
import { useState } from "react";
import { Plus } from "lucide-react";
import type { Task, TaskStatus } from "@/types/api";
import { TaskCard } from "@/components/board/TaskCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface KanbanColumnProps {
  status: TaskStatus;
  label: string;
  dotClass: string;
  emptyText: string;
  tasks: Task[];
  busyTaskId: string | null;
  onAddTask: (status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onMoveTaskStatus: (task: Task, nextStatus: TaskStatus) => void;
  onDropTask: (taskId: string, targetStatus: TaskStatus) => void;
}

export function KanbanColumn({
  status,
  label,
  dotClass,
  emptyText,
  tasks,
  busyTaskId,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onMoveTaskStatus,
  onDropTask,
}: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (!isDragOver) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    const taskId = event.dataTransfer.getData("text/plain");
    if (taskId) {
      onDropTask(taskId, status);
    }
  };

  return (
    <section
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex min-h-[26rem] flex-col rounded-xl border bg-muted/40 p-3.5 transition-colors ${
        isDragOver ? "border-primary/60 bg-primary/5 ring-2 ring-primary/20" : ""
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className={`size-2.5 rounded-full ${dotClass}`} />
          <h3 className="text-sm font-semibold text-foreground">{label}</h3>
          <Badge variant="secondary" className="h-5 px-1.5 text-[11px]">
            {tasks.length}
          </Badge>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => onAddTask(status)}
          aria-label={`Add task to ${label}`}
        >
          <Plus className="size-4" />
        </Button>
      </div>

      <div className="flex flex-1 flex-col gap-2.5">
        {tasks.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed bg-background/50 p-6 text-center">
            <p className="text-xs text-muted-foreground">{emptyText}</p>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onAddTask(status)}
              className="mt-2 gap-1 text-xs"
            >
              <Plus className="size-3.5" />
              Add task
            </Button>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isBusy={busyTaskId === task.id}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onStatusChange={onMoveTaskStatus}
            />
          ))
        )}
      </div>
    </section>
  );
}
