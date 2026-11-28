"use client";

import { useCallback, useEffect, useState } from "react";
import { FolderKanban, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ApiClientError } from "@/services/api-client";
import { boardService } from "@/services/board.service";
import type { Board } from "@/types/api";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { BoardCard } from "@/components/boards/BoardCard";
import { CreateBoardModal } from "@/components/boards/CreateBoardModal";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function BoardsDashboardPage() {
  const { user } = useAuth();
  const [boards, setBoards] = useState<Board[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBoards = useCallback(async (showSpinner = true) => {
    if (showSpinner) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const res = await boardService.getBoards();
      setBoards(res.data);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Failed to load your boards.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    boardService
      .getBoards()
      .then((res) => {
        if (active) {
          setBoards(res.data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          const message =
            err instanceof ApiClientError
              ? err.message
              : "Failed to load your boards.";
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
  }, []);

  const handleBoardCreated = (newBoard: Board) => {
    setBoards((prev) => [newBoard, ...prev]);
  };

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col bg-muted/30">
        <Navbar />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Your Boards
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Select a workspace to manage tasks or create a new board to get
                started.
              </p>
            </div>

            <CreateBoardModal onBoardCreated={handleBoardCreated} />
          </div>

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="space-y-4 rounded-xl border bg-card p-5"
                >
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-10 w-full" />
                  <div className="flex items-center justify-between pt-2">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card p-12 text-center">
              <p className="text-sm font-medium text-destructive">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void loadBoards(true)}
                className="mt-4 gap-1.5"
              >
                <RefreshCw className="size-3.5" />
                Try Again
              </Button>
            </div>
          ) : boards.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card px-6 py-16 text-center">
              <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <FolderKanban className="size-6" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">
                No boards yet
              </h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Create your first Kanban board to organize tasks, invite
                teammates, and track work across columns.
              </p>
              <div className="mt-6">
                <CreateBoardModal
                  onBoardCreated={handleBoardCreated}
                  triggerLabel="Create Your First Board"
                />
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {boards.map((board) => (
                <BoardCard
                  key={board.id}
                  board={board}
                  currentUserId={user?.id}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}
