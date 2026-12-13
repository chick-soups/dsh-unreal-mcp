/**
 * dsh-unreal-mcp — package-root plugin entry.
 *
 * DeepSeek Harness plugins export `apply(ctx)` from the package root. The
 * implementation lives in `lib/index.js`; re-exporting it here keeps a single
 * source of truth while satisfying the root-entry convention.
 */
export { apply } from "./lib/index.js";
