# EdgeOne Pages 函数: Supabase 数据库

此示例演示如何在 EdgeOne Pages 函数中使用 Supabase 数据库。

## 部署

[![使用 EdgeOne Pages 部署](https://cdnstatic.tencentcs.com/edgeone/pages/deploy.svg)](https://console.cloud.tencent.com/edgeone/pages/new?from=github&template=functions-supabase)

## 快速开始

### 环境变量

`SUPABASE_URL` 和 `SUPABASE_KEY` 需要添加到 **EdgeOne Pages 项目设置 → 环境变量** 中，并且 **Production** 和 **Preview** 两个环境都要配置。修改环境变量后需要 **重新部署** 才会生效。

本地开发时，请复制 `.env.example` 文件并重命名为 `.env`，然后填入您的 Supabase 相关信息。

```
SUPABASE_URL=https://your-supabase-url
SUPABASE_KEY=your-supabase-key
```

如果缺少 `SUPABASE_URL` 或 `SUPABASE_KEY`，页面会显示配置错误提示，而不是显示空表格，以便区分「未配置」和「数据库中没有数据」。

### 数据库设置

请在 Supabase 项目中创建 `users` 表，包含 `"First Name"`、`"Last Name"`、`Email`、`City`、`Country`、`Occupation` 等字段。`/users` 函数会查询该表的全部数据。

运行开发服务器：

```bash
edgeone pages dev
# 或
npm run dev
# 或
yarn dev
# 或
pnpm dev
# 或
bun dev
```

用浏览器打开 [http://localhost:3000](http://localhost:3000) 来查看结果。

您可以通过修改 `app/page.tsx` 开始编辑页面。文件编辑后页面会自动更新。

该项目使用 [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) 来自动优化并加载 Inter，这是一个自定义的 Google 字体。

## 了解更多

要了解有关 Next.js 的更多信息，请查看以下资源：

- [Next.js 文档](https://nextjs.org/docs) - 了解 Next.js 的功能和 API。
- [学习 Next.js](https://nextjs.org/learn) - 互动式 Next.js 教程。

您可以查看 [Next.js GitHub 仓库](https://github.com/vercel/next.js/) - 欢迎您的反馈和贡献！
