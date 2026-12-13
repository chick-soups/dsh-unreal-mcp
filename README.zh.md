# dsh-unreal-mcp

[English](README.md) | 简体中文

一个 DeepSeek Harness（DSH）插件，用于把本地 Unreal Engine 编辑器（5.8+）内置的 MCP 服务接入 DSH，让 AI 以 `mcp__unreal-mcp__*` 工具的形式调用虚幻引擎的编辑器、蓝图、序列器、Python 等工具集。

## UE 5.8 与 5.9 的 MCP 区别

Unreal MCP 从 5.8 起就已内置于编辑器（实验性），但两个版本在默认状态和功能范围上有明显差别：

| 对比项 | UE 5.8 | UE 5.9 |
| --- | --- | --- |
| 插件状态 | 内置 `ModelContextProtocol`，但**默认禁用**，需在 `.uproject` 中启用 | **默认启用** |
| 自动启动服务 | 默认关闭，需手动开启「自动启动服务器」或执行 `ModelContextProtocol.StartServer` | 编辑器启动时**自动开启**，连接也更稳定 |
| 配置段名 | `[/Script/ModelContextProtocolEngine.ModelContextProtocolSettings]` | `[/Script/ModelContextProtocol.ModelContextProtocolSettings]` |
| 工具集范围 | 基础编辑器工具 | 扩展到渲染、源码管理、性能分析、调试、Gameplay 测试、几何体、音频、UI、关卡创建，并新增 Toolset Registry、知识库、Lore 与 Fab 工具集 |
| 外部客户端 | 需自行配置 MCP 客户端 | 新增 Unreal Assistant，可直接接入 Claude Code、Codex、Cursor 等外部 Agent |
| 传输方式 | Streamable HTTP / SSE | Streamable HTTP / SSE（均不支持 stdio、无鉴权、仅限本机连接） |

两个版本的默认端点一致，均为 `http://127.0.0.1:8000/mcp`，因此本插件对 5.8 和 5.9 都适用。区别仅在于 5.8 需要你在编辑器里启用插件并开启服务器，5.9 则开箱即用。

## 功能特性

- **自动桥接**：通过 DSH 官方 MCP 客户端，以 streamable-HTTP 方式连接本地 Unreal 编辑器。
- **可视化设置页**：在 DSH 的「设置 → Unreal MCP」中修改连接参数，无需手动编辑配置。
- **连接状态探测**：实时显示目标地址、检查时间和运行状态（运行中 / 已停止）。
- **一键重连**：保存设置后可立即重建 MCP 客户端连接，无需重启 DSH。
- **开机容错**：编辑尚未启动时 DSH 也能正常启动，编辑器起来后客户端会自动重连并同步工具。
- **多语言**：界面支持中文与英文，跟随 DSH 的语言设置。

## 工作原理

插件由两部分组成：

1. **宿主端**（`lib/index.js`）：在 DSH web 服务上注册 `POST /dsh-unreal-mcp/settings` 等路由，负责读写设置、探测连接状态、触发 MCP 客户端重连，以及拉起本地邮件客户端。
2. **客户端**（`lib/client.js`）：在设置页侧栏注册「Unreal MCP」页面，提供表单、状态卡片和右上角按钮。

连接地址固定为主机 `127.0.0.1`，只开放两个可配置项：

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| URL 路径（`serverUrlPath`） | `/mcp` | Unreal MCP 端点路径 |
| 端口（`serverPortNumber`） | `8000` | 编辑器 MCP 插件监听端口 |

组合后的默认地址为 `http://127.0.0.1:8000/mcp`。设置保存在 `$DSH_HOME/dsh-unreal-mcp.settings.json`（未设置 `DSH_HOME` 时为 `~/.dsh/dsh-unreal-mcp.settings.json`）。

## 安装

将本插件作为 bundle 安装到 DSH 桌面 profile，并启用以下两个入口：

- `unreal-mcp-plugin` → 本插件宿主端（`@sunflower/dsh-unreal-mcp`）
- `dsh-unreal-mcp` → DSH 官方 MCP 客户端（`@deepseek-ai/dsh-mcp-client`）

`cordis.patch.yml` 已包含这两行配置，正常情况下启用 bundle 即可自动接入。要求 DSH 版本 `>=0.2.0`。

## 使用方法

1. 启动 Unreal Engine 5.8+ 编辑器（5.8 需先在 `.uproject` 中启用 `ModelContextProtocol` 插件并开启自动启动服务器，5.9 默认已启用），确认其 MCP 插件正在监听 `127.0.0.1:8000`（如端口不同，请在设置页修改）。
2. 打开 DSH，进入「设置 → Unreal MCP」。
3. 在页面填写 URL 路径和端口，点击「保存」。页面上方会显示当前生效 URL 和已写入 profile 的 URL。
4. 在「服务状态」卡片确认地址为「运行中」。
5. 若修改过配置，点击「立即重连」让新地址即时生效。
6. 重连成功后，编辑器工具会以 `mcp__unreal-mcp__*` 前缀出现在 Agent 的可用工具列表中。

### 右上角按钮

- **版本号**：显示当前插件版本（读取自 `package.json`）。
- **GitHub 图标**：点击在新标签页打开项目仓库；鼠标悬停时图标与边框高亮。
- **邮件图标**：点击后尝试拉起系统默认邮件客户端（Windows `start mailto:` / macOS `open` / Linux `xdg-open`），同时把反馈邮箱复制到剪贴板，并在图标下方短暂显示「邮箱已复制，请粘贴到邮件客户端」提示（约 4 秒后自动消失）。即使系统没有配置默认邮件客户端，也可直接粘贴邮箱地址。

## 常见问题

- **服务状态一直显示「已停止」**：确认编辑器已启动、MCP 插件监听端口与设置页端口一致，且防火墙未拦截本地连接。若使用 5.8，请确认 `.uproject` 已启用 `ModelContextProtocol` 插件且「自动启动服务器」已打开（或在控制台执行 `ModelContextProtocol.StartServer`）；5.9 默认启用。
- **改了端口不生效**：保存后点击「立即重连」；若仍不生效，重启 DSH。
- **点击邮件图标没反应**：本插件会始终复制邮箱地址并给出提示；若系统未设置默认邮件客户端，请直接粘贴使用。

## 目录结构

```
.
├── lib/
│   ├── index.js      # 宿主端：HTTP 路由、状态探测、重连、邮件拉起
│   ├── client.js     # 客户端：设置页 UI 与右上角按钮
│   ├── settings.js   # 设置读写、校验、地址拼装、可达性探测
│   └── patch.js      # profile patch 层读写
├── locale/
│   ├── en.json       # 英文元信息
│   └── zh.json       # 中文元信息
├── cordis.patch.yml  # bundle 配置（宿主端 + MCP 客户端）
└── package.json
```
