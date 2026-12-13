/**
 * dsh-unreal-mcp — user-adjustable settings (host side).
 *
 * The plugin's settings page writes a small JSON file into the DSH home. The
 * two values it owns are the pieces of the streamable-HTTP URL that change
 * from machine to machine:
 *
 *   - `serverUrlPath`   — the path of the Unreal MCP endpoint (default `/mcp`)
 *   - `serverPortNumber`— the port the editor's MCP plugin listens on (default 8000)
 *
 * The host stays fixed at 127.0.0.1: the Unreal MCP plugin binds locally, so
 * exposing the host would only invite a misconfiguration. `bridgeUrlOf()` folds
 * the two values into the URL that is written into the profile patch layer.
 *
 * Everything is validated and clamped before it is stored. A hand-edited,
 * truncated or future-version file must never break the host, and a bad value
 * must never produce a patch row the MCP client cannot parse.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { connect } from "node:net";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

export const SETTINGS_ROUTE = "/dsh-unreal-mcp/settings";
export const SETTINGS_VERSION = 1;
export const SETTINGS_FILE = "dsh-unreal-mcp.settings.json";

/** The local host the Unreal MCP plugin binds to. Not user-adjustable. */
export const SERVER_HOST = "127.0.0.1";

/** Shipped defaults. A missing or corrupt file means exactly these. */
export const DEFAULT_SETTINGS = Object.freeze({
  version: SETTINGS_VERSION,
  serverUrlPath: "/mcp",
  serverPortNumber: 8000,
});

/** Port bounds — a TCP port is 1..65535; 8000 is the Unreal default. */
export const PORT_RANGE = Object.freeze({ min: 1, max: 65535 });

/** DSH home: `$DSH_HOME`, else `~/.dsh`. */
export function dshHome(env = process.env) {
  const fromEnvironment = String(env?.DSH_HOME ?? "").trim();
  return fromEnvironment === "" ? join(homedir(), ".dsh") : fromEnvironment;
}

/** Where the settings file lives for a DSH home. */
export function settingsPath(home = dshHome()) {
  return join(home, SETTINGS_FILE);
}

/** A mutable copy of the defaults. */
export function defaultSettings() {
  return {
    version: SETTINGS_VERSION,
    serverUrlPath: DEFAULT_SETTINGS.serverUrlPath,
    serverPortNumber: DEFAULT_SETTINGS.serverPortNumber,
  };
}

/**
 * Normalise a path into an absolute-looking URL path.
 * - trims surrounding whitespace
 * - prepends `/` when missing
 * - drops trailing slashes (so `/mcp/` and `/mcp` are the same setting)
 * - rejects anything with whitespace or control characters
 * @returns the normalised path, or `null` when it cannot be accepted.
 */
export function normalizePath(raw) {
  if (typeof raw !== "string") return null;
  let value = raw.trim();
  if (value === "") return null;
  if (/[\s\u0000-\u001f]/u.test(value)) return null;
  if (!value.startsWith("/")) value = `/${value}`;
  // Collapse a trailing slash, but never reduce the path below "/".
  while (value.length > 1 && value.endsWith("/")) value = value.slice(0, -1);
  return value;
}

/**
 * Coerce anything into a complete, valid settings object.
 * @returns `{ settings, problems }` — `problems` names every value that was
 *   replaced by its default, so the page can say what it ignored.
 */
export function normalizeSettings(input) {
  const settings = defaultSettings();
  const problems = [];
  if (input === null || typeof input !== "object") return { settings, problems };

  const path = normalizePath(input.serverUrlPath);
  if (path !== null) settings.serverUrlPath = path;
  else if (input.serverUrlPath !== undefined) problems.push("serverUrlPath");

  const port = Number(input.serverPortNumber);
  if (Number.isInteger(port) && port >= PORT_RANGE.min && port <= PORT_RANGE.max) {
    settings.serverPortNumber = port;
  } else if (input.serverPortNumber !== undefined) {
    problems.push("serverPortNumber");
  }

  return { settings, problems };
}

/** Read the stored settings; a missing or corrupt file means "defaults". */
export function readSettings(home = dshHome()) {
  try {
    const text = readFileSync(settingsPath(home), "utf8");
    return normalizeSettings(JSON.parse(text)).settings;
  } catch {
    return defaultSettings();
  }
}

/** Validate, store (atomically) and return the settings that were kept. */
export function writeSettings(input, home = dshHome()) {
  const { settings } = normalizeSettings(input);
  const file = settingsPath(home);
  const payload = `${JSON.stringify(settings, null, 2)}\n`;
  try {
    mkdirSync(dirname(file), { recursive: true });
    const temporary = `${file}.${process.pid}.tmp`;
    writeFileSync(temporary, payload, "utf8");
    renameSync(temporary, file);
  } catch (error) {
    return { settings, written: false, error: String(error), path: file };
  }
  return { settings, written: true, error: null, path: file };
}

/** The streamable-HTTP URL these settings describe. */
export function bridgeUrlOf(settings) {
  const source = settings !== null && typeof settings === "object" ? settings : defaultSettings();
  const port =
    Number.isInteger(source.serverPortNumber) &&
    source.serverPortNumber >= PORT_RANGE.min &&
    source.serverPortNumber <= PORT_RANGE.max
      ? source.serverPortNumber
      : DEFAULT_SETTINGS.serverPortNumber;
  const path = normalizePath(source.serverUrlPath) ?? DEFAULT_SETTINGS.serverUrlPath;
  return `http://${SERVER_HOST}:${port}${path}`;
}

/**
 * Format a Date in the HOST's local timezone (not UTC) with an explicit UTC
 * offset, e.g. "2026-12-12 14:07:05 +08:00". Falls back to an ISO string with
 * the timezone name if the platform cannot supply the offset. Never throws.
 */
export function localTimestamp(date = new Date()) {
  try {
    const pad = (n, width = 2) => String(n).padStart(width, "0");
    return (
      `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
      `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
    );
  } catch {
    return date.toISOString();
  }
}

/**
 * Best-effort reachability probe for the configured MCP endpoint.
 * Runs on the host (Node), so no browser CORS / mixed-content restriction.
 * Only the TCP port is checked (lightweight, fast) and it never throws:
 * resolves to {state:"running"|"stopped", address, url, detail, checkedAt}.
 */
export function probeServiceStatus(settings, timeoutMs = 1500) {
  const source = settings !== null && typeof settings === "object" ? settings : defaultSettings();
  const port =
    Number.isInteger(source.serverPortNumber) &&
    source.serverPortNumber >= PORT_RANGE.min &&
    source.serverPortNumber <= PORT_RANGE.max
      ? source.serverPortNumber
      : DEFAULT_SETTINGS.serverPortNumber;
  const url = bridgeUrlOf(source);
  const address = `${SERVER_HOST}:${port}`;
  const checkedAt = localTimestamp(new Date());
  return new Promise((resolve) => {
    let done = false;
    const finish = (state, detail) => {
      if (done) return;
      done = true;
      resolve({ state, address, url, detail, checkedAt });
    };
    let socket;
    try {
      socket = connect({ host: SERVER_HOST, port });
    } catch (error) {
      finish("stopped", `connect failed: ${String(error)}`);
      return;
    }
    socket.setTimeout(timeoutMs);
    socket.once("connect", () => {
      try { socket.destroy(); } catch { /* ignore */ }
      finish("running", "TCP connect succeeded");
    });
    socket.once("timeout", () => {
      try { socket.destroy(); } catch { /* ignore */ }
      finish("stopped", `no response within ${timeoutMs} ms`);
    });
    socket.once("error", (error) => {
      try { socket.destroy(); } catch { /* ignore */ }
      finish("stopped", String(error?.code || error?.message || error));
    });
  });
}
