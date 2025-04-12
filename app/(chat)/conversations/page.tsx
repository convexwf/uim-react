"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useConversation } from "@/hooks/useConversation";
import { ConversationList } from "@/components/features/ConversationList";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

export default function ConversationsPage() {
  const router = useRouter();
  const {
    conversations,
    loading,
    error,
    listConversations,
    createConversation,
    setError,
  } = useConversation();
  const [otherUserId, setOtherUserId] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    listConversations();
  }, [listConversations]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = otherUserId.trim();
    if (!id) return;
    setCreating(true);
    setError(null);
    try {
      const conv = await createConversation(id);
      if (conv) router.push(`/conversations/${conv.conversation_id}`);
    } finally {
      setCreating(false);
    }
  };

  return (
    <main className="flex h-full flex-col md:flex-row">
      <aside className="w-full border-r md:w-80">
        <div className="border-b p-2">
          <form onSubmit={handleCreate} className="flex gap-2">
            <Input
              placeholder="对方 user_id (UUID)"
              value={otherUserId}
              onChange={(e) => setOtherUserId(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={creating}>
              {creating ? "…" : "发起单聊"}
            </Button>
          </form>
        </div>
        <ConversationList
          conversations={conversations}
          loading={loading}
          error={error}
        />
      </aside>
      <section className="hidden flex-1 items-center justify-center p-8 md:flex">
        <Card className="max-w-md p-6 text-center text-gray-500">
          <p>从左侧选择会话或输入对方 user_id 发起单聊</p>
        </Card>
      </section>
    </main>
  );
}
