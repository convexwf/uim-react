"use client";

import type { Message } from "@/lib/types";

type ChatPaneProps = {
  messages: Message[];
  loading: boolean;
  currentUserId?: string;
  onLoadOlder?: () => void;
  hasMore?: boolean;
};

function formatTime(createdAt: string) {
  try {
    const d = new Date(createdAt);
    return d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export function ChatPane({
  messages,
  loading,
  currentUserId,
  onLoadOlder,
  hasMore = false,
}: ChatPaneProps) {
  if (loading && messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-4 text-gray-500">
        加载消息中…
      </div>
    );
  }
  if (!messages.length) {
    return (
      <div className="flex flex-1 items-center justify-center p-4 text-gray-500">
        暂无消息
      </div>
    );
  }
  return (
    <div className="flex flex-1 flex-col overflow-auto p-4">
      {hasMore && onLoadOlder && (
        <div className="flex justify-center py-2">
          <button
            type="button"
            onClick={onLoadOlder}
            className="text-sm text-blue-600 hover:underline"
          >
            加载更早消息
          </button>
        </div>
      )}
      <ul className="flex flex-col gap-2">
        {messages.map((m) => {
          const isOwn = m.sender_id === currentUserId;
          return (
            <li
              key={m.message_id}
              className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[75%] rounded-lg px-3 py-2 ${
                  isOwn ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-800"
                }`}
              >
                <p className="break-words text-sm">{m.content}</p>
                <p className={`mt-1 text-xs ${isOwn ? "text-blue-200" : "text-gray-500"}`}>
                  {formatTime(m.created_at)}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
