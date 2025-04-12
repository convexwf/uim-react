// REST client: auth, conversations, messages. Base URL from NEXT_PUBLIC_API_URL.

import type {
  AuthResponse,
  Conversation,
  Message,
  RefreshResponse,
  User,
} from "./types";

const BASE =
  typeof process !== "undefined"
    ? process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"
    : "http://localhost:8080";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: { error?: string }
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const isDev =
  typeof process !== "undefined" &&
  process.env.NODE_ENV !== "production";

function request<T>(
  path: string,
  options: RequestInit & { token?: string | null }
): Promise<T> {
  const { token, ...init } = options;
  const method = (init.method ?? "GET").toUpperCase();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }
  return fetch(`${BASE}${path}`, { ...init, headers }).then(async (res) => {
    const text = await res.text();
    let body: { error?: string } | null = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      if (isDev) {
        console.warn("[API] response not JSON", path, "status:", res.status, "body length:", text.length);
        if (text) console.warn("[API] body snippet:", text.slice(0, 200));
      }
    }
    if (isDev) {
      console.log("[API]", method, path, "->", res.status, res.ok ? "OK" : "FAIL");
      if (!res.ok && (body?.error ?? text)) {
        console.warn("[API] error response:", body?.error ?? text.slice(0, 200));
      }
    }
    if (!res.ok) {
      throw new ApiError(
        body?.error || res.statusText || `HTTP ${res.status}`,
        res.status,
        body ?? undefined
      );
    }
    return (body ?? text) as T;
  });
}

export const api = {
  async register(username: string, email: string, password: string): Promise<AuthResponse> {
    return request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password }),
    });
  },

  async login(username: string, password: string): Promise<AuthResponse> {
    return request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  },

  async refresh(refreshToken: string): Promise<RefreshResponse> {
    return request<RefreshResponse>("/api/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  },

  async listConversations(
    token: string,
    limit = 20,
    offset = 0
  ): Promise<{ conversations: Conversation[] }> {
    return request<{ conversations: Conversation[] }>(
      `/api/conversations?limit=${limit}&offset=${offset}`,
      { method: "GET", token }
    );
  },

  async createConversation(
    token: string,
    otherUserId: string
  ): Promise<Conversation> {
    return request<Conversation>("/api/conversations", {
      method: "POST",
      token,
      body: JSON.stringify({ other_user_id: otherUserId }),
    });
  },

  async getMessages(
    token: string,
    conversationId: string,
    opts: { limit?: number; offset?: number; before_id?: number } = {}
  ): Promise<{ messages: Message[] }> {
    const params = new URLSearchParams();
    params.set("limit", String(opts.limit ?? 50));
    params.set("offset", String(opts.offset ?? 0));
    if (opts.before_id != null) params.set("before_id", String(opts.before_id));
    return request<{ messages: Message[] }>(
      `/api/conversations/${conversationId}/messages?${params}`,
      { method: "GET", token }
    );
  },
};

export type { User, Conversation, Message, AuthResponse, RefreshResponse };
