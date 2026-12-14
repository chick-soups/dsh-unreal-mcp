/**
 * dsh-unreal-mcp — UI copy chunk: Japanese (ja).
 *
 * One package-local chunk per language, declared in the client entry's `deps`
 * (lib/client.js), so the module system registers every dictionary before the
 * entry factory runs. The factory returns the dictionary itself: a synchronous
 * `require("./client.copy-ja.js")` yields exactly this table.
 */
window.__ModuleLoader__.load({
  // Must equal the package name: chunks resolve under the owning package.
  id: "@chick-soups/dsh-unreal-mcp",
  chunk: "client.copy-ja.js",
  factory: function () {
    return {
      nav: "Unreal MCP",
      title: "Unreal MCP 接続設定",
      pathLabel: "URL パス",
      pathHint: "127.0.0.1 上のパス（例: /mcp）",
      portLabel: "ポート",
      portHint: "1–65535",
      hostLabel: "生成される URL",
      effective: "現在有効な URL",
      written: "profile patch に書き込まれている URL",
      checking: "設定を読み込み中…",
      hostDown: "DSH ホストに接続できませんでした",
      saving: "保存中…",
      saved: "保存しました",
      saveFailed: "保存に失敗しました",
      saveBtn: "保存",
      resetBtn: "デフォルトに戻す",
      invalid: "保存前に、ハイライトされた項目を修正してください。",
      version: "プラグインバージョン",
      github: "このプロジェクトを GitHub で表示",
      npm: "このプラグインを npm で入手",
      feedback: "メールで提案を送る",
      emailCopied: "メールアドレスをコピーしました — メールアプリに貼り付けてください",
      emailLaunchFailed: "メールアプリを開けませんでした。アドレスはコピー済みです",
      serviceState: "サービス状態",
      running: "実行中",
      stopped: "停止中",
      unknown: "不明",
      address: "アドレス",
      checkedAt: "確認日時",
      detail: "詳細",
      reconnectBtn: "今すぐ再接続",
      reconnecting: "再接続中…",
      reconnectOk: "再接続しました",
      reconnectFailed: "再接続に失敗しました",
    };
  },
});
