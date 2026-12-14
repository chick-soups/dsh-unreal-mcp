/**
 * dsh-unreal-mcp — UI copy chunk: French (fr).
 *
 * One package-local chunk per language, declared in the client entry's `deps`
 * (lib/client.js), so the module system registers every dictionary before the
 * entry factory runs. The factory returns the dictionary itself: a synchronous
 * `require("./client.copy-fr.js")` yields exactly this table.
 */
window.__ModuleLoader__.load({
  // Must equal the package name: chunks resolve under the owning package.
  id: "@chick-soups/dsh-unreal-mcp",
  chunk: "client.copy-fr.js",
  factory: function () {
    return {
      nav: "Unreal MCP",
      title: "Connexion à Unreal MCP",
      pathLabel: "Chemin d'URL",
      pathHint: "Le chemin sur 127.0.0.1, par ex. /mcp",
      portLabel: "Port",
      portHint: "1–65535",
      hostLabel: "URL générée",
      effective: "URL effective",
      written: "URL actuellement écrite dans le profile patch",
      checking: "Chargement des réglages…",
      hostDown: "Impossible de joindre l'hôte DSH",
      saving: "Enregistrement…",
      saved: "Enregistré",
      saveFailed: "Échec de l'enregistrement",
      saveBtn: "Enregistrer",
      resetBtn: "Rétablir les valeurs par défaut",
      invalid: "Corrigez les champs surlignés avant d'enregistrer.",
      version: "Version du plugin",
      github: "Voir ce projet sur GitHub",
      npm: "Voir ce plugin sur npm",
      feedback: "Envoyer une suggestion par e-mail",
      emailCopied: "E-mail copié — collez-le dans votre client de messagerie",
      emailLaunchFailed: "Impossible d'ouvrir votre client de messagerie ; e-mail copié",
      serviceState: "État du service",
      running: "En cours d'exécution",
      stopped: "Arrêté",
      unknown: "Inconnu",
      address: "Adresse",
      checkedAt: "Vérifié à",
      detail: "Détail",
      reconnectBtn: "Reconnecter maintenant",
      reconnecting: "Reconnexion…",
      reconnectOk: "Reconnecté",
      reconnectFailed: "Échec de la reconnexion",
    };
  },
});
