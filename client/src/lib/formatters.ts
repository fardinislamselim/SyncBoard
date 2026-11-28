import type { TaskPriority, TaskStatus } from "@/types/api";

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const TASK_STATUS_COLUMNS: Array<{
  status: TaskStatus;
  label: string;
  dotClass: string;
  emptyText: string;
}> = [
  {
    status: "TODO",
    label: "To Do",
    dotClass: "bg-slate-400",
    emptyText: "No tasks queued yet",
  },
  {
    status: "IN_PROGRESS",
    label: "In Progress",
    dotClass: "bg-amber-500",
    emptyText: "Nothing in progress",
  },
  {
    status: "DONE",
    label: "Done",
    dotClass: "bg-emerald-500",
    emptyText: "No completed tasks",
  },
];

export const TASK_PRIORITY_META: Record<
  TaskPriority,
  { label: string; className: string }
> = {
  LOW: {
    label: "Low",
    className:
      "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/60 dark:text-sky-300",
  },
  MEDIUM: {
    label: "Medium",
    className:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300",
  },
  HIGH: {
    label: "High",
    className:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300",
  },
};
