# 2026-07-24 — Figma 设计 V2（深色主题）

## 目的
将 Figma 导出的第二版 popup UI 设计（深色主题）落地。

## 设计来源
`/Users/danny/Downloads/Redesign interface for clarity/` (updated Figma Make export)

## 涉及文件
- popup.html — 深色主题完全重写
- popup.js — 逻辑适配

## 关键变更

### 视觉层
- 整体配色从浅色切换为深色：`#111` 底色、`#161616` 卡片、`#222`/`#252525` 分隔线
- Toggle 组件从滑动胶囊改为 ON/OFF 按钮（6px 圆点 + 文字），CSS `:has(input:checked)` 驱动状态切换
- 新增 Header 齿轮按钮（设置占位）
- 新增「当前页面」section：📌 + 域名显示 + 单独配置 toggle
- 自定义选择器新增「拾取」按钮（占位，未接入 content script）
- 站点列表新增搜索框，实时过滤 + "无匹配结果" 空态
- 站点项新增 favicon 占位图、bordered 删除按钮（hover 变红）
- Badge 新增蓝色边框样式
- Footer 保留绿色状态圆点

### 逻辑层
- per-site override 简化为单 toggle：ON → `siteSettings[hostname]=true`，OFF → `delete siteSettings[hostname]`
- 移除 `siteHide` / `siteActionContainer` 相关代码
- 新增 `siteSearch` input 实时过滤逻辑（client-side，基于 `display:none`）
- `loadSettings` 时设置 `currentHostnameDisplay` 文本
- 所有 toggle 使用 `:has()` CSS 无 JS 参与视觉切换
