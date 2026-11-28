"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import { ApiClientError } from "@/services/api-client";
import { boardService } from "@/services/board.service";
import type { BoardDetail } from "@/types/api";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { KanbanBoardClient } from "@/components/board/KanbanBoardClient";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function BoardDetailsPage() {
  const params = useParams<{ boardId: string }>();
  const boardId = params?.boardId;

  const [board, setBoard] = useState<BoardDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const retryFetchBoard = useCallback(async () => {
    if (!boardId) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await boardService.getBoardById(boardId);
      setBoard(res.data);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Unable to load this board.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [boardId]);

  useEffect(() => {
    if (!boardId) {
      return;
    }

    let active = true;

    boardService
      .getBoardById(boardId)
      .then((res) => {
        if (active) {
          setBoard(res.data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          const message =
            err instanceof ApiClientError
              ? err.message
              : "Unable to load this board.";
          setError(message);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [boardId]);

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col bg-muted/30">
        <Navbar />

        {isLoading ? (
          <div className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6">
            <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-7 w-64" />
                <Skeleton className="h-4 w-96 max-w-full" />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="h-9 w-44" />
                <Skeleton className="h-9 w-32" />
                <Skeleton className="h-9 w-28" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {Array.from({ length: 3 }).map((_, colIdx) => (
                <div
                  key={colIdx}
                  className="space-y-3 rounded-xl border bg-muted/40 p-4"
                >
                  <Skeleton className="h-5 w-28" />
                  <Skeleton className="h-28 w-full rounded-xl" />
                  <Skeleton className="h-28 w-full rounded-xl" />
                </div>
              ))}
            </div>
          </div>
        ) : error || !board ? (
          <div className="mx-auto flex w-full max-w-lg flex-1 items-center justify-center px-4 py-12">
            <div className="w-full rounded-xl border bg-card p-8 text-center shadow-xs">
              <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle className="size-5" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">
                Could not open board
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {error || "Board not found or you do not have access."}
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <Link
                  href="/boards"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted"
                >
                  <ArrowLeft className="size-3.5" />
                  Back to Boards
                </Link>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void retryFetchBoard()}
                  className="gap-1.5"
                >
                  <RefreshCw className="size-3.5" />
                  Retry
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <KanbanBoardClient initialBoard={board} />
        )}
      </div>
    </ProtectedRoute>
  );
}
