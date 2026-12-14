/**
 * dsh-unreal-mcp — UI copy chunk: Spanish (es).
 *
 * One package-local chunk per language, declared in the client entry's `deps`
 * (lib/client.js), so the module system registers every dictionary before the
 * entry factory runs. The factory returns the dictionary itself: a synchronous
 * `require("./client.copy-es.js")` yields exactly this table.
 */
window.__ModuleLoader__.load({
  // Must equal the package name: chunks resolve under the owning package.
  id: "@chick-soups/dsh-unreal-mcp",
  chunk: "client.copy-es.js",
  factory: function () {
    return {
      nav: "Unreal MCP",
      title: "Conexión de Unreal MCP",
      pathLabel: "Ruta URL",
      pathHint: "La ruta en 127.0.0.1, por ejemplo /mcp",
      portLabel: "Puerto",
      portHint: "1–65535",
      hostLabel: "URL resultante",
      effective: "URL efectiva",
      written: "URL actualmente en el profile patch",
      checking: "Cargando la configuración…",
      hostDown: "No se pudo conectar con el host de DSH",
      saving: "Guardando…",
      saved: "Guardado",
      saveFailed: "Error al guardar",
      saveBtn: "Guardar",
      resetBtn: "Restaurar valores predeterminados",
      invalid: "Corrige los campos resaltados antes de guardar.",
      version: "Versión del plugin",
      github: "Ver este proyecto en GitHub",
      npm: "Obtener este plugin en npm",
      feedback: "Enviar una sugerencia por correo",
      emailCopied: "Correo copiado — pégalo en tu aplicación de correo",
      emailLaunchFailed: "No se pudo abrir tu aplicación de correo; correo copiado",
      serviceState: "Estado del servicio",
      running: "En ejecución",
      stopped: "Detenido",
      unknown: "Desconocido",
      address: "Dirección",
      checkedAt: "Comprobado a las",
      detail: "Detalle",
      reconnectBtn: "Reconectar ahora",
      reconnecting: "Reconectando…",
      reconnectOk: "Reconectado",
      reconnectFailed: "Error al reconectar",
    };
  },
});
