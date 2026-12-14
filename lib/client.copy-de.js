/**
 * dsh-unreal-mcp — UI copy chunk: German (de).
 *
 * One package-local chunk per language, declared in the client entry's `deps`
 * (lib/client.js), so the module system registers every dictionary before the
 * entry factory runs. The factory returns the dictionary itself: a synchronous
 * `require("./client.copy-de.js")` yields exactly this table.
 */
window.__ModuleLoader__.load({
  // Must equal the package name: chunks resolve under the owning package.
  id: "@chick-soups/dsh-unreal-mcp",
  chunk: "client.copy-de.js",
  factory: function () {
    return {
      nav: "Unreal MCP",
      title: "Unreal MCP Verbindungseinstellungen",
      pathLabel: "URL-Pfad",
      pathHint: "Der Pfad auf 127.0.0.1, z. B. /mcp",
      portLabel: "Port",
      portHint: "1–65535",
      hostLabel: "Resultierende URL",
      effective: "Aktuell gültige URL",
      written: "Derzeit im profile patch geschriebene URL",
      checking: "Einstellungen werden geladen…",
      hostDown: "DSH-Host nicht erreichbar",
      saving: "Wird gespeichert…",
      saved: "Gespeichert",
      saveFailed: "Speichern fehlgeschlagen",
      saveBtn: "Speichern",
      resetBtn: "Auf Standard zurücksetzen",
      invalid: "Bitte korrigieren Sie die markierten Felder vor dem Speichern.",
      version: "Plugin-Version",
      github: "Dieses Projekt auf GitHub ansehen",
      npm: "Dieses Plugin auf npm laden",
      feedback: "Einen Vorschlag per E-Mail senden",
      emailCopied: "E-Mail-Adresse kopiert — in die Mail-App einfügen",
      emailLaunchFailed: "Mail-App konnte nicht geöffnet werden; E-Mail-Adresse kopiert",
      serviceState: "Dienststatus",
      running: "Wird ausgeführt",
      stopped: "Gestoppt",
      unknown: "Unbekannt",
      address: "Adresse",
      checkedAt: "Geprüft am",
      detail: "Details",
      reconnectBtn: "Jetzt neu verbinden",
      reconnecting: "Neu verbinden…",
      reconnectOk: "Neu verbunden",
      reconnectFailed: "Neuverbindung fehlgeschlagen",
    };
  },
});
