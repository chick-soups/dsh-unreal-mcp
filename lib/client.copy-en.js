/**
 * dsh-unreal-mcp — UI copy chunk: English (en).
 *
 * One package-local chunk per language, declared in the client entry's `deps`
 * (lib/client.js), so the module system registers every dictionary before the
 * entry factory runs. The factory returns the dictionary itself: a synchronous
 * `require("./client.copy-en.js")` yields exactly this table.
 */
window.__ModuleLoader__.load({
  // Must equal the package name: chunks resolve under the owning package.
  id: "@chick-soups/dsh-unreal-mcp",
  chunk: "client.copy-en.js",
  factory: function () {
    return {
      nav: "Unreal MCP",
      title: "Unreal MCP connection",
      pathLabel: "URL path",
      pathHint: "The path on 127.0.0.1, e.g. /mcp",
      portLabel: "Port",
      portHint: "1–65535",
      hostLabel: "Resulting URL",
      effective: "Effective URL",
      written: "URL currently in profile patch",
      checking: "Loading settings…",
      hostDown: "Could not reach the DSH host",
      saving: "Saving…",
      saved: "Saved",
      saveFailed: "Save failed",
      saveBtn: "Save",
      resetBtn: "Reset to defaults",
      invalid: "Fix the highlighted fields before saving.",
      version: "Plugin version",
      github: "View this project on GitHub",
      npm: "Get this plugin on npm",
      feedback: "Send a suggestion by email",
      emailCopied: "Email copied — paste it into your mail app",
      emailLaunchFailed: "Could not open your mail app; email copied",
      serviceState: "Service status",
      running: "Running",
      stopped: "Stopped",
      unknown: "Unknown",
      address: "Address",
      checkedAt: "Checked at",
      detail: "Detail",
      reconnectBtn: "Reconnect now",
      reconnecting: "Reconnecting…",
      reconnectOk: "Reconnected",
      reconnectFailed: "Reconnect failed",
    };
  },
});
