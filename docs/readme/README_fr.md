# dsh-unreal-mcp

[English](../../README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [Español](README_es.md) | Français | [Deutsch](README_de.md) | [Русский](README_ru.md) | [Português](README_pt.md)

Un plugin DeepSeek Harness (DSH) qui connecte le service MCP intégré d'un éditeur Unreal Engine local (5.8+) à DSH, permettant à l'IA d'appeler les outils d'édition, de blueprint, de séquencer et Python d'Unreal sous la forme d'outils `mcp__unreal-mcp__*`.

## Fonctionnalités
![](../ui.png)
- **Bridge automatique** : connexion à l'éditeur Unreal local via streamable HTTP grâce au client MCP officiel de DSH.
- **Page de réglages visuelle** : modifiez les paramètres de connexion dans **Réglages → Unreal MCP** sans éditer la configuration à la main.
- **Sondage de l'état de connexion** : affiche en temps réel l'adresse cible, l'heure de vérification et l'état (en cours d'exécution / arrêté).
- **Reconnexion en un clic** : reconstruit la connexion du client MCP juste après l'enregistrement, sans redémarrer DSH.
- **Tolérance au démarrage** : lorsque DSH est lancé en premier, il tente automatiquement de se connecter au service MCP d'Unreal Engine pendant un certain temps — tant que vous ouvrez Unreal Engine dans cette fenêtre, le service se connecte automatiquement. Si l'intervalle est trop long, vous pouvez lancer une connexion avec le bouton **Reconnecter maintenant**.
- **Interface multilingue** : l'interface suit la langue de DSH et est disponible en chinois, anglais, japonais, espagnol, français, allemand, russe et portugais.
## Installation

Le plugin est un bundle DSH classique. Installez-le avec le gestionnaire de plugins de DSH :

1. Ouvrez DSH Desktop → Réglages → Plugins.
2. Ajoutez le bundle en pointant vers le nom de paquet publié (`@chick-soups/dsh-unreal-mcp`), le dépôt (`github:chick-soups/dsh-unreal-mcp`), ou une copie locale de ce dépôt.
3. Redémarrez DSH pour que la nouvelle couche de patch soit composée au démarrage.

Pour les profils non Electron, la CLI fait la même chose :

```sh
dsh plugin --profile <profile> add github:chick-soups/dsh-unreal-mcp
```

L'application Electron détient le profil desktop ; la CLI refuse toute commande le concernant, y compris les commandes en lecture seule. Pour le desktop, utilisez l'interface graphique.

Le `cordis.patch.yml` du bundle insère automatiquement les deux lignes requises — `unreal-mcp-plugin` (la partie hôte de ce plugin) et `dsh-unreal-mcp` (le client MCP officiel de DSH, fourni avec DSH). Nécessite DSH `>=0.2.0 <0.3.0-0 || >=0.3.0-rc.1`.

## Utilisation

1. Lancez Unreal Engine 5.8+ (sous 5.8, activez d'abord le plugin `ModelContextProtocol` dans `.uproject` et le démarrage automatique ; 5.9 l'active par défaut) et confirmez que son plugin MCP écoute sur `127.0.0.1:8000` (si le port est différent, modifiez-le dans la page de réglages).
2. Ouvrez DSH et allez dans **Réglages → Unreal MCP**.
3. Renseignez le chemin URL et le port, puis cliquez sur **Enregistrer**. La page affiche à la fois l'URL effective et l'URL écrite dans le profile.
4. Vérifiez que l'adresse affiche **En cours d'exécution** dans la carte d'état du service.
5. Si vous avez modifié les réglages, cliquez sur **Reconnecter maintenant** pour appliquer immédiatement la nouvelle adresse.
6. Après la reconnexion, les outils de l'éditeur apparaissent dans les outils disponibles de l'agent avec le préfixe `mcp__unreal-mcp__*`.

## Unreal MCP dans 5.8 vs 5.9

Unreal MCP est intégré à l'éditeur depuis la 5.8 (expérimental), mais les deux versions diffèrent par leur état par défaut et leur périmètre fonctionnel :

| Aspect | UE 5.8 | UE 5.9 |
| --- | --- | --- |
| État du plugin | `ModelContextProtocol` intégré, mais **désactivé par défaut** — activez-le dans `.uproject` | **Activé par défaut** |
| Démarrage automatique du serveur | Désactivé par défaut ; activez « Auto Start Server » ou exécutez `ModelContextProtocol.StartServer` manuellement | Démarre **automatiquement** avec l'éditeur, avec des connexions plus fiables |
| Section de configuration | `[/Script/ModelContextProtocolEngine.ModelContextProtocolSettings]` | `[/Script/ModelContextProtocol.ModelContextProtocolSettings]` |
| Périmètre des outils | Outils d'édition de base | Étendu au rendu, au contrôle de code source, au profiling, au débogage, aux tests de gameplay, à la géométrie, à l'audio, à l'UI et à la création de niveaux, plus les toolsets Toolset Registry, Knowledge Base, Lore et Fab |
| Clients externes | Configurez votre propre client MCP | Ajoute Unreal Assistant, qui connecte des agents externes tels que Claude Code, Codex et Cursor |
| Transports | Streamable HTTP / SSE | Streamable HTTP / SSE (pas de stdio, pas d'authentification, machine locale uniquement) |

Les deux versions partagent le même point de terminaison par défaut, `http://127.0.0.1:8000/mcp` ; ce plugin fonctionne donc aussi bien avec 5.8 qu'avec 5.9. La seule différence est que 5.8 vous demande d'activer le plugin et de démarrer le serveur dans l'éditeur, tandis que 5.9 fonctionne immédiatement.


## Dépannage

- **Le statut reste « Arrêté »** : vérifiez que l'éditeur est en cours d'exécution, que le port du plugin MCP correspond à celui de la page de réglages, et que le pare-feu ne bloque pas la connexion locale. Sous 5.8, confirmez que le `.uproject` a le plugin `ModelContextProtocol` activé et « Auto Start Server » activé (ou exécutez `ModelContextProtocol.StartServer` dans la console) ; 5.9 l'active par défaut.
- **Le changement de port n'a aucun effet** : cliquez sur **Reconnecter maintenant** après l'enregistrement ; si cela échoue encore, redémarrez DSH.
- **L'icône de messagerie ne fait rien** : le plugin copie toujours l'adresse e-mail et affiche une indication ; si aucun client de messagerie par défaut n'est défini, collez simplement l'adresse.
