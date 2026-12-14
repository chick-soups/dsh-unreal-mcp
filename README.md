# dsh-unreal-mcp

English | [简体中文](docs/readme/README_zh.md) | [日本語](docs/readme/README_ja.md) | [Español](docs/readme/README_es.md) | [Français](docs/readme/README_fr.md) | [Deutsch](docs/readme/README_de.md) | [Русский](docs/readme/README_ru.md) | [Português](docs/readme/README_pt.md)

A DeepSeek Harness (DSH) plugin that connects the built-in MCP service of a local Unreal Engine editor (5.8+) to DSH, letting AI call Unreal's editor, blueprint, sequencer and Python toolsets as `mcp__unreal-mcp__*` tools.

## Features
![](docs/ui.png)
- **Automatic bridge**: connects to the local Unreal editor over streamable HTTP via DSH's official MCP client.
- **Visual settings page**: change connection parameters in **Settings → Unreal MCP** without editing config by hand.
- **Connection status probe**: shows the target address, check time and running state (running / stopped) in real time.
- **One-click reconnect**: rebuild the MCP client connection right after saving, no DSH restart needed.
- **Startup tolerance**: when DSH is launched first, it automatically attempts to connect to Unreal Engine's MCP service within a certain period of time — as long as you open Unreal Engine within that window, the service connects automatically. If the gap is too long, you can initiate a connection with the **Reconnect now** button.
- **Multi-language UI**: the interface follows DSH's language setting and supports Chinese, English, Japanese, Spanish, French, German, Russian and Portuguese.
## Installation

The plugin is a normal DSH bundle. Install it with DSH's own plugin manager:

1. Open DSH Desktop → Settings → Plugins.
2. Add the bundle, pointing at either the published package name (`@chick-soups/dsh-unreal-mcp`), the repository (`github:chick-soups/dsh-unreal-mcp`), or a local checkout of this repo.
3. Restart DSH so the new patch layer is composed at startup.

For non-Electron profiles the CLI does the same thing:

```sh
dsh plugin --profile <profile> add github:chick-soups/dsh-unreal-mcp
```

The Electron app owns the desktop profile; the CLI refuses every command against it, including read-only ones. Use the GUI for desktop.

The bundle's `cordis.patch.yml` inserts both required rows automatically — `unreal-mcp-plugin` (this plugin's host side) and `dsh-unreal-mcp` (DSH's official MCP client, which ships with DSH). Requires DSH `>=0.2.0 <0.3.0-0 || >=0.3.0-rc.1`.

## Usage

1. Launch Unreal Engine 5.8+ (on 5.8, first enable the `ModelContextProtocol` plugin in `.uproject` and turn on auto-start; 5.9 enables it by default) and confirm its MCP plugin is listening on `127.0.0.1:8000` (change the port in the settings page if different).
2. Open DSH and go to **Settings → Unreal MCP**.
3. Fill in the URL path and port, then click **Save**. The page shows both the effective URL and the URL written into the profile.
4. Confirm the address shows **Running** in the service status card.
5. If you changed settings, click **Reconnect now** to apply the new address immediately.
6. After reconnecting, the editor tools appear in the agent's available tools with the `mcp__unreal-mcp__*` prefix.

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


## Troubleshooting

- **Status stays "Stopped"**: make sure the editor is running, the MCP plugin's port matches the settings page, and the firewall is not blocking the local connection. On 5.8, confirm the `.uproject` has the `ModelContextProtocol` plugin enabled and "Auto Start Server" is on (or run `ModelContextProtocol.StartServer` in the console); 5.9 enables it by default.
- **Changed port has no effect**: click **Reconnect now** after saving; if it still fails, restart DSH.
- **Mail icon does nothing**: the plugin always copies the email address and shows a tip; if no default mail client is set, just paste the address.
