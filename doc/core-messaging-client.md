# Phase 2 Core Messaging 前端实现说明

本文档描述 UIM 聊天 Web 客户端在 **Phase 2: Core Messaging** 中的实现范围、模块职责、与后端的对应关系及验收清单。

---

## Table of Contents

- [实现范围](#实现范围)
- [目录与模块职责](#目录与模块职责)
- [与后端 API / WebSocket 的对应](#与后端-api--websocket-的对应)
- [重连策略与连接状态](#重连策略与连接状态)
- [验收清单](#验收清单)
- [参考资料](#参考资料)

---

## 实现范围

本阶段实现以下功能（对应 roadmap **Web Client (Basic)** 及 WebSocket 客户端重连）：

- **认证与账号**：注册、登录、刷新 Token、登出；Token 持久化（localStorage）；401 时先尝试 refresh，失败则跳转登录。
- **会话列表与单聊**：分页拉取会话列表；通过对方 `user_id` 发起单聊；打开已有会话进入聊天页。
- **消息收发**：通过 REST 拉取消息历史（分页、`before_id` 游标）；通过 WebSocket 发送（`send_message`）与实时接收（`new_message`）。
- **连接与重连**：WebSocket 连接状态在 Header 展示；断开后指数退避重连；重连前可选刷新 Token；refresh 返回 401 时由上层跳转登录。
- **加载与错误状态**：列表/消息 loading 文案；请求失败 inline 错误；WebSocket 断开时「连接已断开，正在重连…」提示。

不包含：离线消息同步、在线状态、群聊、消息搜索、输入状态、已读回执（属后续 Phase）。

---

## 目录与模块职责

```
.
├── app/
│   ├── layout.tsx              # 根布局，挂载 Providers
│   ├── page.tsx                # 根路径重定向（已登录 → /conversations，未登录 → /login）
│   ├── (auth)/
│   │   ├── login/page.tsx       # 登录表单
│   │   └── register/page.tsx   # 注册表单
│   └── (chat)/
│       ├── layout.tsx          # 认证守卫 + Header + WebSocket 状态
│       ├── conversations/page.tsx       # 会话列表 + 发起单聊入口
│       └── conversations/[id]/page.tsx   # 聊天面板 + 消息列表 + 输入框
├── components/
│   ├── ui/                     # Button, Input, Card
│   ├── layout/                 # Header（用户、登出、连接状态）
│   └── features/               # ConversationList, ChatPane, MessageInput
├── context/
│   └── AuthContext.tsx         # AuthProvider，提供 useAuthContext
├── lib/
│   ├── types.ts                # User, Conversation, Message, AuthResponse 等
│   ├── api.ts                  # REST：register, login, refresh, listConversations, getMessages, createConversation
│   ├── auth.ts                 # getToken, setToken, clearToken, refresh, logout
│   └── ws.ts                   # WebSocket 连接、send_message、new_message 订阅、重连
└── hooks/
    ├── useAuth.ts              # 登录/注册/登出、refreshIfNeeded
    ├── useConversation.ts      # 会话列表、创建会话、消息历史、appendMessage
    └── useWebSocket.ts         # 连接状态、sendMessage、subscribeNewMessage
```

- **lib**：与后端契约一致的类型与请求封装；Token 读写与刷新；WebSocket 单例与重连逻辑。
- **hooks**：组合 lib，暴露给页面的状态与操作；401 时在 useConversation 内 withRefreshRetry 重试一次。
- **components**：无业务请求，仅接收 props 与回调。
- **app**：路由与认证守卫；页面内组合 hooks 与 components。

---

## 与后端 API / WebSocket 的对应

后端契约见 monorepo [doc/feature/core-messaging.md](../../../doc/feature/core-messaging.md)。

| 前端 | 后端 |
| ----- | ----- |
| `api.register` / `api.login` | `POST /api/auth/register`, `POST /api/auth/login` |
| `api.refresh` | `POST /api/auth/refresh` |
| `api.listConversations` | `GET /api/conversations?limit=&offset=` |
| `api.createConversation` | `POST /api/conversations` body `{ other_user_id }` |
| `api.getMessages` | `GET /api/conversations/:id/messages?limit=&offset=&before_id=` |
| `ws` 连接 | `GET /ws?token=<access_token>` |
| `sendMessage` | `{ type: "send_message", conversation_id, content }` |
| 订阅 new_message | 服务端 `{ type: "new_message", message }` |

Base URL 与 WebSocket 的 host 来自环境变量 `NEXT_PUBLIC_API_URL`（如 `http://localhost:8080`），WebSocket 使用同 host、`ws`/`wss` 协议。

---

## 重连策略与连接状态

```mermaid
stateDiagram-v2
  [*] --> disconnected
  disconnected --> connecting: connect()
  connecting --> connected: onopen
  connecting --> disconnected: onclose/onerror
  connected --> disconnected: onclose
  disconnected --> connecting: scheduleReconnect (backoff)
  note right of connecting: 重连前调用 auth.refresh()
  note right of disconnected: 指数退避 1s,2s,4s… 最大 30s
```

- **连接状态**：`disconnected` | `connecting` | `connected` | `error`，在 Header 展示文案（已连接 / 连接中… / 已断开 / 连接异常）。
- **重连**：`onclose` 或 `onerror` 后进入 `disconnected`，定时器按指数退避（1s、2s、4s… 最大 30s）执行：先 `auth.refresh()`，再 `connect()`。若 refresh 返回 401，由传入的 `onRefreshFailed` 回调处理（如跳转 `/login`）。
- **单例**：应用内通过 `getDefaultWSClient()` 使用同一 WebSocket 客户端；新消息通过 `addNewMessageListener` 订阅，聊天页按 `conversation_id` 过滤后追加到当前会话消息列表。

---

## 验收清单

与 roadmap 打勾项对应：

- [x] Set up React project（Next.js 14 + TypeScript + Tailwind，目录结构按前端设计文档）
- [x] Implement login/register UI（表单、错误展示、成功跳转）
- [x] Implement conversation list UI（分页列表、发起单聊、进入会话）
- [x] Implement chat interface（消息列表、加载更早、输入框与发送）
- [x] Implement WebSocket client connection（连接、send_message、new_message 订阅）
- [x] Add message sending/receiving UI（发送按钮、实时追加新消息）
- [x] Add basic error handling and loading states（loading 文案、inline 错误、401 刷新/跳转、WS 断开提示）
- [x] Add connection error handling and reconnection logic（客户端指数退避重连，见上节）

---

## 参考资料

- [Core Messaging (Backend)](../../../doc/feature/core-messaging.md)
- [Chat Frontend Technical Spec (ZH-CN)](../../../doc/frontend/chat-frontend-technical-spec.zh-cn.md)
- [Roadmap v1.0](../../../doc/design/v1.0/roadmap-v1.0.md)
