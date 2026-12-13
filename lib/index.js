/**
 * dsh-unreal-mcp — host half.
 *
 * Adds one HTTP route, `/dsh-unreal-mcp/settings`, that the settings page uses
 * to read and update two values: the Unreal MCP URL path and port. A POST
 * stores the values in `$DSH_HOME/dsh-unreal-mcp.settings.json` and rewrites
 * the profile patch layer so the next DSH start connects to the chosen URL.
 *
 * The boot path never throws: a missing web server, a bad settings file or a
 * failed patch write all degrade to a logged warning, never a failed profile.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  SETTINGS_ROUTE,
  bridgeUrlOf,
  defaultSettings,
  dshHome,
  normalizeSettings,
  probeServiceStatus,
  readSettings,
  writeSettings,
} from "./settings.js";
import {
  BRIDGE_ROW_ID,
  PACKAGE_ID,
  SERVER_NAME,
  readBridgeOverride,
  writeBridgeOverride,
} from "./patch.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const MAX_SETTINGS_BODY_BYTES = 64 * 1024;
const RECONNECT_ROUTE = "/dsh-unreal-mcp/reconnect";
const FEEDBACK_ROUTE = "/dsh-unreal-mcp/feedback";
const FEEDBACK_EMAIL = "1311040230@qq.com";
const MCP_CLIENT_NAME = "@deepseek-ai/dsh-mcp-client";

/** This package's own version, read from package.json (never throws). */
function selfVersion() {
  try {
    const pkg = JSON.parse(readFileSync(join(HERE, "..", "package.json"), "utf8"));
    return typeof pkg.version === "string" ? pkg.version : "unknown";
  } catch {
    return "unknown";
  }
}

/** A logger that never throws, whatever the host gives us. */
function makeLogger(ctx) {
  const log =
    typeof ctx?.logger?.warn === "function"
      ? (message) => ctx.logger.warn(`[${PACKAGE_ID}] ${message}`)
      : (message) => {
          try {
            console.warn(`[${PACKAGE_ID}] ${message}`);
          } catch {
            /* no console */
          }
        };
  return (message) => {
    try {
      log(message);
    } catch {
      /* logging must never break the plugin */
    }
  };
}

/**
 * The host's browser-session gate, when the Connection service exposes one.
 * Returns true / false / null (null = unobservable, so do not block).
 */
function browserSession(service, scoped, request) {
  if (service === null || service === undefined) return null;
  const auth = service.browserAuth;
  if (auth === null || auth === undefined || typeof auth.isAuthenticated !== "function") return null;
  let secure = false;
  try {
    secure = scoped.get("webServer")?.protocol === "https:";
  } catch {
    secure = false;
  }
  try {
    return auth.isAuthenticated(request, secure) === true;
  } catch {
    return false;
  }
}

/** Find the Connection service, wherever this composition exposes it. */
function connectionService(scoped, ctx) {
  for (const scope of [scoped, ctx]) {
    try {
      if (typeof scope?.get === "function") {
        const found = scope.get("connection");
        if (found !== null && found !== undefined) return found;
      }
    } catch {
      /* a context without that service is a normal composition */
    }
  }
  return null;
}

/** Find the host's config editor service (the only supported way to reconfigure a profile row). */
function configEditorOf(scoped, ctx) {
  for (const scope of [scoped, ctx]) {
    try {
      const found = scope?.get?.("configEditor");
      if (found !== null && found !== undefined &&
          typeof found.edit === "function" && typeof found.entries === "function") return found;
    } catch {
      /* a scope without that service is normal */
    }
  }
  return null;
}

/**
 * Trigger an in-place reload of the Unreal MCP client fiber.
 *
 * Editing a profile row through configEditor reconciles the row and remounts
 * the mcp-client fiber, which re-runs its connection setup — the same effect
 * as a restart, without one. We bump an unrecognised `reconnectNonce` so the
 * config differs from the inherited layer in a non-volatile way and the fiber
 * is actually torn down and rebuilt. The URL is injected explicitly from the
 * saved settings: the runtime config `current` still carries the URL from the
 * last boot, so spreading it alone would undo a URL the user just saved.
 */
async function reconnectMcpClient(scoped, ctx, warn, settingsRef) {
  const editor = configEditorOf(scoped, ctx);
  if (editor === null) {
    return { ok: false, error: "configEditor service is unavailable; a DSH restart is required to reload" };
  }

  let entry;
  try {
    entry = editor.entries().find((row) => row?.options?.id === BRIDGE_ROW_ID);
  } catch (error) {
    return { ok: false, error: `could not enumerate configuration entries: ${String(error)}` };
  }
  if (entry === undefined || entry === null) {
    return { ok: false, error: `configuration entry '${BRIDGE_ROW_ID}' is not active; a DSH restart is required` };
  }

  const savedUrl = bridgeUrlOf(settingsRef.current);
  const writtenUrl = readBridgeOverride();
  const targetUrl = writtenUrl || savedUrl || "";

  try {
    await editor.edit(entry, (current) => {
      const next = { ...(current && typeof current === "object" ? current : {}) };
      if (typeof next.serverName !== "string" || next.serverName === "") next.serverName = SERVER_NAME;
      if (typeof next.transport !== "string" || next.transport === "") next.transport = "streamable-http";
      if (targetUrl !== "") next.url = targetUrl;
      next.reconnectNonce = (Number(next.reconnectNonce) || 0) + 1;
      return next;
    });
  } catch (error) {
    warn(`could not reload the Unreal MCP client: ${String(error)}`);
    return { ok: false, error: String(error) };
  }

  return { ok: true, url: targetUrl, entry: BRIDGE_ROW_ID };
}

/** Register the settings route on the host's web server. */
function registerSettingsRoute(ctx, warn, settingsRef, stateDirectory) {
  if (typeof ctx?.inject !== "function") return;
  try {
    ctx.inject(["webServer"], (scoped) => {
      try {
        if (typeof scoped?.webServer?.register !== "function") return;

        const respond = (response, status, body) => {
          try {
            const payload = JSON.stringify(body);
            response.writeHead(status, {
              "content-type": "application/json; charset=utf-8",
              "cache-control": "no-store",
              "content-length": Buffer.byteLength(payload),
            });
            response.end(payload);
          } catch {
            /* the socket may already be gone */
          }
        };

        const connection = connectionService(scoped, ctx);

        // Refuse a mutation that did not come from the GUI window when the
        // host can prove it; reads stay open. A curl/shell caller cannot mint
        // the browser cookie, so it cannot change the MCP URL for the model.
        const guarded = (handler) => (request, response) => {
          if (request.method === "POST" && browserSession(connection, scoped, request) === false) {
            respond(response, 401, {
              error: "this change has to come from the DSH window",
              hint: "Use the Unreal MCP settings page; a script cannot change the connection URL.",
            });
            return;
          }
          handler(request, response);
        };

        const view = async () => ({
          settings: { ...settingsRef.current },
          defaults: defaultSettings(),
          url: bridgeUrlOf(settingsRef.current),
          writtenUrl: readBridgeOverride(undefined, undefined),
          pluginVersion: selfVersion(),
          serviceStatus: await probeServiceStatus(settingsRef.current),
        });

        const handler = (request, response) => {
          if (request.method === "GET") {
            view().then((data) => respond(response, 200, data));
            return;
          }
          if (request.method !== "POST") {
            respond(response, 405, { error: "method not allowed" });
            return;
          }

          const chunks = [];
          let size = 0;
          request.on("data", (chunk) => {
            size += chunk.length;
            if (size > MAX_SETTINGS_BODY_BYTES) {
              request.destroy();
              return;
            }
            chunks.push(chunk);
          });
          request.on("error", () => respond(response, 400, { error: "request failed" }));
          request.on("end", () => {
            let body;
            try {
              body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
            } catch {
              respond(response, 400, { error: "invalid JSON body" });
              return;
            }
            const incoming =
              body !== null && typeof body === "object" && body.settings !== null && typeof body.settings === "object"
                ? body.settings
                : body;
            const normalized = normalizeSettings(incoming);
            const stored = writeSettings(normalized.settings, stateDirectory);
            settingsRef.current = stored.settings;

            const written = writeBridgeOverride(stored.settings, { warn, version: selfVersion() });
            view().then((data) => respond(response, 200, {
              ok: written.ok === true && stored.written,
              saved: stored.written,
              problems: normalized.problems,
              write: written,
              ...data,
            }));
          });
        };

        const reconnectHandler = (request, response) => {
          if (request.method !== "POST") {
            respond(response, 405, { error: "method not allowed" });
            return;
          }
          reconnectMcpClient(scoped, ctx, warn, settingsRef)
            .then((result) => respond(response, result.ok === true ? 200 : 409, result))
            .catch((error) => {
              warn(`reconnect failed: ${String(error)}`);
              respond(response, 500, { ok: false, error: String(error) });
            });
        };

        /** Launch the local mail client through the OS shell (best effort). */
        const feedbackHandler = (request, response) => {
          if (request.method !== "POST") {
            respond(response, 405, { error: "method not allowed" });
            return;
          }
          const shell = scoped.get("shell") || ctx.get("shell");
          if (shell === null || shell === undefined || typeof shell.execute !== "function") {
            respond(response, 503, { ok: false, error: "shell service unavailable" });
            return;
          }
          const mailto = `mailto:${FEEDBACK_EMAIL}`;
          const command = process.platform === "win32"
            ? `start "" "${mailto}"`
            : process.platform === "darwin"
              ? `open "${mailto}"`
              : `xdg-open "${mailto}"`;
          Promise.resolve(shell.execute(shell.resolve({
            command,
            timeoutMs: 5000,
            onExpiry: "kill",
            stdoutMaxBytes: 1024,
          })))
            .then(() => respond(response, 200, { ok: true, address: FEEDBACK_EMAIL }))
            .catch((error) => {
              warn(`could not launch the mail client: ${String(error)}`);
              respond(response, 502, { ok: false, error: String(error) });
            });
        };

        // `webServer.register()` returns a bare disposer not tied to this fiber.
        // Handing both disposers to `scoped.effect` removes the routes when the
        // plugin is disabled; without it, re-enabling fails with "duplicate route".
        const register = () => {
          const disposers = [
            scoped.webServer.register({ kind: "exact", path: SETTINGS_ROUTE, handler: guarded(handler) }),
            scoped.webServer.register({ kind: "exact", path: RECONNECT_ROUTE, handler: guarded(reconnectHandler) }),
            scoped.webServer.register({ kind: "exact", path: FEEDBACK_ROUTE, handler: guarded(feedbackHandler) }),
          ];
          return () => {
            for (const dispose of disposers) {
              try { dispose(); } catch { /* best-effort teardown */ }
            }
          };
        };
        if (typeof scoped.effect === "function") {
          scoped.effect(register, `${PACKAGE_ID}: ${SETTINGS_ROUTE} route`);
        } else {
          register();
        }
      } catch (error) {
        warn(`could not register the settings route: ${String(error)}`);
      }
    });
  } catch (error) {
    warn(`could not inject the web server: ${String(error)}`);
  }
}

/**
 * Plugin entry point. Never throws.
 * @param ctx - host cordis context.
 */
export function apply(ctx) {
  const warn = makeLogger(ctx);
  try {
    const stateDirectory = dshHome();
    const settingsRef = { current: readSettings(stateDirectory) };
    registerSettingsRoute(ctx, warn, settingsRef, stateDirectory);
  } catch (error) {
    warn(`apply failed: ${String(error)}`);
  }
}
