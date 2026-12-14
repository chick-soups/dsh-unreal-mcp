# Changelog

All notable changes to `@chick-soups/dsh-unreal-mcp` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.3] - 2026-12-14

### Added

- Multi-language UI: the settings interface now supports Chinese, English, Japanese, Spanish, French, German, Russian and Portuguese, following DSH's language setting. UI copy ships as one `lib/client.copy-<lang>.js` chunk per language.
- Localized READMEs in `docs/readme/` (Japanese, Spanish, French, German, Russian, Portuguese), with a language switcher link row at the top of every README.
- Each locale declares `meta.detail`, so the plugin page in DSH Plugin Manager shows that language's README instead of falling back to the English one.

### Changed

- `README.md` and `CHANGELOG.md` are now included in the published package.

## [1.0.2] - 2026-12-14

### Fixed

- `docs/` was missing from the npm `files` list, so the detail documents and their images were not packed into the published bundle.

### Added

- npm package metadata: `repository`, `homepage`, `bugs`, `description`, `keywords` and `author`.

### Changed

- `engines.dsh` is now `>=0.2.0 <0.3.0-0 || >=0.3.0-rc.1`, excluding 0.3.0 prereleases older than `rc.1`.

## [1.0.1] - 2026-12-13

### Fixed

- The settings UI displayed the wrong Chinese/English copy: the Client locale service's `getLocale()` returns a `LocaleSnapshot`, not a language string. Reading its `.active` field makes the interface follow DSH's language setting correctly.

## [1.0.0] - 2026-12-13

### Added

- Initial release: connects the built-in MCP service of a local Unreal Engine editor (5.8+) to DSH, letting AI call the editor, blueprint, sequencer and Python toolsets as `mcp__unreal-mcp__*` tools.
- Settings panel: URL path and port, effective URL preview, save and reset to defaults, live connection status probe (running / stopped, address, check time), one-click reconnect, and startup tolerance that keeps attempting to connect while Unreal Engine is opened shortly after DSH starts.
- Bilingual UI (Chinese and English) following DSH's language setting.
- Documentation in English and Simplified Chinese, MIT license.
