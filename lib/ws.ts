// WebSocket client: connect with token, send_message, subscribe to new_message, reconnect with backoff

import type { Message } from "./types";
import { getToken, refresh } from "./auth";

export type ConnectionStatus = "disconnected" | "connecting" | "connected" | "error";

type WSMessage = { type: string; message?: Message; [k: string]: unknown };

function getWsUrl(): string {
  const base =
    typeof process !== "undefined"
      ? process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"
      : "http://localhost:8080";
  const url = new URL(base);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return `${url.origin}/ws`;
}

const MAX_BACKOFF_MS = 30_000;
const INITIAL_BACKOFF_MS = 1_000;

export type WSClientOptions = {
  onStatus?: (status: ConnectionStatus) => void;
  onNewMessage?: (message: Message) => void;
  onRefreshFailed?: () => void;
};

const newMessageListeners = new Set<(message: Message) => void>();

function notifyNewMessage(message: Message) {
  newMessageListeners.forEach((cb) => cb(message));
}

export function createWSClient(options: WSClientOptions = {}) {
  if (options.onNewMessage) {
    newMessageListeners.add(options.onNewMessage);
  }
  let ws: WebSocket | null = null;
  let backoffMs = INITIAL_BACKOFF_MS;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let status: ConnectionStatus = "disconnected";

  function setStatus(s: ConnectionStatus) {
    status = s;
    options.onStatus?.(s);
  }

  function connect() {
    if (ws?.readyState === WebSocket.OPEN) return;
    const pair = getToken();
    if (!pair?.access_token) {
      setStatus("disconnected");
      return;
    }
    setStatus("connecting");
    const url = `${getWsUrl()}?token=${encodeURIComponent(pair.access_token)}`;
    const socket = new WebSocket(url);
    ws = socket;

    socket.onopen = () => {
      backoffMs = INITIAL_BACKOFF_MS;
      setStatus("connected");
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as WSMessage;
        if (data.type === "new_message" && data.message) {
          const msg = data.message as Message;
          options.onNewMessage?.(msg);
          notifyNewMessage(msg);
        }
      } catch {
        // ignore non-JSON or invalid
      }
    };

    socket.onerror = () => {
      setStatus("error");
    };

    socket.onclose = () => {
      ws = null;
      if (status === "connected" || status === "connecting") {
        setStatus("disconnected");
        scheduleReconnect();
      }
    };
  }

  async function scheduleReconnect() {
    if (reconnectTimer) return;
    const delay = Math.min(backoffMs, MAX_BACKOFF_MS);
    backoffMs = Math.min(backoffMs * 2, MAX_BACKOFF_MS);
    reconnectTimer = setTimeout(async () => {
      reconnectTimer = null;
      try {
        await refresh();
      } catch {
        options.onRefreshFailed?.();
        return;
      }
      connect();
    }, delay);
  }

  function disconnect() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    backoffMs = INITIAL_BACKOFF_MS;
    if (ws) {
      ws.close();
      ws = null;
    }
    setStatus("disconnected");
  }

  function sendMessage(conversationId: string, content: string) {
    if (ws?.readyState !== WebSocket.OPEN) return false;
    ws.send(
      JSON.stringify({
        type: "send_message",
        conversation_id: conversationId,
        content,
      })
    );
    return true;
  }

  function getStatus(): ConnectionStatus {
    return status;
  }

  function addNewMessageListener(cb: (message: Message) => void) {
    newMessageListeners.add(cb);
  }
  function removeNewMessageListener(cb: (message: Message) => void) {
    newMessageListeners.delete(cb);
  }

  return {
    connect,
    disconnect,
    sendMessage,
    getStatus,
    addNewMessageListener,
    removeNewMessageListener,
  };
}

// Singleton for app-wide use
let defaultClient: ReturnType<typeof createWSClient> | null = null;

export function getDefaultWSClient(options?: WSClientOptions) {
  if (!defaultClient) {
    defaultClient = createWSClient(options);
  }
  return defaultClient;
}
