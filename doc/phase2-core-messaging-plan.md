# Phase 2 Core Messaging 前端实现计划

实现 roadmap [Phase 2: Core Messaging - Tasks](https://github.com/.../roadmap-v1.0.md) 中 Web Client (Basic) 及 WebSocket 客户端重连；实现完成后在 roadmap 对应项打勾。

---

## Table of Contents

- [实现范围与顺序](#实现范围与顺序)
- [文档输出](#文档输出)
- [Roadmap 打勾](#roadmap-打勾)

---

## 实现范围与顺序

- **lib**：types.ts → api.ts（REST）→ auth.ts（Token）→ ws.ts（WebSocket + 重连）
- **hooks**：useAuth、useConversation、useWebSocket
- **组件与页面**：ui（Button/Input）、layout（Header）、features（ConversationList、ChatPane、MessageInput）；登录/注册页、会话列表页、会话详情页；认证守卫与重定向
- **加载与错误**：列表/消息 loading、401 刷新或跳转登录、WebSocket 断开/重连状态展示

详见此前制定的实现计划（模块职责、API/协议依据、验收自检）。

---

## 文档输出

**所有专门文档均放在 `client/uim-react/doc/` 下**，符合项目 doc 规范（TOC、Mermaid、目录树格式见 monorepo `.cursor/rules/doc-rules.mdc`）。

| 文档 | 说明 | 内容要点 |
| ----- | ----- | -------- |
| **core-messaging-client.md** | Phase 2 前端实现说明 | 实现范围（登录/注册、会话列表、单聊、WebSocket、重连）；目录与模块职责（lib、hooks、components、app）；与后端 API/WebSocket 的对应（可引用 monorepo `doc/feature/core-messaging.md`）；重连策略与连接状态；验收清单（与 roadmap 打勾对应）。含 TOC，流程/架构可用 Mermaid。 |
| **deployment.md** | 前端构建与部署说明 | 环境变量（如 `NEXT_PUBLIC_API_URL`）；`npm run build`、静态导出或 Node 部署方式；与 monorepo 前端设计文档 §15 对应。含 TOC。 |

实现阶段完成后，在实现代码的同时产出上述两份文档，并删除本目录下占位用的 `.gitkeep`（若已无需要可保留空目录或移除）。

---

## Roadmap 打勾

- 在 `doc/design/v1.0/roadmap-v1.0.md` 中：
  - **WebSocket Infrastructure**：勾选「Add connection error handling and reconnection logic (reconnection is client-side…)」
  - **Web Client (Basic)**：勾选全部 7 项（Set up React project、login/register UI、conversation list UI、chat interface、WebSocket client、message send/receive UI、error/loading states）
  - **Deliverables**：将「⏸️ Basic web client」改为「✅ Basic web client」
