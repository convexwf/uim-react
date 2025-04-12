"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import type { ConnectionStatus } from "@/lib/ws";

const statusText: Record<ConnectionStatus, string> = {
  connected: "已连接",
  connecting: "连接中…",
  disconnected: "已断开",
  error: "连接异常",
};

type HeaderProps = {
  wsStatus?: ConnectionStatus;
};

export function Header({ wsStatus }: HeaderProps) {
  const { user, logout } = useAuth();
  return (
    <header className="flex items-center justify-between border-b bg-white px-4 py-2">
      <div className="flex items-center gap-4">
        <Link href="/conversations" className="font-semibold text-gray-800">
          UIM Chat
        </Link>
        {wsStatus != null && (
          <span
            className={`text-sm ${
              wsStatus === "connected"
                ? "text-green-600"
                : wsStatus === "error"
                  ? "text-red-600"
                  : "text-gray-500"
            }`}
          >
            {statusText[wsStatus]}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        {user && (
          <>
            <span className="text-sm text-gray-600">{user.username}</span>
            <Button variant="secondary" onClick={() => logout()}>
              退出
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
