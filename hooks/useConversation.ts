"use client";

import { useCallback, useState } from "react";
import { getToken, refresh } from "@/lib/auth";
import { api, ApiError } from "@/lib/api";
import type { Conversation, Message } from "@/lib/types";

async function withRefreshRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) {
      try {
        await refresh();
        return await fn();
      } catch {
        throw e;
      }
    }
    throw e;
  }
}

export type UseConversationState = {
  conversations: Conversation[];
  messages: Message[];
  loading: boolean;
  messagesLoading: boolean;
  error: string | null;
};

export function useConversation() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const listConversations = useCallback(async (limit = 20, offset = 0) => {
    const token = getToken()?.access_token;
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await withRefreshRetry(() =>
        api.listConversations(getToken()!.access_token, limit, offset)
      );
      setConversations(res.conversations);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "加载会话列表失败");
    } finally {
      setLoading(false);
    }
  }, []);

  const createConversation = useCallback(
    async (otherUserId: string): Promise<Conversation | null> => {
      const token = getToken()?.access_token;
      if (!token) return null;
      setError(null);
      try {
        const conv = await withRefreshRetry(() =>
          api.createConversation(getToken()!.access_token, otherUserId)
        );
        setConversations((prev) => [conv, ...prev.filter((c) => c.conversation_id !== conv.conversation_id)]);
        return conv;
      } catch (e) {
        setError(e instanceof ApiError ? e.message : "创建会话失败");
        return null;
      }
    },
    []
  );

  const getMessages = useCallback(
    async (
      conversationId: string,
      opts: { limit?: number; offset?: number; before_id?: number } = {}
    ) => {
      const token = getToken()?.access_token;
      if (!token) return;
      setMessagesLoading(true);
      setError(null);
      try {
        const res = await withRefreshRetry(() =>
          api.getMessages(getToken()!.access_token, conversationId, opts)
        );
        if (opts.before_id != null) {
          setMessages((prev) => [...res.messages, ...prev]);
        } else {
          setMessages(res.messages);
        }
      } catch (e) {
        setError(e instanceof ApiError ? e.message : "加载消息失败");
      } finally {
        setMessagesLoading(false);
      }
    },
    []
  );

  const appendMessage = useCallback((message: Message) => {
    setMessages((prev) => {
      if (prev.some((m) => m.message_id === message.message_id)) return prev;
      return [...prev, message];
    });
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    conversations,
    messages,
    loading,
    messagesLoading,
    error,
    listConversations,
    createConversation,
    getMessages,
    appendMessage,
    clearMessages,
    setError,
  };
}
