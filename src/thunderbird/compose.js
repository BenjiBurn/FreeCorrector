// Thunderbird: the checker runs in the message compose window, the only place
// where the user types text. The content scripts of the browser versions are
// registered there as compose scripts (thunderbird/scripts.js lists them, from
// the manifest), and injected into the compose windows already open when the
// add-on is installed or updated.

/* global FC_COMPOSE_SCRIPTS */

(() => {
  const api = globalThis.messenger;
  const compose = api?.scripting?.compose;
  if (!compose) return;
  const ID = "freecorrector";

  compose.getRegisteredScripts().then((scripts) => {
    if (!scripts.some((s) => s.id === ID)) return compose.registerScripts([{ id: ID, js: FC_COMPOSE_SCRIPTS }]);
  }).catch((err) => console.error("[FreeCorrector]", err));

  api.runtime.onInstalled.addListener(async () => {
    const tabs = await api.tabs.query({ type: "messageCompose" });
    for (const tab of tabs) {
      api.scripting.executeScript({ target: { tabId: tab.id }, files: FC_COMPOSE_SCRIPTS }).catch(() => {});
    }
  });

  // An HTML message: the number of mistakes on the window's button, since
  // nothing of ours may stay in the message (content/ui.js, detached).
  api.runtime.onMessage.addListener((msg, sender) => {
    const tabId = sender.tab?.id;
    if (msg?.type !== "composeBadge" || tabId === undefined || !api.composeAction) return;
    api.composeAction.setBadgeText({ tabId, text: msg.text }).catch(() => {});
    if (msg.color) api.composeAction.setBadgeBackgroundColor({ tabId, color: msg.color }).catch(() => {});
    api.composeAction.setTitle({ tabId, title: msg.title }).catch(() => {});
  });

  // Thunderbird's own spell checker would underline the same words as ours (and
  // ignores spellcheck="false" in the compose window). Once per window, when our
  // checker attaches to the message, its dictionaries are turned off: words typed
  // from then on are not underlined twice. Choosing a language again in the status
  // bar brings it back, and we leave it so. (GitHub #3: "layout.spellcheckDefault".)
  const nativeOff = new Set();
  api.runtime.onMessage.addListener((msg, sender) => {
    const tabId = sender.tab?.id;
    if (msg?.type !== "composeNativeSpellcheckOff" || tabId === undefined || nativeOff.has(tabId)) return;
    nativeOff.add(tabId);
    api.compose?.setActiveDictionaries?.(tabId, []).catch(() => {});
  });
  api.tabs.onRemoved.addListener((tabId) => nativeOff.delete(tabId));

  // Before sending, the suggestion card or the list is closed: the message is
  // the whole document, and they are in it while open. (Thunderbird waits for
  // this listener.)
  api.compose?.onBeforeSend?.addListener(async (tab) => {
    try {
      await api.tabs.sendMessage(tab.id, { type: "composeBeforeSend" });
    } catch {
      // No checker in that window.
    }
  });
})();
