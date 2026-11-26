const DEFAULTS = Object.freeze({
  enabled: true,
  pageOn: false,
  uiTint: 0.5,
  panelTint: 0.8,
  pageTint: 0.6,
  cardTint: 0.85,
  frost: 0.75,
  grain: 0.5,
});

async function loadSettings() {
  const stored = await browser.storage.local.get({ default: {}, sites: {} });
  return { default: { ...DEFAULTS, ...stored.default }, sites: stored.sites };
}

function saveSettings(all) {
  return browser.storage.local.set({ default: all.default, sites: all.sites });
}

function hostOf(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.hostname : "";
  } catch {
    return "";
  }
}

function effectiveSettings(all, host) {
  return host && all.sites[host] ? { ...all.default, ...all.sites[host] } : all.default;
}
