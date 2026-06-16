# Cherry Studio Tools

这是一个包含两个实用工具的集合，方便你将 Chatbox 对话迁移到 Cherry Studio。

## 工具列表

### 1. Cherry Studio 魔改版 (Modified Cherry Studio)

基于 Cherry Studio 官方版本修改，新增以下特性：
- ✅ 支持导入 **Markdown 格式**的聊天记录
- ✅ 支持 **可折叠的思维链**（使用 `:::thinking` 代码块）
- ✅ 支持**批量导入多个 Markdown 文件**，并合并到同一个助手
- ✅ 与官方版本数据完全互通

### 2. Chatbox 转 Markdown 转换器

用于将 Chatbox 导出的单个对话（含分支）拆分为多个 Markdown 文件，便于导入 Cherry Studio。

- ✅ 自动识别 Chatbox 的分支结构
- ✅ 每个分支生成一个独立的 Markdown 文件
- ✅ 支持 `:::thinking` 思维链标记
- ✅ 生成分支结构树图（`分支结构.txt`）

## 下载与使用

请在 [Releases](https://github.com/winter-melon1145/cherry-studio-tools/releases) 页面下载最新的绿色版压缩包，解压后直接运行即可。

### Cherry Studio 魔改版使用说明

1. 解压 `cherry-studio-branch.zip`，运行 `Cherry Studio.exe`。
2. 点击“导入”按钮，选择你准备好的 Markdown 文件（格式见下）。
3. 支持批量导入，可勾选“合并到同一个助手”。

### Chatbox 转换器使用说明

1. 从 Chatbox 导出单个对话（JSON 格式）。
2. 打开转换器，选择 JSON 文件，选择输出目录，点击“转换”。
3. 转换后会在输出目录生成以对话名命名的文件夹，内含各分支的 Markdown 文件和分支结构树。

## Markdown 格式说明

- **标题**：`## User` 和 `## Assistant`
- **思维链**：在 `## Assistant` 下方使用 `:::thinking` 代码块包裹思考内容
- 示例：
  ````markdown
  ## User
  1+1等于几？

  ## Assistant
  :::thinking
  这是一个简单加法问题。
  :::
  1+1等于2。

### 开源协议
本项目基于 GPL-3.0 开源协议，欢迎 Star、Fork、提 Issue。

### 免责声明
本工具仅供学习交流使用，请勿用于非法用途。

使用前请务必备份原始数据，因操作不当导致的数据丢失本工具不承担责任。

转换器不会联网上传任何隐私数据，请放心使用。

### 致谢
[Cherry Studio 原版项目](https://github.com/CherryHQ/cherry-studio)

[Chatbox 对话工具](https://chatboxai.app/zh)
