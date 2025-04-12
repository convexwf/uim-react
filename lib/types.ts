// Aligned with backend JSON (doc/frontend §8.3, core-messaging)

export type User = {
  user_id: string;
  username: string;
  email: string;
  display_name?: string;
  avatar_url?: string;
  created_at?: string;
  updated_at?: string;
};

export type ConversationType = "one_on_one" | "group";

export type Conversation = {
  conversation_id: string;
  type: ConversationType;
  name?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  participants?: Array<{ user_id: string; role?: string }>;
};

export type Message = {
  message_id: number;
  conversation_id: string;
  sender_id: string;
  content: string;
  type: string;
  created_at: string;
  metadata?: unknown;
};

export type AuthResponse = {
  user: User;
  access_token: string;
  refresh_token: string;
};

export type RefreshResponse = {
  access_token: string;
  refresh_token: string;
};

export type TokenPair = {
  access_token: string;
  refresh_token: string;
};
