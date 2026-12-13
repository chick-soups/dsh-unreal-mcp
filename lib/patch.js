/**
 * dsh-unreal-mcp — profile patch rewrite (host side).
 *
 * The bundle patch ships one streamable-HTTP row for the Unreal MCP client with
 * a default URL. Changing the settings page cannot edit a bundle's own patch
 * (bundles are immutable), so the chosen URL is written into the profile's own
 * patch layer (`$DSH_HOME/profiles/<profile>/cordis.patch.yml`), between
 * markers. That block is idempotent and removable, and the file is backed up
 * before every write.
 *
 * The block restates the WHOLE row: DSH applies patch entries by id, and a late
 * entry replaces the earlier bundle row's `config` wholesale. So the block has
 * to carry serverName/transport/failOnStartupError as well as the new `url`.
 *
 * Zero dependencies: `node:*` plus the caller's `warn` sink. Every failure
 * returns a description instead of throwing — the callers are an HTTP handler
 * and a plugin boot path.
 */
import { copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, isAbsolute, join, relative } from "node:path";
import { bridgeUrlOf, dshHome } from "./settings.js";

/** npm package name (scoped) — used to locate the installed profile. */
export const PACKAGE_NAME = "@chick-soups/dsh-unreal-mcp";
/** Short id used for routes, markers and log lines. */
export const PACKAGE_ID = "dsh-unreal-mcp";
/** Path of this package inside a profile's node_modules (scoped). */
const PACKAGE_REL = join("node_modules", "@chick-soups", "dsh-unreal-mcp");
export const BRIDGE_ROW_ID = "dsh-unreal-mcp";
export const SERVER_NAME = "unreal-mcp";
export const PROFILE_ENV = "DSH_UNREAL_MCP_PROFILE";

/** Markers around the machine-written block in the profile patch layer. */
export const PROFILE_BLOCK_BEGIN = "# >>> dsh-unreal-mcp: streamable-http URL (machine written) >>>";
export const PROFILE_BLOCK_END = "# <<< dsh-unreal-mcp <<<";

/** Single-quoted YAML scalar: backslashes stay literal, `'` doubles. */
export function yamlScalar(value) {
  return `'${String(value).replace(/'/gu, "''")}'`;
}

/** The DSH home this process was started with. */
function resolveHome(options) {
  const home = typeof options?.home === "string" ? options.home : dshHome();
  return home;
}

/** Environment used to decide which profile to write. */
function resolveEnv(options) {
  return options?.env ?? process.env;
}

/**
 * The machine-written row, pointing at the URL built from user settings.
 * `meta.settings` is the settings object; `meta.url` can override it for tests.
 */
export function bridgeOverrideBlock(settings, meta = {}) {
  const stamp = typeof meta.stamp === "string" ? meta.stamp : new Date().toISOString();
  const version = typeof meta.version === "string" ? meta.version : "unknown";
  const url = typeof meta.url === "string" && meta.url !== "" ? meta.url : bridgeUrlOf(settings);
  return [
    PROFILE_BLOCK_BEGIN,
    `# Written by ${PACKAGE_ID} ${version} at ${stamp}.`,
    "# A patch entry replaces the bundle row's whole `config`, so it is restated here.",
    `- id: ${BRIDGE_ROW_ID}`,
    "  config:",
    `    serverName: ${SERVER_NAME}`,
    "    transport: streamable-http",
    `    url: ${yamlScalar(url)}`,
    "    # Let DSH boot before the Unreal Editor; the client reconnects on its own.",
    "    failOnStartupError: false",
    PROFILE_BLOCK_END,
  ].join("\n");
}

/**
 * Drop this package's machine block (if any), keep every other line, then
 * append the fresh block. Works on both block styles:
 *   - marker-delimited block (our own prior write)
 *   - bare `- id: dsh-unreal-mcp` row from an older hand edit
 */
export function withBridgeOverride(text, block) {
  const source = String(text ?? "");
  const begin = source.indexOf(PROFILE_BLOCK_BEGIN);
  const end = source.indexOf(PROFILE_BLOCK_END);

  let base;
  if (begin !== -1 && end !== -1 && end > begin) {
    // Remove from the start of the marker line through the end marker line.
    const after = source.indexOf("\n", end);
    base = source.slice(0, begin) + (after === -1 ? "" : source.slice(after + 1));
  } else {
    base = source;
  }

  // Also drop a stale bare row (bundle layer may inject one on reconcile). We
  // only touch rows that are exactly our id; other plugins' rows are untouched.
  const lines = base.split("\n");
  const kept = [];
  for (let i = 0; i < lines.length; i += 1) {
    const match = /^\s*-\s+id:\s*['"]?dsh-unreal-mcp['"]?\s*$/u.exec(lines[i]);
    if (match) {
      // Skip the row's `config:` subtree (indented more than the row).
      const rowIndent = match[0].search(/\S/u);
      i += 1;
      while (i < lines.length) {
        const line = lines[i];
        if (line.trim() === "") break;
        const indent = line.search(/\S/u);
        if (indent !== -1 && indent <= rowIndent) {
          i -= 1; // this line belongs to the next entry; let the loop handle it
          break;
        }
        i += 1;
      }
      continue;
    }
    kept.push(lines[i]);
  }

  const trimmed = kept.join("\n").replace(/\s+$/u, "");
  return trimmed === "" ? `${block}\n` : `${trimmed}\n\n${block}\n`;
}

/** Profile directories under a DSH home that have this package installed. */
function profileDirectories(home) {
  const root = join(home, "profiles");
  const found = [];
  try {
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const directory = join(root, entry.name);
      if (existsSync(join(directory, PACKAGE_REL))) found.push(directory);
    }
  } catch {
    /* no profiles directory */
  }
  return found;
}

/**
 * Which profile's patch layer to write: the one this host booted (from the
 * environment), the only candidate, or nothing when several exist and none
 * is named — guessing would silently edit the wrong profile.
 */
export function preferredProfileDirectory(home = dshHome(), env = process.env) {
  const candidates = profileDirectories(home);
  const explicit = String(env?.[PROFILE_ENV] ?? "").trim();
  const directory = String(env?.DSH_PROFILE_DIR ?? "").trim();
  const name = String(env?.DSH_PROFILE ?? "").trim() || directory;
  const requested = explicit !== "" ? (isAbsolute(explicit) ? explicit : join(home, "profiles", explicit)) : null;
  const fromName = name !== "" && name !== "desktop" ? join(home, "profiles", name) : null;

  for (const candidate of [requested, fromName]) {
    if (candidate !== null && candidates.includes(candidate)) {
      return { directory: candidate, source: "booted", candidates };
    }
  }
  if (candidates.length === 1) return { directory: candidates[0], source: "only", candidates };
  if (candidates.length === 0) return { directory: null, source: "none", candidates };
  return { directory: null, source: "ambiguous", candidates };
}

/**
 * Point the MCP row at the URL built from settings.
 * @returns `{ ok, path, backup, url, restartRequired }` or `{ ok:false, error }`.
 */
export function writeBridgeOverride(settings, options = {}) {
  const warn = typeof options.warn === "function" ? options.warn : () => {};
  const home = resolveHome(options);
  const env = resolveEnv(options);
  const version = typeof options.version === "string" ? options.version : "unknown";

  try {
    const picked = preferredProfileDirectory(home, env);
    if (picked.directory === null) {
      if (picked.source === "ambiguous") {
        const names = picked.candidates.map((entry) => basename(entry)).join(", ");
        return {
          ok: false,
          path: null,
          error: `${PACKAGE_ID} is installed in ${picked.candidates.length} profiles (${names}) and this host does not report which one it booted, so no patch layer was touched — set ${PROFILE_ENV}=<profile name> and retry`,
        };
      }
      return {
        ok: false,
        error: `no profile under ${join(home, "profiles")} has ${PACKAGE_ID} installed, so there is no patch layer to update`,
        path: null,
      };
    }

    const directory = picked.directory;
    const file = join(directory, "cordis.patch.yml");
    const current = existsSync(file) ? readFileSync(file, "utf8") : "";
    const eol = current.includes("\r\n") ? "\r\n" : "\n";
    let backup = null;
    if (current !== "") {
      backup = `${file}.bak-${new Date().toISOString().replace(/[:.]/gu, "-")}`;
      try {
        copyFileSync(file, backup);
      } catch (error) {
        warn(`could not back up ${file}: ${String(error)}`);
        backup = null;
      }
    }

    const url = bridgeUrlOf(settings);
    const block = bridgeOverrideBlock(settings, {
      stamp: new Date().toISOString(),
      version,
    }).replace(/\n/gu, eol);
    writeFileSync(file, withBridgeOverride(current, block), "utf8");
    return { ok: true, path: file, backup, url, restartRequired: true };
  } catch (error) {
    warn(`could not update the Unreal MCP URL in the profile patch: ${String(error)}`);
    return { ok: false, error: String(error), path: null };
  }
}

/** Read the URL currently written into a profile patch, if any. */
export function readBridgeOverride(home = dshHome(), env = process.env) {
  try {
    const picked = preferredProfileDirectory(home, env);
    if (picked.directory === null) return null;
    const text = readFileSync(join(picked.directory, "cordis.patch.yml"), "utf8");
    const begin = text.indexOf(PROFILE_BLOCK_BEGIN);
    const end = text.indexOf(PROFILE_BLOCK_END);
    if (begin === -1 || end === -1 || end < begin) return null;
    const block = text.slice(begin, end);
    const match = /\n\s*url:\s*['"]([^'"]+)['"]/u.exec(block);
    return match === null ? null : match[1];
  } catch {
    return null;
  }
}
