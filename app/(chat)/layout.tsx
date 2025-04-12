"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/context/AuthContext";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Header } from "@/components/layout/Header";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuthContext();
  const { status: wsStatus } = useWebSocket(() => {
    router.replace("/login");
  });

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">加载中…</p>
      </div>
    );
  }
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen flex-col">
      <Header wsStatus={wsStatus} />
      <div className="flex flex-1 overflow-hidden">{children}</div>
    </div>
  );
}
