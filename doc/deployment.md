# 前端构建与部署说明

本文档说明 UIM 聊天 Web 客户端（uim-react）的构建与部署方式，与 monorepo 前端设计文档 §15 对应。

---

## Table of Contents

- [环境变量](#环境变量)
- [构建](#构建)
- [部署方式](#部署方式)
- [与后端联调](#与后端联调)
- [参考资料](#参考资料)

---

## 环境变量

| 变量 | 说明 | 示例 |
| ----- | ----- | ----- |
| `NEXT_PUBLIC_API_URL` | 后端 API 与 WebSocket 基地址（协议 + host + 端口，无路径） | `http://localhost:8080` |

- 前端使用该变量作为 REST 请求的 base URL，并据此派生 WebSocket URL（同 host，协议为 `ws` 或 `wss`）。
- 复制项目根目录下的 `.env.local.example` 为 `.env.local` 并填写上述变量；`.env.local` 不提交版本库。

---

## 构建

在项目根目录（`client/uim-react/`）执行：

```bash
npm install
npm run build
```

- 产出位于 `.next/`，适用于 Node 服务托管（见下）。
- 若需静态导出，可在 `next.config.mjs` 中配置 `output: 'export'` 后执行 `npm run build`，静态文件将输出到 `out/`。

---

## 部署方式

### Node 服务托管（推荐）

- 构建后执行 `npm start`（或 `next start`），默认监听 3000 端口。
- 生产环境可设置 `PORT` 环境变量；反向代理（如 Nginx）将请求转发至该进程。

### 静态导出（可选）

- 在 `next.config.mjs` 中设置 `output: 'export'` 后执行 `npm run build`。
- 将 `out/` 目录部署至任意静态托管（如 Nginx、对象存储 + CDN）。
- 注意：使用静态导出时，需确保路由与数据获取方式兼容静态生成（如无服务端动态路由依赖）。

### 脚本

- `scripts/build.sh`：在项目根目录执行 `npm run build`。
- `scripts/deploy.sh`：占位，可按实际环境补充部署命令。

---

## 与后端联调

1. 启动后端（如 `make build && ./bin/uim-server` 或按 [deployment-guide-v1.0](../../../doc/design/v1.0/deployment-guide-v1.0.md) 操作）。
2. 将 `.env.local` 中 `NEXT_PUBLIC_API_URL` 指向后端地址（如 `http://localhost:8080`）。
3. 启动前端：`npm run dev`，访问 `http://localhost:3000`。
4. 注册/登录后可在会话列表发起单聊、在聊天页收发消息；WebSocket 断开时会自动重连。

---

## 参考资料

- [Next.js Deployment](https://nextjs.org/docs/app/building-your-application/deploying)
- [Chat Frontend Technical Spec (ZH-CN)](../../../doc/frontend/chat-frontend-technical-spec.zh-cn.md) §15 构建与部署
