# Personal Smart Assistant 🤖

一款全能型个人智能助手 Web App，支持 AI 对话、AI 电话、智能资料库、手机联动等功能，内置 10 种语言。

## ✨ 功能特性

- 💬 **AI 智能对话** — 流式回复、多模式、语音输入、Markdown 渲染、语法纠错
- 📞 **AI 电话** — 语音通话模拟、场景对话、通话评分与总结
- 📁 **智能资料库** — 目录管理、AI 自动分类、文件导入自动整理
- 📱 **手机助手联动** — PWA 安装、剪贴板监控、语音悬浮球、分享接收、通知推送
- 🌍 **多语言支持** — 中文、英语、日语、韩语、法语、西班牙语、德语、俄语、阿拉伯语、葡萄牙语
- 🎨 **现代 UI** — 蓝紫渐变、卡片式布局、暗色模式、响应式设计

## 🛠️ 技术栈

- React 18 + TypeScript
- Vite 6 (构建工具)
- Tailwind CSS 3 (样式)
- react-i18next (国际化)
- React Router 6 (路由)

## 🚀 快速开始

### 本地运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

### 部署到 Vercel（推荐）

1. 将此项目推送到 GitHub
2. 访问 [vercel.com](https://vercel.com) 并登录
3. 点击 "New Project" → 导入此仓库
4. 点击 "Deploy"，等待部署完成
5. 获得 HTTPS 链接后，用手机打开即可安装到桌面

### 部署到 Netlify

```bash
npm run build
```

将 `dist` 目录拖拽到 [Netlify Drop](https://app.netlify.com/drop) 即可。

## 📱 安装到手机桌面

部署后（需 HTTPS），用手机浏览器打开：

**iPhone (Safari)：**
分享按钮 ⬆️ → 添加到主屏幕

**Android (Chrome)：**
右上角 ⋮ → 添加到主屏幕

安装后全屏运行，体验接近原生 App。

## 📂 项目结构

```
├── public/
│   ├── manifest.json       # PWA 配置
│   └── sw.js               # Service Worker
├── src/
│   ├── components/         # UI 组件
│   │   ├── chat/          # 对话组件
│   │   ├── phone/         # 电话组件
│   │   ├── library/       # 资料库组件
│   │   ├── pwa/           # PWA 组件
│   │   └── mobile/        # 手机端组件
│   ├── context/            # 全局状态
│   ├── hooks/              # 自定义 Hooks
│   ├── locales/            # 10 种语言翻译文件
│   ├── pages/              # 页面
│   ├── router/             # 路由配置
│   ├── services/           # 服务层（AI、存储等）
│   ├── App.tsx
│   ├── main.tsx
│   └── i18n.ts            # 国际化配置
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

## 📝 License

MIT
