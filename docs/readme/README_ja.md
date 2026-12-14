# dsh-unreal-mcp

[English](../../README.md) | [简体中文](README_zh.md) | 日本語 | [Español](README_es.md) | [Français](README_fr.md) | [Deutsch](README_de.md) | [Русский](README_ru.md) | [Português](README_pt.md)

ローカルの Unreal Engine エディター（5.8+）に内蔵された MCP サービスを DeepSeek Harness (DSH) に接続するプラグインで、AI が Unreal のエディター、ブループリント、シーケンサー、Python の各ツールセットを `mcp__unreal-mcp__*` ツールとして呼び出せるようにします。

## 機能
![](../ui.png)
- **自動ブリッジ**：DSH 公式の MCP クライアント経由で、Streamable HTTP によりローカルの Unreal エディターに接続します。
- **ビジュアル設定ページ**：**設定 → Unreal MCP** で接続パラメーターを変更でき、設定を手で編集する必要はありません。
- **接続状態の監視**：接続先アドレス、確認時刻、実行状態（実行中 / 停止中）をリアルタイムに表示します。
- **ワンクリック再接続**：保存後すぐに MCP クライアントの接続を再確立でき、DSH の再起動は不要です。
- **起動順の許容**：DSH を先に起動した場合も、一定時間内は Unreal Engine の MCP サービスへの接続を自動的に試みます。その期間内に Unreal Engine を起動すれば、サービスには自動的に接続されます。間隔が長すぎる場合は、**今すぐ再接続** ボタンで接続を開始できます。
- **多言語 UI**：インターフェースは DSH の言語設定に従い、中国語・英語・日本語・スペイン語・フランス語・ドイツ語・ロシア語・ポルトガル語に対応します。
## インストール

本プラグインは通常の DSH bundle です。DSH 標準のプラグインマネージャーでインストールします。

1. DSH デスクトップ → 設定 → プラグイン を開きます。
2. bundle を追加します。ソースには、公開済みのパッケージ名（`@chick-soups/dsh-unreal-mcp`）、リポジトリ（`github:chick-soups/dsh-unreal-mcp`）、またはこのリポジトリのローカルチェックアウトのいずれかを指定します。
3. DSH を再起動し、起動時に新しい patch レイヤーが組み込まれるようにします。

Electron 以外の profile では、CLI でも同じことができます。

```sh
dsh plugin --profile <profile> add github:chick-soups/dsh-unreal-mcp
```

Electron アプリは desktop profile を専有しており、CLI はそれに対するすべてのコマンド（読み取り専用のコマンドも含む）を拒否します。デスクトップでは GUI を使ってください。

bundle の `cordis.patch.yml` は、必要な 2 行の設定 —— `unreal-mcp-plugin`（本プラグインのホスト側）と `dsh-unreal-mcp`（DSH に同梱される DSH 公式 MCP クライアント）—— を自動的に挿入します。DSH バージョン `>=0.2.0 <0.3.0-0 || >=0.3.0-rc.1` が必要です。

## 使い方

1. Unreal Engine 5.8+ を起動します（5.8 の場合は、まず `.uproject` で `ModelContextProtocol` プラグインを有効にし、自動起動をオンにします。5.9 ではデフォルトで有効です）。MCP プラグインが `127.0.0.1:8000` を待機していることを確認します（ポートが異なる場合は設定ページで変更してください）。
2. DSH を開き、**設定 → Unreal MCP** に移動します。
3. URL パスとポートを入力し、**保存** をクリックします。ページには、実際に有効な URL と profile に書き込まれた URL の両方が表示されます。
4. サービス状態カードで、アドレスが **実行中** と表示されていることを確認します。
5. 設定を変更した場合は、**今すぐ再接続** をクリックして新しいアドレスをすぐに反映します。
6. 再接続後、エディターのツールは `mcp__unreal-mcp__*` プレフィックス付きで、エージェントの利用可能なツールに表示されます。

## UE 5.8 と 5.9 における Unreal MCP の違い

Unreal MCP は 5.8 からエディターに組み込まれています（実験的機能）。ただし、両バージョンではデフォルトの状態と機能範囲に違いがあります。

| 項目 | UE 5.8 | UE 5.9 |
| --- | --- | --- |
| プラグインの状態 | `ModelContextProtocol` を内蔵しているが**デフォルトでは無効** —— `.uproject` で有効にする | **デフォルトで有効** |
| サーバーの自動起動 | デフォルトではオフ。「Auto Start Server」を有効にするか、`ModelContextProtocol.StartServer` を手動で実行する | エディター起動時に**自動的に**起動し、接続もより安定 |
| 設定セクション | `[/Script/ModelContextProtocolEngine.ModelContextProtocolSettings]` | `[/Script/ModelContextProtocol.ModelContextProtocolSettings]` |
| ツールセットの範囲 | 基本的なエディターツール | レンダリング、ソース管理、プロファイリング、デバッグ、Gameplay テスト、ジオメトリ、オーディオ、UI、レベル作成に拡張され、さらに Toolset Registry、Knowledge Base、Lore、Fab の各ツールセットを追加 |
| 外部クライアント | 自分で MCP クライアントを構成する | Unreal Assistant を追加し、Claude Code、Codex、Cursor などの外部エージェントを接続可能 |
| トランスポート | Streamable HTTP / SSE | Streamable HTTP / SSE（stdio は非対応、認証なし、ローカルマシンのみ） |

両バージョンは同じデフォルトエンドポイント `http://127.0.0.1:8000/mcp` を共有するため、本プラグインは 5.8 と 5.9 のどちらでも動作します。違いは、5.8 ではエディターでプラグインを有効にしてサーバーを起動する必要があるのに対し、5.9 ではすぐに使えることだけです。


## トラブルシューティング

- **状態が「停止中」のまま**：エディターが起動していること、MCP プラグインのポートが設定ページのポートと一致していること、ファイアウォールがローカル接続を遮断していないことを確認してください。5.8 の場合は、`.uproject` で `ModelContextProtocol` プラグインが有効で「Auto Start Server」がオンになっていることも確認してください（またはコンソールで `ModelContextProtocol.StartServer` を実行）。5.9 ではデフォルトで有効です。
- **変更したポートが反映されない**：保存後に **今すぐ再接続** をクリックしてください。それでも失敗する場合は、DSH を再起動してください。
- **メールアイコンをクリックしても反応がない**：本プラグインは常にメールアドレスをコピーしてメッセージを表示します。デフォルトのメールクライアントが設定されていない場合は、アドレスを直接貼り付けてください。
