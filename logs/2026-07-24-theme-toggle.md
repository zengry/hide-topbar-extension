# 2026-07-24 — 主题切换

## 目的
为 popup 增加深色/浅色主题手动切换。

## 涉及文件
- popup.html — CSS 变量迁移 + 主题按钮
- popup.js — 主题状态管理

## 关键变更

### CSS 变量体系
- `:root` 定义深色主题（默认），`.light` 覆盖为浅色
- 迁移的变量（37 个）：`--bg`、`--card-bg`、`--text-primary` 到 `--empty-color` 等
- 保留不变的硬编码值：蓝色系 accent（`#2563eb`/`#3b82f6`/`#60a5fa`）、绿色状态（`#22c55e`）、红色 hover（`#ef4444`）
- toggle-btn 的 ON 状态固定蓝色，OFF 状态通过 `--toggle-off-*` 变量切换

### 主题按钮
- Header 右侧新增 ☀️/🌙 图标按钮（`.icon-btn`）
- 深色模式下显示太阳图标（提示可切浅色），浅色模式下显示月亮（提示可切深色）
- 点击切换 `body.light` class + 保存 `theme` 到 `chrome.storage.sync`
- 初始化时读取 storage，默认 `dark`
