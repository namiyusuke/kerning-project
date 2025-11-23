"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Users } from "lucide-react";

interface ActiveUsersProps {
  pageUrl: string;
}

export function ActiveUsers({ pageUrl }: ActiveUsersProps) {
  const activeUsers = useQuery(api.kerning.getActiveUsers, { pageUrl });

  if (!activeUsers || activeUsers.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 bg-gray-700 px-3 py-2 rounded-lg">
      <Users className="w-4 h-4 text-gray-400" />
      <div className="flex -space-x-2">
        {activeUsers.map((user) => (
          <div
            key={user.userId}
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold border-2 border-gray-800"
            style={{ backgroundColor: user.color }}
            title={user.userName}
          >
            {user.userName[0]?.toUpperCase()}
          </div>
        ))}
      </div>
      <span className="text-gray-300 text-sm ml-2">{activeUsers.length}人が作業中</span>
    </div>
  );
}
