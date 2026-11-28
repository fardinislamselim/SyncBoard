"use client";

import Link from "next/link";
import { ArrowRight, CheckSquare, Crown, Users } from "lucide-react";
import { getInitials } from "@/lib/formatters";
import type { Board } from "@/types/api";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface BoardCardProps {
  board: Board;
  currentUserId?: string;
}

export function BoardCard({ board, currentUserId }: BoardCardProps) {
  const memberCount = board.members.length;
  const taskCount = board._count?.tasks ?? 0;
  const isOwner = board.ownerId === currentUserId;
  const visibleMembers = board.members.slice(0, 4);
  const overflowCount = Math.max(0, memberCount - visibleMembers.length);

  return (
    <Link href={`/boards/${board.id}`} className="group block h-full">
      <Card className="flex h-full flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
        <CardHeader className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="line-clamp-1 text-base font-semibold group-hover:text-primary">
              {board.title}
            </CardTitle>
            {isOwner && (
              <Badge variant="secondary" className="shrink-0 gap-1 text-[11px]">
                <Crown className="size-3 text-amber-500" />
                Owner
              </Badge>
            )}
          </div>
          <CardDescription className="line-clamp-2 min-h-10 text-sm">
            {board.description || "No description provided for this board."}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <Users className="size-3.5" />
                {memberCount} {memberCount === 1 ? "member" : "members"}
              </span>
              <span className="inline-flex items-center gap-1">
                <CheckSquare className="size-3.5" />
                {taskCount} {taskCount === 1 ? "task" : "tasks"}
              </span>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex items-center justify-between border-t pt-3">
          <AvatarGroup>
            {visibleMembers.map((member) => (
              <Avatar key={member.id} size="sm" title={member.user.name}>
                <AvatarFallback className="bg-primary/10 text-[10px] font-medium text-primary">
                  {getInitials(member.user.name)}
                </AvatarFallback>
              </Avatar>
            ))}
            {overflowCount > 0 && (
              <AvatarGroupCount className="size-6 text-[10px]">
                +{overflowCount}
              </AvatarGroupCount>
            )}
          </AvatarGroup>

          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary">
            Open board
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
