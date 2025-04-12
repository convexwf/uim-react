"use client";

import Link from "next/link";
import type { Conversation } from "@/lib/types";

type ConversationListProps = {
  conversations: Conversation[];
  loading: boolean;
  error: string | null;
  currentId?: string;
};

function otherDisplayName(c: Conversation): string {
  if (c.type === "group" && c.name) return c.name;
  if (c.participants?.length) {
    const other = c.participants.find((p) => p.user_id);
    return other?.user_id?.slice(0, 8) ?? "会话";
  }
  return c.conversation_id.slice(0, 8);
}

export function ConversationList({
  conversations,
  loading,
  error,
  currentId,
}: ConversationListProps) {
  if (loading) {
    return (
      <div className="p-4 text-gray-500">
        加载中…
      </div>
    );
  }
  if (error) {
    return (
      <div className="p-4 text-red-600">
        {error}
      </div>
    );
  }
  if (!conversations.length) {
    return (
      <div className="p-4 text-gray-500">
        暂无会话
      </div>
    );
  }
  return (
    <ul className="divide-y">
      {conversations.map((c) => (
        <li key={c.conversation_id}>
          <Link
            href={`/conversations/${c.conversation_id}`}
            className={`block px-4 py-3 hover:bg-gray-50 ${
              currentId === c.conversation_id ? "bg-blue-50" : ""
            }`}
          >
            <span className="font-medium">{otherDisplayName(c)}</span>
            <span className="ml-2 text-xs text-gray-400">{c.type}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
