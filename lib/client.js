/**
 * dsh-unreal-mcp — client half.
 *
 * Adds one page to Settings → left rail with two editable values: the MCP URL
 * path and port. It follows the shipped client-plugin disciplines:
 *   1. Never break the settings rail — a missing slot or failed fetch fails open.
 *   2. Never lie about state — the page shows the host's answer, not optimism.
 *   3. Theme tokens only (`--dsw-*`), so light and dark both work.
 */
window.__ModuleLoader__.load({
  // Must equal the package name: the loader resolves the `./client` export by it.
  id: "@chick-soups/dsh-unreal-mcp",
  factory: function (require) {
    var module = { exports: {} };
    var exports = module.exports;

    var React = require("react");

    var PACKAGE_ID = "dsh-unreal-mcp";
    var SETTINGS_PATH = "/dsh-unreal-mcp/settings";
    var RECONNECT_PATH = "/dsh-unreal-mcp/reconnect";
    var SETTINGS_SLOT = "settings.section";
    var SETTINGS_ENTRY_ID = "dsh-unreal-mcp-settings";
    var SETTINGS_ORDER = 64;
    var STYLE_ID = "dsh-unreal-mcp-styles";
    var FEEDBACK_ROUTE = "/dsh-unreal-mcp/feedback";
    var GITHUB_URL = "https://github.com/chick-soups/dsh-unreal-mcp.git";
    var FEEDBACK_EMAIL = "1311040230@qq.com";

    var COPY = {
      en: {
        nav: "Unreal MCP",
        title: "Unreal MCP connection",
        pathLabel: "URL path",
        pathHint: "The path on 127.0.0.1, e.g. /mcp",
        portLabel: "Port",
        portHint: "1–65535",
        hostLabel: "Resulting URL",
        effective: "Effective URL",
        written: "URL currently in profile patch",
        checking: "Loading settings…",
        hostDown: "Could not reach the DSH host",
        saving: "Saving…",
        saved: "Saved",
        saveFailed: "Save failed",
        saveBtn: "Save",
        resetBtn: "Reset to defaults",
        invalid: "Fix the highlighted fields before saving.",
        version: "Plugin version",
        github: "View this project on GitHub",
        feedback: "Send a suggestion by email",
        emailCopied: "Email copied — paste it into your mail app",
        emailLaunchFailed: "Could not open your mail app; email copied",
        serviceState: "Service status",
        running: "Running",
        stopped: "Stopped",
        unknown: "Unknown",
        address: "Address",
        checkedAt: "Checked at",
        detail: "Detail",
        reconnectBtn: "Reconnect now",
        reconnecting: "Reconnecting…",
        reconnectOk: "Reconnected",
        reconnectFailed: "Reconnect failed",
      },
      zh: {
        nav: "Unreal MCP",
        title: "Unreal MCP 连接设置",
        pathLabel: "URL 路径",
        pathHint: "127.0.0.1 上的路径，例如 /mcp",
        portLabel: "端口",
        portHint: "1–65535",
        hostLabel: "生成的 URL",
        effective: "当前生效 URL",
        written: "profile patch 中已写入的 URL",
        checking: "正在加载设置…",
        hostDown: "无法连接 DSH 宿主",
        saving: "保存中…",
        saved: "已保存",
        saveFailed: "保存失败",
        saveBtn: "保存",
        resetBtn: "恢复默认值",
        invalid: "请先修正标红的输入项。",
        version: "插件版本",
        github: "在 GitHub 上查看本项目",
        feedback: "通过邮件发送建议",
        emailCopied: "邮箱已复制，请粘贴到邮件客户端",
        emailLaunchFailed: "无法打开邮件客户端，邮箱已复制",
        serviceState: "服务状态",
        running: "运行中",
        stopped: "已停止",
        unknown: "未知",
        address: "地址",
        checkedAt: "检查时间",
        detail: "详情",
        reconnectBtn: "立即重连",
        reconnecting: "重连中…",
        reconnectOk: "已重连",
        reconnectFailed: "重连失败",
      },
    };

    var CSS = [
      ".dum-wrap{display:flex;flex-direction:column;gap:14px;font-size:13px;line-height:1.55;color:var(--dsw-alias-label-primary)}",
      ".dum-wrap h3{margin:0;font-size:14px;font-weight:600}",
      ".dum-note{margin:0;font-size:12px;color:var(--dsw-alias-label-secondary)}",
      ".dum-error{margin:0;font-size:12px;color:var(--dsw-alias-state-error-primary)}",
      ".dum-warn{margin:0;font-size:12px;color:var(--dsw-alias-state-warn-primary)}",
      ".dum-field{display:flex;flex-direction:column;gap:4px}",
      ".dum-field__label{display:flex;justify-content:space-between;gap:8px}",
      ".dum-field__hint{color:var(--dsw-alias-label-secondary);font-size:12px}",
      ".dum-input{height:30px;padding:0 8px;font:inherit;font-size:13px;color:var(--dsw-alias-label-primary);",
      "background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:8px}",
      ".dum-input:focus-visible{outline:2px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,transparent)}",
      ".dum-input[data-invalid='1']{border-color:var(--dsw-alias-state-error-primary)}",
      ".dum-url{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;",
      "color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}",
      ".dum-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}",
      ".dum-btn{height:30px;padding:0 12px;font:inherit;font-size:12px;cursor:pointer;border-radius:8px;",
      "border:1px solid transparent;background:transparent;color:var(--dsw-alias-brand-primary);",
      "box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dsw-alias-brand-primary) 42%,transparent)}",
      ".dum-btn:hover:not([disabled]){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent)}",
      ".dum-btn:disabled{opacity:.55;cursor:not-allowed}",
      ".dum-btn--quiet{color:var(--dsw-alias-label-secondary);box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l1)}",
      ".dum-card{padding:12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;",
      "background:var(--dsw-alias-bg-layer-1);display:flex;flex-direction:column;gap:10px}",
      ".dum-status{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".dum-status__dot{width:8px;height:8px;border-radius:50%;flex:0 0 auto;background:var(--dsw-alias-label-secondary)}",
      ".dum-status__dot[data-state='running']{background:var(--dsw-alias-state-success-primary,#4caf50)}",
      ".dum-status__dot[data-state='stopped']{background:var(--dsw-alias-state-error-primary)}",
      ".dum-status__label{font-weight:600}",
      ".dum-status__meta{color:var(--dsw-alias-label-secondary);font-size:12px;overflow-wrap:anywhere}",
      ".dum-header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}",
      ".dum-version{font-size:12px;font-weight:500;line-height:1;color:var(--dsw-alias-label-secondary);",
      "white-space:nowrap;padding:4px 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);",
      "background:var(--dsw-alias-bg-layer-2)}",
      ".dum-header__actions{display:flex;align-items:center;gap:8px;flex:0 0 auto}",
      ".dum-icon-link{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;",
      "padding:0;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);",
      "background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);",
      "box-sizing:border-box;text-decoration:none}",
      ".dum-icon-link:hover,.dum-icon-link:focus-visible{color:var(--dsw-alias-brand-primary);",
      "border-color:var(--dsw-alias-brand-primary)}",
      ".dum-icon-link svg{width:15px;height:15px;fill:currentColor;display:block}",
      ".dum-header__buttons{display:flex;align-items:center;gap:6px;position:relative}",
      ".dum-icon-btn{width:28px;height:28px;display:grid;place-items:center;padding:0;cursor:pointer;",
      "border-radius:8px;color:var(--dsw-alias-label-secondary);border:1px solid var(--dsw-alias-border-l1);",
      "background:var(--dsw-alias-bg-layer-2);box-sizing:border-box}",
      ".dum-icon-btn:hover{color:var(--dsw-alias-brand-primary);",
      "border-color:var(--dsw-alias-brand-primary)}",
      ".dum-icon-btn svg{width:15px;height:15px;fill:currentColor;display:block}",
      ".dum-feedback-tip{position:absolute;top:34px;right:0;z-index:2;white-space:nowrap;",
      "background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;",
      "padding:4px 8px;font-size:11px;color:var(--dsw-alias-label-primary);box-shadow:0 4px 12px rgb(0 0 0 / 18%)}",
    ].join("");

    var hostLocale = null;

    function installStyles() {
      try {
        if (typeof document === "undefined") return;
        var element = document.getElementById(STYLE_ID);
        if (element === null) {
          element = document.createElement("style");
          element.id = STYLE_ID;
          document.head.appendChild(element);
        }
        if (element.textContent !== CSS) element.textContent = CSS;
      } catch (error) {
        /* a missing stylesheet only costs polish */
      }
    }

    function apiUrl(path) {
      var relative = String(path).replace(/^\/+/, "");
      try {
        if (typeof document === "undefined") return "/" + relative;
        return new URL(relative, document.baseURI).pathname;
      } catch (error) {
        return "/" + relative;
      }
    }

    function hostLanguage() {
      try {
        if (hostLocale && typeof hostLocale.getLocale === "function") {
          var locale = hostLocale.getLocale();
          if (locale) return String(locale);
        }
      } catch (error) {
        /* fall through */
      }
      try {
        if (typeof navigator !== "undefined" && navigator.language) return navigator.language;
      } catch (error) {
        /* fall through */
      }
      return "en";
    }

    function copy() {
      return hostLanguage().toLowerCase().indexOf("zh") === 0 ? COPY.zh : COPY.en;
    }

    function readLocaleService(ctx) {
      try {
        if (ctx && typeof ctx.get === "function") {
          var service = ctx.get("locale");
          if (service && typeof service.getLocale === "function") return service;
        }
      } catch (error) {
        /* absent in shells that do not ship the service */
      }
      return null;
    }

    /** GET/POST /dsh-unreal-mcp/settings, with a save callback. */
    function useSettings() {
      var viewPair = React.useState({ phase: "loading", view: null, error: null });
      var view = viewPair[0];
      var setView = viewPair[1];
      var savedPair = React.useState({ phase: "idle", body: null, error: null });
      var saved = savedPair[0];
      var setSaved = savedPair[1];
      var reconnectPair = React.useState({ phase: "idle", error: null });
      var reconnect = reconnectPair[0];
      var setReconnect = reconnectPair[1];

      var load = React.useCallback(function () {
        return fetch(apiUrl(SETTINGS_PATH), { headers: { accept: "application/json" } })
          .then(function (response) {
            return response.json();
          })
          .then(function (body) {
            setView({ phase: "ready", view: body, error: null });
            return body;
          })
          .catch(function (error) {
            setView({ phase: "error", view: null, error: String(error && error.message ? error.message : error) });
          });
      }, []);

      React.useEffect(function () { load(); }, [load]);

      var save = React.useCallback(function (next) {
        setSaved({ phase: "saving", body: null, error: null });
        return fetch(apiUrl(SETTINGS_PATH), {
          method: "POST",
          headers: { accept: "application/json", "content-type": "application/json" },
          body: JSON.stringify({ settings: next }),
        })
          .then(function (response) {
            return response.json();
          })
          .then(function (body) {
            setView({ phase: "ready", view: body, error: null });
            var ok = body && body.ok !== false;
            var writeError = body && body.error ? String(body.error) : null;
            if (!writeError && body && body.write && body.write.error) writeError = String(body.write.error);
            setSaved({ phase: ok ? "saved" : "error", body: body, error: writeError });
            return body;
          })
          .catch(function (error) {
            setSaved({ phase: "error", body: null, error: String(error && error.message ? error.message : error) });
            return null;
          });
      }, []);

      var reconnectNow = React.useCallback(function () {
        setReconnect({ phase: "reconnecting", error: null });
        return fetch(apiUrl(RECONNECT_PATH), {
          method: "POST",
          headers: { accept: "application/json" },
        })
          .then(function (response) {
            return response.json().then(function (body) {
              return { status: response.status, body: body };
            });
          })
          .then(function (result) {
            var ok = result.status === 200 && result.body && result.body.ok !== false;
            var message = result.body && result.body.error ? String(result.body.error) : "";
            setReconnect({
              phase: ok ? "ok" : "error",
              error: ok ? null : (message || "HTTP " + result.status),
            });
            if (ok) load();
            return result.body;
          })
          .catch(function (error) {
            setReconnect({
              phase: "error",
              error: String(error && error.message ? error.message : error),
            });
            return null;
          });
      }, [load]);

      var feedback = React.useState(null);
      var tip = feedback[0];
      var setTip = feedback[1];
      var tipTimer = React.useRef(null);

      /** Show the tip and clear it automatically after a short delay. */
      var showTip = React.useCallback(function (message) {
        setTip(message);
        try {
          if (tipTimer.current !== null) clearTimeout(tipTimer.current);
          tipTimer.current = setTimeout(function () {
            setTip(null);
            tipTimer.current = null;
          }, 4000);
        } catch (ignored) {}
      }, []);

      /** Fire-and-forget: ask the host to launch the local mail client. */
      var launchMailClient = React.useCallback(function () {
        fetch(apiUrl(FEEDBACK_ROUTE), {
          method: "POST",
          headers: { accept: "application/json" },
        }).catch(function () { /* fallback copy still runs */ });
      }, []);

      /** Copy the address as a fallback when mailto cannot be launched. */
      var copyEmail = React.useCallback(function () {
        try {
          if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            return navigator.clipboard.writeText(FEEDBACK_EMAIL);
          }
        } catch (ignored) {}
        try {
          var area = document.createElement("textarea");
          area.value = FEEDBACK_EMAIL;
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.select();
          document.execCommand("copy");
          document.body.removeChild(area);
          return Promise.resolve();
        } catch (error) {
          return Promise.reject(error);
        }
      }, []);

      var sendFeedback = React.useCallback(function () {
        launchMailClient();
        copyEmail().then(function () {
          showTip(copy().emailCopied);
        }).catch(function () {
          showTip(FEEDBACK_EMAIL);
        });
      }, [launchMailClient, copyEmail, showTip]);

      return { view: view, saved: saved, save: save, reload: load,
        reconnect: reconnect, reconnectNow: reconnectNow,
        feedbackTip: tip, sendFeedback: sendFeedback };
    }

    function validDraft(draft) {
      if (draft === null) return false;
      var path = String(draft.serverUrlPath || "");
      var port = Number(draft.serverPortNumber);
      return path.length > 0 && path.charAt(0) === "/" && path.trim() === path &&
        Number.isInteger(port) && port >= 1 && port <= 65535;
    }

    function GithubIcon() {
      return React.createElement(
        "svg",
        { viewBox: "0 0 16 16", "aria-hidden": "true" },
        React.createElement("path", {
          d: "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38C13.71 14.53 16 11.54 16 8c0-4.42-3.58-8-8-8Z",
        }),
      );
    }

    function MailIcon() {
      return React.createElement(
        "svg",
        { viewBox: "0 0 16 16", "aria-hidden": "true" },
        React.createElement("path", {
          d: "M1.5 3h13c.55 0 1 .45 1 1v8c0 .55-.45 1-1 1h-13c-.55 0-1-.45-1-1V4c0-.55.45-1 1-1Zm.5 1.4V5l6 3.75L14 5v-.6H2Zm12 1.83L9.3 9.8a.75.75 0 0 1-.6 0L2 6.23V12h12V6.23Z",
        }),
      );
    }

    function SettingsPage() {
      var t = copy();
      var host = useSettings();
      var view = host.view;
      var draftPair = React.useState(null);
      var draft = draftPair[0];
      var setDraft = draftPair[1];

      React.useEffect(
        function () {
          if (view.phase === "ready" && view.view && view.view.settings) {
            var s = view.view.settings;
            var current = draft === null ? null : draft;
            if (current === null ||
                String(current.serverUrlPath) !== String(s.serverUrlPath) ||
                Number(current.serverPortNumber) !== Number(s.serverPortNumber)) {
              setDraft({ serverUrlPath: String(s.serverUrlPath), serverPortNumber: Number(s.serverPortNumber) });
            }
          }
        },
        [view.phase, view.view ? JSON.stringify(view.view.settings) : null],
      );

      if (view.phase === "loading") return React.createElement("p", { className: "dum-note" }, t.checking);
      if (view.phase === "error") return React.createElement("p", { className: "dum-error" }, t.hostDown + " — " + String(view.error || ""));
      if (draft === null || !view.view) return React.createElement("p", { className: "dum-note" }, t.checking);

      var ready = view.view;
      var ok = validDraft(draft);
      var saving = host.saved.phase === "saving";
      var update = function (key, value) {
        var next = { serverUrlPath: draft.serverUrlPath, serverPortNumber: draft.serverPortNumber };
        next[key] = value;
        setDraft(next);
      };

      var field = function (label, hint, control, invalid) {
        return React.createElement(
          "div",
          { className: "dum-field", key: label },
          React.createElement(
            "div",
            { className: "dum-field__label" },
            React.createElement("span", null, label),
            hint ? React.createElement("span", { className: "dum-field__hint" }, hint) : null,
          ),
          control,
        );
      };

      var status = null;
      if (host.saved.phase === "saving") status = React.createElement("p", { className: "dum-note" }, t.saving);
      else if (host.saved.phase === "saved") status = React.createElement("p", { className: "dum-note" }, t.saved);
      else if (host.saved.phase === "error") status = React.createElement("p", { className: "dum-error" }, t.saveFailed + " — " + String(host.saved.error || ""));

      return React.createElement(
        "div",
        { className: "dum-wrap" },
        React.createElement(
          "div",
          { className: "dum-header" },
          React.createElement("h3", null, t.title),
          React.createElement(
            "div",
            { className: "dum-header__actions" },
            React.createElement("a", {
              className: "dum-icon-link",
              href: GITHUB_URL,
              target: "_blank",
              rel: "noopener noreferrer",
              title: t.github,
              "aria-label": t.github,
            }, GithubIcon()),
            React.createElement(
              "div",
              { className: "dum-header__buttons" },
              React.createElement("button", {
                className: "dum-icon-btn",
                type: "button",
                title: t.feedback,
                "aria-label": t.feedback,
                onClick: host.sendFeedback,
              }, MailIcon()),
              host.feedbackTip
                ? React.createElement("span", { className: "dum-feedback-tip" }, String(host.feedbackTip))
                : null,
            ),
            ready.pluginVersion
              ? React.createElement(
                  "span",
                  { className: "dum-version", title: t.version + ": " + String(ready.pluginVersion) },
                  "v" + String(ready.pluginVersion),
                )
              : null,
          ),
        ),
        React.createElement(
          "div",
          { className: "dum-card" },
          field(t.pathLabel, t.pathHint, React.createElement("input", {
            className: "dum-input",
            type: "text",
            value: String(draft.serverUrlPath),
            "data-invalid": String(draft.serverUrlPath.charAt(0) !== "/") ,
            onChange: function (event) { update("serverUrlPath", event.target.value); },
          }), draft.serverUrlPath.charAt(0) !== "/"),
          field(t.portLabel, t.portHint, React.createElement("input", {
            className: "dum-input",
            type: "number",
            min: 1,
            max: 65535,
            step: 1,
            value: String(draft.serverPortNumber),
            "data-invalid": !(Number.isInteger(Number(draft.serverPortNumber)) && Number(draft.serverPortNumber) >= 1 && Number(draft.serverPortNumber) <= 65535),
            onChange: function (event) { update("serverPortNumber", Number(event.target.value)); },
          })),
          React.createElement(
            "div",
            { className: "dum-field" },
            React.createElement("span", { className: "dum-field__hint" }, t.effective),
            React.createElement("span", { className: "dum-url" }, String(ready.url || "")),
          ),
          typeof ready.writtenUrl === "string" && ready.writtenUrl
            ? React.createElement(
                "div",
                { className: "dum-field" },
                React.createElement("span", { className: "dum-field__hint" }, t.written),
                React.createElement("span", { className: "dum-url" }, ready.writtenUrl),
              )
            : null,
        ),
        React.createElement(
          "div",
          { className: "dum-card" },
          React.createElement("h3", null, t.serviceState),
          React.createElement(
            "div",
            { className: "dum-status" },
            React.createElement("span", {
              className: "dum-status__dot",
              "data-state": ready.serviceStatus ? String(ready.serviceStatus.state) : "unknown",
            }),
            React.createElement("span", { className: "dum-status__label" },
              ready.serviceStatus && ready.serviceStatus.state === "running"
                ? t.running
                : ready.serviceStatus && ready.serviceStatus.state === "stopped"
                  ? t.stopped
                  : t.unknown,
            ),
          ),
          ready.serviceStatus && ready.serviceStatus.address
            ? React.createElement("span", { className: "dum-status__meta" }, t.address + ": " + String(ready.serviceStatus.address))
            : null,
          ready.serviceStatus && ready.serviceStatus.checkedAt
            ? React.createElement("span", { className: "dum-status__meta" }, t.checkedAt + ": " + String(ready.serviceStatus.checkedAt))
            : null,
          ready.serviceStatus && ready.serviceStatus.detail
            ? React.createElement("span", { className: "dum-status__meta" }, t.detail + ": " + String(ready.serviceStatus.detail))
            : null,
        ),
        !ok ? React.createElement("p", { className: "dum-error" }, t.invalid) : null,
        React.createElement(
          "div",
          { className: "dum-actions" },
          React.createElement("button", {
            className: "dum-btn",
            type: "button",
            disabled: !ok || saving,
            onClick: function () { host.save({ serverUrlPath: draft.serverUrlPath, serverPortNumber: draft.serverPortNumber }); },
          }, t.saveBtn),
          ready.defaults
            ? React.createElement("button", {
                className: "dum-btn dum-btn--quiet",
                type: "button",
                disabled: saving,
                onClick: function () { setDraft({ serverUrlPath: String(ready.defaults.serverUrlPath), serverPortNumber: Number(ready.defaults.serverPortNumber) }); },
              }, t.resetBtn)
            : null,
          React.createElement("button", {
            className: "dum-btn",
            type: "button",
            disabled: host.reconnect.phase === "reconnecting",
            onClick: function () { host.reconnectNow(); },
          }, host.reconnect.phase === "reconnecting" ? t.reconnecting : t.reconnectBtn),
        ),
        host.reconnect.phase === "ok" ? React.createElement("p", { className: "dum-note" }, t.reconnectOk)
          : host.reconnect.phase === "error" ? React.createElement("p", { className: "dum-error" }, t.reconnectFailed + " — " + String(host.reconnect.error || ""))
          : null,
        status,
      );
    }

    function registerSlot(ctx, slot, id, component, label) {
      try {
        ctx.slots.inject(slot, function () {
          return ctx.slots.register(
            { name: slot, id: id, order: SETTINGS_ORDER, label: function () { return label; } },
            component,
          );
        });
      } catch (error) {
        try { console.error("[" + PACKAGE_ID + "] settings registration failed for " + slot + ":", error); } catch (ignored) {}
      }
    }

    function apply(ctx) {
      hostLocale = readLocaleService(ctx);
      installStyles();
      var label = copy().nav;
      registerSlot(ctx, SETTINGS_SLOT, SETTINGS_ENTRY_ID, SettingsPage, label);
    }

    exports.apply = apply;
    exports.inject = ["slots"];
    exports.__internals = { apiUrl: apiUrl, copy: copy, validDraft: validDraft, CSS: CSS };
    return module.exports;
  },
});
