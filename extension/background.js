let port = null;
let lastSent = "";

// The host passes on a domain filter from this machine's options.json. It only
// fills an empty filter, so edits made in the popup always win.
async function adoptSeed(message) {
  if (message.type !== "seed" || !message.filter) return;
  const stored = await browser.storage.local.get({ filter: null });
  if (stored.filter) return;
  await browser.storage.local.set({ filter: { ...FILTER_DEFAULT, ...message.filter } });
}

function send(settings) {
  const message = JSON.stringify(settings);
  if (message === lastSent) return;
  if (!port) {
    port = browser.runtime.connectNative("acrylicfox");
    port.onMessage.addListener(adoptSeed);
    port.onDisconnect.addListener(() => {
      port = null;
      lastSent = "";
    });
  }
  port.postMessage(settings);
  lastSent = message;
}

async function updateIcon(tabId, settings) {
  const path = settings.enabled && settings.pageOn ? "icons/glass-page.svg" : "icons/glass.svg";
  await browser.browserAction.setIcon({ tabId, path }).catch(() => {});
}

async function refresh() {
  const [tab] = await browser.tabs.query({ active: true, lastFocusedWindow: true });
  const all = await loadSettings();
  const settings = effectiveSettings(all, tab ? hostOf(tab.url) : "");
  send(settings);
  if (tab) updateIcon(tab.id, settings);
}

browser.runtime.onMessage.addListener((message) => {
  if (message.type === "preview") {
    send(message.settings);
    browser.tabs.query({ active: true, lastFocusedWindow: true }).then(([tab]) => {
      if (tab) browser.tabs.sendMessage(tab.id, { type: "preview-text", settings: message.settings }).catch(() => {});
    });
  }
});

browser.storage.onChanged.addListener(refresh);
browser.tabs.onActivated.addListener(refresh);
browser.tabs.onUpdated.addListener((tabId, change) => {
  if (change.url) refresh();
});
browser.windows.onFocusChanged.addListener((windowId) => {
  if (windowId !== browser.windows.WINDOW_ID_NONE) refresh();
});
// A new window maps a moment after Firefox reports it; the shader is per window.
browser.windows.onCreated.addListener(() => {
  setTimeout(() => {
    lastSent = "";
    refresh();
  }, 600);
});

refresh();
