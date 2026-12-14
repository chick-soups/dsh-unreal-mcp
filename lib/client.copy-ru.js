/**
 * dsh-unreal-mcp — UI copy chunk: Russian (ru).
 *
 * One package-local chunk per language, declared in the client entry's `deps`
 * (lib/client.js), so the module system registers every dictionary before the
 * entry factory runs. The factory returns the dictionary itself: a synchronous
 * `require("./client.copy-ru.js")` yields exactly this table.
 */
window.__ModuleLoader__.load({
  // Must equal the package name: chunks resolve under the owning package.
  id: "@chick-soups/dsh-unreal-mcp",
  chunk: "client.copy-ru.js",
  factory: function () {
    return {
      nav: "Unreal MCP",
      title: "Подключение Unreal MCP",
      pathLabel: "Путь URL",
      pathHint: "Путь на 127.0.0.1, например /mcp",
      portLabel: "Порт",
      portHint: "1–65535",
      hostLabel: "Итоговый URL",
      effective: "Активный URL",
      written: "URL, записанный в profile patch",
      checking: "Загрузка настроек…",
      hostDown: "Не удалось связаться с хостом DSH",
      saving: "Сохранение…",
      saved: "Сохранено",
      saveFailed: "Не удалось сохранить",
      saveBtn: "Сохранить",
      resetBtn: "Сбросить настройки",
      invalid: "Перед сохранением исправьте выделенные поля.",
      version: "Версия плагина",
      github: "Открыть проект на GitHub",
      npm: "Посмотреть этот плагин на npm",
      feedback: "Отправить предложение по эл. почте",
      emailCopied: "Адрес эл. почты скопирован — вставьте его в почтовое приложение",
      emailLaunchFailed: "Не удалось открыть почтовое приложение; адрес эл. почты скопирован",
      serviceState: "Состояние службы",
      running: "Запущена",
      stopped: "Остановлена",
      unknown: "Неизвестно",
      address: "Адрес",
      checkedAt: "Время проверки",
      detail: "Подробности",
      reconnectBtn: "Переподключиться сейчас",
      reconnecting: "Переподключение…",
      reconnectOk: "Переподключено",
      reconnectFailed: "Не удалось переподключиться",
    };
  },
});
