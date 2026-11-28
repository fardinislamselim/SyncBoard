"use client";

import Link from "next/link";
import { Kanban, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getInitials } from "@/lib/formatters";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/boards"
          className="flex items-center gap-2.5 font-semibold tracking-tight text-foreground transition-opacity hover:opacity-85"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <Kanban className="size-4" />
          </span>
          <span className="text-lg">SyncBoard</span>
        </Link>

        {user && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-full border bg-muted/40 py-1 pr-3 pl-1">
              <Avatar size="sm">
                <AvatarFallback className="bg-primary/10 font-medium text-primary">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="hidden text-left leading-tight sm:block">
                <p className="text-xs font-medium text-foreground">
                  {user.name}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="gap-1.5"
            >
              <LogOut className="size-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
