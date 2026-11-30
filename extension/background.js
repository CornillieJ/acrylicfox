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

// Tabs with an open modal; the shader darkens their page while it shows.
const dimmedTabs = new Set();

async function refresh() {
  const [tab] = await browser.tabs.query({ active: true, lastFocusedWindow: true });
  const all = await loadSettings();
  const settings = effectiveSettings(all, tab ? hostOf(tab.url) : "");
  send({ ...settings, dim: tab && dimmedTabs.has(tab.id) ? 1 : 0 });
  if (tab) updateIcon(tab.id, settings);
}

browser.runtime.onMessage.addListener((message, sender) => {
  if (message.type === "dim" && sender.tab) {
    if (message.value) dimmedTabs.add(sender.tab.id);
    else dimmedTabs.delete(sender.tab.id);
    if (sender.tab.active) refresh();
    return;
  }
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
  if (change.url) {
    dimmedTabs.delete(tabId);
    refresh();
  }
});
browser.tabs.onRemoved.addListener((tabId) => dimmedTabs.delete(tabId));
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
