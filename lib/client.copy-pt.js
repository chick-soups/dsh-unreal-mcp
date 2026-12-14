/**
 * dsh-unreal-mcp — UI copy chunk: Portuguese (pt).
 *
 * One package-local chunk per language, declared in the client entry's `deps`
 * (lib/client.js), so the module system registers every dictionary before the
 * entry factory runs. The factory returns the dictionary itself: a synchronous
 * `require("./client.copy-pt.js")` yields exactly this table.
 */
window.__ModuleLoader__.load({
  // Must equal the package name: chunks resolve under the owning package.
  id: "@chick-soups/dsh-unreal-mcp",
  chunk: "client.copy-pt.js",
  factory: function () {
    return {
      nav: "Unreal MCP",
      title: "Conexão do Unreal MCP",
      pathLabel: "Caminho da URL",
      pathHint: "O caminho em 127.0.0.1, ex. /mcp",
      portLabel: "Porta",
      portHint: "1–65535",
      hostLabel: "URL resultante",
      effective: "URL efetiva",
      written: "URL atualmente no profile patch",
      checking: "Carregando configurações…",
      hostDown: "Não foi possível acessar o host do DSH",
      saving: "Salvando…",
      saved: "Salvo",
      saveFailed: "Falha ao salvar",
      saveBtn: "Salvar",
      resetBtn: "Restaurar padrões",
      invalid: "Corrija os campos destacados antes de salvar.",
      version: "Versão do plugin",
      github: "Ver este projeto no GitHub",
      npm: "Obter este plugin no npm",
      feedback: "Enviar uma sugestão por e-mail",
      emailCopied: "E-mail copiado — cole-o no seu aplicativo de e-mail",
      emailLaunchFailed: "Não foi possível abrir seu aplicativo de e-mail; e-mail copiado",
      serviceState: "Status do serviço",
      running: "Em execução",
      stopped: "Parado",
      unknown: "Desconhecido",
      address: "Endereço",
      checkedAt: "Verificado às",
      detail: "Detalhe",
      reconnectBtn: "Reconectar agora",
      reconnecting: "Reconectando…",
      reconnectOk: "Reconectado",
      reconnectFailed: "Falha ao reconectar",
    };
  },
});
