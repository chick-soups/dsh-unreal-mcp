# dsh-unreal-mcp

[English](../../README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [Español](README_es.md) | [Français](README_fr.md) | Deutsch | [Русский](README_ru.md) | [Português](README_pt.md)

Ein DeepSeek Harness (DSH)-Plugin, das den integrierten MCP-Dienst eines lokalen Unreal-Engine-Editors (5.8+) mit DSH verbindet, damit eine KI die Editor-, Blueprint-, Sequencer- und Python-Werkzeuge von Unreal als `mcp__unreal-mcp__*`-Tools aufrufen kann.

## Funktionen
![](../ui.png)
- **Automatische Anbindung**: verbindet den lokalen Unreal-Editor per Streamable HTTP über den offiziellen MCP-Client von DSH.
- **Visuelle Einstellungsseite**: Ändern Sie die Verbindungsparameter unter **Einstellungen → Unreal MCP**, ohne die Konfiguration manuell zu bearbeiten.
- **Verbindungsprüfung**: zeigt Zieladresse, Prüfzeitpunkt und Ausführungsstatus (wird ausgeführt / gestoppt) in Echtzeit an.
- **Neuverbindung mit einem Klick**: baut die MCP-Client-Verbindung direkt nach dem Speichern neu auf, ohne DSH neu starten zu müssen.
- **Toleranz beim Start**: Wird DSH zuerst gestartet, versucht das Plugin innerhalb eines bestimmten Zeitraums automatisch, sich mit dem MCP-Dienst von Unreal Engine zu verbinden — solange Sie Unreal Engine in diesem Fenster öffnen, stellt der Dienst die Verbindung automatisch her. Ist die Pause zu lang, können Sie über die Schaltfläche **Jetzt neu verbinden** eine Verbindung aufbauen.
- **Mehrsprachige Oberfläche**: Die Benutzeroberfläche folgt der Spracheinstellung von DSH und unterstützt Chinesisch, Englisch, Japanisch, Spanisch, Französisch, Deutsch, Russisch und Portugiesisch.
## Installation

Das Plugin ist ein normales DSH-Bundle. Installieren Sie es mit dem eigenen Plugin-Manager von DSH:

1. Öffnen Sie DSH Desktop → Einstellungen → Plugins.
2. Fügen Sie das Bundle hinzu — als Quelle entweder den veröffentlichten Paketnamen (`@chick-soups/dsh-unreal-mcp`), das Repository (`github:chick-soups/dsh-unreal-mcp`) oder einen lokalen Checkout dieses Repositories.
3. Starten Sie DSH neu, damit die neue Patch-Ebene beim Start zusammengesetzt wird.

Für Nicht-Electron-Profile übernimmt die CLI dasselbe:

```sh
dsh plugin --profile <profile> add github:chick-soups/dsh-unreal-mcp
```

Die Electron-App ist Eigentümerin des Desktop-Profils; die CLI lehnt jeden Befehl dagegen ab, auch rein lesende. Verwenden Sie für den Desktop die grafische Oberfläche.

Die `cordis.patch.yml` des Bundles fügt beide erforderlichen Zeilen automatisch ein — `unreal-mcp-plugin` (die Host-Seite dieses Plugins) und `dsh-unreal-mcp` (der offizielle MCP-Client von DSH, der mit DSH ausgeliefert wird). Erfordert DSH `>=0.2.0 <0.3.0-0 || >=0.3.0-rc.1`.

## Verwendung

1. Starten Sie Unreal Engine 5.8+ (unter 5.8 zunächst das Plugin `ModelContextProtocol` in `.uproject` aktivieren und den Auto-Start einschalten; 5.9 aktiviert es standardmäßig) und stellen Sie sicher, dass dessen MCP-Plugin auf `127.0.0.1:8000` lauscht (bei abweichendem Port ändern Sie ihn in der Einstellungsseite).
2. Öffnen Sie DSH und gehen Sie zu **Einstellungen → Unreal MCP**.
3. Geben Sie URL-Pfad und Port ein und klicken Sie auf **Speichern**. Die Seite zeigt sowohl die aktuell gültige URL als auch die ins Profil geschriebene URL an.
4. Prüfen Sie in der Karte „Dienststatus", ob die Adresse **Wird ausgeführt** anzeigt.
5. Wenn Sie Einstellungen geändert haben, klicken Sie auf **Jetzt neu verbinden**, damit die neue Adresse sofort wirksam wird.
6. Nach der Neuverbindung erscheinen die Editor-Werkzeuge mit dem Präfix `mcp__unreal-mcp__*` in der Liste der verfügbaren Werkzeuge des Agents.

## Unreal MCP in 5.8 und 5.9

Unreal MCP ist seit 5.8 fest in den Editor eingebaut (experimentell), aber die beiden Versionen unterscheiden sich in Standardzustand und Funktionsumfang:

| Aspekt | UE 5.8 | UE 5.9 |
| --- | --- | --- |
| Plugin-Status | Eingebautes `ModelContextProtocol`, aber **standardmäßig deaktiviert** — in `.uproject` aktivieren | **Standardmäßig aktiviert** |
| Server-Autostart | Standardmäßig aus; „Auto Start Server" aktivieren oder `ModelContextProtocol.StartServer` manuell ausführen | Startet **automatisch** mit dem Editor, die Verbindungen sind zuverlässiger |
| Konfigurationsabschnitt | `[/Script/ModelContextProtocolEngine.ModelContextProtocolSettings]` | `[/Script/ModelContextProtocol.ModelContextProtocolSettings]` |
| Werkzeugumfang | Basis-Editor-Werkzeuge | Erweitert um Rendering, Quellcodeverwaltung, Profiling, Debugging, Gameplay-Tests, Geometrie, Audio, UI und Level-Erstellung sowie die Toolsets Toolset Registry, Knowledge Base, Lore und Fab |
| Externe Clients | Eigenen MCP-Client konfigurieren | Fügt Unreal Assistant hinzu und verbindet externe Agents wie Claude Code, Codex und Cursor |
| Transporte | Streamable HTTP / SSE | Streamable HTTP / SSE (kein stdio, keine Authentifizierung, nur lokale Maschine) |

Beide Versionen verwenden denselben Standard-Endpunkt `http://127.0.0.1:8000/mcp`, sodass dieses Plugin sowohl mit 5.8 als auch mit 5.9 funktioniert. Der einzige Unterschied: Bei 5.8 müssen Sie das Plugin im Editor aktivieren und den Server starten, während 5.9 sofort einsatzbereit ist.


## Fehlerbehebung

- **Status bleibt auf „Gestoppt"**: Stellen Sie sicher, dass der Editor läuft, der Port des MCP-Plugins mit dem Port in der Einstellungsseite übereinstimmt und die Firewall die lokale Verbindung nicht blockiert. Bei 5.8 prüfen Sie, ob in `.uproject` das Plugin `ModelContextProtocol` aktiviert ist und „Auto Start Server" eingeschaltet ist (oder führen Sie `ModelContextProtocol.StartServer` in der Konsole aus); 5.9 aktiviert es standardmäßig.
- **Geänderter Port wird nicht wirksam**: Klicken Sie nach dem Speichern auf **Jetzt neu verbinden**; funktioniert es weiterhin nicht, starten Sie DSH neu.
- **Mail-Symbol reagiert nicht**: Das Plugin kopiert die E-Mail-Adresse immer und zeigt einen Hinweis; ist kein Standard-Mail-Client eingerichtet, fügen Sie die Adresse einfach ein.
