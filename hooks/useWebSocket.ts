"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createWSClient,
  getDefaultWSClient,
  type ConnectionStatus,
} from "@/lib/ws";
import type { Message } from "@/lib/types";

export function useWebSocket(onRefreshFailed?: () => void) {
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const [client, setClient] = useState<ReturnType<typeof createWSClient> | null>(null);

  useEffect(() => {
    const c = getDefaultWSClient({
      onStatus: setStatus,
      onRefreshFailed,
    });
    setClient(c);
    c.connect();
    return () => {
      c.disconnect();
    };
  }, [onRefreshFailed]);

  const sendMessage = useCallback(
    (conversationId: string, content: string): boolean => {
      return client?.sendMessage(conversationId, content) ?? false;
    },
    [client]
  );

  const connect = useCallback(() => {
    client?.connect();
  }, [client]);

  const subscribeNewMessage = useCallback(
    (cb: (message: Message) => void) => {
      if (!client) return () => {};
      client.addNewMessageListener(cb);
      return () => client.removeNewMessageListener(cb);
    },
    [client]
  );

  return { status, sendMessage, connect, subscribeNewMessage };
}
