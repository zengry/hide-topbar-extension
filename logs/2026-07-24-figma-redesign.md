# 2026-07-24 — Figma 设计落地

## 目的
将 Figma 导出的 popup UI 设计落地为 Chrome 扩展的 popup.html + popup.js。

## 涉及文件
- popup.html — 完全重写
- popup.js — 新增交互逻辑

## 设计来源
`/Users/danny/Downloads/Redesign interface for clarity/` (Figma Make 导出)

## 关键变更

### popup.html — 视觉层
- 宽度 360px → 380px，新增 12px 外边距 card 容器，16px 圆角 + 阴影
- 新增 Header：蓝色渐变 app 图标 + "TopBar Hider" 标题 + 副标题
- 所有 native checkbox 替换为自定义 toggle switch（36×20px，蓝色激活态，CSS transition）
- "覆盖此网站设置" 卡片使用浅蓝背景（`#f8f9ff`）和蓝灰边框（`#e8ecf8`），视觉上与父级区分
- "已单独设置的网站" 新增计数 badge，列表空时显示 "暂无记录"
- 列表项添加：globe SVG 图标、域名文本、状态文案（"隐藏中"/"显示中"）、inline toggle、× 删除按钮
- 底部 footer 带绿色状态圆点 + "已就绪"
- 系统字体栈（`system-ui`），不依赖外部 Google Fonts（避免 CSP 问题）

### popup.js — 交互层
- 新增 `toggleSite(hostname)` / `removeSite(hostname)`：从站点列表直接操作 storage
- 新增事件委托：`siteList` 容器上监听 `change`（toggle）和 `click`（delete），动态渲染元素无需重新绑定
- 新增 `escapeHtml()` 工具函数，防止 XSS
- 新增 Enter 键触发添加自定义选择器
- `renderSiteList` 重写：生成带 globe 图标 + status + toggle + delete 的交互式列表项
- `renderCustomList` 重写：使用 `site-item` 样式类保持视觉一致
- 修复 `loadSettings` 中 stale 引用：`#status` → `.status-text`
