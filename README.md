This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app). It is the UIM chat web client; the technical design is in the monorepo: `doc/frontend/chat-frontend-technical-spec.zh-cn.md` (relative to repo root).

## 初始化过程（Project Initialization）

本项目按以下步骤初始化，便于复现或在新环境搭建：

1. **使用官方脚手架**
   - 在仓库根目录 `client/uim-react/` 下执行：
   ```bash
   npx create-next-app@14 . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --turbopack --yes
   ```
   - 生成并保留脚手架提供的：`app/layout.tsx`、`app/page.tsx`、`app/globals.css`、`next.config.mjs`、`tailwind.config.ts`、`tsconfig.json`、`package.json` 及 PostCSS/ESLint 配置等。

2. **按前端设计文档补全目录与占位**
   - 参考 monorepo 中 `doc/frontend/chat-frontend-technical-spec.zh-cn.md` 第 9 节「目录结构」：
   - 新增路由与占位页：`app/(auth)/login`、`app/(auth)/register`、`app/(chat)/conversations`、`app/(chat)/conversations/[id]`，以及 `app/(chat)/layout.tsx`。
   - 新增目录与占位文件：`components/ui/`、`components/layout/`、`components/features/`（`.gitkeep`）；`lib/api.ts`、`lib/ws.ts`、`lib/auth.ts`、`lib/types.ts`；`hooks/useAuth.ts`、`useConversation.ts`、`useWebSocket.ts`；`doc/`、`scripts/build.sh`、`scripts/deploy.sh`、`.env.local.example`。
   - 以上仅为占位，不实现具体需求；业务实现以后续迭代为准。

3. **验证**
   - 执行 `npm run build` 确保可成功构建。

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
