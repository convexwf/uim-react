"use client";

import { useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { useAuthContext } from "@/context/AuthContext";
import { useConversation } from "@/hooks/useConversation";
import { useWebSocket } from "@/hooks/useWebSocket";
import { ConversationList } from "@/components/features/ConversationList";
import { ChatPane } from "@/components/features/ChatPane";
import { MessageInput } from "@/components/features/MessageInput";

export default function ConversationPage() {
  const params = useParams();
  const id = params.id as string;
  const { user } = useAuthContext();
  const {
    conversations,
    messages,
    loading,
    messagesLoading,
    error,
    listConversations,
    getMessages,
    appendMessage,
    clearMessages,
  } = useConversation();
  const { status: wsStatus, sendMessage, subscribeNewMessage } = useWebSocket();

  useEffect(() => {
    listConversations();
  }, [listConversations]);

  useEffect(() => {
    if (!id) return;
    clearMessages();
    getMessages(id);
  }, [id, getMessages, clearMessages]);

  useEffect(() => {
    if (!id) return;
    const unsub = subscribeNewMessage((msg) => {
      if (msg.conversation_id === id) appendMessage(msg);
    });
    return unsub;
  }, [id, subscribeNewMessage, appendMessage]);

  const handleLoadOlder = useCallback(() => {
    const oldest = messages[0];
    if (!oldest) return;
    getMessages(id, { limit: 50, before_id: oldest.message_id });
  }, [id, messages, getMessages]);

  const hasMore = messages.length >= 50;

  return (
    <main className="flex h-full w-full">
      <aside className="hidden w-72 flex-shrink-0 border-r md:block">
        <ConversationList
          conversations={conversations}
          loading={loading}
          error={error}
          currentId={id}
        />
      </aside>
      <div className="flex flex-1 flex-col min-w-0">
        {wsStatus !== "connected" && wsStatus !== "connecting" && (
          <div className="bg-amber-100 px-4 py-2 text-sm text-amber-800">
            连接已断开，正在重连…
          </div>
        )}
        <ChatPane
          messages={messages}
          loading={messagesLoading && messages.length === 0}
          currentUserId={user?.user_id}
          onLoadOlder={handleLoadOlder}
          hasMore={hasMore}
        />
        <MessageInput
          conversationId={id}
          onSend={sendMessage}
          disabled={wsStatus !== "connected"}
        />
      </div>
    </main>
  );
}
