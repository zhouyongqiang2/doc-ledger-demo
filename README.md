# 文档台账管理（本地演示版）

轻量级文档台账管理应用，用于团队记录和管理文档。本版本为**纯前端本地演示版**：数据保存在浏览器 `localStorage`，无需登录与后端服务。

**在线体验**：https://zhouyongqiang2.github.io/doc-ledger-demo/

## 界面预览

| 列表页（桌面端） | 详情页（桌面端） |
|---|---|
| ![列表页（桌面端）](./screenshots/01-list-desktop.png) | ![详情页（桌面端）](./screenshots/02-detail-desktop.png) |
| ![列表页（移动端）](./screenshots/03-list-mobile.png) | ![详情页（移动端）](./screenshots/04-detail-mobile.png) |

## 快速开始

```bash
npm install
npm run dev        # 开发预览
npm run build      # 生产构建，产物在 dist/
npm run preview    # 预览构建产物
```

> 环境变量：参见 `.env.example`（当前暂无变量，仅作 key 名称模板）。演示版不依赖任何密钥，所有数据保存在浏览器本地。

## 技术栈

- React 19 + TypeScript 5.9
- Vite 6（`base: "./"`，可部署到任意子路径，如 GitHub Pages）
- Tailwind CSS 4（`@tailwindcss/vite` 插件）

## 应用结构

```
.
├── index.html                 # HTML 入口
├── vite.config.ts             # Vite 配置（监听 0.0.0.0:5317）
├── comate.json                # 平台打包配置（framework / command）
├── .env.example               # 环境变量名称模板（当前暂无变量）
├── LICENSE                    # MIT 许可证
├── .github/workflows/
│   └── deploy.yml             # 推送 main 后自动构建并部署到 GitHub Pages
├── src/
│   ├── main.tsx               # 应用挂载
│   ├── App.tsx                # 路由（hash）+ 全局状态 + 权限判定
│   ├── index.css              # Tailwind 设计令牌与全局样式
│   ├── types.ts               # 数据模型与权限函数 canEdit
│   ├── lib/
│   │   ├── storage.ts         # localStorage 读写 + 演示种子数据
│   │   ├── aiSummary.ts       # AI 摘要生成（本地规则化模拟）
│   │   └── format.ts          # 日期与样式工具
│   ├── components/
│   │   ├── AppHeader.tsx      # 顶栏 + 演示身份切换
│   │   ├── Badges.tsx         # 文档类型 / 状态徽标
│   │   ├── DocFormDialog.tsx  # 新增 / 编辑弹窗
│   │   └── Toast.tsx          # 轻提示
│   └── pages/
│       ├── DocListPage.tsx    # 列表页（概览 + 搜索 + 筛选 + 表格/卡片）
│       └── DocDetailPage.tsx  # 详情页（完整信息 + AI 摘要 + 操作区）
└── screenshots/               # 页面原型截图
```

## 数据模型

### DocRecord（文档台账记录）

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | string | 记录编号，如 `doc-2026-0001` |
| `name` | string | 文档名称（必填） |
| `fileUrl` | string | 文件链接，需以 http(s) 开头 |
| `type` | DocType | 文档类型：需求文档 / 设计文档 / 合同协议 / 会议纪要 / 测试报告 / 运营方案 |
| `status` | DocStatus | 状态：草稿 / 评审中 / 已发布 / 已归档 |
| `owner` | string | 责任人（必填） |
| `creatorId` / `creatorName` | string | 创建人账号与姓名 |
| `description` | string | 文档说明，作为 AI 摘要素材 |
| `tags` | string[] | 标签 |
| `aiSummary` | AiSummary \| null | AI 摘要结果 |
| `createdAt` / `updatedAt` | string(ISO) | 创建时间 / 更新时间 |

### AiSummary（AI 摘要）

| 字段 | 说明 |
|---|---|
| `core` | 核心内容：文档讲了什么 |
| `conclusion` | 主要结论：可以直接执行的判断 |
| `risks` | 风险或注意事项：需要提前规避的点 |
| `generatedAt` | 生成时间 |
| `generatedBy` | 触发人生成 |

### User（演示登录身份）

| 字段 | 说明 |
|---|---|
| `id` | 用户 ID，如 `u-1001` |
| `name` | 姓名 |
| `role` | 岗位 |
| `department` | 部门 |

## 权限模型

```ts
canEdit(record, user) = record.creatorId === user.id || record.owner === user.name
```

- 创建人、责任人：可编辑记录、删除记录、生成并保存 AI 摘要。
- 其他成员：仅可查看，编辑与生成按钮置灰并给出原因提示。
- 右上角「身份切换」用于在演示环境中切换三个账号，验证越权拦截效果。

## 交互逻辑

1. **列表页**：顶部四张统计卡（总数 / 已发布 / 评审中 / 已生成摘要）；搜索框支持文档名称、责任人、标签、说明的模糊匹配；支持文档类型、状态下拉筛选与「我负责的」快捷筛选；筛选后展示「重置筛选」。
2. **新增 / 编辑**：弹窗表单，校验文档名称与责任人必填、文件链接协议；支持标签回车添加与删除；保存后自动刷新 `updatedAt` 并给出轻提示。
3. **详情页**：展示类型、状态、责任人、创建人、文件链接、创建/更新时间、文档说明；点击「生成 AI 摘要」进入加载态，约 1 秒后按「核心内容 / 主要结论 / 风险或注意事项」三段式渲染，并自动写回当前记录（同时刷新更新时间）。
4. **路由**：`#/` 列表，`#/doc/:id` 详情，支持浏览器前进后退。
5. **响应式**：≥768px 使用表格布局，移动端自动切换为卡片列表与纵向信息流。

## 生产化改造建议

| 演示版实现 | 生产实现 |
|---|---|
| `localStorage` 持久化 | AppBase 数据库 `documents` 表 + 行级权限（RLS） |
| 顶栏切换演示身份 | 接入 WPS 365 登录，`currentUser` 来自登录态 |
| `lib/aiSummary.ts` 规则化摘要 | 服务端 `POST /api/ai/summary` 调用大模型，密钥走服务端环境变量 |
| 前端 `canEdit` 判定 | 服务端二次校验写入权限，前端仅做展示控制 |
