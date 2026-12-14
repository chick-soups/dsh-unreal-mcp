# dsh-unreal-mcp

[English](../../README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | Español | [Français](README_fr.md) | [Deutsch](README_de.md) | [Русский](README_ru.md) | [Português](README_pt.md)

Un plugin de DeepSeek Harness (DSH) que conecta el servicio MCP integrado de un editor local de Unreal Engine (5.8+) a DSH, permitiendo a la IA llamar a las herramientas de editor, blueprints, secuenciador y Python de Unreal como herramientas `mcp__unreal-mcp__*`.

## Características
![](../ui.png)
- **Puente automático**: se conecta al editor local de Unreal mediante Streamable HTTP a través del cliente MCP oficial de DSH.
- **Página de ajustes visual**: cambia los parámetros de conexión en **Ajustes → Unreal MCP** sin editar la configuración a mano.
- **Sonda de estado de conexión**: muestra la dirección de destino, la hora de comprobación y el estado (en ejecución / detenido) en tiempo real.
- **Reconexión con un clic**: reconstruye la conexión del cliente MCP justo después de guardar, sin reiniciar DSH.
- **Tolerancia al arranque**: cuando DSH se inicia primero, intenta conectarse automáticamente al servicio MCP de Unreal Engine durante un periodo de tiempo determinado; basta con que abras Unreal Engine dentro de esa ventana para que el servicio se conecte automáticamente. Si el intervalo es demasiado largo, puedes iniciar una conexión con el botón **Reconectar ahora**.
- **Interfaz multilingüe**: la interfaz sigue el idioma de DSH y admite chino, inglés, japonés, español, francés, alemán, ruso y portugués.
## Instalación

El plugin es un bundle normal de DSH. Instálalo con el gestor de plugins del propio DSH:

1. Abre DSH Desktop → Ajustes → Plugins.
2. Añade el bundle, indicando el nombre del paquete publicado (`@chick-soups/dsh-unreal-mcp`), el repositorio (`github:chick-soups/dsh-unreal-mcp`) o una copia local de este repositorio.
3. Reinicia DSH para que la nueva capa de patch se componga al arrancar.

Para los perfiles que no sean de Electron, la CLI hace lo mismo:

```sh
dsh plugin --profile <profile> add github:chick-soups/dsh-unreal-mcp
```

La aplicación Electron es propietaria del perfil de escritorio; la CLI rechaza cualquier comando contra él, incluidos los de solo lectura. En el escritorio, usa la interfaz gráfica.

El `cordis.patch.yml` del bundle inserta automáticamente las dos filas necesarias: `unreal-mcp-plugin` (la parte de host de este plugin) y `dsh-unreal-mcp` (el cliente MCP oficial de DSH, que se incluye con DSH). Requiere DSH `>=0.2.0 <0.3.0-0 || >=0.3.0-rc.1`.

## Uso

1. Inicia Unreal Engine 5.8+ (en 5.8, activa primero el plugin `ModelContextProtocol` en `.uproject` y habilita el autoarranque; 5.9 lo activa por defecto) y confirma que su plugin MCP está escuchando en `127.0.0.1:8000` (cambia el puerto en la página de ajustes si es diferente).
2. Abre DSH y ve a **Ajustes → Unreal MCP**.
3. Rellena la ruta URL y el puerto y haz clic en **Guardar**. La página muestra tanto la URL efectiva como la URL escrita en el profile patch.
4. Confirma que la dirección aparece como **En ejecución** en la tarjeta de estado del servicio.
5. Si cambiaste los ajustes, haz clic en **Reconectar ahora** para aplicar la nueva dirección de inmediato.
6. Tras reconectar, las herramientas del editor aparecen en las herramientas disponibles del agente con el prefijo `mcp__unreal-mcp__*`.

## Unreal MCP en 5.8 frente a 5.9

Unreal MCP viene integrado en el editor desde la versión 5.8 (experimental), pero las dos versiones difieren en su estado por defecto y en el alcance de sus funciones:

| Aspecto | UE 5.8 | UE 5.9 |
| --- | --- | --- |
| Estado del plugin | `ModelContextProtocol` integrado, pero **deshabilitado por defecto** — actívalo en `.uproject` | **Habilitado por defecto** |
| Autoarranque del servidor | Desactivado por defecto; habilita "Auto Start Server" o ejecuta `ModelContextProtocol.StartServer` manualmente | Se inicia **automáticamente** con el editor, con conexiones más fiables |
| Sección de configuración | `[/Script/ModelContextProtocolEngine.ModelContextProtocolSettings]` | `[/Script/ModelContextProtocol.ModelContextProtocolSettings]` |
| Alcance del conjunto de herramientas | Herramientas básicas del editor | Ampliado a renderizado, control de código fuente, análisis de rendimiento, depuración, pruebas de gameplay, geometría, audio, UI y creación de niveles, además de los conjuntos Toolset Registry, base de conocimiento, Lore y Fab |
| Clientes externos | Configura tu propio cliente MCP | Añade Unreal Assistant, conectando agentes externos como Claude Code, Codex y Cursor |
| Transportes | Streamable HTTP / SSE | Streamable HTTP / SSE (sin stdio, sin autenticación, solo máquina local) |

Ambas versiones comparten el mismo endpoint predeterminado, `http://127.0.0.1:8000/mcp`, por lo que este plugin funciona tanto con 5.8 como con 5.9. La única diferencia es que 5.8 requiere que habilites el plugin e inicies el servidor en el editor, mientras que 5.9 funciona desde el primer momento.


## Solución de problemas

- **El estado permanece en "Detenido"**: asegúrate de que el editor está en ejecución, de que el puerto del plugin MCP coincide con el de la página de ajustes y de que el firewall no bloquea la conexión local. En 5.8, confirma que el `.uproject` tiene el plugin `ModelContextProtocol` habilitado y "Auto Start Server" activado (o ejecuta `ModelContextProtocol.StartServer` en la consola); 5.9 lo habilita por defecto.
- **El puerto cambiado no tiene efecto**: haz clic en **Reconectar ahora** después de guardar; si sigue fallando, reinicia DSH.
- **El icono de correo no hace nada**: el plugin siempre copia la dirección de correo y muestra un aviso; si no hay un cliente de correo predeterminado, simplemente pega la dirección.
