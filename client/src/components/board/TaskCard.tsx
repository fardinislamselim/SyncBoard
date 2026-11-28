"use client";

import type React from "react";
import {
  ArrowRightLeft,
  GripVertical,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  getInitials,
  TASK_PRIORITY_META,
  TASK_STATUS_COLUMNS,
} from "@/lib/formatters";
import type { Task, TaskStatus } from "@/types/api";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TaskCardProps {
  task: Task;
  isBusy?: boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (task: Task, nextStatus: TaskStatus) => void;
}

export function TaskCard({
  task,
  isBusy = false,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskCardProps) {
  const priorityMeta = TASK_PRIORITY_META[task.priority];
  const otherStatuses = TASK_STATUS_COLUMNS.filter(
    (col) => col.status !== task.status
  );

  const handleDragStart = (event: React.DragEvent<HTMLDivElement>) => {
    event.dataTransfer.setData("text/plain", task.id);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <div
      draggable={!isBusy}
      onDragStart={handleDragStart}
      className="group rounded-xl border bg-card p-3.5 shadow-xs transition-all hover:border-primary/35 hover:shadow-sm active:cursor-grabbing"
    >
      <div className="mb-2.5 flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <GripVertical className="size-3.5 shrink-0 cursor-grab text-muted-foreground/50 transition-colors group-hover:text-muted-foreground" />
          <Badge variant="outline" className={priorityMeta.className}>
            {priorityMeta.label}
          </Badge>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                disabled={isBusy}
                aria-label="Task actions"
                className="text-muted-foreground hover:text-foreground"
              />
            }
          >
            <MoreHorizontal className="size-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={() => onEdit(task)}>
              <Pencil className="size-3.5" />
              Edit task
            </DropdownMenuItem>

            <DropdownMenuSeparator />
            <DropdownMenuLabel className="flex items-center gap-1.5">
              <ArrowRightLeft className="size-3" />
              Move to
            </DropdownMenuLabel>

            {otherStatuses.map((col) => (
              <DropdownMenuItem
                key={col.status}
                onClick={() => onStatusChange(task, col.status)}
              >
                <span className={`size-2 rounded-full ${col.dotClass}`} />
                {col.label}
              </DropdownMenuItem>
            ))}

            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onDelete(task)}
            >
              <Trash2 className="size-3.5" />
              Delete task
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <button
        type="button"
        onClick={() => onEdit(task)}
        className="w-full text-left focus:outline-none"
      >
        <h4 className="line-clamp-2 text-sm font-medium leading-snug text-foreground group-hover:text-primary">
          {task.title}
        </h4>
        {task.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {task.description}
          </p>
        )}
      </button>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t pt-2.5">
        {task.assignee ? (
          <div className="flex min-w-0 items-center gap-2">
            <Avatar size="sm" title={task.assignee.name}>
              <AvatarFallback className="bg-primary/10 text-[10px] font-medium text-primary">
                {getInitials(task.assignee.name)}
              </AvatarFallback>
            </Avatar>
            <span className="truncate text-xs text-muted-foreground">
              {task.assignee.name}
            </span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground/70">Unassigned</span>
        )}

        <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onEdit(task)}
            disabled={isBusy}
            aria-label="Edit task"
          >
            <Pencil className="size-3" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onDelete(task)}
            disabled={isBusy}
            aria-label="Delete task"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="size-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}
