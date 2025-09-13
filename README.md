### Base Extension · 媒体预览

一个用于在飞书 Base 边栏中预览附件（图片/音频/视频）的轻量插件。选中附件字段的单元格后，自动拉取可预览文件并内嵌播放，支持一键下载全部。

### 功能
- **多媒体预览**: 图片、音频、视频开箱即用
- **格式支持**: mp3、ogg、wav、m4a、aac、flac、mp4、webm、mov、mkv、jpg、jpeg、png、gif、webp、bmp、svg
- **自动识别**: 基于 MIME/后缀推断类型
- **信息展示**: 显示文件大小；音视频显示时长
- **下载能力**: 单文件下载与“下载全部”（浏览器可能首次要求允许多文件下载/弹窗）

### 快速开始
1. 安装依赖
   ```bash
   npm i
   ```
2. 本地开发（Vite）
   ```bash
   npm run dev
   ```
3. 构建与本地预览
   ```bash
   npm run build
   npm run preview
   ```

### 在 Base 中使用
- 将构建产物部署到任意静态托管（如 GitHub Pages、Vercel、Cloudflare Pages），入口为 `dist/index.html`
- 在 Base 开放平台为你的插件配置线上入口 URL（指向上述托管地址）
- 在 Base 表格中选中一个附件字段的单元格，边栏会自动展示可预览媒体及下载按钮

### 开发提示
- **必须在 Base 环境中运行**: 本项目依赖 `@lark-base-open/js-sdk` 的 `bitable` 对象；直接用浏览器打开 `index.html` 无法正常获取数据
- **国际化（可选）**: 取消注释 `src/index.ts` 中的 `import './locales/i18n'` 即可启用；词条位于 `src/locales/zh.ts` 与 `src/locales/en.ts`
- **相对路径**: `vite.config.js` 已设置 `base: './'`，便于将 `dist/` 直接作为静态站点根目录托管

### 技术栈
- **构建**: Vite + TypeScript
- **UI**: Bootstrap, reset-css
- **运行时**: jQuery
- **Base SDK**: `@lark-base-open/js-sdk`
- **i18n（可选）**: i18next, jquery-i18next, language detector
