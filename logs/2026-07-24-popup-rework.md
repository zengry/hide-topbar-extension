# 2026-07-24 — Popup UI 重构

## 目的
重写 popup 交互逻辑，解决站点覆盖状态模糊、自定义选择器无法使用的问题。

## 涉及文件
- popup.html — UI 结构调整
- popup.js — 交互逻辑重写

## 关键变更
### popup.html
- 宽度 340px → 360px
- 站点设置拆分为两步：`siteOverride`（启用覆盖）+ `siteHide`（隐藏/显示）
- 自定义选择器改为完整列表展示，新增 `#customList` 容器
- 样式调整：`.item`、`.delete` 类，边框色统一

### popup.js
- 站点覆盖逻辑重写：`siteOverride` checked 时显示子选项，取消时 `delete` 存储条目
- 自定义选择器完整支持：添加 / 删除 / 渲染，存储于 `customSelectors` 字段
- 提取 `saveAndNotify()` 公用方法，减少冗余
- 移除死代码
- `setTimeout` 暂保留（待后续替换为 callback 模式）

## 遗留问题
- `content.js` 尚未读取 `customSelectors`，自定义选择器不会实际生效
- `setTimeout` 脆皮 loading 模式待修复
- storage 操作缺少 error 处理
