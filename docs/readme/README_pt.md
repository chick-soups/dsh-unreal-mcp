# dsh-unreal-mcp

[English](../../README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [Español](README_es.md) | [Français](README_fr.md) | [Deutsch](README_de.md) | [Русский](README_ru.md) | Português

Um plugin do DeepSeek Harness (DSH) que conecta o serviço MCP integrado de um editor Unreal Engine local (5.8+) ao DSH, permitindo que a IA use as ferramentas de editor, Blueprint, Sequencer e Python do Unreal como ferramentas `mcp__unreal-mcp__*`.

## Funcionalidades
![](../ui.png)
- **Ponte automática**: conecta-se ao editor Unreal local via Streamable HTTP usando o cliente MCP oficial do DSH.
- **Página de configurações visual**: altere os parâmetros de conexão em **Configurações → Unreal MCP** sem editar a configuração manualmente.
- **Verificação do estado da conexão**: mostra em tempo real o endereço de destino, a hora da verificação e o estado (em execução / parado).
- **Reconexão com um clique**: reconstrói imediatamente a conexão do cliente MCP logo após salvar, sem reiniciar o DSH.
- **Tolerância na inicialização**: quando o DSH é iniciado primeiro, ele tenta se conectar automaticamente ao serviço MCP do Unreal Engine durante um certo período de tempo — desde que você abra o Unreal Engine dentro desse intervalo, o serviço se conecta automaticamente. Se o intervalo for muito longo, você pode iniciar uma conexão com o botão **Reconectar agora**.
- **Interface multilíngue**: a interface segue o idioma do DSH e suporta chinês, inglês, japonês, espanhol, francês, alemão, russo e português.
## Instalação

O plugin é um bundle normal do DSH. Instale-o com o gerenciador de plugins do próprio DSH:

1. Abra o DSH Desktop → Configurações → Plugins.
2. Adicione o bundle, apontando para o nome do pacote publicado (`@chick-soups/dsh-unreal-mcp`), o repositório (`github:chick-soups/dsh-unreal-mcp`) ou uma cópia local deste repositório.
3. Reinicie o DSH para que a nova camada de patch seja composta na inicialização.

Para perfis não-Electron, a CLI faz a mesma coisa:

```sh
dsh plugin --profile <profile> add github:chick-soups/dsh-unreal-mcp
```

O aplicativo Electron é dono do perfil desktop; a CLI recusa qualquer comando contra ele, inclusive os somente leitura. Use a interface gráfica no desktop.

O `cordis.patch.yml` do bundle insere automaticamente as duas linhas necessárias — `unreal-mcp-plugin` (o lado de host deste plugin) e `dsh-unreal-mcp` (o cliente MCP oficial do DSH, que acompanha o DSH). Requer DSH `>=0.2.0 <0.3.0-0 || >=0.3.0-rc.1`.

## Utilização

1. Inicie o Unreal Engine 5.8+ (no 5.8, ative primeiro o plugin `ModelContextProtocol` no `.uproject` e ligue o auto-start; o 5.9 o ativa por padrão) e confirme que seu plugin MCP está escutando em `127.0.0.1:8000` (mude a porta na página de configurações se for diferente).
2. Abra o DSH e vá para **Configurações → Unreal MCP**.
3. Preencha o caminho da URL e a porta e clique em **Salvar**. A página mostra tanto a URL efetiva quanto a URL gravada no profile.
4. Confirme que o endereço mostra **Em execução** no cartão de status do serviço.
5. Se você alterou as configurações, clique em **Reconectar agora** para aplicar o novo endereço imediatamente.
6. Após reconectar, as ferramentas do editor aparecem nas ferramentas disponíveis do agente com o prefixo `mcp__unreal-mcp__*`.

## Unreal MCP no 5.8 vs 5.9

O Unreal MCP está integrado ao editor desde o 5.8 (experimental), mas as duas versões diferem no estado padrão e no escopo de funcionalidades:

| Aspecto | UE 5.8 | UE 5.9 |
| --- | --- | --- |
| Estado do plugin | `ModelContextProtocol` integrado, mas **desativado por padrão** — ative-o no `.uproject` | **Ativado por padrão** |
| Servidor de auto-start | Desativado por padrão; ative "Auto Start Server" ou execute `ModelContextProtocol.StartServer` manualmente | Inicia **automaticamente** com o editor, com conexões mais confiáveis |
| Seção de configuração | `[/Script/ModelContextProtocolEngine.ModelContextProtocolSettings]` | `[/Script/ModelContextProtocol.ModelContextProtocolSettings]` |
| Escopo das ferramentas | Ferramentas básicas de editor | Expandido para renderização, controle de origem, análise de desempenho, depuração, testes de gameplay, geometria, áudio, UI e criação de níveis, além dos toolsets Toolset Registry, Base de Conhecimento, Lore e Fab |
| Clientes externos | Configure seu próprio cliente MCP | Adiciona o Unreal Assistant, conectando agentes externos como Claude Code, Codex e Cursor |
| Transportes | Streamable HTTP / SSE | Streamable HTTP / SSE (sem stdio, sem autenticação, apenas máquina local) |

Ambas as versões compartilham o mesmo endpoint padrão, `http://127.0.0.1:8000/mcp`, então este plugin funciona tanto com o 5.8 quanto com o 5.9. A única diferença é que o 5.8 exige que você ative o plugin e inicie o servidor no editor, enquanto o 5.9 funciona imediatamente.


## Solução de problemas

- **O status continua "Parado"**: verifique se o editor está em execução, se a porta do plugin MCP corresponde à da página de configurações e se o firewall não está bloqueando a conexão local. No 5.8, confirme que o `.uproject` tem o plugin `ModelContextProtocol` ativado e o "Auto Start Server" ligado (ou execute `ModelContextProtocol.StartServer` no console); o 5.9 o ativa por padrão.
- **A porta alterada não surte efeito**: clique em **Reconectar agora** depois de salvar; se ainda falhar, reinicie o DSH.
- **O ícone de e-mail não faz nada**: o plugin sempre copia o endereço de e-mail e mostra um aviso; se nenhum cliente de e-mail padrão estiver definido, basta colar o endereço.
