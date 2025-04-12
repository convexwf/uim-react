"use client";

import { useState, useRef, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";

type MessageInputProps = {
  conversationId: string;
  onSend: (conversationId: string, content: string) => boolean;
  disabled?: boolean;
};

export function MessageInput({
  conversationId,
  onSend,
  disabled = false,
}: MessageInputProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    const ok = onSend(conversationId, trimmed);
    if (ok) {
      setValue("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 border-t bg-white p-2">
      <textarea
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
          }
        }}
        placeholder="输入消息…"
        rows={1}
        className="min-h-[40px] flex-1 resize-none rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        disabled={disabled}
      />
      <Button type="submit" disabled={disabled || !value.trim()}>
        发送
      </Button>
    </form>
  );
}
