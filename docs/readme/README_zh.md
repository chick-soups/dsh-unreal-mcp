# dsh-unreal-mcp

[English](../../README.md) | 简体中文 | [日本語](README_ja.md) | [Español](README_es.md) | [Français](README_fr.md) | [Deutsch](README_de.md) | [Русский](README_ru.md) | [Português](README_pt.md)

一个 DeepSeek Harness（DSH）插件，用于把本地 Unreal Engine 编辑器（5.8+）内置的 MCP 服务接入 DSH，让 AI 以 `mcp__unreal-mcp__*` 工具的形式调用虚幻引擎的编辑器、蓝图、序列器、Python 等工具集。

## 功能特性

![](../ui.png)

- **自动桥接**：通过 DSH 官方 MCP 客户端，以 streamable-HTTP 方式连接本地 Unreal 编辑器。
- **可视化设置页**：在 DSH 的「设置 → Unreal MCP」中修改连接参数，无需手动编辑配置。
- **连接状态探测**：实时显示目标地址、检查时间和运行状态（运行中 / 已停止）。
- **一键重连**：保存设置后可立即重建 MCP 客户端连接，无需重启 DSH。
- **开机容错**：在先启动DSH时，会在一定时间内自动尝试连接虚幻引擎的MCP服务，在这段时间内打开虚幻引擎，服务都能自动连接上。但如果间隔太久，可以通过重连按键发起连接。
- **多语言**：界面跟随 DSH 的语言设置，支持中文、英文、日语、西班牙语、法语、德语、俄语和葡萄牙语。

## 安装

本插件是一个普通的 DSH bundle，使用 DSH 自带的插件管理器安装：

1. 打开 DSH 桌面端 → 设置 → 插件。
2. 添加该 bundle，来源可以是已发布的包名（`@chick-soups/dsh-unreal-mcp`）、仓库地址（`github:chick-soups/dsh-unreal-mcp`），或本仓库的本地检出目录。
3. 重启 DSH，让新的 patch 配置层在启动时生效。

对于非 Electron 的 profile，CLI 也可以完成同样的安装：

```sh
dsh plugin --profile <profile> add github:chick-soups/dsh-unreal-mcp
```

Electron 应用独占 desktop profile；CLI 会拒绝针对它执行的任何命令，包括只读命令。桌面端请使用图形界面操作。

bundle 的 `cordis.patch.yml` 会自动插入所需的两行配置：`unreal-mcp-plugin`（本插件宿主端）和 `dsh-unreal-mcp`（DSH 官方 MCP 客户端，随 DSH 一起提供）。要求 DSH 版本 `>=0.2.0 <0.3.0-0 || >=0.3.0-rc.1`。

## 使用方法

1. 启动 Unreal Engine 5.8+ 编辑器（5.8 需先在 `.uproject` 中启用 `ModelContextProtocol` 插件并开启自动启动服务器，5.9 默认已启用），确认其 MCP 插件正在监听 `127.0.0.1:8000`（如端口不同，请在设置页修改）。
2. 打开 DSH，进入「设置 → Unreal MCP」。
3. 在页面填写 URL 路径和端口，点击「保存」。页面上方会显示当前生效 URL 和已写入 profile 的 URL。
4. 在「服务状态」卡片确认地址为「运行中」。
5. 若修改过配置，点击「立即重连」让新地址即时生效。
6. 重连成功后，编辑器工具会以 `mcp__unreal-mcp__*` 前缀出现在 Agent 的可用工具列表中。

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

## 常见问题

- **服务状态一直显示「已停止」**：确认编辑器已启动、MCP 插件监听端口与设置页端口一致，且防火墙未拦截本地连接。若使用 5.8，请确认 `.uproject` 已启用 `ModelContextProtocol` 插件且「自动启动服务器」已打开（或在控制台执行 `ModelContextProtocol.StartServer`）；5.9 默认启用。
- **改了端口不生效**：保存后点击「立即重连」；若仍不生效，重启 DSH。
- **点击邮件图标没反应**：本插件会始终复制邮箱地址并给出提示；若系统未设置默认邮件客户端，请直接粘贴使用。
