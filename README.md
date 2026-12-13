# dsh-unreal-mcp

English | [简体中文](README.zh.md)

A DeepSeek Harness (DSH) plugin that connects the built-in MCP service of a local Unreal Engine editor (5.8+) to DSH, letting AI call Unreal's editor, blueprint, sequencer and Python toolsets as `mcp__unreal-mcp__*` tools.

## Unreal MCP in 5.8 vs 5.9

Unreal MCP has been built into the editor since 5.8 (experimental), but the two versions differ in default state and feature scope:

| Aspect | UE 5.8 | UE 5.9 |
| --- | --- | --- |
| Plugin status | Built-in `ModelContextProtocol`, but **disabled by default** — enable it in `.uproject` | **Enabled by default** |
| Auto-start server | Off by default; enable "Auto Start Server" or run `ModelContextProtocol.StartServer` manually | Starts **automatically** with the editor, with more reliable connections |
| Config section | `[/Script/ModelContextProtocolEngine.ModelContextProtocolSettings]` | `[/Script/ModelContextProtocol.ModelContextProtocolSettings]` |
| Toolset scope | Basic editor tools | Expanded to rendering, source control, profiling, debugging, gameplay testing, geometry, audio, UI and level creation, plus Toolset Registry, Knowledge Base, Lore and Fab toolsets |
| External clients | Configure your own MCP client | Adds Unreal Assistant, connecting external agents such as Claude Code, Codex and Cursor |
| Transports | Streamable HTTP / SSE | Streamable HTTP / SSE (no stdio, no auth, local machine only) |

Both versions share the same default endpoint, `http://127.0.0.1:8000/mcp`, so this plugin works with both 5.8 and 5.9. The only difference is that 5.8 requires you to enable the plugin and start the server in the editor, while 5.9 works out of the box.

## Features

- **Automatic bridge**: connects to the local Unreal editor over streamable HTTP via DSH's official MCP client.
- **Visual settings page**: change connection parameters in **Settings → Unreal MCP** without editing config by hand.
- **Connection status probe**: shows the target address, check time and running state (running / stopped) in real time.
- **One-click reconnect**: rebuild the MCP client connection right after saving, no DSH restart needed.
- **Startup tolerance**: DSH starts even before the editor is up; the client reconnects and syncs tools automatically once the editor is running.
- **Bilingual UI**: the interface supports Chinese and English, following DSH's language setting.

## How it works

The plugin has two halves:

1. **Host side** (`lib/index.js`): registers routes such as `POST /dsh-unreal-mcp/settings` on the DSH web server; reads/writes settings, probes connection status, triggers MCP client reconnects and launches the local mail client.
2. **Client side** (`lib/client.js`): registers the "Unreal MCP" page in the settings sidebar, providing the form, status card and top-right buttons.

The host is fixed to `127.0.0.1`, leaving only two configurable values:

| Setting | Default | Description |
| --- | --- | --- |
| URL path (`serverUrlPath`) | `/mcp` | Path of the Unreal MCP endpoint |
| Port (`serverPortNumber`) | `8000` | Port the editor's MCP plugin listens on |

The combined default address is `http://127.0.0.1:8000/mcp`. Settings are stored in `$DSH_HOME/dsh-unreal-mcp.settings.json` (or `~/.dsh/dsh-unreal-mcp.settings.json` when `DSH_HOME` is not set).

## Installation

Install this plugin as a bundle into the DSH desktop profile and enable these two entries:

- `unreal-mcp-plugin` → this plugin's host side (`@sunflower/dsh-unreal-mcp`)
- `dsh-unreal-mcp` → DSH's official MCP client (`@deepseek-ai/dsh-mcp-client`)

`cordis.patch.yml` already contains both rows, so enabling the bundle normally wires everything up automatically. Requires DSH `>=0.2.0`.

## Usage

1. Launch Unreal Engine 5.8+ (on 5.8, first enable the `ModelContextProtocol` plugin in `.uproject` and turn on auto-start; 5.9 enables it by default) and confirm its MCP plugin is listening on `127.0.0.1:8000` (change the port in the settings page if different).
2. Open DSH and go to **Settings → Unreal MCP**.
3. Fill in the URL path and port, then click **Save**. The page shows both the effective URL and the URL written into the profile.
4. Confirm the address shows **Running** in the service status card.
5. If you changed settings, click **Reconnect now** to apply the new address immediately.
6. After reconnecting, the editor tools appear in the agent's available tools with the `mcp__unreal-mcp__*` prefix.

### Top-right buttons

- **Version**: shows the current plugin version (read from `package.json`).
- **GitHub icon**: opens the project repository in a new tab; the icon and border highlight on hover.
- **Mail icon**: tries to launch the system default mail client (Windows `start mailto:` / macOS `open` / Linux `xdg-open`), copies the feedback email to the clipboard, and briefly shows a "Email copied — paste it into your mail app" tip below the icon (auto-dismisses after about 4 seconds). Even if no default mail client is configured, you can paste the address directly.

## Troubleshooting

- **Status stays "Stopped"**: make sure the editor is running, the MCP plugin's port matches the settings page, and the firewall is not blocking the local connection. On 5.8, confirm the `.uproject` has the `ModelContextProtocol` plugin enabled and "Auto Start Server" is on (or run `ModelContextProtocol.StartServer` in the console); 5.9 enables it by default.
- **Changed port has no effect**: click **Reconnect now** after saving; if it still fails, restart DSH.
- **Mail icon does nothing**: the plugin always copies the email address and shows a tip; if no default mail client is set, just paste the address.

## Directory structure

```
.
├── lib/
│   ├── index.js      # host: HTTP routes, status probe, reconnect, mail launch
│   ├── client.js     # client: settings UI and top-right buttons
│   ├── settings.js   # settings I/O, validation, URL assembly, reachability probe
│   └── patch.js      # profile patch layer read/write
├── locale/
│   ├── en.json       # English metadata
│   └── zh.json       # Chinese metadata
├── cordis.patch.yml  # bundle config (host + MCP client)
└── package.json
```
