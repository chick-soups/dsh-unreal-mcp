/**
 * dsh-unreal-mcp — UI copy chunk: Chinese (zh).
 *
 * One package-local chunk per language, declared in the client entry's `deps`
 * (lib/client.js), so the module system registers every dictionary before the
 * entry factory runs. The factory returns the dictionary itself: a synchronous
 * `require("./client.copy-zh.js")` yields exactly this table.
 */
window.__ModuleLoader__.load({
  // Must equal the package name: chunks resolve under the owning package.
  id: "@chick-soups/dsh-unreal-mcp",
  chunk: "client.copy-zh.js",
  factory: function () {
    return {
      nav: "Unreal MCP",
      title: "Unreal MCP 连接设置",
      pathLabel: "URL 路径",
      pathHint: "127.0.0.1 上的路径，例如 /mcp",
      portLabel: "端口",
      portHint: "1–65535",
      hostLabel: "生成的 URL",
      effective: "当前生效 URL",
      written: "profile patch 中已写入的 URL",
      checking: "正在加载设置…",
      hostDown: "无法连接 DSH 宿主",
      saving: "保存中…",
      saved: "已保存",
      saveFailed: "保存失败",
      saveBtn: "保存",
      resetBtn: "恢复默认值",
      invalid: "请先修正标红的输入项。",
      version: "插件版本",
      github: "在 GitHub 上查看本项目",
      npm: "在 npm 上查看本插件",
      feedback: "通过邮件发送建议",
      emailCopied: "邮箱已复制，请粘贴到邮件客户端",
      emailLaunchFailed: "无法打开邮件客户端，邮箱已复制",
      serviceState: "服务状态",
      running: "运行中",
      stopped: "已停止",
      unknown: "未知",
      address: "地址",
      checkedAt: "检查时间",
      detail: "详情",
      reconnectBtn: "立即重连",
      reconnecting: "重连中…",
      reconnectOk: "已重连",
      reconnectFailed: "重连失败",
    };
  },
});
